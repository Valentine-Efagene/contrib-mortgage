import { NextResponse } from 'next/server';

/**
 * Demo Bootstrap — orchestration proxy.
 *
 * POST dispatches bootstrap and returns 202 + { jobId } quickly.
 * GET polls bootstrap job status by jobId.
 *
 * This split avoids long-lived API requests timing out on Amplify hosting.
 */

export const maxDuration = 300; // 5 min (Vercel limit; no-op locally)

export async function POST() {
    return NextResponse.json(
        {
            success: false,
            error: 'Demo bootstrap endpoint retired. Use parent-authenticated setup flows.',
        },
        { status: 410 },
    );
}

export async function GET() {
    return NextResponse.json(
        {
            success: false,
            error: 'Demo bootstrap polling endpoint retired with legacy bootstrap service removal.',
        },
        { status: 410 },
    );
}
