import { embedMany } from 'ai';
import { google } from '@ai-sdk/google';
import { supabaseAdmin } from '@/app/lib/supabase';

export async function POST(req: Request) {
	try {
		const { title, content, workspaceId } = await req.json();
		if (!title?.trim() || !content?.trim() || !workspaceId?.trim())
			return Response.json(
				{ message: 'title or content or workspaceId is missing' },
				{ status: 400 },
			);

		const chunks = [];
		const cleanContent = content.trim();

		for (let i = 0; i < cleanContent.length; i += 650) {
			const chunk = cleanContent.trim().slice(i, i + 800);
			chunks.push(chunk);
		}

		const { embeddings } = await embedMany({
			model: google.embedding('gemini-embedding-001'),
			values: chunks,
			providerOptions: { google: { outputDimensionality: 768 } },
		});

		const rows = chunks.map((chunk, index) => {
			return {
				content: chunk,
				metadata: { title, chunkIndex: index },
				embedding: embeddings[index],
				workspace_id: workspaceId,
			};
		});

		const { error } = await supabaseAdmin.from('documents').insert(rows);
		if (error) throw new Error(error.message);
		return Response.json(
			{ success: true, chunksInserted: rows.length },
			{ status: 201 },
		);
	} catch (error) {
		throw new Error(error instanceof Error ? error.message : 'Unknown error');
	}
}
