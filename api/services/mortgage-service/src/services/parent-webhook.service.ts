export interface ParentUser {
    id: string;
    email: string;
    fullName?: string;
    status: 'ACTIVE' | 'INACTIVE';
    roles?: string[];
    organizationIds?: string[];
}

interface ParentWebhookServiceConfig {
    mode: 'mock' | 'live';
    baseUrl?: string;
    timeoutMs: number;
    authToken?: string;
}

class ParentWebhookService {
    private readonly config: ParentWebhookServiceConfig;

    constructor() {
        const mode = (process.env.PARENT_WEBHOOK_MODE || 'mock').toLowerCase() === 'live' ? 'live' : 'mock';
        const timeoutMs = Number(process.env.PARENT_WEBHOOK_TIMEOUT_MS || 5000);

        this.config = {
            mode,
            baseUrl: process.env.PARENT_WEBHOOK_BASE_URL,
            timeoutMs: Number.isFinite(timeoutMs) ? timeoutMs : 5000,
            authToken: process.env.PARENT_WEBHOOK_AUTH_TOKEN,
        };
    }

    async getUserById(userId: string): Promise<ParentUser | null> {
        if (this.config.mode === 'mock') {
            return this.getMockUserById(userId);
        }

        return this.getLiveUserById(userId);
    }

    async getRolesByUserId(userId: string, fallbackRoles: string[] = []): Promise<string[]> {
        const parentUser = await this.getUserById(userId);
        if (!parentUser || !parentUser.roles || parentUser.roles.length === 0) {
            return fallbackRoles;
        }

        return parentUser.roles;
    }

    private getMockUserById(userId: string): ParentUser | null {
        const normalized = userId.trim();

        // Simple toggles to test unhappy paths without changing code.
        if (normalized.length === 0 || normalized.startsWith('missing-')) {
            return null;
        }

        if (normalized.startsWith('inactive-')) {
            return {
                id: normalized,
                email: `${normalized}@mock.parent.local`,
                fullName: 'Inactive Parent User',
                status: 'INACTIVE',
                roles: ['user'],
                organizationIds: [],
            };
        }

        return {
            id: normalized,
            email: `${normalized}@mock.parent.local`,
            fullName: 'Mock Parent User',
            status: 'ACTIVE',
            roles: normalized.startsWith('admin-') ? ['admin'] : ['user'],
            organizationIds: ['org-mock-1'],
        };
    }

    private async getLiveUserById(userId: string): Promise<ParentUser | null> {
        if (!this.config.baseUrl) {
            throw new Error('PARENT_WEBHOOK_BASE_URL is required when PARENT_WEBHOOK_MODE=live');
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.config.timeoutMs);

        try {
            const headers: Record<string, string> = {
                'Content-Type': 'application/json',
            };

            if (this.config.authToken) {
                headers.Authorization = `Bearer ${this.config.authToken}`;
            }

            const response = await fetch(`${this.config.baseUrl}/users/${encodeURIComponent(userId)}`, {
                method: 'GET',
                headers,
                signal: controller.signal,
            });

            if (response.status === 404) {
                return null;
            }

            if (!response.ok) {
                throw new Error(`Parent webhook failed (${response.status} ${response.statusText})`);
            }

            const payload = (await response.json()) as ParentUser;
            return payload;
        } finally {
            clearTimeout(timeoutId);
        }
    }
}

export const parentWebhookService = new ParentWebhookService();
