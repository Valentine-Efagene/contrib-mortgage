import { ApiResponse, Property, User } from './types';

const WEBHOOK_BASE_URL = 'https://devapi.contribuild.ng';

async function webhookGet<T>(path: string): Promise<ApiResponse<T>> {
    const response = await fetch(`${WEBHOOK_BASE_URL}${path}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        },
    });

    const body = (await response.json()) as T;

    return {
        body,
        status: response.status,
        ok: response.ok,
        message: response.ok ? null : 'Webhook request failed',
        error: response.ok ? undefined : `Webhook returned status ${response.status}`,
    };
}

export async function fetchUserById(userId: number | string): Promise<ApiResponse<User>> {
    // The user response already includes roles; no separate roles call is required.
    return webhookGet<User>(`/auth/users/${userId}`);
}

export async function fetchPropertyById(propertyId: number | string): Promise<ApiResponse<Property>> {
    return webhookGet<Property>(`/property/${propertyId}`);
}
