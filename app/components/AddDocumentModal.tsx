'use client';

import { X } from 'lucide-react';
import React, { useState } from 'react';

const AddDocumentModal = () => {
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [title, setTitle] = useState('');
	const [content, setContent] = useState('');
	const [isLoading, setIsLoading] = useState(false);
	const [successMsg, setSuccessMsg] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);

	const handleUpload = async () => {
		if (!title.trim() || !content.trim()) return;

		setError(null);
		setSuccessMsg(null);
		setIsLoading(true);
		try {
			const res = await fetch('/api/ingest', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({ title, content }),
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || 'Upload failed');
			setSuccessMsg(`number of chunks inserted: ${data.chunksInserted}`);
			setTitle('');
			setContent('');
		} catch (err) {
			console.log(err);
			setError(err instanceof Error ? err.message : 'Some error occurred');
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<>
			<button
				onClick={() => setIsModalOpen(true)}
				className="cursor-pointer px-5 py-2 rounded-md bg-green-500/40 border border-green-400/80 hover:bg-green-500/60"
			>
				+ Add Source
			</button>

			{/* modal */}
			{isModalOpen && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
					<div className="w-full max-w-lg rounded-xl border border-slate-800 bg-slate-900 p-6 space-y-4">
						<div className="flex justify-between items-center">
							<h2 className="text-xl font-semibold">Source Uploader</h2>
							<button
								onClick={() => setIsModalOpen(false)}
								aria-label="Close Modal"
							>
								<X
									className="border-2 border-gray-200 rounded-full hover:bg-gray-400/40 cursor-pointer p-1 shrink-0"
									size={28}
								/>
							</button>
						</div>
						<div className="h-px w-full my-2 bg-gray-200"></div>
						<p>
							You can upload any document source text, let the model analyze and
							ask any questions from the same
						</p>
						<div className="flex flex-col gap-4">
							<input
								type="text"
								placeholder="Enter a title for the document source"
								className="outline-0 border border-gray-700 focus-within:border-gray-500/80 rounded-md px-2 py-1 text-white"
								value={title}
								onChange={(e) => setTitle(e.target.value)}
							/>
							<textarea
								rows={4}
								placeholder="Paste the source text for the document"
								className="outline-0 border border-gray-700 focus-within:border-gray-500/80 rounded-md px-2 py-1 text-white"
								value={content}
								onChange={(e) => setContent(e.target.value)}
							></textarea>
							<button
								onClick={handleUpload}
								className="cursor-pointer px-5 py-2 rounded-md bg-blue-500/40 border border-blue-400/80 hover:bg-blue-500/60 disabled:opacity-40 disabled:cursor-not-allowed"
								disabled={isLoading || !title.trim() || !content.trim()}
							>
								{isLoading ? 'Uploading...' : 'Upload'}
							</button>
						</div>

						{/* success message */}
						{successMsg && (
							<div role="alert">
								<h3>{successMsg}</h3>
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
