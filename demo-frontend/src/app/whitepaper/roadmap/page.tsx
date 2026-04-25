import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

const PHASES = [
    {
        phase: 'Phase 1: Foundation',
        status: 'In Progress',
        badgeColor: 'text-amber-700 border-amber-300 bg-amber-50',
        features: [
            { id: 1, name: 'Transactional Outbox', status: 'planned', description: 'Database outbox pattern for reliable event publishing. Dispatcher polls outbox table, publishes to SNS, marks as sent. Retry with exponential backoff, dead-letter queue for poison messages, correlation IDs for tracing.' },
            { id: 2, name: 'Idempotent SQS Consumers', status: 'planned', description: 'Deduplication layer for SQS message processing. Idempotency key storage (MySQL table), TTL-based cleanup, poison message detection and quarantine.' },
            { id: 3, name: 'E-Signature & Document Generation', status: 'priority', description: 'Presigned S3 upload (done). PDF assembly pipeline: Handlebars templates → HTML → PDF via Puppeteer/wkhtmltopdf. Document types: Provisional Offer Letter (auto-generated after KYC), Final Offer Letter (after payment). E-sign flow with audit trail.' },
            { id: 4, name: 'Document Templates', status: 'planned', description: 'Admin-managed Handlebars templates with merge fields ({{buyerName}}, {{propertyAddress}}, {{amount}}). Versioning — each template has a version number, applications reference the version used at generation time.' },
        ],
    },
    {
        phase: 'Phase 2: Underwriting',
        status: 'Planned',
        badgeColor: 'text-zinc-500 border-zinc-300 bg-zinc-50',
        features: [
            { id: 5, name: 'Automated Underwriting System (AUS)', status: 'planned', description: 'Rules engine for mortgage eligibility. Scoring based on income, expenses, credit history, employment. Debt-to-income ratio calculation. Auto-approve/reject thresholds with manual escalation for edge cases.' },
            { id: 6, name: 'Credit Bureau Integration', status: 'planned', description: 'Soft pull (pre-qualification, no impact on score) and hard pull (formal application). Bureau response mapping to internal credit model. Nigerian credit bureaus: CRC, FirstCentral, CreditRegistry.' },
            { id: 7, name: 'Pricing & Rate Engine', status: 'planned', description: 'Real-time mortgage pricing based on risk profile, LTV ratio, term. Rate locks with expiry. Investor overlay rules for secondary market pricing.' },
        ],
    },
    {
        phase: 'Phase 3: Loan Origination',
        status: 'Planned',
        badgeColor: 'text-zinc-500 border-zinc-300 bg-zinc-50',
        features: [
            { id: 8, name: 'Full LOS Features', status: 'planned', description: 'Application checklists (dynamic per payment method), task assignment to specific users/roles, pipeline state management (lead → application → processing → underwriting → closing), SLA tracking per phase.' },
            { id: 9, name: 'Title & Insurance Integration', status: 'planned', description: 'Title search ordering and tracking. Property insurance quoting. Certificates attached to loan file. Integration with Nigerian title registries.' },
        ],
    },
    {
        phase: 'Phase 4: Servicing',
        status: 'Partially Complete',
        badgeColor: 'text-blue-700 border-blue-300 bg-blue-50',
        features: [
            { id: 10, name: 'Loan Servicing Module', status: 'partial', description: 'Payment posting (done — auto-allocation). Amortization schedule generation (planned). Escrow management (planned). Monthly statements (planned). Payment method change flow (done — PaymentMethodChangeRequest model, Jan 2026).' },
            { id: 11, name: 'Payments & PCI Compliance', status: 'planned', description: 'Payment gateway integration (Paystack, Flutterwave). Card tokenization for recurring payments. Reconciliation engine for matching bank records. Refund processing linked to ApplicationRefund model.' },
        ],
    },
    {
        phase: 'Phase 5: Secondary Market',
        status: 'Planned',
        badgeColor: 'text-zinc-500 border-zinc-300 bg-zinc-50',
        features: [
            { id: 12, name: 'Investor Delivery Pipeline', status: 'planned', description: 'Investor mapping — which loans match which investor criteria. Loan packaging for securitization. Delivery to secondary market systems. Reporting and compliance for investors.' },
        ],
    },
    {
        phase: 'Phase 6: Hardening',
        status: 'Planned',
        badgeColor: 'text-zinc-500 border-zinc-300 bg-zinc-50',
        features: [
            { id: 13, name: 'Observability & Distributed Tracing', status: 'planned', description: 'Correlation IDs across services (via SNS message attributes). Structured logging (JSON). CloudWatch dashboards per service. X-Ray or OpenTelemetry tracing. Alerting on error rates, latency, DLQ depth.' },
            { id: 14, name: 'Schema & Event Governance', status: 'planned', description: 'Event schema registry (versioned JSON schemas for SNS/SQS messages). CI validation — breaking schema changes fail the build. Backward-compatible evolution rules.' },
            { id: 15, name: 'Compliance & QC Automation', status: 'planned', description: 'Regulatory checks (Nigerian mortgage rules, CBN guidelines). Automated QC rules run on application submission. Audit trail for every state change (ApplicationEvent model exists, needs richer metadata).' },
        ],
    },
    {
        phase: 'Phase 7: Customer Experience',
        status: 'Planned',
        badgeColor: 'text-zinc-500 border-zinc-300 bg-zinc-50',
        features: [
            { id: 16, name: 'Mobile & Customer Portal', status: 'planned', description: 'Application status dashboard. Document upload from mobile camera. In-app signing. Payment reminders and history. Push notifications (DeviceEndpoint model exists).' },
        ],
    },
    {
        phase: 'Phase 8: Scale',
        status: 'Planned',
        badgeColor: 'text-zinc-500 border-zinc-300 bg-zinc-50',
        features: [
            { id: 17, name: 'Vendor Connector Framework', status: 'planned', description: 'Pluggable adapters for external services (credit bureaus, payment gateways, title registries). Mock adapters for development and testing. Configuration-driven vendor selection per tenant.' },
            { id: 18, name: 'Reporting & Analytics', status: 'planned', description: 'Pipeline KPIs (conversion rate, time-to-close, phase durations). Risk reports (DTI distribution, default rates). Dashboards for admin, mortgage_ops, finance roles.' },
            { id: 19, name: 'Scalability & HA Infrastructure', status: 'planned', description: 'Multi-region deployment. Aurora read replicas. Lambda concurrency management. SQS reserved concurrency for critical consumers. CloudFront for API caching.' },
            { id: 20, name: 'Security & IAM', status: 'planned', description: 'SSO integration (SAML/OIDC). Stronger parent-integration trust boundaries, external role assertions, and explicit workflow-level enforcement. Secret rotation automation. End-to-end encryption for PII. WAF rules for API Gateway.' },
        ],
    },
];

