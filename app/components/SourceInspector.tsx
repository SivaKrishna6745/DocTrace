import React from 'react';
import { DocMatch } from '../types';
import { X } from 'lucide-react';

interface SourceInspectorProps {
	source: DocMatch;
	onClose: () => void;
}

const SourceInspector = ({ source, onClose }: SourceInspectorProps) => {
	return (
		<aside className="flex flex-col gap-3">
			<div className="sticky top-0 z-10 flex flex-col gap-3 bg-slate-900/95 pb-3">
				<div className="flex items-center justify-between gap-2">
					<h2 className="min-w-0 wrap-break-word text-lg font-semibold text-white">
						{source.metadata?.title || 'Untitled source'}
					</h2>
					<button
						onClick={onClose}
						aria-label="Close Source Inspector"
						className="shrink-0 cursor-pointer rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-700 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-400"
					>
						<X size={20} />
					</button>
				</div>
				<div className="w-fit rounded-full border border-green-500/20 bg-green-500/10 px-3 py-1 text-xs font-medium text-green-400">{`${Math.round((source.similarity ?? 0) * 100)}% match`}</div>
			</div>
			<div className="text-sm leading-7 text-slate-300 whitespace-pre-wrap wrap-break-word">
				{source?.content}
			</div>
		</aside>
	);
};

export default SourceInspector;
