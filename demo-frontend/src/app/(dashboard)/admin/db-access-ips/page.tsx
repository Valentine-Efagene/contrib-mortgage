'use client';

import { useMemo, useState } from 'react';
import { ProtectedRoute } from '@/components/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

interface DbAccessResponse {
    stage: string;
    securityGroupId: string;
    port: number;
    cidrs: string[];
}

function useDbAccessIps(stage: string) {
    return useQuery<DbAccessResponse>({
        queryKey: ['admin', 'db-access-ips', stage],
        queryFn: async () => {
            const res = await fetch(`/api/proxy/user/admin/db-access-ips?stage=${encodeURIComponent(stage)}`, {
                credentials: 'include',
            });

            const json = await res.json();
            if (!res.ok || !json.success) {
                throw new Error(json.error?.message || json.error || 'Failed to load DB access IPs');
            }
            return json.data;
        },
    });
}

function AdminDbAccessIpsContent() {
    const queryClient = useQueryClient();
    const [stage, setStage] = useState('staging');
    const [replaceText, setReplaceText] = useState('');

    const { data, isLoading, error, refetch } = useDbAccessIps(stage);

    const currentCidrs = data?.cidrs || [];

    const replaceMutation = useMutation({
        mutationFn: async (cidrs: string[]) => {
            const res = await fetch(`/api/proxy/user/admin/db-access-ips/replace?stage=${encodeURIComponent(stage)}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ cidrs }),
            });
            const json = await res.json();
            if (!res.ok || !json.success) {
                throw new Error(json.error?.message || json.error || 'Failed to replace allowlist');
            }
            return json.data as DbAccessResponse;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'db-access-ips', stage] });
            toast.success('IP allowlist replaced');
        },
        onError: (err: Error) => {
            toast.error(err.message);
        },
    });

    const removeMutation = useMutation({
        mutationFn: async (cidr: string) => {
            const res = await fetch(`/api/proxy/user/admin/db-access-ips?stage=${encodeURIComponent(stage)}`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ cidr }),
            });
            const json = await res.json();
            if (!res.ok || !json.success) {
                throw new Error(json.error?.message || json.error || 'Failed to remove CIDR');
            }
            return json.data as DbAccessResponse;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'db-access-ips', stage] });
            toast.success('CIDR removed');
        },
        onError: (err: Error) => {
            toast.error(err.message);
        },
    });

    const parsedReplaceCidrs = useMemo(() => {
        return Array.from(
            new Set(
                replaceText
                    .split('\n')
                    .map((line) => line.trim())
                    .filter((line) => line.length > 0)
            )
        );
    }, [replaceText]);

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Database Access IP Allowlist</CardTitle>
                    <CardDescription>
                        View and manage RDS port 3306 CIDR allowlist entries for a stage.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-3 sm:grid-cols-[220px_auto] sm:items-end">
                        <div className="space-y-2">
                            <Label htmlFor="stage">Stage</Label>
                            <Input
                                id="stage"
                                value={stage}
                                onChange={(e) => setStage(e.target.value)}
                                placeholder="staging"
                            />
                        </div>
                        <div>
                            <Button variant="outline" onClick={() => refetch()} disabled={isLoading}>
                                Refresh
                            </Button>
                        </div>
                    </div>

                    {data && (
                        <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                            <Badge variant="outline">SG: {data.securityGroupId}</Badge>
                            <Badge variant="outline">Port: {data.port}</Badge>
                            <Badge variant="outline">CIDRs: {data.cidrs.length}</Badge>
                        </div>
                    )}

                    {error && (
                        <p className="text-sm text-red-600">{(error as Error).message}</p>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Current Allowed CIDRs</CardTitle>
                    <CardDescription>
                        Remove individual CIDRs without affecting other entries.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <p className="text-sm text-muted-foreground">Loading...</p>
                    ) : currentCidrs.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No CIDRs currently allowlisted.</p>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>CIDR</TableHead>
                                    <TableHead className="w-[120px]">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {currentCidrs.map((cidr) => (
                                    <TableRow key={cidr}>
                                        <TableCell>{cidr}</TableCell>
                                        <TableCell>
                                            <Button
                                                variant="destructive"
                                                size="sm"
                                                onClick={() => removeMutation.mutate(cidr)}
                                                disabled={removeMutation.isPending}
                                            >
                                                Remove
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Replace Allowlist</CardTitle>
                    <CardDescription>
                        Replace all current CIDRs with this exact list (one CIDR per line).
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                    <Textarea
                        value={replaceText}
                        onChange={(e) => setReplaceText(e.target.value)}
                        rows={8}
                        placeholder={'102.88.54.61/32\n102.88.54.252/32'}
                    />
                    <p className="text-xs text-muted-foreground">
                        Parsed entries: {parsedReplaceCidrs.length}
                    </p>
                    <Button
                        onClick={() => replaceMutation.mutate(parsedReplaceCidrs)}
                        disabled={replaceMutation.isPending}
                    >
                        Replace Allowlist
                    </Button>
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
