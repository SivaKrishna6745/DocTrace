import { supabaseAdmin } from '@/app/lib/supabase';
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
	const workspaceId = new URL(req.url).searchParams.get('workspaceId');
	if (!workspaceId) {
		return NextResponse.json(
			{ error: 'Missing or invalid workspaceId' },
			{ status: 400 },
		);
	}
	const { data, error } = await supabaseAdmin
		.from('documents')
		.select('metadata')
		.eq('workspace_id', workspaceId);
	if (error) {
		return NextResponse.json({ error: error.message }, { status: 500 });
	}

	const uniqueSources: string[] = [];
	data.forEach((d) => {
		const title = d.metadata?.title;
		if (title && !uniqueSources.includes(title)) uniqueSources.push(title);
	});
	console.log(uniqueSources);

	return NextResponse.json({ uniqueSources });
}
