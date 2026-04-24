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
                        The primary boundary is <strong>tenant isolation plus route-level RBAC</strong>. The platform is designed to let external applications integrate with the FSM engine while preserving strict per-tenant data separation.
                    </p>
                    <p>
                        Current direction: reduce hard dependencies on authorizer-specific middleware assumptions and keep access checks explicit at API boundaries.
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
                        This lets parent applications own their user/property domains while QShelter enforces workflow permissions and state transitions inside each tenant boundary.
                    </p>
                </div>

                <Card>
                    <CardHeader className="pb-2"><CardTitle className="text-base">Typical Request Context</CardTitle></CardHeader>
                    <CardContent>
                        <pre className="text-xs bg-zinc-50 dark:bg-zinc-900 border rounded p-3 overflow-x-auto font-mono text-zinc-700 dark:text-zinc-300">{`{
  tenantId: string,          // required boundary context
  actorId?: string,          // optional integration actor ref
  roles?: string[],          // role hints for RBAC checks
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
                            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">Models with required tenantId — automatic filtering on every query. Includes Application, Property, Organization, Role, Permission, etc.</p>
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

            {/* Path-based RBAC (designed, not yet enforced) */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Path-Based RBAC (Designed)</h2>
                <Card className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950">
                    <CardContent className="pt-4 text-sm text-amber-900 dark:text-amber-200">
                        <strong>Status:</strong> The path-based RBAC model is fully designed and the Prisma schema supports it (Permission, RolePermission models), but enforcement is currently handled by per-route <code className="bg-amber-100 dark:bg-amber-900 px-1 py-0.5 rounded text-xs">requireRole()</code> middleware calls rather than a centralised policy engine.
                    </CardContent>
                </Card>
                <div className="space-y-4 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <p>
                        The <strong>Permission</strong> model supports path + HTTP method authorisation. Each permission specifies an exact path (e.g., <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">/users/:id</code>), a JSON array of methods (<code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">["GET", "PUT"]</code>), and an effect (<code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">ALLOW</code> or <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">DENY</code>). Permissions are linked to roles via <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">RolePermission</code>.
                    </p>
                    <p>
                        <strong>Future:</strong> A centralised policy engine middleware can evaluate these Permission records at request time, replacing per-route <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">requireRole()</code> calls with a single interceptor that matches the request path and method against tenant-scoped policy sets.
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
                                { ep: 'GET /users/:id/default-tenant', purpose: 'Get the user\'s default tenant (used at login) with permissions.' },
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
