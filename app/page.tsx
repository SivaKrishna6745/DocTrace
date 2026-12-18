'use client';

import { useChat } from '@ai-sdk/react';
import { useState } from 'react';

export default function Home() {
	const [input, setInput] = useState('');
	const { messages, sendMessage, status, error, regenerate } = useChat();

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		console.log('submitted');
		sendMessage({ text: input });
		setInput('');
	}

	return (
		<>
			<div className="h-screen flex flex-col">
				<header>
					<div className="text-4xl uppercase tracking-wider text-center my-2">
						DocTrace
					</div>
					<div className="h-0.5 w-full bg-gray-200 my-4"></div>
				</header>
				<main className='flex-1 flex flex-col overflow-hidden'>
					{/* messages */}
					<div className='flex-1 overflow-y-auto space-y-4 p-4'>
						{messages.map((msg) =>
							msg.parts.map((part, idx) =>
								part.type === 'text' ? (
									msg.role === 'user' ? (
										<div key={idx} className="ml-auto max-w-md bg-blue-600 text-white rounded-br-sm px-4 py-3 p-2 rounded-2xl w-fit">
											{part.text}
										</div>
									) : (
										<div key={idx} className="mr-auto max-w-2xl bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-sm px-4 py-3 rounded-2xl w-fit">
											{part.text}
										</div>
									)
								) : (
									''
								),
							),
						)}
					</div>

					{/* form */}
					<form onSubmit={handleSubmit} className="flex items-center gap-4">
						<input
							type="text"
							className="border border-gray-800 outline-0 px-3 py-2 text-white rounded-full md:min-w-sm"
							value={input}
							onChange={(e) => setInput(e.target.value)}
						/>
						<button
							type="submit"
							className="px-5 py-2 rounded-lg cursor-pointer bg-blue-500 hover:bg-blue-400/70 active: scale-98 duration-200 transition-all"
						>
							Send
						</button>
					</form>
				</main>
			</div>
		</>
	);
}
