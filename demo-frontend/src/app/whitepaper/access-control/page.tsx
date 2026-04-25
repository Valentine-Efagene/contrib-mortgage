import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

export default function AccessControlPage() {
    return (
        <article className="space-y-10">
            <header className="space-y-3">
                <Badge variant="outline" className="text-emerald-700 border-emerald-300 bg-emerald-50">Section 7</Badge>
                <h1 className="text-3xl font-bold tracking-tight">Access Control</h1>
                <p className="text-lg text-zinc-500 max-w-2xl">
                    Tenant isolation, federated users, and RBAC enforcement boundaries for external-FSM integrations.
                </p>
            </header>

            <Separator />

            {/* Current model */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Current Access Boundary Architecture</h2>
                <div className="space-y-4 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <p>
                        The primary boundary is <strong>tenant isolation plus explicit workflow access checks</strong>. The platform is designed to let external applications integrate with the FSM engine while preserving strict per-tenant data separation.
                    </p>
                    <p>
                        Current direction: reduce hard dependencies on authorizer-specific middleware assumptions, accept role context from parent integrations, and keep access checks explicit at API boundaries and workflow objects.
                    </p>
                </div>
                <Card className="border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950">
                    <CardContent className="pt-4">
                        <h3 className="font-semibold text-sm mb-3 text-emerald-800 dark:text-emerald-300">Request Flow (Boundary View)</h3>
                        <div className="flex flex-wrap items-center gap-2 text-sm font-mono text-emerald-700 dark:text-emerald-400">
                            <span className="bg-white dark:bg-zinc-900 border rounded px-2 py-1">Client</span>
                            <span>→</span>
                            <span className="bg-white dark:bg-zinc-900 border rounded px-2 py-1">API Gateway</span>
                            <span>→</span>
                            <span className="bg-white dark:bg-zinc-900 border rounded px-2 py-1">Lambda</span>
                            <span>→</span>
                            <span className="bg-white dark:bg-zinc-900 border rounded px-2 py-1">Tenant context resolution</span>
                            <span>→</span>
                            <span className="bg-white dark:bg-zinc-900 border rounded px-2 py-1">RBAC + API-level checks</span>
                        </div>
                    </CardContent>
                </Card>
            </section>

            <Separator />

            {/* Integration context details */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Integration Context Handling</h2>
                <div className="space-y-4 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <p>
                        Integrations provide enough request context for tenant and actor resolution. The system can accept bearer-token based identity and integration headers in local/test flows, but the core architectural requirement is tenant-scoped enforcement at the API layer.
                    </p>
                    <p>
                        This lets parent applications own their user and property domains while QShelter enforces tenant boundaries, workflow state transitions, and application-level visibility inside each tenant.
                    </p>
                </div>

                <Card>
                    <CardHeader className="pb-2"><CardTitle className="text-base">Typical Request Context</CardTitle></CardHeader>
                    <CardContent>
                        <pre className="text-xs bg-zinc-50 dark:bg-zinc-900 border rounded p-3 overflow-x-auto font-mono text-zinc-700 dark:text-zinc-300">{`{
  tenantId: string,          // required boundary context
  actorId?: string,          // optional integration actor ref
    roles?: string[],          // parent-provided role assertions
  source: "token" | "header" | "integration"
}`}</pre>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2"><CardTitle className="text-base">Context Priority Chain</CardTitle></CardHeader>
                    <CardContent className="text-sm text-zinc-600 dark:text-zinc-400 space-y-2">
                        <p><strong>1. Explicit tenant context</strong> — requests must resolve a tenant boundary before business logic runs.</p>
                        <p><strong>2. Identity context</strong> — bearer token and/or integration headers provide actor and role hints.</p>
                        <p><strong>3. Route policies</strong> — handlers apply tenant and role checks based on endpoint requirements.</p>
                    </CardContent>
                </Card>
            </section>

            <Separator />

            {/* Role helpers */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Role-Based Access Helpers (Current)</h2>
                <div className="overflow-x-auto rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-48">Helper</TableHead>
                                <TableHead>Purpose</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {[
                                { helper: 'requireRole(roles[])', purpose: 'Express middleware — returns 403 if user lacks any of the specified roles. Used on route definitions: router.get("/admin", requireRole(["admin"]), handler)' },
                                { helper: 'requireAdmin', purpose: 'Shorthand for requireRole(ADMIN_ROLES) for admin-level routes.' },
                                { helper: 'isAdmin(roles)', purpose: 'Boolean check — returns true if the user\'s roles include any admin role. Used in conditional logic within handlers.' },
                                { helper: 'hasAnyRole(userRoles, required)', purpose: 'Low-level boolean check — true if any userRole appears in required array.' },
                            ].map((row) => (
                                <TableRow key={row.helper}>
                                    <TableCell className="font-mono text-sm">{row.helper}</TableCell>
                                    <TableCell className="text-sm text-zinc-600 dark:text-zinc-400">{row.purpose}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </section>

            <Separator />

            {/* Multi-tenancy model */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Multi-Tenancy Model</h2>
                <div className="space-y-4 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <p>All data is isolated by <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">tenantId</code>. The <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">createTenantPrisma()</code> wrapper from <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">shared/common/src/prisma/tenant.ts</code> automatically injects <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">WHERE tenantId = ?</code> into every query for models listed in <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">TENANT_SCOPED_MODELS</code>.</p>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                    <Card>
                        <CardContent className="pt-4">
                            <div className="font-medium text-sm text-emerald-700 dark:text-emerald-400">TENANT_SCOPED_MODELS</div>
                            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">Models with required tenantId — automatic filtering on every query. Includes Application, Property, Organization, and other tenant-owned workflow records.</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-4">
                            <div className="font-medium text-sm text-emerald-700 dark:text-emerald-400">OPTIONAL_TENANT_MODELS</div>
                            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">Models with optional tenantId — global templates (tenantId = null) and tenant-specific overrides. No automatic filtering.</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-4">
                            <div className="font-medium text-sm text-emerald-700 dark:text-emerald-400">Non-Tenant Models</div>
                            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">User is explicitly NOT tenant-scoped — users exist across tenants via TenantMembership. One email = one user globally.</p>
                        </CardContent>
                    </Card>
                </div>
            </section>

            <Separator />

            {/* Current authorization direction */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Current Authorization Direction</h2>
                <Card className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950">
                    <CardContent className="pt-4 text-sm text-amber-900 dark:text-amber-200">
                        <strong>Status:</strong> The active runtime model is <strong>parent-managed roles plus tenant-scoped workflow checks</strong>. Legacy path-based policy tables may still exist in the schema, but they are being retired and are not the source of truth for runtime authorization.
                    </CardContent>
                </Card>
                <div className="space-y-4 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <p>
                        Parent systems resolve identity and provide role context. QShelter then applies those roles to explicit business checks such as tenant membership, organisation affiliation, and whether an actor can view or mutate a given application phase.
                    </p>
                    <p>
                        This keeps the FSM engine decoupled from upstream domain ownership. Parent applications stay responsible for user lifecycle and coarse access decisions; QShelter stays responsible for tenant isolation and workflow-specific enforcement.
                    </p>
                </div>
            </section>

            <Separator />

            {/* Tenant switching */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Tenant Switching</h2>
                <div className="space-y-4 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <p>
                        A federated user can belong to multiple tenants with different roles. The <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">POST /auth/switch-tenant</code> endpoint issues a new JWT scoped to the target tenant without requiring re-authentication.
                    </p>
                </div>
                <div className="overflow-x-auto rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-56">Endpoint</TableHead>
                                <TableHead>Purpose</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {[
                                { ep: 'POST /auth/switch-tenant', purpose: 'Issue new JWT for a different tenant context. Requires valid current JWT. Returns new access + refresh tokens.' },
                                { ep: 'GET /users/:id/tenants', purpose: 'List all tenants the user belongs to, with role in each.' },
                                { ep: 'GET /users/:id/default-tenant', purpose: 'Get the user\'s default tenant for login and tenant context resolution.' },
                                { ep: 'PUT /users/:id/default-tenant/:tid', purpose: 'Change which tenant is the default for login.' },
                                { ep: 'POST /tenants/:tid/members', purpose: 'Add a user to a tenant with a specific role.' },
                                { ep: 'PUT /tenants/:tid/members/:uid', purpose: 'Update a member\'s role within a tenant.' },
                                { ep: 'DELETE /tenants/:tid/members/:uid', purpose: 'Remove a user from a tenant.' },
                            ].map((row) => (
                                <TableRow key={row.ep}>
                                    <TableCell className="font-mono text-xs">{row.ep}</TableCell>
                                    <TableCell className="text-sm text-zinc-600 dark:text-zinc-400">{row.purpose}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </section>

            <Separator />

            {/* Authorization tests */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Authorization Test Coverage</h2>
                <div className="space-y-4 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <p>The E2E tests validate these access control boundaries:</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                    {[
                        { test: 'Unauthenticated access', detail: 'Requests without Bearer token return 400/401/403 depending on the endpoint.' },
                        { test: 'Role enforcement', detail: 'Customer (user role) cannot access admin endpoints like /payment-plans, /payment-methods, /documentation-plans.' },
                        { test: 'Cross-tenant isolation', detail: 'Tenant B\'s admin cannot see Tenant A\'s applications, properties, or organisations.' },
                        { test: 'Ownership verification', detail: 'Only the applicant (buyer) can view their own application. Other users get 403.' },
                    ].map((item) => (
                        <Card key={item.test}>
                            <CardContent className="pt-4">
                                <div className="font-medium text-sm">{item.test}</div>
                                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">{item.detail}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </section>
        </article>
    );
}
