import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userApi } from '@/lib/api/client';

const STATIC_ROLE_NAMES = [
    'user',
    'admin',
    'sales',
    'support',
    'finance',
    'legal',
    'project_manager',
    'mortgage_operator',
] as const;

const READ_ONLY_ROLE_ERROR = 'Roles are managed by the parent app and are read-only here.';

// ============================================================================
// Types
// ============================================================================

export interface Role {
    id: string;
    name: string;
    description?: string;
    tenantId?: string;
    isSystem?: boolean;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    _count?: {
        memberships: number;
    };
}

export interface CreateRoleInput {
    name: string;
    description?: string;
    tenantId?: string;
    isSystem?: boolean;
}

export interface UpdateRoleInput {
    name?: string;
    description?: string;
    isActive?: boolean;
}

export interface TenantMembership {
    id: string;
    userId: string;
    tenantId: string;
    roleId: string;
    isActive: boolean;
    isDefault: boolean;
    createdAt: string;
    updatedAt: string;
    user?: {
        id: string;
        email: string;
        firstName?: string;
        lastName?: string;
    };
    role?: Role;
}

// ============================================================================
// Query Keys
// ============================================================================

export const authorizationKeys = {
    all: ['authorization'] as const,
    roles: () => [...authorizationKeys.all, 'roles'] as const,
    rolesList: (tenantId?: string) => [...authorizationKeys.roles(), 'list', tenantId] as const,
    role: (id: string) => [...authorizationKeys.roles(), id] as const,
    memberships: () => [...authorizationKeys.all, 'memberships'] as const,
    membershipsList: (tenantId?: string) => [...authorizationKeys.memberships(), 'list', tenantId] as const,
};

// ============================================================================
// Roles Hooks
// ============================================================================

export function useRoles(tenantId?: string) {
    return useQuery({
        queryKey: authorizationKeys.rolesList(tenantId),
        queryFn: async () => {
            const now = new Date().toISOString();
            return STATIC_ROLE_NAMES.map((name) => ({
                id: name,
                name,
                description: `Parent-managed role: ${name}`,
                tenantId,
                isSystem: true,
                isActive: true,
                createdAt: now,
                updatedAt: now,
                _count: { memberships: 0 },
            } satisfies Role));
        },
    });
}

export function useRole(id: string) {
    return useQuery({
        queryKey: authorizationKeys.role(id),
        queryFn: async () => {
            const roles = STATIC_ROLE_NAMES;
            const roleName = roles.find((name) => name === id);
            if (!roleName) {
                throw new Error('Role not found');
            }
            const now = new Date().toISOString();
            return {
                id: roleName,
                name: roleName,
                description: `Parent-managed role: ${roleName}`,
                isSystem: true,
                isActive: true,
                createdAt: now,
                updatedAt: now,
                _count: { memberships: 0 },
            } satisfies Role;
        },
        enabled: !!id,
    });
}

export function useCreateRole() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (_data: CreateRoleInput) => {
            throw new Error(READ_ONLY_ROLE_ERROR);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: authorizationKeys.roles() });
        },
    });
}

export function useUpdateRole() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (_args: { id: string; data: UpdateRoleInput }) => {
            throw new Error(READ_ONLY_ROLE_ERROR);
        },
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: authorizationKeys.roles() });
            queryClient.invalidateQueries({ queryKey: authorizationKeys.role(id) });
        },
    });
}

export function useDeleteRole() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (_id: string) => {
            throw new Error(READ_ONLY_ROLE_ERROR);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: authorizationKeys.roles() });
        },
    });
}

// ============================================================================
// Tenant Membership Hooks
// ============================================================================

export function useTenantMemberships(tenantId?: string) {
    return useQuery({
        queryKey: authorizationKeys.membershipsList(tenantId),
        queryFn: async () => {
            const params = tenantId ? `?tenantId=${tenantId}` : '';
            const response = await userApi.get<TenantMembership[]>(`/tenant-memberships${params}`);
            if (!response.success) {
                throw new Error(response.error?.message || 'Failed to fetch memberships');
            }
            return response.data;
        },
    });
}

export function useAssignUserRole() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: { userId: string; tenantId: string; roleId: string }) => {
            const response = await userApi.post<TenantMembership>('/tenant-memberships', data);
            if (!response.success) {
                throw new Error(response.error?.message || 'Failed to assign role');
            }
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: authorizationKeys.memberships() });
        },
    });
}

export function useUpdateUserRole() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ membershipId, roleId }: { membershipId: string; roleId: string }) => {
            const response = await userApi.put<TenantMembership>(`/tenant-memberships/${membershipId}`, { roleId });
            if (!response.success) {
                throw new Error(response.error?.message || 'Failed to update role');
            }
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: authorizationKeys.memberships() });
        },
    });
}
