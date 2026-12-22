export type DocMatch = {
	id: number;
	content: string;
	metadata?: { title?: string; chunkIndex?: number };
	similarity?: number;
};
