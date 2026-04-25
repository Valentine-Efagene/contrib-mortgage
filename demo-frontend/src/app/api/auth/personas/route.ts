import { NextRequest, NextResponse } from 'next/server';
import { extractPersonaEnvelope, getAuthProviderName, getAuthProviderUrl } from '@/lib/auth/provider';
import { COOKIE_NAME } from '@/lib/auth/session';

export async function GET(request: NextRequest) {
    try {
        const personasUrl = getAuthProviderUrl('personas');

        if (!personasUrl) {
            return NextResponse.json(
                {
                    success: false,
                    error: {
                        code: 'SERVICE_NOT_CONFIGURED',
                        message: 'Persona provider is not configured for this environment',
                    },
                },
                { status: 503 }
            );
        }

        const accessToken = request.cookies.get(COOKIE_NAME)?.value;
        const headers: HeadersInit = {};

        if (accessToken) {
            headers.Authorization = `Bearer ${accessToken}`;
        }

        const upstreamUrl = new URL(personasUrl);
        const incomingParams = request.nextUrl.searchParams;

        if (!incomingParams.has('limit')) {
            upstreamUrl.searchParams.set('limit', '50');
        }

        incomingParams.forEach((value, key) => {
            upstreamUrl.searchParams.set(key, value);
        });

        const response = await fetch(upstreamUrl.toString(), { headers });
        const data = await response.json();
        const personas = extractPersonaEnvelope(data);

        if (!response.ok || !personas) {
            return NextResponse.json(
                {
                    success: false,
                    error: {
                        code: 'PERSONA_FETCH_FAILED',
                        message: data.error?.message || `Failed to load personas from ${getAuthProviderName()}`,
                    },
                },
                { status: response.status || 502 }
            );
        }

        return NextResponse.json({ success: true, data: personas });
    } catch (error) {
        console.error('Persona fetch error:', error);
        return NextResponse.json(
            {
                success: false,
                error: {
                    code: 'PERSONA_FETCH_FAILED',
                    message: 'Failed to load personas',
                },
            },
            { status: 500 }
        );
    }
}