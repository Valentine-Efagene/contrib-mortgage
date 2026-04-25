'use client';

import { ProtectedRoute } from '@/components/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

function AdminUsersContent() {
    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>User Administration</CardTitle>
                    <CardDescription>This surface has been retired in lean mode.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">
                        User lifecycle, verification, and role assignment are managed by the parent application.
                        This demo no longer mutates users directly.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}

export default function UsersPage() {
    return (
        <ProtectedRoute roles={['admin']}>
            <AdminUsersContent />
        </ProtectedRoute>
    );
}
