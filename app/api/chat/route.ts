import { supabaseAdmin } from '@/app/lib/supabase';
import { google } from '@ai-sdk/google';
import { convertToModelMessages, createUIMessageStreamResponse, embed, streamText, toUIMessageStream } from 'ai'

type DocMatch = { id: number; content: string; metadata?: { title?: string; chunkIndex?: number }; similarity?: number }

type Part = { type: string; text?: string }

export async function POST(req: Request) {
	const { messages } = await req.json();

	const lastMessage = messages[messages.length - 1];
	const lastMessageText = lastMessage.parts.filter((part: Part) => part.type === 'text').map((p: Part) => p.text).join('');

	const { embedding } = await embed({
		model: google.embedding('gemini-embedding-001'),
		value: lastMessageText,
		providerOptions: { google: { outputDimensionality: 768 }}
	});

	const { data: matches, error } = await supabaseAdmin.rpc('match_documents', {
		query_embedding: embedding,
		match_threshold: 0.5,
		match_count: 5
	});
	if (error) throw new Error(error?.message);

	const sources: DocMatch[] = matches ?? [];
	const contextBlock = sources.length === 0 ? 'No relevant excerpts found.' :  sources.map((doc, index) => `Source [${index + 1}] (${doc.metadata?.title || 'Document'}):\n${doc.content}`).join('\n\n---\n\n')

	const result = streamText({
		model: google('gemini-3.5-flash-lite'),
		system: `
			You are a precise research assistant. Your task is to answer the user's question using ONLY the information provided inside the <context> tags.

			<rules>
			1. Rely strictly on the provided <context>. Do not use outside knowledge, assumptions, or extrapolations.
			2. Cite your sources inline immediately after the claim they support using bracketed numbers matching the source ID (e.g., [1], [2]).
			3. If a sentence uses multiple sources, group them together (e.g., [1][2]).
			4. If the answer cannot be found in the <context>, output ONLY the exact text inside the <fallback> tags without adding any extra words, apologies, or explanations.
			</rules>

			<fallback>
			I couldn't find that in the uploaded documents.
			</fallback>

			<context>
			${contextBlock}
			</context>
			`,
		messages: await convertToModelMessages(messages),
		maxRetries: 3,
	})

	return createUIMessageStreamResponse({ stream: toUIMessageStream({ stream: result.stream, messageMetadata: ({ part }) => part.type === 'finish' ? { sources } : undefined }) })
}