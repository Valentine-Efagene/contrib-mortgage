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

const PHASES = [
    {
        order: 1,
        name: 'Prequalification',
        category: 'QUESTIONNAIRE',
        type: 'PRE_APPROVAL',
        description: 'Customer answers 6 eligibility questions. System scores answers using configurable rules.',
        details: [
            'applicant_age — NUMBER, min 18/max 59. Scoring: ≤55 → 100, >55 → 0. Weight: 1',
            'mortgage_type — SELECT (SINGLE/JOINT). Weight: 0 (used for conditional doc logic, not scoring)',
            'employment_status — SELECT (EMPLOYED → 100, SELF_EMPLOYED → 80). Weight: 1',
            'monthly_income — CURRENCY, ≥₦500,000 → 100. Weight: 1',
            'monthly_expenses — CURRENCY. Weight: 0 (informational)',
            'desired_term_years — NUMBER, min 5/max 30, ≥5 → 100. Weight: 1',
        ],
        scoring: 'Strategy: MIN_ALL — all weighted questions must pass. Passing score: 100. Auto-decision: disabled (admin manually approves).',
    },
    {
        order: 2,
        name: 'Sales Offer',
        category: 'DOCUMENTATION',
        type: 'VERIFICATION',
        description: 'Developer uploads a sales offer letter for the customer\'s unit.',
        details: [
            'Single document: SALES_OFFER (uploadedBy: DEVELOPER, autoApprove: true)',
            'Approval stage: DEVELOPER org type',
            'Auto-approved on upload — document definition has autoApprove: true',
            'Phase completes as soon as the document is approved',
        ],
        scoring: null,
    },
    {
        order: 3,
        name: 'Preapproval Documentation',
        category: 'DOCUMENTATION',
        type: 'KYC',
        description: 'Two-stage document review: platform reviews customer docs, then bank reviews lender docs.',
        details: [
            'Stage 1 — QShelter Staff Review (PLATFORM, SLA: 24h, waitForAllDocuments: true, onRejection: CASCADE_BACK):',
            '  • ID_CARD — government-issued ID (uploadedBy: CUSTOMER)',
            '  • SPOUSE_ID — spouse ID, conditional on mortgage_type=JOINT (uploadedBy: CUSTOMER)',
            '  • BANK_STATEMENT — 6-month bank statements (uploadedBy: CUSTOMER)',
            '  • EMPLOYMENT_LETTER — employment confirmation (uploadedBy: CUSTOMER)',
            'Stage 2 — Bank Review (BANK, SLA: 48h, autoTransition: true, waitForAllDocuments: true):',
            '  • PREAPPROVAL_LETTER — preapproval from bank (uploadedBy: LENDER, autoApprove: true)',
            'All Stage 1 documents must be approved before Stage 2 activates (autoTransition: false on Stage 1)',
        ],
        scoring: null,
    },
    {
        order: 4,
        name: '10% Downpayment',
        category: 'PAYMENT',
        type: 'DOWNPAYMENT',
        description: 'Customer pays 10% of property price as a single lump-sum payment.',
        details: [
            'Amount: 10% of unit price (₦7.5M for ₦75M property)',
            'Frequency: ONE_TIME',
            'Flow: customer credits wallet → auto-allocation to installment → installment PAID → payment phase COMPLETED',
            'Event chain: PAYMENT_PHASE_COMPLETED published to SNS payments topic → SQS mortgage-events queue → mortgage-service activates next phase',
            'This is the event-driven handoff — no polling or manual trigger needed',
        ],
        scoring: null,
    },
    {
        order: 5,
        name: 'Mortgage Offer',
        category: 'DOCUMENTATION',
        type: 'VERIFICATION',
        description: 'Lender uploads the final mortgage offer letter. Application completes.',
        details: [
            'Single document: MORTGAGE_OFFER (uploadedBy: LENDER, autoApprove: true)',
            'Approval stage: BANK org type',
            'Auto-approved on upload — document definition has autoApprove: true',
            'Phase completion → Application status: COMPLETED',
        ],
        scoring: null,
    },
];

