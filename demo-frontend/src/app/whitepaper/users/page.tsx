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

const ACTORS = [
    { name: 'Adaeze', role: 'admin', email: 'adaeze@mailsac.com', org: 'QShelter Real Estate', orgType: 'PLATFORM', description: 'Operations manager — bootstraps the tenant, configures payment methods, creates organisations, reviews documents, manages the entire pipeline.' },
    { name: 'Yinka', role: 'mortgage_ops', email: 'yinka@mailsac.com', org: 'QShelter Real Estate', orgType: 'PLATFORM', description: 'Mortgage operations — manages applications, reviews questionnaire phases, handles escalations and phase reopens.' },
    { name: 'Nneka', role: 'agent', email: 'nneka@mailsac.com', org: 'Lekki Gardens', orgType: 'DEVELOPER', description: 'Developer sales agent — creates properties, variants, and units; uploads sales offer documents; manages developer-side listings.' },
    { name: 'Eniola', role: 'lender_ops', email: 'eniola@mailsac.com', org: 'Access Bank PLC', orgType: 'BANK', description: 'Loan officer — uploads preapproval and mortgage offer letters; reviews bank-stage documents; manages lender-side workflows.' },
    { name: 'Emeka', role: 'user (customer)', email: 'emeka@mailsac.com', org: '—', orgType: '—', description: 'First-time homebuyer — browses properties, submits applications, answers prequalification questionnaires, uploads KYC documents, makes payments.' },
    { name: 'Amara', role: 'user (customer)', email: 'amara@mailsac.com', org: '—', orgType: '—', description: 'Young professional — buys via installment plan (no bank involvement), same document and questionnaire flow but with quarterly payments.' },
    { name: 'Tunde', role: 'legal', email: 'tunde@mailsac.com', org: 'Ade & Co Solicitors', orgType: 'LEGAL', description: 'Legal officer — reviews compliance documents, uploads final offer letters, handles contract termination workflows.' },
];

const ROLES = [
    { name: 'admin', assigned: 'Adaeze', description: 'Full administrative access to all resources, all tenants. Can bootstrap, configure payment methods, manage organisations and roles.' },
    { name: 'user', assigned: 'Emeka, Amara', description: 'Default role for all new accounts. Property browsing, own application management, profile updates. Every authenticated user has this.' },
    { name: 'mortgage_ops', assigned: 'Yinka', description: 'Manage mortgage applications, review questionnaire phases, handle phase transitions, payments reconciliation.' },
    { name: 'finance', assigned: '(uncast)', description: 'Payment oversight, refund processing, financial reporting. Scoped to payment-service and reporting endpoints.' },
    { name: 'legal', assigned: 'Tunde', description: 'Document compliance, contract termination review, legal document upload (final offer letters).' },
    { name: 'agent', assigned: 'Nneka', description: 'Property management — create/edit properties, variants, units, media. Upload sales-related documents. Developer-side operations.' },
    { name: 'lender_ops', assigned: 'Eniola', description: 'Lender-side operations — upload preapproval/offer letters, review bank-stage documents, manage mortgage documentation.' },
];

const ORG_TYPES = [
    { code: 'PLATFORM', description: 'The tenant\'s own operating company. Marked with isPlatformOrg: true. Exactly one per tenant.', example: 'QShelter Real Estate' },
    { code: 'BANK', description: 'Financial institutions that provide mortgage financing and preapprovals.', example: 'Access Bank PLC' },
    { code: 'DEVELOPER', description: 'Property developers who build and sell real estate.', example: 'Lekki Gardens Development Company' },
    { code: 'LEGAL', description: 'Law firms handling conveyancing, compliance, and contracts.', example: 'Ade & Co Solicitors' },
    { code: 'INSURER', description: 'Insurance companies providing property or mortgage insurance.', example: 'AIICO Insurance' },
    { code: 'GOVERNMENT', description: 'Government agencies involved in land registry and approvals.', example: 'Lagos Land Registry' },
];

