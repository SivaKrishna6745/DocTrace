'use client';

import { useChat } from '@ai-sdk/react';
import { useEffect, useRef, useState } from 'react';
import { DocMatch } from './types';
import CitationText from './components/CitationText';
import SourceInspector from './components/SourceInspector';
import AddDocumentModal from './components/AddDocumentModal';
import {
	BrainCircuit,
	CheckCheck,
	FileText,
	MessageCircleQuestionMark,
	Sparkle,
} from 'lucide-react';

export default function Home() {
	const [input, setInput] = useState('');
	const { messages, sendMessage, status, error, regenerate } = useChat();
	const [activeSource, setActiveSource] = useState<DocMatch | null>(null);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const bottomRef = useRef<HTMLDivElement>(null);

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		setActiveSource(null);
		sendMessage({ text: input });
		setInput('');
	};

	useEffect(() => {
		if (!bottomRef.current) return;
		bottomRef.current.scrollIntoView({ behavior: 'smooth' });
	}, [messages]);

	return (
		<div className="h-screen flex flex-col">
			<header className="flex justify-between items-center px-20 py-2">
				<div className="text-4xl uppercase font-bold tracking-wide text-center font-mono">
					DocTrace
				</div>
				<button
					onClick={() => setIsModalOpen(true)}
					className="cursor-pointer px-5 py-2 rounded-md bg-green-500/40 border border-green-400/80 hover:bg-green-500/60"
				>
					+ Add Source
				</button>
				<AddDocumentModal
					isOpen={isModalOpen}
					onClose={() => setIsModalOpen(false)}
				/>
			</header>
			<div className="h-0.5 w-full bg-gray-200 mt-2"></div>

			<main className="flex-1 flex flex-col md:flex-row">
				<div className="flex-1 flex flex-col min-w-0 overflow-hidden left">
					{/* default preview */}
					{messages?.length === 0 && (
						<div className="flex flex-col justify-center items-center text-center gap-4 max-w-lg m-auto p-6 sm:p-10">
							<h3 className="text-3xl font-bold flex items-center gap-2">
								Welcome to DocTrace
								<Sparkle color="#9d5dec" size={32} />
							</h3>
							<p className="text-slate-300 text-xl">
								Your sources. Your answers. Verifiable.
							</p>
							<div className="bg-green-700/30 rounded-md p-6 flex flex-col items-start gap-3">
								<p className="flex items-center gap-3 font-semibold">
									<FileText /> 1. Paste source text or notes
								</p>
								<p className="flex items-center gap-3 font-semibold">
									<BrainCircuit /> 2. Let the model analyze it
								</p>
								<p className="flex items-center gap-3 font-semibold">
									<MessageCircleQuestionMark /> 3. Ask questions about its
									content
								</p>
								<p className="flex items-center gap-3 font-semibold">
									<CheckCheck /> 4. Click [1] citations to verify
								</p>
							</div>
							<p className="text-sm text-slate-400">
								Ready to explore your sources?
							</p>
							<button
								onClick={() => setIsModalOpen(true)}
								className="cursor-pointer px-5 py-2 rounded-md bg-green-500/40 border border-green-400/80 hover:bg-green-500/60"
							>
								+ Add Source
							</button>
							<AddDocumentModal
								isOpen={isModalOpen}
								onClose={() => setIsModalOpen(false)}
							/>
							<div className="bg-green-700/30 text-green-500 px-3 py-1 font-semibold rounded-full text-xs tracking-wide mt-4">
								Free to use · No account required
							</div>
						</div>
					)}

					{/* messages */}
					<div className="flex-1 space-y-4 p-4 overflow-y-auto">
						{messages.map((msg) =>
							msg.parts.map((part, idx) =>
								part.type === 'text' ? (
									msg.role === 'user' ? (
										<div
											key={idx}
											className="ml-auto max-w-md bg-blue-600 text-white rounded-br-sm px-4 py-3 p-2 rounded-2xl w-fit"
										>
											{part.text}
										</div>
									) : (
										<div
											key={idx}
											className="mr-auto max-w-2xl bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-sm px-4 py-3 rounded-2xl w-fit"
										>
											<CitationText
												text={part.text}
												sources={
													(msg.metadata as { sources?: DocMatch[] })?.sources ??
													[]
												}
												onSelect={(source: DocMatch) => setActiveSource(source)}
											/>
										</div>
									)
								) : (
									''
								),
							),
						)}

						{/* bottom ref */}
						<div ref={bottomRef} className="opacity-0 h-px"></div>
					</div>

					{/* form */}
					<form
						onSubmit={handleSubmit}
						className="flex items-center gap-4 p-4 border-t border-slate-800 bg-slate-950"
					>
						<input
							type="text"
							className="flex-1 outline-0 px-3 py-2 text-white rounded-full md:min-w-sm bg-slate-900/70 border border-slate-700/80 focus:border-blue-500/60"
							value={input}
							onChange={(e) => setInput(e.target.value)}
							placeholder="Ask anything about your uploaded sources..."
						/>
						<button
							type="submit"
							className="px-5 py-2 rounded-lg cursor-pointer bg-blue-500 hover:bg-blue-400/70 active:scale-98 duration-200 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
							disabled={status !== 'ready' || !input.trim()}
						>
							{status === 'submitted' ? 'Searching documents...' : 'Send'}
						</button>
					</form>

					{/* error */}
					{error && (
						<div
							role="alert"
							className="bg-red-600/20 border border-red-500/60 rounded-lg p-2"
						>
							<p className="text-red-500/60 text-sm">
								Something went wrong while generating a response.
							</p>
							<button
								type="button"
								className="bg-red-600/20 border border-red-500/60 rounded-md px-5 py-2"
								onClick={() => regenerate()}
							>
								Retry
							</button>
						</div>
					)}
				</div>

				{/* Citation Panel */}
				{messages.length > 0 && (
					<div className="w-full md:w-80 lg:w-96 border-t md:border-t-0 md:border-l border-slate-800 bg-slate-900/60 p-4 overflow-y-auto">
						{activeSource === null ? (
							'Click any citation [1] to inspect the exact excerpt'
						) : (
							<SourceInspector
								source={activeSource}
								onClose={() => setActiveSource(null)}
							/>
						)}
					</div>
				)}
			</main>
		</div>
	);
}
