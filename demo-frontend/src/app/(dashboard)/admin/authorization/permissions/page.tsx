'use client';

import Link from 'next/link';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { ProtectedRoute } from '@/components/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

function RetiredPermissionsPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/admin/authorization">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Permissions</h1>
                    <p className="text-muted-foreground">This surface has been retired.</p>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <ShieldAlert className="h-5 w-5" />
                        Permissions Are No Longer Managed Here
                    </CardTitle>
                    <CardDescription>
                        User-service permission tables and role-permission mapping endpoints are being retired. Effective access now comes from parent integrations and webhook payloads.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Link href="/admin/authorization">
                        <Button>Back to Roles</Button>
                    </Link>
                </CardContent>
            </Card>
        </div>
    );
}

export default function PermissionsPage() {
    return (
        <ProtectedRoute roles={['admin']}>
            <RetiredPermissionsPage />
        </ProtectedRoute>
    );
}
