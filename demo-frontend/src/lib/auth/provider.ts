import 'server-only';

import { env } from '@/lib/env';
import { joinUrl } from '@/lib/url';

type AuthProviderEndpoint = 'login' | 'refresh' | 'personas' | 'profile';

const DEFAULT_PARENT_AUTH_BASE_URL = 'https://devapi.contribuild.ng';
const parentAuthBaseUrl = (process.env.PARENT_AUTH_BASE_URL?.trim() || DEFAULT_PARENT_AUTH_BASE_URL);

const parentAuthPaths: Record<AuthProviderEndpoint, string> = {
    login: process.env.PARENT_AUTH_LOGIN_PATH?.trim() || '/auth/login',
    refresh: process.env.PARENT_AUTH_REFRESH_PATH?.trim() || '/auth/refresh',
    personas: process.env.PARENT_AUTH_PERSONAS_PATH?.trim() || '/auth/users',
    profile: process.env.PARENT_AUTH_PROFILE_PATH?.trim() || '/profile',
};

const fallbackUserServicePaths: Record<AuthProviderEndpoint, string> = {
    login: '/auth/login',
    refresh: '/auth/refresh',
    personas: '/users?limit=50',
    profile: '/profile',
};

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function normalizeMeta(meta: unknown, total: number) {
    if (!isRecord(meta)) {
        return { total, page: 1, limit: total, totalPages: total > 0 ? 1 : 0 };
    }

    return {
        total: typeof meta.total === 'number' ? meta.total : total,
        page: typeof meta.page === 'number' ? meta.page : 1,
        limit: typeof meta.limit === 'number' ? meta.limit : total,
        totalPages: typeof meta.totalPages === 'number' ? meta.totalPages : total > 0 ? 1 : 0,
    };
}

function unwrapPayload(data: unknown): unknown {
    if (isRecord(data) && 'data' in data) {
        return data.data;
    }
    if (isRecord(data) && 'body' in data) {
        return data.body;
    }
    return data;
}

export function getAuthProviderName() {
    return parentAuthBaseUrl ? 'parent auth provider (contribuild)' : 'user service';
}

export function getAuthProviderUrl(endpoint: AuthProviderEndpoint): string | null {
    if (parentAuthBaseUrl) {
        return joinUrl(parentAuthBaseUrl, parentAuthPaths[endpoint]);
    }

    if (!env.userServiceUrl) {
        return null;
    }

    return joinUrl(env.userServiceUrl, fallbackUserServicePaths[endpoint]);
}

export function extractTokenEnvelope(data: unknown) {
    const payload = unwrapPayload(data);
    if (!isRecord(payload)) {
        return null;
    }

    const accessToken =
        typeof payload.accessToken === 'string'
            ? payload.accessToken
            : typeof payload.token === 'string'
                ? payload.token
                : null;

    if (!accessToken) {
        return null;
    }

    return {
        accessToken,
        refreshToken:
            typeof payload.refreshToken === 'string'
                ? payload.refreshToken
                : typeof payload.token === 'string'
                    ? payload.token
                    : undefined,
        expiresIn: typeof payload.expiresIn === 'number' ? payload.expiresIn : undefined,
    };
}

export function extractPersonaEnvelope(data: unknown) {
    const payload = unwrapPayload(data);

    if (Array.isArray(payload)) {
        return {
            data: payload,
            meta: normalizeMeta(undefined, payload.length),
        };
    }

    if (!isRecord(payload)) {
        return null;
    }

    if (Array.isArray(payload.data)) {
        return {
            data: payload.data,
            meta: normalizeMeta(payload.meta ?? payload.pagination, payload.data.length),
        };
    }

    if (Array.isArray(payload.users)) {
        return {
            data: payload.users,
            meta: normalizeMeta(payload.meta ?? payload.pagination, payload.users.length),
        };
    }

    return null;
}