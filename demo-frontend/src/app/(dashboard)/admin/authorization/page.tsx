'use client';

import { Shield, Check, X } from 'lucide-react';
import { ProtectedRoute } from '@/components/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useTenant } from '@/lib/hooks/use-tenant';
import {
    useRoles,
    Role,
} from '@/lib/hooks/use-authorization';

function RolesTable({ tenantId }: { tenantId?: string }) {
    const { data: roles, isLoading, error } = useRoles(tenantId);

    if (error) {
        return <div className="text-red-500">Error loading roles: {error.message}</div>;
    }

    if (isLoading) {
        return (
            <div className="space-y-2">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
            </div>
        );
    }

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Role Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Users</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {(roles || []).length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={6} className="py-8 text-center text-gray-500">
                            No roles found. Create one to get started.
                        </TableCell>
                    </TableRow>
                ) : (
                    (roles || []).map((role) => (
                        <TableRow key={role.id}>
                            <TableCell className="font-medium">
                                <div className="flex items-center gap-2">
                                    <Shield className="h-4 w-4 text-gray-400" />
                                    {role.name}
                                </div>
                            </TableCell>
                            <TableCell className="text-gray-500">{role.description || '-'}</TableCell>
                            <TableCell>
                                {role.isSystem ? <Badge variant="secondary">System</Badge> : <Badge variant="outline">Custom</Badge>}
                            </TableCell>
                            <TableCell>
                                <Badge variant="outline">{role._count?.memberships || 0} users</Badge>
                            </TableCell>
                            <TableCell>
                                <Badge
                                    variant={role.isActive ? 'default' : 'secondary'}
                                >
                                    {role.isActive ? <Check className="mr-1 h-3 w-3" /> : <X className="mr-1 h-3 w-3" />}
                                    {role.isActive ? 'Active' : 'Inactive'}
                                </Badge>
                            </TableCell>
                            <TableCell>
                                <Badge variant="outline" className="text-xs">Parent Managed</Badge>
                            </TableCell>
                        </TableRow>
                    ))
                )}
            </TableBody>
        </Table>
    );
}

function AuthorizationContent() {
    const { tenantId, isLoading: tenantLoading } = useTenant();
    const { data: roles } = useRoles(tenantId ?? undefined);

    if (tenantLoading) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-64 w-full" />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Authorization</h1>
                <p className="mt-1 text-gray-500">
                    Manage local role records. Runtime entitlements now come from parent integrations and webhook payloads.
                </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-500">Total Roles</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{roles?.length || 0}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-500">System Roles</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-blue-600">{roles?.filter((role) => role.isSystem).length || 0}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-500">Custom Roles</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">{roles?.filter((role) => !role.isSystem).length || 0}</div>
                    </CardContent>
                </Card>
            </div>

            <Card className="border-blue-200 bg-blue-50">
                <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                        <Shield className="mt-0.5 h-5 w-5 text-blue-600" />
                        <div>
                            <h3 className="font-medium text-blue-900">How Access Works Now</h3>
                            <p className="mt-1 text-sm text-blue-700">
                                Role metadata remains useful for tenant workflows and UI grouping, but low-level permission tables are being retired. Parent systems now provide the effective access context and role payloads used by this platform.
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Roles</CardTitle>
                        <CardDescription>
                            Parent app defines role capabilities. This catalog is read-only and used for visibility within QShelter.
                        </CardDescription>
                    </div>
                </CardHeader>
                <CardContent>
                    <RolesTable tenantId={tenantId ?? undefined} />
                </CardContent>
            </Card>
        </div>
    );
}

export default function AuthorizationPage() {
    return (
        <ProtectedRoute roles={['admin']}>
            <AuthorizationContent />
        </ProtectedRoute>
    );
}
