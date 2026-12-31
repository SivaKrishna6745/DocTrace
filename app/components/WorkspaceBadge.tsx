import { Copy, CopyCheck, Fingerprint } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface WorkspaceBadgeProps {
	workspaceId: string | null;
	variant?: 'header' | 'home' | 'modal';
}

const WorkspaceIdDisplay = ({
	workspaceId,
}: {
	workspaceId: string | null;
}) => (
	<div className="flex items-center gap-2 text-slate-100">
		<Fingerprint />
		<span className="w-32 truncate">{workspaceId}</span>
	</div>
);

const WorkspaceBadge = ({
	workspaceId,
	variant = 'home',
}: WorkspaceBadgeProps) => {
	const [isCopied, setIsCopied] = useState(false);
	const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		return () => {
			if (timeoutRef.current) clearTimeout(timeoutRef.current);
		};
	}, []);

	const handleCopy = async () => {
		if (!workspaceId) return;

		try {
			await navigator.clipboard.writeText(workspaceId);
			setIsCopied(true);
			if (timeoutRef.current) clearTimeout(timeoutRef.current);

			timeoutRef.current = setTimeout(() => {
				setIsCopied(false);
			}, 2000);
		} catch (err) {
			console.error(err);
		}
	};

	return (
		<div
			className={
				variant === 'header'
					? 'flex items-center gap-2 rounded-md border border-white/10 bg-white/5 px-3 py-1 font-mono text-xs text-gray-300'
					: variant === 'modal'
						? 'flex flex-col gap-2 rounded-md border border-green-800/60 bg-green-800/10 p-3 font-mono'
						: 'flex w-full flex-col gap-3 rounded-md border border-green-800/60 bg-green-800/20 p-4 font-mono text-sm'
			}
		>
			<div className="flex items-center gap-3">
				<WorkspaceIdDisplay workspaceId={workspaceId} />
				<button
					type="button"
					aria-label={isCopied ? 'Workspace ID copied' : 'Copy Workspace ID'}
					title={isCopied ? 'Copied!' : 'Copy Workspace ID'}
					disabled={!workspaceId}
					className="shrink-0 cursor-pointer rounded p-1 text-white/80 transition-colors hover:bg-green-500/20 hover:text-green-400 disabled:cursor-not-allowed disabled:opacity-40"
					onClick={handleCopy}
				>
					{isCopied ? <CopyCheck className="text-green-400" /> : <Copy />}
				</button>
			</div>
			{variant === 'home' && (
				<p className="font-semibold leading-relaxed text-white/90">
					Save your Workspace ID somewhere safe. You&apos;ll need it to access
					your sources again. Lost IDs cannot be recovered.
				</p>
			)}
			{variant === 'modal' && (
				<p className="text-xs leading-relaxed">
					Your source has been added to this workspace and is ready for
					questions.
				</p>
			)}
		</div>
	);
};

export default WorkspaceBadge;
