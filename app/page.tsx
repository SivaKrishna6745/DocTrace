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
	CircleAlert,
	FileText,
	MessageCircleQuestionMark,
	Plus,
	Sparkle,
} from 'lucide-react';
import WorkspaceBadge from './components/WorkspaceBadge';
import WorkspaceDashboard from './components/WorkspaceDashboard';

export default function Home() {
	const [input, setInput] = useState('');
	const { messages, setMessages, sendMessage, status, error, regenerate } =
		useChat();
	const [workspaceId, setWorkspaceId] = useState<string | null>(null);
	const [enteredId, setEnteredId] = useState<string>('');
	const [activeSource, setActiveSource] = useState<DocMatch | null>(null);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [refreshKey, setRefreshKey] = useState(0);
	const bottomRef = useRef<HTMLDivElement>(null);

	const handleBrandClick = () => {
		setMessages([]);
		setActiveSource(null);
		setInput('');
	};

	useEffect(() => {
		const savedId = localStorage.getItem('doctrace-workspace-id');
		console.log(savedId);
		if (savedId) {
			// eslint-disable-next-line react-hooks/set-state-in-effect
			setWorkspaceId(savedId);
		}
	}, []);

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();

		const currentId = localStorage.getItem('doctrace-workspace-id');
		setActiveSource(null);
		sendMessage({ text: input }, { body: { workspaceId: currentId } });
		setInput('');
	};

	useEffect(() => {
		if (!bottomRef.current) return;
		bottomRef.current.scrollIntoView({ behavior: 'smooth' });
	}, [messages]);

	const handleWorkspace = (e: React.FormEvent) => {
		e.preventDefault();

		const id = enteredId.trim();
		if (!id) return;
		setWorkspaceId(id);
		localStorage.setItem('doctrace-workspace-id', id);
		setEnteredId('');
	};

	return (
		<div className="h-screen flex flex-col">
			<header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 px-4 py-3 sm:px-8 lg:px-20">
				<div className="flex w-full items-center justify-between gap-3 pb-3 border-b border-slate-700 lg:pb-0 lg:border-0">
					{/* Brand */}
					<h1 className="font-mono text-3xl font-bold uppercase tracking-wide text-white">
						<button
							type="button"
							aria-label="Go to Doctrace home"
							className="shrink-0 cursor-pointer hover:opacity-80 transition-all duration-200"
							onClick={handleBrandClick}
						>
							DOCTRACE
						</button>
					</h1>
					{/* Add Source */}
					<button
						onClick={() => setIsModalOpen(true)}
						className="flex shrink-0 items-center gap-2 cursor-pointer px-3 py-2 sm:px-5 rounded-md bg-green-500/40 border border-green-400/80 hover:bg-green-500/60 transition-colors duration-200"
					>
						<Plus size={16} />
						Add Source
					</button>
				</div>

				{/* Workspace Controls */}
				{workspaceId && (
					<div className="flex items-center gap-3 min-w-0 justify-between">
						<WorkspaceBadge workspaceId={workspaceId} variant="header" />
						<button
							type="button"
							className="shrink-0 cursor-pointer rounded-md border border-red-500/80 bg-red-500/40 px-5 py-2 font-semibold hover:bg-red-500/60 transition-colors duration-200"
							onClick={() => {
								localStorage.removeItem('doctrace-workspace-id');
								setWorkspaceId(null);
							}}
						>
							Leave
						</button>
					</div>
				)}

				<AddDocumentModal
					isOpen={isModalOpen}
					workspaceId={workspaceId}
					setWorkspaceId={setWorkspaceId}
					onClose={() => setIsModalOpen(false)}
					setRefreshKey={() => setRefreshKey((prev) => prev + 1)}
				/>
			</header>
			{/* <div className="h-0.5 w-full bg-gray-200 mt-2"></div> */}

			<main className="flex-1 flex flex-col md:flex-row">
				<div className="flex-1 flex flex-col min-w-0 overflow-hidden left">
					{/* default preview */}
					{messages?.length === 0 && !workspaceId && (
						<div className="flex-1 flex flex-col justify-center items-center">
							<div className="flex flex-col justify-center items-center text-center gap-4 max-w-lg m-auto p-6 sm:p-10">
								<h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-center">
									Welcome to <span className="text-green-400">DocTrace</span>
									<Sparkle
										className="inline-block ml-2 text-purple-400"
										size={30}
									/>
								</h1>
								<p className="text-slate-400 text-base sm:text-lg tracking-wide">
									Your sources. Your answers. Verifiable.
								</p>
								<div className="w-full rounded-xl border border-green-500/20 bg-slate-900/70 p-6 flex flex-col gap-6">
									<p className="flex items-center gap-3 text-sm sm:text-base font-semibold text-slate-200">
										<FileText size={20} className="shrink-0 text-green-400" />{' '}
										1. Paste source text or notes
									</p>
									<p className="flex items-center gap-3 text-sm sm:text-base font-semibold text-slate-200">
										<BrainCircuit
											size={20}
											className="shrink-0 text-green-400"
										/>{' '}
										2. Let the model analyze it
									</p>
									<p className="flex items-center gap-3 text-sm sm:text-base font-semibold text-slate-200">
										<MessageCircleQuestionMark
											size={20}
											className="shrink-0 text-green-400"
										/>{' '}
										3. Ask questions about its content
									</p>
									<p className="flex items-center gap-3 text-sm sm:text-base font-semibold text-slate-200">
										<CheckCheck size={20} className="shrink-0 text-green-400" />{' '}
										4. Click [1] citations to verify
									</p>
								</div>
								<button
									onClick={() => setIsModalOpen(true)}
									className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-lg bg-green-500 px-6 py-3 font-semibold text-slate-950 transition-colors hover:bg-green-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-400"
								>
									<Plus size={18} />
									Add Source
								</button>
								<AddDocumentModal
									isOpen={isModalOpen}
									workspaceId={workspaceId}
									setWorkspaceId={() => setWorkspaceId(workspaceId)}
									onClose={() => setIsModalOpen(false)}
									setRefreshKey={() => setRefreshKey((prev) => prev + 1)}
								/>
								<div className="bg-green-700/30 text-green-500 px-3 py-1 font-semibold rounded-full text-xs tracking-wide mt-4">
									Free to use · No account required
								</div>
							</div>
							{/* <div className="h-1 bg-slate-200 w-full mb-4" /> */}
							{!workspaceId && (
								<div className="flex flex-col gap-4">
									<p className="text-sm font-medium text-slate-300">
										Already have a workspace?
									</p>
									<form
										onSubmit={handleWorkspace}
										className="flex gap-4 items-center w-full max-w-lg"
									>
										<input
											type="text"
											placeholder="Paste your Workspace ID..."
											value={enteredId}
											onChange={(e) => setEnteredId(e.target.value)}
											className="w-full min-w-0 rounded-lg border border-slate-700 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-slate-500 focus:border-green-500 focus:ring-1 focus:ring-green-500/30"
										/>
										<button
											type="submit"
											className="cursor-pointer shrink-0 rounded-lg bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
											disabled={!enteredId.trim()}
										>
											Load
										</button>
									</form>
								</div>
							)}
						</div>
					)}

					{/* Workspace Badge Container */}
					{workspaceId && messages.length === 0 && (
						<div className="w-full max-w-3xl mx-auto p-4">
							<WorkspaceBadge workspaceId={workspaceId} />
						</div>
					)}

					{/* Workspace Welcome Message */}
					{workspaceId && messages.length === 0 && (
						<div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-3 px-4 py-8 text-center">
							<Sparkle size={28} className="text-purple-400" />

							<h2 className="text-2xl font-semibold text-white">
								Your workspace is ready!
							</h2>

							<p className="max-w-lg text-sm leading-relaxed text-slate-400">
								Ask questions about your sources and get answers backed by
								verifiable citations.
							</p>
							<WorkspaceDashboard
								workspaceId={workspaceId}
								refreshKey={refreshKey}
							/>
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
						className="flex items-center gap-3 border-t border-slate-800 bg-slate-950/90 p-4 sm:p-5"
					>
						<input
							type="text"
							className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none transition-all placeholder:text-slate-500 focus:border-green-500 focus:ring-2 focus:ring-green-500/20"
							value={input}
							onChange={(e) => setInput(e.target.value)}
							placeholder="Ask anything about your uploaded sources..."
						/>
						<button
							type="submit"
							className="shrink-0 cursor-pointer rounded-xl bg-green-500 px-6 py-3 font-semibold text-slate-950 transition-colors hover:bg-green-400 disabled:cursor-not-allowed disabled:opacity-40"
							disabled={status !== 'ready' || !input.trim()}
						>
							{status === 'submitted' ? 'Searching documents...' : 'Send'}
						</button>
					</form>

					{/* error */}
					{error && (
						<div
							role="alert"
							className="bg-red-500/20 border border-red-400/60 rounded-lg p-2 flex items-center justify-between"
						>
							<p className="text-red-400 text-sm font-semibold tracking-wide flex items-center gap-3">
								<CircleAlert />
								Something went wrong while generating a response.
							</p>
							<button
								type="button"
								className="cursor-pointer bg-red-500/80 border border-red-400/60 rounded-md px-5 py-2 hover:bg-red-500/60 transition-colors duration-200"
								onClick={() => regenerate()}
							>
								Retry
							</button>
						</div>
					)}
				</div>

				{/* Citation Panel */}
				{messages.length > 0 && (
					<div className="w-full md:w-80 lg:w-96 shrink-0 border-t md:border-t-0 md:border-l border-slate-800 bg-slate-900/80 p-5 overflow-y-auto">
						{activeSource === null ? (
							<div className="flex h-full flex-col items-center justify-center gap-3 text-center">
								<FileText size={32} className="text-slate-500" />

								<h3 className="font-semibold text-slate-200">
									Source Inspector
								</h3>

								<p className="max-w-xs text-sm leading-relaxed text-slate-400">
									Select a citation from an answer to inspect the original
									source excerpt and verify the information.
								</p>
							</div>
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
