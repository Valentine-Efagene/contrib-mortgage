import { NextResponse } from 'next/server';

export const maxDuration = 300; // 5 min (Vercel limit; no-op locally)

export async function POST() {
    return NextResponse.json(
        {
            success: false,
            error: 'Bootstrap endpoint retired. Tenant bootstrap is handled by parent-authenticated flows.',
        },
        { status: 410 },
    );
}
