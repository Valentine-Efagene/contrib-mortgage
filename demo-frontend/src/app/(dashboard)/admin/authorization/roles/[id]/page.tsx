'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { ArrowLeft, Edit, Shield } from 'lucide-react';
import { ProtectedRoute } from '@/components/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useRole, useUpdateRole } from '@/lib/hooks/use-authorization';

function EditRoleDialog({ roleId, currentName, currentDescription, isSystem }: {
	roleId: string;
	currentName: string;
	currentDescription?: string;
	isSystem?: boolean;
}) {
	const updateRole = useUpdateRole();
	const [formOpen, setFormOpen] = useState(false);
	const [formData, setFormData] = useState({
		name: currentName,
		description: currentDescription || '',
	});

	const handleOpenChange = (isOpen: boolean) => {
		setFormOpen(isOpen);
		if (isOpen) {
			setFormData({ name: currentName, description: currentDescription || '' });
		}
	};

	const handleSubmit = async (event: React.FormEvent) => {
		event.preventDefault();
		try {
			await updateRole.mutateAsync({ id: roleId, data: formData });
			toast.success('Role updated successfully');
			setFormOpen(false);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : 'Failed to update role');
		}
	};

	return (
		<Dialog open={formOpen} onOpenChange={handleOpenChange}>
			<DialogTrigger asChild>
				<Button variant="outline" size="sm">
					<Edit className="mr-2 h-4 w-4" />
					Edit Role
				</Button>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Edit Role</DialogTitle>
					<DialogDescription>Update the role name and description.</DialogDescription>
				</DialogHeader>
				<form onSubmit={handleSubmit} className="space-y-4">
					<div>
						<Label htmlFor="roleName">Name *</Label>
						<Input
							id="roleName"
							value={formData.name}
							onChange={(event) => setFormData({ ...formData, name: event.target.value })}
							disabled={isSystem}
							required
						/>
					</div>
					<div>
						<Label htmlFor="roleDescription">Description</Label>
						<Textarea
							id="roleDescription"
							value={formData.description}
							onChange={(event) => setFormData({ ...formData, description: event.target.value })}
							rows={3}
						/>
					</div>
					<DialogFooter>
						<Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
							Cancel
						</Button>
						<Button type="submit" disabled={updateRole.isPending}>
							{updateRole.isPending ? 'Saving...' : 'Save Changes'}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}

function RoleDetailContent({ roleId }: { roleId: string }) {
	const { data: role, isLoading, error } = useRole(roleId);

	if (error) {
		return (
			<div className="py-12 text-center">
				<h2 className="mt-4 text-xl font-semibold">Failed to load role</h2>
				<p className="text-gray-500">{error instanceof Error ? error.message : 'Unknown error'}</p>
				<Link href="/admin/authorization">
					<Button className="mt-4">Back to Authorization</Button>
				</Link>
			</div>
		);
	}

	if (isLoading || !role) {
		return (
			<div className="space-y-6">
				<div className="flex items-center gap-4">
					<Skeleton className="h-10 w-10" />
					<Skeleton className="h-8 w-48" />
				</div>
				<Skeleton className="h-32 w-full" />
				<Skeleton className="h-40 w-full" />
			</div>
		);
	}

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-4">
					<Link href="/admin/authorization">
						<Button variant="ghost" size="icon">
							<ArrowLeft className="h-4 w-4" />
						</Button>
					</Link>
					<div>
						<div className="flex items-center gap-2">
							<Shield className="h-6 w-6 text-primary" />
							<h1 className="text-2xl font-bold tracking-tight">{role.name}</h1>
							{role.isSystem && <Badge variant="outline">System Role</Badge>}
						</div>
						<p className="text-gray-500">{role.description || 'No description'}</p>
					</div>
				</div>
				<EditRoleDialog
					roleId={role.id}
					currentName={role.name}
					currentDescription={role.description}
					isSystem={role.isSystem}
				/>
			</div>

			<Card>
				<CardHeader>
					<CardTitle className="text-lg">Role Information</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-2 gap-4 md:grid-cols-4">
						<div>
							<p className="text-sm text-gray-500">Status</p>
							<Badge variant={role.isActive ? 'default' : 'secondary'}>
								{role.isActive ? 'Active' : 'Inactive'}
							</Badge>
						</div>
						<div>
							<p className="text-sm text-gray-500">Type</p>
							<Badge variant={role.isSystem ? 'outline' : 'secondary'}>
								{role.isSystem ? 'System' : 'Custom'}
							</Badge>
						</div>
						<div>
							<p className="text-sm text-gray-500">Users</p>
							<p className="font-medium">{role._count?.memberships || 0}</p>
						</div>
						<div>
							<p className="text-sm text-gray-500">Permissions</p>
							<p className="font-medium text-gray-500">Managed externally</p>
						</div>
					</div>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle className="text-lg">Integration-Managed Access</CardTitle>
					<CardDescription>
						Low-level permission assignment for roles has been retired from this application. Effective entitlements are supplied by the parent platform and webhook payloads.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="rounded-lg border bg-muted/30 p-4 text-sm text-muted-foreground">
						This page still lets you edit role metadata, but permission tables and role-permission mappings are no longer the source of truth for access control.
					</div>
				</CardContent>
			</Card>
		</div>
	);
}

export default function RoleDetailPage({ params }: { params: Promise<{ id: string }> }) {
	const { id } = use(params);

	return (
		<ProtectedRoute>
			<RoleDetailContent roleId={id} />
		</ProtectedRoute>
	);
}