export default function UsersPage() {
    return (
        <article className="space-y-10">
            <header className="space-y-3">
                <Badge variant="outline" className="text-emerald-700 border-emerald-300 bg-emerald-50">Section 2</Badge>
                <h1 className="text-3xl font-bold tracking-tight">Users &amp; Personas</h1>
                <p className="text-lg text-zinc-500 max-w-2xl">
                    Named actors, system roles, and organisation types — the people and entities that interact inside QShelter.
                </p>
            </header>

            <Separator />

            {/* Actors */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Named Actors</h2>
                <p className="text-[15px] text-zinc-600 dark:text-zinc-400">
                    All scenarios, E2E tests, and Postman examples use these named actors. They are the canonical reference for demo data — names, emails, and roles are consistent across the entire codebase.
                </p>
                <div className="space-y-4">
                    {ACTORS.map((actor) => (
                        <Card key={actor.email}>
                            <CardHeader className="pb-2">
                                <CardTitle className="flex items-center gap-2 text-base">
                                    {actor.name}
                                    <Badge variant="secondary" className="text-xs font-mono">{actor.role}</Badge>
                                    {actor.orgType !== '—' && (
                                        <Badge variant="outline" className="text-xs">{actor.orgType}</Badge>
                                    )}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                                <p>{actor.description}</p>
                                <p className="text-xs font-mono text-zinc-400">{actor.email}{actor.org !== '—' ? ` · ${actor.org}` : ''}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </section>

            <Separator />

            {/* System Roles */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">System Roles</h2>
                <p className="text-[15px] text-zinc-600 dark:text-zinc-400">
                    Roles define <strong>what a person can do</strong>, independent of which organisation they belong to. They are seeded automatically at tenant bootstrap. New users get the <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">user</code> role by default; additional roles are assigned by admins via <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">TenantMembership</code>.
                </p>
                <div className="overflow-x-auto rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-36">Role</TableHead>
                                <TableHead className="w-32">Assigned To</TableHead>
                                <TableHead>Description</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {ROLES.map((role) => (
                                <TableRow key={role.name}>
                                    <TableCell className="font-mono text-sm">{role.name}</TableCell>
                                    <TableCell className="text-sm">{role.assigned}</TableCell>
                                    <TableCell className="text-sm text-zinc-600 dark:text-zinc-400">{role.description}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
                <Card className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950">
                    <CardContent className="pt-4 text-sm text-amber-900 dark:text-amber-200">
                        <strong>Key principle:</strong> Roles ≠ Organisation Types. &quot;DEVELOPER&quot; is an org type (what the company <em>is</em>); &quot;agent&quot; is a role (what the person <em>does</em>). A staff member at Lekki Gardens (DEVELOPER org) has the <code className="bg-amber-100 dark:bg-amber-900 px-1 py-0.5 rounded text-xs">agent</code> role. A loan officer at Access Bank (BANK org) has the <code className="bg-amber-100 dark:bg-amber-900 px-1 py-0.5 rounded text-xs">lender_ops</code> role.
                    </CardContent>
                </Card>
            </section>

            <Separator />

            {/* Organisation Types */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Organisation Types</h2>
                <p className="text-[15px] text-zinc-600 dark:text-zinc-400">
                    Organisation types are a <strong>dynamic lookup table</strong> (the <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">OrganizationType</code> model), tenant-scoped. Organisations can have <strong>multiple types</strong> via the many-to-many <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">OrganizationTypeAssignment</code> table — for example, QShelter can be both PLATFORM and DEVELOPER. System types are seeded at bootstrap.
                </p>
                <div className="overflow-x-auto rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-36">Code</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead className="w-48">Example</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {ORG_TYPES.map((orgType) => (
                                <TableRow key={orgType.code}>
                                    <TableCell className="font-mono text-sm">{orgType.code}</TableCell>
                                    <TableCell className="text-sm text-zinc-600 dark:text-zinc-400">{orgType.description}</TableCell>
                                    <TableCell className="text-sm">{orgType.example}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </section>

            <Separator />

            {/* User Federation */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">User Federation &amp; Multi-Tenancy</h2>
                <div className="space-y-4 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <p>
                        The <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">User</code> model is <strong>not</strong> tenant-scoped — a single email address maps to one user record. Users join tenants via <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">TenantMembership</code>, which carries:
                    </p>
                    <ul className="list-disc pl-6 space-y-1">
                        <li><code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">roleId</code> — which role the user holds in this tenant</li>
                        <li><code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">isDefault</code> — whether this is the user&apos;s default tenant (used at login)</li>
                        <li>Unique constraint on <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">[userId, tenantId]</code></li>
                    </ul>
                    <p>
                        At login, the user receives a JWT scoped to their default tenant. The <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">POST /auth/switch-tenant</code> endpoint issues a new JWT for a different tenant without re-authentication.
                    </p>
                    <p>
                        This means Adaeze can be <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">admin</code> in Tenant A and <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">user</code> in Tenant B — same email, same password, different tenant-scoped access.
                    </p>
                </div>
            </section>
        </article>
    );
}
