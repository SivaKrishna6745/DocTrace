import React, { ReactNode } from 'react';
import { DocMatch } from '../types';
import Markdown from 'react-markdown';

interface CitationTextProps {
	text: string;
	sources: DocMatch[];
	onSelect: (source: DocMatch) => void;
}

const CitationText = ({ text, sources, onSelect }: CitationTextProps) => {
	const citationSplit = (src: string) => {
		const splitted = src.split(/(\[\d+\])/g);
		return splitted.map((part, idx) => {
			const match = part.match(/^\[(\d+)\]$/);
			if (match) {
				const citation = match[1];
				const citationIndex = Number(citation) - 1;
				const source = sources[citationIndex];

				return (
					<button
						key={idx}
						onClick={() => onSelect(source)}
						disabled={!source}
						className="inline-flex items-center justify-center cursor-pointer bg-blue-500/15 hover:bg-blue-500/30 border border-blue-500/40 text-blue-300 text-xs font-medium rounded-full px-1.5 py-0.5 mx-0.5 align-super transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
					>
						{citation}
					</button>
				);
			} else return part;
		});
	};

	const renderWithCitations = (children: ReactNode) => {
		return React.Children.map(children, (child) => {
			if (typeof child !== 'string') return child;
			else return citationSplit(child);
		});
	};

	return (
		<Markdown
			components={{
				h3: ({ children }) => (
					<h3 className="mb-2 text-lg font-semibold text-white leading-relaxed">
						{renderWithCitations(children)}
					</h3>
				),
				h4: ({ children }) => (
					<h4 className="mb-1 text-md font-semibold text-white leading-relaxed">
						{renderWithCitations(children)}
					</h4>
				),
				p: ({ children }) => (
					<p className="text-white mb-1 leading-relaxed">
						{renderWithCitations(children)}
					</p>
				),
				li: ({ children }) => (
					<li className="text-white leading-relaxed">
						{renderWithCitations(children)}
					</li>
				),
				strong: ({ children }) => (
					<strong className="font-bold text-white leading-relaxed">
						{renderWithCitations(children)}
					</strong>
				),
				hr: () => <hr className="my-2" />,
			}}
		>
			{text}
		</Markdown>
	);
};

export default CitationText;
