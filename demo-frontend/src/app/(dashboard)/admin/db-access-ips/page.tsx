'use client';

import { ProtectedRoute } from '@/components/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

function AdminDbAccessIpsContent() {
    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Database Access IP Allowlist</CardTitle>
                    <CardDescription>This surface has been retired from the demo app.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">
                        DB security group allowlist management was previously served via legacy admin endpoints.
                        Manage DB access through infrastructure scripts and AWS tooling.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}

export default function AdminDbAccessIpsPage() {
    return (
        <ProtectedRoute roles={['admin']}>
            <AdminDbAccessIpsContent />
        </ProtectedRoute>
    );
}
