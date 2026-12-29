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
			{/* {activeSource?.content} */}
			<div className="flex items-center justify-between gap-2">
				<h2 className="text-2xl font-semibold">
					{source?.metadata?.title || 'Document'}
				</h2>
				<button onClick={onClose} aria-label="Close Modal">
					<X
						className="border-2 border-gray-200 rounded-full hover:bg-gray-400/40 cursor-pointer p-1 shrink-0"
						size={28}
					/>
				</button>
			</div>
			<div className="bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs px-2 py-0.5 rounded-full w-fit">{`${Math.round((source.similarity ?? 0) * 100)}% match`}</div>
			<div className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
				{source?.content}
			</div>
		</aside>
	);
};

export default SourceInspector;
