import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

export default function VisionPage() {
    return (
        <article className="space-y-10">
            <header className="space-y-3">
                <Badge variant="outline" className="text-emerald-700 border-emerald-300 bg-emerald-50">Section 1</Badge>
                <h1 className="text-3xl font-bold tracking-tight">Vision &amp; Problem Statement</h1>
                <p className="text-lg text-zinc-500 max-w-2xl">
                    The market gap QShelter fills, the problem it solves, and the value it delivers to every stakeholder in Nigerian real estate.
                </p>
            </header>

            <Separator />

            {/* Problem */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">The Problem</h2>
                <div className="space-y-4 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <p>
                        Property acquisition in Nigeria is fragmented, opaque, and high-friction. A typical mortgage or installment purchase touches <strong>five or more independent parties</strong> — platform operator, bank, developer, legal counsel, and insurer — each with its own document requirements, review timelines, and approval workflows. The customer is left shuttling paper between them.
                    </p>
                    <p>
                        There is no single system of record. Applications stall because a bank is waiting for a document the developer hasn&apos;t uploaded. Payments are tracked in spreadsheets. Handoffs between organisations rely on email. Buyers have no visibility into where their application stands.
                    </p>
                    <p>
                        For <strong>platform operators</strong>, the cost of managing this manually limits scale. Each new developer partnership or bank integration multiplies coordination overhead. There is no way to offer configurable purchase products (mortgage, installment, outright sale) without building bespoke workflows each time.
                    </p>
                </div>
            </section>

            {/* Vision */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">The Vision</h2>
                <div className="space-y-4 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <p>
                        QShelter is a <strong>multi-tenant orchestration layer</strong> for the entire property acquisition journey. It brings every party — platform, bank, developer, legal, insurer, government — into a single system with a shared view of truth.
                    </p>
                    <p>
                        An <strong>admin</strong> configures a &quot;payment method&quot; — a reusable journey template composed of ordered phases (questionnaires, document collection, payment schedules, gate approvals). They can build a 5-phase MREIF 10/90 mortgage or a 4-phase installment plan without writing code. Each phase can reference plan templates (questionnaire plans, documentation plans, payment plans) that define the exact requirements.
                    </p>
                    <p>
                        When a <strong>customer</strong> applies, the system creates a living application that progresses through each phase — collecting answers, routing documents to the right reviewers at the right stage, processing payments, and firing events that advance the workflow automatically.
                    </p>
                    <p>
                        <strong>Inter-service events</strong> (SNS → SQS) mean that when a payment clears, the mortgage service is notified automatically and activates the next phase — no polling, no manual triggers. Every state change is an auditable domain event.
                    </p>
                </div>
            </section>

            <Separator />

            {/* Value by stakeholder */}
            <section className="space-y-6">
                <h2 className="text-2xl font-semibold">Value by Stakeholder</h2>
                <div className="grid gap-4 md:grid-cols-2">
                    {[
                        {
                            title: 'Platform Operators',
                            points: [
                                'Configure purchase products (mortgage, installment, outright) without code changes',
                                'Onboard new banks, developers, and legal partners via the organisation enrollment flow',
                                'Full visibility into pipeline — every application, every phase, every document status',
                                'Multi-tenant isolation lets you white-label for multiple real estate companies',
                            ],
                        },
                        {
                            title: 'Banks & Lenders',
                            points: [
                                'Structured document handoffs — upload preapproval/offer letters at the right phase',
                                'Auto-approval via autoApprove flag — documents that don\'t need review are approved on upload',
                                'Clear SLA tracking per approval stage with configurable hours',
                                'Dedicated lender_ops access path with scoped workflow actions',
                            ],
                        },
                        {
                            title: 'Developers & Agents',
                            points: [
                                'Self-service property + variant + unit creation with media and amenities',
                                'Sales offer upload flows tied to specific applications',
                                'Configurable unit locking — admin chooses which phase completion reserves the unit',
                                'Organisation-scoped view of all applications for their properties',
                            ],
                        },
                        {
                            title: 'Customers',
                            points: [
                                'Single dashboard showing application progress across all phases',
                                'Wallet-based payments with auto-allocation to installments',
                                'Document upload with real-time review status (approved, rejected, changes requested)',
                                'Transparent prequalification with instant scoring feedback',
                            ],
                        },
                    ].map((stakeholder) => (
                        <Card key={stakeholder.title}>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-base">{stakeholder.title}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
                                    {stakeholder.points.map((point, i) => (
                                        <li key={i} className="flex gap-2">
                                            <span className="text-emerald-500 mt-0.5 shrink-0">•</span>
                                            {point}
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </section>

            <Separator />

            {/* Target Market */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Target Market</h2>
                <div className="space-y-4 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <p>
                        <strong>Geography:</strong> Nigeria, starting with Lagos (Lekki, Victoria Island, Ikoyi). The platform is currency-aware (₦ NGN throughout) and uses Nigerian regulatory concepts.
                    </p>
                    <p>
                        <strong>Property types:</strong> Residential apartments, primarily new-build estates from developers. The variant system supports multiple unit types per property (e.g., 2-bed, 3-bed, penthouse) with independent pricing, media, and amenities.
                    </p>
                    <p>
                        <strong>Purchase models:</strong> Mortgage (bank-financed, long-term), installment (developer-financed, 4–12 quarterly payments), and outright sale. All three are configured as &quot;payment methods&quot; — composable phase templates — not hard-coded flows.
                    </p>
                    <p>
                        <strong>Tenant profile:</strong> Real estate companies, proptech startups, or financial institutions who want to offer a branded property purchase experience. Each tenant gets a fully isolated data partition with its own organisations, roles, and workflows.
                    </p>
                </div>
            </section>

            <Separator />

            {/* Design principles */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Design Principles</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                    {[
                        { principle: 'Configuration over code', detail: 'Purchase products, document requirements, approval stages, and payment schedules are all admin-configurable — not hard-coded per-tenant.' },
                        { principle: 'Event-driven progression', detail: 'Phase transitions fire SNS events consumed by SQS queues. Payment completion activates the next documentation phase without polling or cron jobs.' },
                        { principle: 'Serverless-first', detail: 'Lambda functions with 512 MB memory, API Gateway HTTP API v2, Aurora Serverless v2 that scales to 0 ACU. Monthly cost ~$90 for dev.' },
                        { principle: 'Tenant isolation', detail: 'Every query is scoped by tenantId via Prisma middleware. Users are federated — the same person can hold different roles in different tenants.' },
                        { principle: 'No backward compatibility', detail: 'Active development — old code is deleted, not deprecated. Tests are updated, not preserved for legacy models.' },
                        { principle: 'Scenario-driven development', detail: 'Features start as named-actor scenarios (Adaeze, Emeka, Chidi) in docs, then become E2E tests, then become code.' },
                    ].map((item) => (
                        <Card key={item.principle}>
                            <CardContent className="pt-4">
                                <div className="font-medium text-sm text-emerald-700 dark:text-emerald-400">{item.principle}</div>
                                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">{item.detail}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </section>
        </article>
    );
}