function getStatusBadge(status: string) {
    switch (status) {
        case 'priority':
            return <Badge className="bg-red-100 text-red-700 border-red-300 dark:bg-red-950 dark:text-red-400 text-xs">Priority</Badge>;
        case 'partial':
            return <Badge className="bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-950 dark:text-blue-400 text-xs">Partial</Badge>;
        case 'planned':
            return <Badge variant="outline" className="text-xs">Planned</Badge>;
        default:
            return <Badge variant="outline" className="text-xs">{status}</Badge>;
    }
}

export default function RoadmapPage() {
    return (
        <article className="space-y-10">
            <header className="space-y-3">
                <Badge variant="outline" className="text-emerald-700 border-emerald-300 bg-emerald-50">Section 8</Badge>
                <h1 className="text-3xl font-bold tracking-tight">Roadmap</h1>
                <p className="text-lg text-zinc-500 max-w-2xl">
                    Eight phases from foundation infrastructure through scale — 20 planned features taking QShelter from MVP to production-grade loan origination platform.
                </p>
            </header>

            <Separator />

            {/* What's already built */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">What&apos;s Already Built</h2>
                <p className="text-[15px] text-zinc-600 dark:text-zinc-400">
                    Before looking at the roadmap, here&apos;s what&apos;s already live and tested end-to-end:
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                    {[
                        'Multi-tenant user management with federated accounts and RBAC',
                        'Organisation management (6 types, multi-type, members, invitations)',
                        'Property management (hierarchical: property → variant → unit)',
                        'Configurable payment methods (composable phase templates)',
                        'Questionnaire plans with scoring and conditional logic',
                        'Documentation plans with sequential approval stages and autoApprove flag',
                        'Payment plans with installment scheduling and wallet auto-allocation',
                        'Gate plans for manual approval phases',
                        'Event-driven inter-service communication (SNS/SQS)',
                        'Full MREIF 10/90 mortgage flow (5 phases, 32-step Playwright test)',
                        'Full installment purchase flow (4 phases, API-level test)',
                        'Unit locking on phase completion with superseding',
                        'Property transfer with progress preservation',
                        'Contract termination with refund tracking',
                        'Organisation onboarding and payment method qualification',
                        'CDK infrastructure for AWS staging + LocalStack local dev',
                    ].map((item) => (
                        <div key={item} className="flex gap-2 text-sm">
                            <span className="text-emerald-500 mt-0.5 shrink-0">✓</span>
                            <span className="text-zinc-600 dark:text-zinc-400">{item}</span>
                        </div>
                    ))}
                </div>
            </section>

            <Separator />

            {/* Roadmap phases */}
            <section className="space-y-8">
                <h2 className="text-2xl font-semibold">Feature Roadmap</h2>
                {PHASES.map((phase) => (
                    <div key={phase.phase} className="space-y-4">
                        <div className="flex items-center gap-3">
                            <h3 className="text-lg font-semibold">{phase.phase}</h3>
                            <Badge variant="outline" className={phase.badgeColor}>{phase.status}</Badge>
                        </div>
                        <div className="space-y-3">
                            {phase.features.map((feature) => (
                                <Card key={feature.id}>
                                    <CardHeader className="pb-2">
                                        <CardTitle className="flex items-center gap-2 text-base">
                                            <span className="text-zinc-400 font-mono text-sm">#{feature.id}</span>
                                            {feature.name}
                                            {getStatusBadge(feature.status)}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-sm text-zinc-600 dark:text-zinc-400">{feature.description}</p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                ))}
            </section>

            <Separator />

            {/* Summary */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Summary</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                        { label: 'Total Features', value: '20' },
                        { label: 'Planned', value: '17' },
                        { label: 'Partial', value: '1' },
                        { label: 'Priority', value: '1' },
                    ].map((stat) => (
                        <Card key={stat.label} className="text-center">
                            <CardContent className="pt-6">
                                <div className="text-3xl font-bold text-emerald-600">{stat.value}</div>
                                <div className="text-sm text-zinc-500 mt-1">{stat.label}</div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </section>
        </article>
    );
}
