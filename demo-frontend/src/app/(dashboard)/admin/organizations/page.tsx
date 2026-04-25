'use client';

import { ProtectedRoute } from '@/components/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

function AdminOrganizationsContent() {
    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Organizations</CardTitle>
                    <CardDescription>This surface has been retired from the demo app.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">
                        Organization and staff management previously relied on legacy auth-backed endpoints.
                        In the parent-authoritative model, this workflow must be provided by parent integrations.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}

export default function OrganizationsPage() {
    return (
        <ProtectedRoute roles={['admin']}>
            <AdminOrganizationsContent />
        </ProtectedRoute>
    );
}
