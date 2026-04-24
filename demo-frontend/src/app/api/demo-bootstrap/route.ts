import { NextRequest, NextResponse } from 'next/server';
import { env } from '@/lib/env';
import { joinUrl } from '@/lib/url';

/**
 * Demo Bootstrap — orchestration proxy.
 *
 * POST dispatches bootstrap and returns 202 + { jobId } quickly.
 * GET polls bootstrap job status by jobId.
 *
 * This split avoids long-lived API requests timing out on Amplify hosting.
 */

export const maxDuration = 300; // 5 min (Vercel limit; no-op locally)

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function transformResult(result: any) {
    return {
        success: true,
        steps: result.steps ?? [],
        summary: {
            tenantId: result.tenantId,
            actors: Object.values(result.actors ?? {}).map((a: any) => ({
                name: a.name,
                email: a.email,
                role: a.role,
                id: a.id,
            })),
            organizations: Object.values(result.organizations ?? {}).map((o: any) => ({
                name: o.name,
                type: o.type,
                status: 'Active',
                id: o.id,
            })),
            property: {
                title: result.property?.title ?? '',
                id: result.property?.id ?? '',
                variant: result.property?.variantName ?? '',
                unit: result.property?.unitNumber ?? '',
            },
            paymentMethod: {
                name: result.paymentMethod?.name ?? '',
                id: result.paymentMethod?.id ?? '',
                phases: result.paymentMethod?.phases ?? 0,
            },
        },
    };
}

export async function POST(request: NextRequest) {
    if (!env.userServiceUrl) {
        return NextResponse.json(
            { success: false, error: 'User service is not configured for this environment' },
            { status: 503 },
        );
    }

    if (!env.propertyServiceUrl) {
        return NextResponse.json(
            { success: false, error: 'Property service is not configured for this environment' },
            { status: 503 },
        );
    }

    const bootstrapSecret = request.headers.get('X-Bootstrap-Secret');
    if (!bootstrapSecret) {
        return NextResponse.json(
            { success: false, error: 'Bootstrap secret is required' },
            { status: 400 },
        );
    }

    try {
        const dispatchRes = await fetch(joinUrl(env.userServiceUrl, '/admin/demo-bootstrap'), {
            method: 'POST',
            headers: {
                'x-bootstrap-secret': bootstrapSecret,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                propertyServiceUrl: env.propertyServiceUrl,
                mortgageServiceUrl: env.mortgageServiceUrl,
                paymentServiceUrl: env.paymentServiceUrl,
            }),
        });

        const dispatchData = await dispatchRes.json().catch(() => ({}));

        if (dispatchRes.status !== 202 || !dispatchData?.jobId) {
            return NextResponse.json(
                {
                    success: false,
                    error: dispatchData?.error || dispatchData?.message || 'Failed to dispatch demo bootstrap job',
                },
                { status: dispatchRes.status || 500 },
            );
        }

        return NextResponse.json(
            {
                success: true,
                status: 'PENDING',
                jobId: dispatchData.jobId,
            },
            { status: 202 },
        );
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        console.error('[Demo Bootstrap] Proxy error:', message);
        return NextResponse.json(
            { success: false, error: `Failed to reach user-service: ${message}` },
            { status: 502 },
        );
    }
}

export async function GET(request: NextRequest) {
    if (!env.userServiceUrl) {
        return NextResponse.json(
            { success: false, error: 'User service is not configured for this environment' },
            { status: 503 },
        );
    }

    const bootstrapSecret = request.headers.get('X-Bootstrap-Secret');
    if (!bootstrapSecret) {
        return NextResponse.json(
            { success: false, error: 'Bootstrap secret is required' },
            { status: 400 },
        );
    }

    const jobId = request.nextUrl.searchParams.get('jobId');
    if (!jobId) {
        return NextResponse.json(
            { success: false, error: 'jobId query parameter is required' },
            { status: 400 },
        );
    }

    try {
        const pollRes = await fetch(joinUrl(env.userServiceUrl, `/admin/demo-bootstrap/${jobId}`), {
            headers: { 'x-bootstrap-secret': bootstrapSecret },
        });

        const pollData = await pollRes.json().catch(() => ({}));

        if (!pollRes.ok) {
            return NextResponse.json(
                {
                    success: false,
                    status: 'FAILED',
                    error: pollData?.error || pollData?.message || `Failed to poll job ${jobId}`,
                },
                { status: pollRes.status || 500 },
            );
        }

        if (pollData?.status === 'COMPLETED') {
            return NextResponse.json({
                ...transformResult(pollData.result),
                status: 'COMPLETED',
                jobId,
            });
        }

        if (pollData?.status === 'FAILED') {
            return NextResponse.json(
                {
                    success: false,
                    status: 'FAILED',
                    jobId,
                    error: pollData?.error || 'Bootstrap job failed on the server',
                },
                { status: 500 },
            );
        }

        return NextResponse.json({
            success: true,
            status: pollData?.status || 'RUNNING',
            jobId,
            steps: pollData?.result?.steps ?? [],
        });
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        console.error('[Demo Bootstrap] Poll proxy error:', message);
        return NextResponse.json(
            { success: false, status: 'FAILED', jobId, error: `Failed to poll user-service: ${message}` },
            { status: 502 },
        );
    }
}
