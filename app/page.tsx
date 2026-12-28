'use client';

import { useChat } from '@ai-sdk/react';
import { useEffect, useRef, useState } from 'react';
import { DocMatch } from './types';
import CitationText from './components/CitationText';
import SourceInspector from './components/SourceInspector';
import AddDocumentModal from './components/AddDocumentModal';

export default function Home() {
	const [input, setInput] = useState('');
	const { messages, sendMessage, status, error, regenerate } = useChat();
	const [activeSource, setActiveSource] = useState<DocMatch | null>(null);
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
				<AddDocumentModal />
			</header>
			<div className="h-0.5 w-full bg-gray-200 mt-2"></div>

			<main className="flex-1 flex flex-col md:flex-row overflow-hidden">
				<div className="flex-1 flex flex-col min-w-0 overflow-hidden left">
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
