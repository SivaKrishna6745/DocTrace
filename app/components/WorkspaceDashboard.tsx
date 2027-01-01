import { FileText } from 'lucide-react';
import { useEffect, useState } from 'react';

interface WorkspaceDashboardProps {
	workspaceId: string;
	refreshKey?: number;
}

const WorkspaceDashboard = ({
	workspaceId,
	refreshKey,
}: WorkspaceDashboardProps) => {
	const [sources, setSources] = useState<string[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const fetchData = async () => {
			setIsLoading(true);
			setError(null);
			try {
				const res = await fetch(
					'/api/sources?workspaceId=' + encodeURIComponent(workspaceId),
				);
				if (!res.ok) throw new Error('something went wrong');
				const data = await res.json();
				setSources(data.uniqueSources ?? []);
			} catch (err) {
				console.error(err);
				setError(err instanceof Error ? err.message : 'Something went wrong');
			} finally {
				setIsLoading(false);
			}
		};
		fetchData();
	}, [workspaceId, refreshKey]);

	return (
		<div className="flex flex-col sm:flex-row gap-4 w-full">
			{isLoading && (
				<div className="text-blue-400">Loading your sources...</div>
			)}
			{error && (
				<div className="text-red-500 text-xs font-semibold">{error}</div>
			)}
			{!isLoading && !error && sources.length === 0 && (
				<div className="text-slate-400">
					No sources found for this Workspace ID yet — click + Add Source or
					double-check your ID.
				</div>
			)}
			{!isLoading && !error && sources.length > 0 && (
				<div className="flex gap-8 w-full justify-center">
					<div className="p-4 border bg-slate-900/60 border-slate-700/80 rounded-lg flex flex-col justify-center">
						<span className="text-xs uppercase tracking-wider text-slate-400">
							Active Sources
						</span>
						<span className="text-3xl font-bold text-emerald-400">
							{sources.length}
						</span>
					</div>
					<div className="p-4 border bg-slate-900/60 border-slate-700/80 rounded-lg">
						{sources.map((src, idx) => (
							<div
								key={idx}
								className="flex items-center gap-2 rounded-md border border-slate-700/60 bg-slate-800/60 px-3 py-2 text-sm text-slate-200"
							>
								<FileText />
								{src}
							</div>
						))}
					</div>
				</div>
			)}
		</div>
	);
};

export default WorkspaceDashboard;
