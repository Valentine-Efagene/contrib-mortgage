import { NextRequest, NextResponse } from 'next/server';
import { decodeJwt } from 'jose';
import type { JwtPayload } from '@/lib/auth/types';
import { extractTokenEnvelope, getAuthProviderName, getAuthProviderUrl } from '@/lib/auth/provider';

const COOKIE_NAME = 'qshelter_access_token';
const REFRESH_COOKIE_NAME = 'qshelter_refresh_token';

export async function POST(request: NextRequest) {
  try {
    const loginUrl = getAuthProviderUrl('login');

    if (!loginUrl) {
      return NextResponse.json(
        { success: false, message: 'Authentication provider is not configured for this environment' },
        { status: 503 }
      );
    }

    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Call backend login endpoint
    const response = await fetch(loginUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    const tokenEnvelope = extractTokenEnvelope(data);

    if (!response.ok || !tokenEnvelope) {
      return NextResponse.json(
        { success: false, message: data.error?.message || `Login failed via ${getAuthProviderName()}` },
        { status: response.status }
      );
    }

    const { accessToken, refreshToken, expiresIn } = tokenEnvelope;

    // Decode JWT to get user info
    const payload = decodeJwt(accessToken) as unknown as JwtPayload;

    // Create response with user session
    const res = NextResponse.json({
      success: true,
      user: {
        userId: payload.sub,
        email: payload.email,
        roles: payload.roles,
        tenantId: payload.tenantId,
        expiresAt: payload.exp * 1000,
      },
    });

    // Set httpOnly cookies
    res.cookies.set(COOKIE_NAME, accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: expiresIn, // 15 minutes
    });

    if (refreshToken) {
      res.cookies.set(REFRESH_COOKIE_NAME, refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7, // 7 days
      });
    }

    return res;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
