import { NextRequest, NextResponse } from 'next/server';
import { COOKIE_NAME } from '@/lib/auth/session';
import { getAuthProviderName, getAuthProviderUrl } from '@/lib/auth/provider';

export async function GET(request: NextRequest) {
    try {
        const profileUrl = getAuthProviderUrl('profile');

        if (!profileUrl) {
            return NextResponse.json(
                {
                    success: false,
                    error: {
                        code: 'SERVICE_NOT_CONFIGURED',
                        message: 'Profile provider is not configured for this environment',
                    },
                },
                { status: 503 }
            );
        }

        const accessToken = request.cookies.get(COOKIE_NAME)?.value;
        const headers: HeadersInit = {
            'Content-Type': 'application/json',
        };

        if (accessToken) {
            headers.Authorization = `Bearer ${accessToken}`;
        }

        const response = await fetch(profileUrl, { headers });
        const payload = await response.json();

        if (!response.ok) {
            return NextResponse.json(
                {
                    success: false,
                    error: {
                        code: 'PROFILE_FETCH_FAILED',
                        message: payload?.error?.message || `Failed to load profile from ${getAuthProviderName()}`,
                    },
                },
                { status: response.status || 502 }
            );
        }

        const data = payload?.data ?? payload?.body ?? payload;

        return NextResponse.json({ success: true, data });
    } catch (error) {
        console.error('Profile fetch error:', error);
        return NextResponse.json(
            {
                success: false,
                error: {
                    code: 'PROFILE_FETCH_FAILED',
                    message: 'Failed to load profile',
                },
            },
            { status: 500 }
        );
    }
}