const EVENT_FLOW = [
    { step: '1', actor: 'Customer', action: 'Credits wallet with ₦7.5M', system: 'payment-service: creates Transaction, updates Wallet balance' },
    { step: '2', actor: 'System', action: 'Auto-allocation triggers', system: 'payment-service: finds oldest unpaid PaymentInstallment, creates ApplicationPayment, marks installment PAID' },
    { step: '3', actor: 'System', action: 'Payment phase completed', system: 'payment-service: publishes PAYMENT_PHASE_COMPLETED to SNS payments topic' },
    { step: '4', actor: 'System', action: 'Event fan-out', system: 'SNS → SQS mortgage-events queue (filter: eventType = PAYMENT_PHASE_COMPLETED)' },
    { step: '5', actor: 'System', action: 'Mortgage service consumes event', system: 'mortgage-service: SQS handler receives event, activates Phase 5 (Mortgage Offer), notifies parties' },
    { step: '6', actor: 'Eniola (lender)', action: 'Uploads mortgage offer letter', system: 'documents-service: presigned S3 URL → mortgage-service: auto-approved (autoApprove: true), phase complete, application COMPLETED' },
];

export default function MortgageFlowPage() {
    return (
        <article className="space-y-10">
            <header className="space-y-3">
                <Badge variant="outline" className="text-emerald-700 border-emerald-300 bg-emerald-50">Section 4</Badge>
                <h1 className="text-3xl font-bold tracking-tight">Mortgage Flow — MREIF 10/90</h1>
                <p className="text-lg text-zinc-500 max-w-2xl">
                    The canonical 5-phase mortgage journey: 10% downpayment, 90% bank-financed. This is the primary flow tested end-to-end in both API tests and the 32-step Playwright test.
                </p>
            </header>

            <Separator />

            {/* Scenario context */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Scenario Context</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                    <Card>
                        <CardHeader className="pb-2"><CardTitle className="text-base">Property</CardTitle></CardHeader>
                        <CardContent className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                            <p><strong>Sunrise Heights Estate</strong> (Playwright) / <strong>Lekki Gardens Estate</strong> (API test)</p>
                            <p>Unit A-201 · 3-Bedroom Luxury Apartment · 150 sqm</p>
                            <p>₦75,000,000 (Playwright) / ₦85,000,000 (API)</p>
                            <p>Category: SALE · Type: APARTMENT</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2"><CardTitle className="text-base">Parties</CardTitle></CardHeader>
                        <CardContent className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                            <p><strong>Customer:</strong> Emeka (Playwright) / Chidi (API)</p>
                            <p><strong>Admin:</strong> Adaeze · <strong>Mortgage Ops:</strong> Yinka</p>
                            <p><strong>Agent:</strong> Nneka (Lekki Gardens / DEVELOPER)</p>
                            <p><strong>Lender:</strong> Eniola (Access Bank / BANK)</p>
                        </CardContent>
                    </Card>
                </div>
            </section>

            <Separator />

            {/* Phases */}
            <section className="space-y-6">
                <h2 className="text-2xl font-semibold">The Five Phases</h2>
                {PHASES.map((phase) => (
                    <Card key={phase.order} className="overflow-hidden">
                        <CardHeader className="bg-zinc-50 dark:bg-zinc-900 pb-3">
                            <CardTitle className="flex items-center gap-3 text-base">
                                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-white text-xs font-bold">
                                    {phase.order}
                                </span>
                                {phase.name}
                                <Badge variant="outline" className="text-xs font-mono">{phase.category}</Badge>
                                <Badge variant="secondary" className="text-xs font-mono">{phase.type}</Badge>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4 space-y-3">
                            <p className="text-sm text-zinc-700 dark:text-zinc-300">{phase.description}</p>
                            <ul className="space-y-1 text-sm text-zinc-600 dark:text-zinc-400">
                                {phase.details.map((detail, i) => (
                                    <li key={i} className={detail.startsWith('  •') ? 'ml-4' : ''}>
                                        {detail.startsWith('  •') ? detail : `• ${detail}`}
                                    </li>
                                ))}
                            </ul>
                            {phase.scoring && (
                                <div className="text-sm text-zinc-500 dark:text-zinc-400 border-t pt-3 mt-3">
                                    <strong>Scoring:</strong> {phase.scoring}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                ))}
            </section>

            <Separator />

            {/* Event-driven payment flow */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Event-Driven Payment → Phase Transition</h2>
                <p className="text-[15px] text-zinc-600 dark:text-zinc-400">
                    The downpayment phase (Phase 4) demonstrates the core architectural pattern: payment completion triggers an SNS event that is consumed by the mortgage service via SQS, automatically activating the next phase.
                </p>
                <div className="overflow-x-auto rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-12">#</TableHead>
                                <TableHead className="w-28">Actor</TableHead>
                                <TableHead>Action</TableHead>
                                <TableHead>System Effect</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {EVENT_FLOW.map((row) => (
                                <TableRow key={row.step}>
                                    <TableCell className="font-mono text-sm">{row.step}</TableCell>
                                    <TableCell className="text-sm font-medium">{row.actor}</TableCell>
                                    <TableCell className="text-sm">{row.action}</TableCell>
                                    <TableCell className="text-sm text-zinc-600 dark:text-zinc-400 font-mono text-xs">{row.system}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </section>

            <Separator />

            {/* Promotions & Adjustments */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Promotions &amp; Adjustments in This Flow</h2>
                <p className="text-[15px] text-zinc-600 dark:text-zinc-400">
                    MREIF 10/90 uses a two-layer pricing model: listing discounts shape what the buyer sees on the property card,
                    while settlement adjustments change what must actually be paid at application phase level.
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base">Listing Layer (PropertyPromotion)</CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                            <p>• Scope: property-wide or variant-specific promotions</p>
                            <p>• Types: PERCENTAGE and FIXED_AMOUNT</p>
                            <p>• Runtime output: originalPrice, discountAmount, discountPercentage, displayPrice</p>
                            <p>• Selection: active window + priority + best discount amount</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base">Settlement Layer (ApplicationAdjustment)</CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                            <p>• Scope: application, phase, or installment level</p>
                            <p>• Direction: REDUCTION (discount/credit) or ADDITION (surcharge/correction)</p>
                            <p>• Traceability: sourceType + sourceReference (idempotency for non-reversed records)</p>
                            <p>• Completion math: effectivePaid = paidAmount + reductions - additions</p>
                        </CardContent>
                    </Card>
                </div>

                <Card className="border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-900/30">
                    <CardContent className="pt-4">
                        <pre className="text-xs font-mono text-emerald-800 dark:text-emerald-300 overflow-x-auto leading-relaxed">{`POST /property/properties/<sunrise-heights-id>/promotions
{
  "name": "Easter Promo 2026",
  "discountType": "PERCENTAGE",
  "discountValue": 5,
  "startsAt": "2026-03-01T00:00:00.000Z",
  "endsAt": "2026-04-30T23:59:59.000Z"
}

POST /applications/<application-id>/adjustments
{
  "phaseId": "<downpayment-phase-id>",
  "type": "THIRD_PARTY_CREDIT",
  "direction": "REDUCTION",
  "sourceType": "RSA_PFA",
  "amount": 2500000,
  "sourceReference": "PFA-TRX-2026-00091",
  "description": "RSA disbursement paid directly to platform"
}`}</pre>
                    </CardContent>
                </Card>
            </section>

            <Separator />

            {/* Auto-approval rules */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Auto-Approval via <code className="text-lg bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded">autoApprove</code> Flag</h2>
                <p className="text-[15px] text-zinc-600 dark:text-zinc-400">
                    Documents marked with <strong>autoApprove: true</strong> on their <code className="text-sm bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">DocumentDefinition</code> are automatically approved on upload without manual review.
                    Auto-approved documents are excluded from stage review responsibility — stages that only contain auto-approved documents complete automatically.
                </p>
                <Card className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/30">
                    <CardContent className="pt-4 space-y-2">
                        <div className="font-medium text-sm text-amber-700 dark:text-amber-400">Design Principle</div>
                        <p className="text-sm text-amber-800 dark:text-amber-300">
                            Nobody should review their own documents. If a document doesn&apos;t need review (e.g., a lender&apos;s
                            preapproval letter or a developer&apos;s sales offer), mark it <code className="text-xs bg-amber-100 dark:bg-amber-800 px-1 py-0.5 rounded">autoApprove: true</code> on
                            the document definition. This is a per-document configuration, not derived from uploader-to-stage matching.
                        </p>
                    </CardContent>
                </Card>
                <div className="overflow-x-auto rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Document</TableHead>
                                <TableHead>Uploaded By</TableHead>
                                <TableHead>autoApprove</TableHead>
                                <TableHead>Behaviour</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {[
                                { doc: 'Sales Offer Letter', uploader: 'DEVELOPER', auto: 'true', behaviour: 'Approved immediately on upload' },
                                { doc: 'Preapproval Letter', uploader: 'LENDER', auto: 'true', behaviour: 'Approved immediately on upload' },
                                { doc: 'Mortgage Offer Letter', uploader: 'LENDER', auto: 'true', behaviour: 'Approved immediately on upload' },
                                { doc: 'ID Card', uploader: 'CUSTOMER', auto: 'false', behaviour: 'Requires manual review by PLATFORM stage' },
                                { doc: 'Bank Statement', uploader: 'CUSTOMER', auto: 'false', behaviour: 'Requires manual review by PLATFORM stage' },
                            ].map((row) => (
                                <TableRow key={row.doc}>
                                    <TableCell className="text-sm font-medium">{row.doc}</TableCell>
                                    <TableCell className="font-mono text-xs">{row.uploader}</TableCell>
                                    <TableCell className={`font-mono text-xs ${row.auto === 'true' ? 'text-emerald-600' : 'text-zinc-500'}`}>{row.auto}</TableCell>
                                    <TableCell className="text-sm text-zinc-600 dark:text-zinc-400">{row.behaviour}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </section>

            <Separator />

            {/* Installment variant */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Variant: Installment Purchase (No Bank)</h2>
                <p className="text-[15px] text-zinc-600 dark:text-zinc-400">
                    The same phase engine powers installment purchases — a 4-phase journey with no bank involvement.
                </p>
                <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
                    {[
                        { order: 1, name: 'Prequalification', category: 'QUESTIONNAIRE' },
                        { order: 2, name: 'KYC Documentation', category: 'DOCUMENTATION' },
                        { order: 3, name: 'Installment Payment', category: 'PAYMENT' },
                        { order: 4, name: 'Final Offer Letter', category: 'DOCUMENTATION' },
                    ].map((p) => (
                        <Card key={p.order} className="text-center">
                            <CardContent className="pt-4">
                                <div className="text-xs text-zinc-400">Phase {p.order}</div>
                                <div className="font-medium text-sm mt-1">{p.name}</div>
                                <Badge variant="outline" className="text-xs mt-2 font-mono">{p.category}</Badge>
                            </CardContent>
                        </Card>
                    ))}
                </div>
                <div className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1 mt-2">
                    <p><strong>Scenario:</strong> Amara buys a ₦45M 2-bed apartment at Victoria Island. 4 quarterly installments of ₦11.25M. Legal officer Tunde uploads the final offer letter (not a lender).</p>
                </div>
            </section>
        </article>
    );
}
