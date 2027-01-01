'use client';

import { CheckCircle, Loader2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import WorkspaceBadge from './WorkspaceBadge';

interface AddDocumentModalProps {
	isOpen: boolean;
	workspaceId: string | null;
	setWorkspaceId: (id: string | null) => void;
	onClose: () => void;
	setRefreshKey?: () => void;
}

const AddDocumentModal = ({
	isOpen,
	workspaceId,
	setWorkspaceId,
	onClose,
	setRefreshKey,
}: AddDocumentModalProps) => {
	const [title, setTitle] = useState('');
	const [content, setContent] = useState('');
	const [isLoading, setIsLoading] = useState(false);
	const [progress, setProgress] = useState(0);
	const [isCopied, setIsCopied] = useState(false);
	const [successMsg, setSuccessMsg] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);

	const handleClose = () => {
		if (isLoading) return;

		setTitle('');
		setContent('');
		setProgress(0);
		setSuccessMsg(null);
		setError(null);

		onClose();
	};

	useEffect(() => {
		const copyTimeout = setTimeout(() => {
			setIsCopied(false);
		}, 1000);
		return () => clearTimeout(copyTimeout);
	}, [isCopied]);

	const handleUpload = async () => {
		if (!title.trim() || !content.trim()) return;

		const activeWorkspaceId = workspaceId ?? crypto.randomUUID();
		setProgress(15);
		setError(null);
		setSuccessMsg(null);
		setIsLoading(true);

		let progressInterval: ReturnType<typeof setInterval> | undefined;

		try {
			progressInterval = setInterval(() => {
				setProgress((prev) => Math.min(prev + 10, 90));
			}, 300);

			const res = await fetch('/api/ingest', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					title: title.trim(),
					content: content.trim(),
					workspaceId: activeWorkspaceId,
				}),
			});

			const data = await res.json();
			if (!res.ok) {
				throw new Error(data.error || 'Upload failed');
			}

			if (!workspaceId) {
				setWorkspaceId(activeWorkspaceId);
				localStorage.setItem('doctrace-workspace-id', activeWorkspaceId);
			}

			clearInterval(progressInterval);
			setProgress(100);
			setSuccessMsg('Source successfully analyzed and saved!');
			setTitle('');
			setContent('');
			setIsLoading(false);
			setRefreshKey?.();

			// wait for some time before closing the modal
			await new Promise((resolve) => setTimeout(resolve, 1200));
			handleClose();
		} catch (err) {
			console.error(err);
			setProgress(0);
			setError(err instanceof Error ? err.message : 'Some error occurred');
		} finally {
			if (progressInterval) {
				clearInterval(progressInterval);
			}
			setIsLoading(false);
		}
	};

	return (
		<>
			{/* modal */}
			{isOpen && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
					<div className="w-full max-w-2xl rounded-xl border border-slate-800 bg-slate-900 p-6 space-y-6">
						<div className="flex justify-between items-center">
							<h2 className="text-xl font-semibold">Add a Source</h2>
							<button
								onClick={handleClose}
								disabled={isLoading}
								aria-label="Close Modal"
							>
								<X
									className="border-2 border-gray-200 rounded-full hover:bg-gray-400/40 cursor-pointer p-1 shrink-0"
									size={28}
								/>
							</button>
						</div>
						<div className="h-px w-full mb-4 bg-gray-200"></div>
						<p className="text-start">
							Add your source text and let AI analyze it. Then ask questions and
							get answers grounded in your content
						</p>
						<div className="flex flex-col gap-4">
							<div className="flex flex-col gap-2">
								<label
									htmlFor="source-title"
									className="text-sm text-start font-semibold tracking-wider text-slate-300"
								>
									Title
								</label>
								<input
									id="source-title"
									type="text"
									placeholder="Enter a title for your source"
									className="outline-0 border border-gray-700 focus-within:border-gray-500/80 rounded-md px-2 py-1 text-white"
									value={title}
									onChange={(e) => setTitle(e.target.value)}
								/>
							</div>
							<div className="flex flex-col gap-2">
								<label
									htmlFor="source-text"
									className="text-sm text-start font-semibold tracking-wider text-slate-300"
								>
									Source text
								</label>
								<textarea
									id="source-text"
									rows={5}
									placeholder="Paste your source text here..."
									className="outline-0 border border-gray-700 focus-within:border-gray-500/80 rounded-md px-2 py-1 text-white resize-none"
									value={content}
									onChange={(e) => setContent(e.target.value)}
								></textarea>
							</div>
							<button
								onClick={handleUpload}
								className="cursor-pointer px-5 py-2 rounded-md bg-blue-500/40 border border-blue-400/80 hover:bg-blue-500/60 disabled:opacity-40 disabled:cursor-not-allowed"
								disabled={isLoading || !title.trim() || !content.trim()}
							>
								{isLoading ? 'Analyzing...' : 'Analyze & Save'}
							</button>
						</div>

						{/* progress & success message */}
						{progress > 0 && (
							<div className="space-y-3">
								<div
									className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden"
									role="progressbar"
									aria-label="Source proceesing progress"
									aria-valuenow={progress}
									aria-valuemin={0}
									aria-valuemax={100}
								>
									<div
										className={`h-full transition-all duration-300 ${progress !== 100 ? 'bg-blue-600' : 'bg-emerald-500'}`}
										style={{ width: `${progress}%` }}
									/>
								</div>
								<div>
									{isLoading ? (
										<div
											role="alert"
											className="flex items-center gap-2 text-blue-500"
										>
											<Loader2 size={18} className="animate-spin" />
											<p>Analyzing your source...</p>
										</div>
									) : successMsg ? (
										<>
											<div
												role="status"
												className="flex items-center gap-2 text-green-300 font-semibold text-sm tracking-wide mb-3"
											>
												<CheckCircle size={18} />
												<span>{successMsg}</span>
											</div>
											<WorkspaceBadge
												workspaceId={workspaceId}
												variant="modal"
											/>
										</>
									) : null}
								</div>
							</div>
						)}

						{/* error */}
						{error && (
							<div role="alert">
								<h3>{error}</h3>
								<button
									onClick={handleUpload}
									className="cursor-pointer px-5 py-2 rounded-md bg-orange-500/40 border border-orange-400/80 hover:bg-orange-500/60"
								>
									Retry
								</button>
							</div>
						)}
					</div>
				</div>
			)}
		</>
	);
};

export default AddDocumentModal;
