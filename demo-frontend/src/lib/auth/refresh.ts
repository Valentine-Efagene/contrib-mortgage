'use client';

let refreshPromise: Promise<boolean> | null = null;

export class AuthenticationError extends Error {
    status: number;

    constructor(message: string = 'Authentication failed', status: number = 401) {
        super(message);
        this.name = 'AuthenticationError';
        this.status = status;
    }
}

export class ApiError extends Error {
    status: number;

    constructor(message: string = 'API request failed', status: number) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
    }
}

export async function refreshTokenSingleton(): Promise<boolean> {
    if (refreshPromise) {
        return refreshPromise;
    }

    refreshPromise = performRefresh();

    try {
        return await refreshPromise;
    } finally {
        refreshPromise = null;
    }
}

async function performRefresh(): Promise<boolean> {
    try {
        const response = await fetch('/api/auth/refresh', {
            method: 'POST',
            credentials: 'include',
        });

        if (response.ok) {
            return true;
        }

        if (response.status === 401 && typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('session-expired'));
        }

        return false;
    } catch (error) {
        console.error('Token refresh failed:', error);
        return false;
    }
}

export function isAuthenticationError(error: unknown): error is AuthenticationError {
    return (
        error instanceof AuthenticationError ||
        (error instanceof Error &&
            'status' in error &&
            (error as AuthenticationError).status === 401)
    );
}