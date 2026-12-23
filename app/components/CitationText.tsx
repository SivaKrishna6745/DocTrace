import React from 'react'
import { DocMatch } from '../types'

interface CitationTextProps {
	text: string
	sources: DocMatch[]
	onSelect: (source: DocMatch) => void;
}

const CitationText = ({ text, sources, onSelect }: CitationTextProps) => {
	const splitted = text.split(/(\[\d+\])/g);

	return splitted.map((src, idx) => {
		const match = src.match(/^\[(\d+)\]$/);
		if (match) {
			const citation = match[1];
			const citationIndex = Number(citation) - 1;
			const source = sources[citationIndex];
			return (
				<button
					key={idx}
					onClick={() => onSelect(source)}
					disabled={!source}
					className="inline-flex items-center justify-center cursor-pointer bg-blue-500/15 hover:bg-blue-500/30 border border-blue-500/40 text-blue-300 text-xs font-medium rounded-full px-1.5 py-0.5 mx-0.5 align-super transition-colors"
				>
					{citation}
				</button>
			);
		}
		return src;
	})
}

export default CitationText