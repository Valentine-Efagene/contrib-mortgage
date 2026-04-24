import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

export default function ConfigurationPage() {
    return (
        <article className="space-y-10">
            <header className="space-y-3">
                <Badge variant="outline" className="text-emerald-700 border-emerald-300 bg-emerald-50">Section 4b</Badge>
                <h1 className="text-3xl font-bold tracking-tight">Configurable Onboarding Engine</h1>
                <p className="text-lg text-zinc-500 max-w-2xl">
                    The core value proposition — how payment methods, phases, and plan templates compose into
                    arbitrarily complex property purchase and mortgage journeys, all without code changes.
                </p>
            </header>

            <Separator />

            {/* Why this matters */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Why This Is the Selling Point</h2>
                <div className="space-y-4 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <p>
                        Every real-estate platform has properties and payments. What makes QShelter different is that the
                        <strong> entire customer journey is data-driven</strong>. An admin defines a <em>payment method</em> —
                        a named sequence of phases — and attaches it to one or more properties. When a customer applies,
                        the system instantiates a runtime copy of those phases and walks the customer through them:
                        questionnaires, document uploads with multi-stage review, payments with amortisation schedules,
                        and approval gates.
                    </p>
                    <p>
                        <strong>No developer intervention is needed</strong> to change the flow. Want to add a second KYC
                        documentation phase? Insert a row. Want to require lender pre-approval before the downpayment?
                        Reorder. Want to switch from a 10/90 mortgage to a 30/70 installment? Create a new payment method
                        with different percentages and a different payment plan. The engine handles it all.
                    </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                    <Card className="border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950">
                        <CardContent className="pt-4">
                            <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">4</div>
                            <div className="text-sm text-emerald-800 dark:text-emerald-300 mt-1">Phase Categories</div>
                            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">Questionnaire, Documentation, Payment, Gate</p>
                        </CardContent>
                    </Card>
                    <Card className="border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950">
                        <CardContent className="pt-4">
                            <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">11</div>
                            <div className="text-sm text-emerald-800 dark:text-emerald-300 mt-1">Phase Types</div>
                            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">PRE_APPROVAL, KYC, DOWNPAYMENT, MORTGAGE, APPROVAL_GATE, etc.</p>
                        </CardContent>
                    </Card>
                    <Card className="border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950">
                        <CardContent className="pt-4">
                            <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">&infin;</div>
                            <div className="text-sm text-emerald-800 dark:text-emerald-300 mt-1">Possible Journeys</div>
                            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">Any number of phases in any order per payment method</p>
                        </CardContent>
                    </Card>
                </div>
            </section>

            <Separator />

            {/* Conceptual model */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Conceptual Model</h2>
                <div className="space-y-4 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <p>
                        The system has three layers: <strong>templates</strong> (admin-created, reusable), <strong>phase definitions</strong> (bound to a specific payment method), and <strong>runtime instances</strong> (created per application). This separation means:
                    </p>
                    <ul className="list-disc pl-6 space-y-1">
                        <li>A <em>QuestionnairePlan</em> can be reused across multiple payment methods</li>
                        <li>A <em>PaymentPlan</em> can define monthly installments reused by both mortgage and installment products</li>
                        <li>When a customer applies, the template is <strong>snapshotted</strong> into their application — later template edits don&apos;t affect in-flight applications</li>
                    </ul>
                </div>

                <div className="space-y-3">
                    <h3 className="font-semibold text-sm">Three-Layer Architecture</h3>

                    {/* Layer 1 */}
                    <Card className="border-blue-200 dark:border-blue-800">
                        <CardContent className="pt-4 space-y-3">
                            <div className="flex items-center gap-2">
                                <span className="inline-flex items-center justify-center h-6 w-6 rounded bg-blue-100 text-blue-700 text-xs font-bold dark:bg-blue-950 dark:text-blue-400">1</span>
                                <span className="text-sm font-semibold">Reusable Plan Templates</span>
                            </div>
                            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                                {[
                                    { name: 'QuestionnairePlan', fields: ['questions[]', 'scoringStrategy', 'passingScore'] },
                                    { name: 'DocumentationPlan', fields: ['definitions[]', 'approvalStages', 'onRejection'] },
                                    { name: 'PaymentPlan', fields: ['frequency', 'installments', 'gracePeriod'] },
                                    { name: 'GatePlan', fields: ['approvals', 'reviewer org'], note: 'Approval checkpoint' },
                                ].map((plan) => (
                                    <div key={plan.name} className="rounded-lg border bg-blue-50/50 dark:bg-blue-950/30 px-3 py-2">
                                        <div className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400">{plan.name}</div>
                                        {plan.note && <div className="text-[10px] text-blue-500 mb-1">{plan.note}</div>}
                                        <div className="text-[11px] text-zinc-500 mt-1 space-y-0.5">
                                            {plan.fields.map((f) => <p key={f}>• {f}</p>)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex justify-center"><span className="text-zinc-300 dark:text-zinc-600 text-xs">↓ referenced by FK</span></div>

                    {/* Layer 2 */}
                    <Card className="border-amber-200 dark:border-amber-800">
                        <CardContent className="pt-4 space-y-3">
                            <div className="flex items-center gap-2">
                                <span className="inline-flex items-center justify-center h-6 w-6 rounded bg-amber-100 text-amber-700 text-xs font-bold dark:bg-amber-950 dark:text-amber-400">2</span>
                                <span className="text-sm font-semibold">Payment Method Phase Definitions</span>
                            </div>
                            <p className="text-xs text-zinc-500">PropertyPaymentMethod &ldquo;MREIF 10/90 Mortgage&rdquo; — each phase carries: order, percentOfPrice, interestRate, completionCriterion, lockUnitOnComplete, eventAttachments[]</p>
                            <div className="flex flex-col gap-1.5">
                                {[
                                    { phase: 1, name: 'Prequalification', ref: 'QuestionnairePlan FK' },
                                    { phase: 2, name: 'Sales Offer', ref: 'GatePlan FK' },
                                    { phase: 3, name: 'KYC Documentation', ref: 'DocumentationPlan FK' },
                                    { phase: 4, name: 'Downpayment 10%', ref: 'PaymentPlan FK (ONE_TIME)' },
                                    { phase: 5, name: 'Mortgage 90%', ref: 'PaymentPlan FK (MONTHLY)' },
                                ].map((p) => (
                                    <div key={p.phase} className="flex items-center gap-3 rounded border bg-amber-50/50 dark:bg-amber-950/20 px-3 py-1.5">
                                        <span className="inline-flex items-center justify-center h-5 w-5 shrink-0 rounded-full bg-amber-200 text-amber-800 text-[10px] font-bold dark:bg-amber-900 dark:text-amber-300">{p.phase}</span>
                                        <span className="text-xs font-medium w-36">{p.name}</span>
                                        <span className="text-[11px] text-zinc-400">→ {p.ref}</span>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex justify-center"><span className="text-zinc-300 dark:text-zinc-600 text-xs">↓ snapshotted at application creation</span></div>

                    {/* Layer 3 */}
                    <Card className="border-emerald-200 dark:border-emerald-800">
                        <CardContent className="pt-4 space-y-3">
                            <div className="flex items-center gap-2">
                                <span className="inline-flex items-center justify-center h-6 w-6 rounded bg-emerald-100 text-emerald-700 text-xs font-bold dark:bg-emerald-950 dark:text-emerald-400">3</span>
                                <span className="text-sm font-semibold">Runtime Instances</span>
                                <Badge variant="outline" className="text-[10px] h-4 px-1.5">per application</Badge>
                            </div>
                            <p className="text-xs text-zinc-500">Application (Emeka → Sunrise Heights A-201)</p>
                            <div className="flex flex-col gap-1.5">
                                {[
                                    { phase: 1, ext: 'QuestionnairePhase', detail: 'scores, fields' },
                                    { phase: 2, ext: 'GatePhase', detail: 'reviews, decision' },
                                    { phase: 3, ext: 'DocumentationPhase', detail: 'docs, stages' },
                                    { phase: 4, ext: 'PaymentPhase', detail: 'installments, amounts' },
                                    { phase: 5, ext: 'PaymentPhase', detail: 'amortisation schedule' },
                                ].map((p) => (
                                    <div key={p.phase} className="flex items-center gap-3 rounded border bg-emerald-50/50 dark:bg-emerald-950/20 px-3 py-1.5">
                                        <span className="inline-flex items-center justify-center h-5 w-5 shrink-0 rounded-full bg-emerald-200 text-emerald-800 text-[10px] font-bold dark:bg-emerald-900 dark:text-emerald-300">{p.phase}</span>
                                        <span className="text-xs font-mono font-medium">{p.ext}</span>
                                        <span className="text-[11px] text-zinc-400">({p.detail})</span>
                                    </div>
                                ))}
                            </div>
                            <div className="rounded bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 px-3 py-2 text-xs text-zinc-600 dark:text-zinc-400">
                                Template data is <strong>snapshotted</strong> at creation — <code className="text-[10px] bg-white dark:bg-zinc-800 px-1 rounded">fieldsSnapshot</code>, <code className="text-[10px] bg-white dark:bg-zinc-800 px-1 rounded">documentDefinitionsSnapshot</code>, <code className="text-[10px] bg-white dark:bg-zinc-800 px-1 rounded">approvalStagesSnapshot</code>, <code className="text-[10px] bg-white dark:bg-zinc-800 px-1 rounded">paymentPlanSnapshot</code> — for audit immutability.
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </section>

            <Separator />

            {/* Payment Method = Journey Blueprint */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">PropertyPaymentMethod — The Journey Blueprint</h2>
                <div className="space-y-4 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <p>
                        A <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">PropertyPaymentMethod</code> is
                        the top-level configuration object — think of it as a &ldquo;product&rdquo; like &ldquo;MREIF 10/90 Mortgage&rdquo;
                        or &ldquo;Cash Purchase&rdquo; or &ldquo;Developer Installment Plan&rdquo;. It groups an ordered sequence
                        of phases and is linked to one or more properties via a many-to-many join table.
                    </p>
                </div>
                <div className="overflow-x-auto rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-56">Field</TableHead>
                                <TableHead>Purpose</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {[
                                { field: 'name', purpose: 'Human label: "Standard Mortgage", "Cash Purchase", "Developer 40/60 Installment"' },
                                { field: 'phases[]', purpose: 'Ordered array of PropertyPaymentMethodPhase — the actual journey steps' },
                                { field: 'allowEarlyPayoff', purpose: 'Can the customer pay ahead of schedule? Configurable per product.' },
                                { field: 'earlyPayoffPenaltyRate', purpose: 'Penalty percentage (e.g. 2%) for early payoff — common in Nigerian mortgages' },
                                { field: 'autoActivatePhases', purpose: 'When true, completing phase N auto-activates phase N+1 without admin intervention' },
                                { field: 'requiresManualApproval', purpose: 'When true, an admin must manually approve the application before phases start' },
                                { field: 'properties (M2M)', purpose: 'Linked to properties via PropertyPaymentMethodLink — one method can serve many properties' },
                                { field: 'organizationAssignments', purpose: 'Which organizations participate (bank, developer, legal) — used for document routing' },
                            ].map((row) => (
                                <TableRow key={row.field}>
                                    <TableCell className="font-mono text-sm">{row.field}</TableCell>
                                    <TableCell className="text-sm text-zinc-600 dark:text-zinc-400">{row.purpose}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </section>

            <Separator />

            {/* Phase Categories deep dive */}
            <section className="space-y-6">
                <h2 className="text-2xl font-semibold">The Four Phase Categories</h2>
                <p className="text-[15px] text-zinc-600 dark:text-zinc-400">
                    Each phase in a payment method belongs to exactly one category. The category determines which plan template it references
                    and which runtime extension model is created when a customer applies.
                </p>

                {/* QUESTIONNAIRE */}
                <Card>
                    <CardHeader className="pb-2">
                        <div className="flex items-center gap-2">
                            <Badge className="bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-950 dark:text-blue-400">QUESTIONNAIRE</Badge>
                            <span className="text-sm text-zinc-500">Types: PRE_APPROVAL, UNDERWRITING, CUSTOM</span>
                        </div>
                        <CardTitle className="text-base mt-2">Configurable Forms with Scoring</CardTitle>
                        <CardDescription>Collect structured data from the customer, score their responses, and make auto-decisions.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="text-sm text-zinc-600 dark:text-zinc-400 space-y-2">
                            <p>
                                References a <strong>QuestionnairePlan</strong> which defines an ordered list of questions.
                                Each question has a <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">questionType</code> (text,
                                number, select, multi-select, date, boolean), validation rules (JSON), conditional visibility
                                (<code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">showIf</code>), and scoring configuration.
                            </p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="border rounded-lg p-3 space-y-2">
                                <div className="font-medium text-sm">Scoring Strategies</div>
                                <div className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                                    <p><code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">SUM</code> — Total of all question scores (default)</p>
                                    <p><code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">AVERAGE</code> — Mean score across questions</p>
                                    <p><code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">WEIGHTED_SUM</code> — Each question has a <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">scoreWeight</code></p>
                                    <p><code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">MIN_ALL</code> — Must pass every question individually</p>
                                    <p><code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">CUSTOM</code> — Custom scoring function (extensible)</p>
                                </div>
                            </div>
                            <div className="border rounded-lg p-3 space-y-2">
                                <div className="font-medium text-sm">Auto-Decision</div>
                                <div className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                                    <p>When <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">autoDecisionEnabled: true</code>, the system compares the total score against <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">passingScore</code> and auto-completes or auto-fails the phase.</p>
                                    <p>For UNDERWRITING phases, the system also calculates <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">debtToIncomeRatio</code> and emits an <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">underwritingDecision</code>.</p>
                                </div>
                            </div>
                        </div>

                        <Card className="border-indigo-200 bg-indigo-50 dark:border-indigo-800 dark:bg-indigo-900/30">
                            <CardContent className="pt-3 space-y-3">
                                <div className="font-medium text-xs text-indigo-700 dark:text-indigo-400">Worked Example for Each Scoring Method</div>
                                <div className="text-xs text-indigo-900 dark:text-indigo-200">
                                    Each example shows the configured strategy, sample question scores, and the final computed result.
                                </div>
                                <div className="space-y-2 text-xs font-mono text-indigo-900 dark:text-indigo-200 overflow-x-auto">
                                    <pre>{`1) Strategy: SUM
Questions:
    Q_income = 10
    Q_employment = 7
    Q_existing_loans = 3
Computation:
    totalScore = 10 + 7 + 3 = 20
Decision example:
    passingScore = 18 -> PASS`}</pre>

                                    <pre>{`2) Strategy: AVERAGE
Questions:
    Q_income = 10
    Q_employment = 7
    Q_existing_loans = 3
Computation:
    totalScore = (10 + 7 + 3) / 3 = 6.67
Decision example:
    passingScore = 6.5 -> PASS`}</pre>

                                    <pre>{`3) Strategy: WEIGHTED_SUM
Questions:
    Q_income = 10 (weight 3)
    Q_employment = 7 (weight 2)
    Q_existing_loans = 3 (weight 2)
Computation:
    totalScore = (10*3) + (7*2) + (3*2)
                         = 30 + 14 + 6
                         = 50
Decision example:
    passingScore = 40 -> PASS`}</pre>

                                    <pre>{`4) Strategy: MIN_ALL
Questions with per-question minimums:
    Q_income score=10, minRequired=7 -> PASS
    Q_employment score=7, minRequired=6 -> PASS
    Q_existing_loans score=3, minRequired=5 -> FAIL
Computation:
    allQuestionsPass = false (because one question failed)
Decision:
    FAIL (even if other questions are high)`}</pre>

                                    <pre>{`5) Strategy: CUSTOM
Questions:
    Q_income = 10
    Q_employment = 7
    Q_existing_loans = 3
Custom rule example:
    customScore = (Q_income * 0.5) + (Q_employment * 0.3) + (Q_existing_loans * 0.2)
                            = (10*0.5) + (7*0.3) + (3*0.2)
                            = 5 + 2.1 + 0.6
                            = 7.7
Decision example:
    passingScore = 7.0 -> PASS`}</pre>
                                </div>
                                <div className="text-xs text-indigo-900 dark:text-indigo-200/90 border-t border-indigo-200 dark:border-indigo-800 pt-2">
                                    <p><strong>Auto-decision rule:</strong> if <code className="text-xs bg-indigo-100 dark:bg-indigo-950 px-1 py-0.5 rounded">autoDecisionEnabled=true</code>, compare the computed score/result with <code className="text-xs bg-indigo-100 dark:bg-indigo-950 px-1 py-0.5 rounded">passingScore</code> (or per-question minimum checks for <code className="text-xs bg-indigo-100 dark:bg-indigo-950 px-1 py-0.5 rounded">MIN_ALL</code>).</p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/30">
                            <CardContent className="pt-3">
                                <div className="font-medium text-xs text-blue-700 dark:text-blue-400 mb-1">Example: Prequalification Questionnaire (6 questions)</div>
                                <pre className="text-xs font-mono text-blue-800 dark:text-blue-300 overflow-x-auto">{`Q1: "What is your monthly income?" → NUMBER, scoreWeight: 3
    scoringRules: { ranges: [
      { min: 500000, score: 10 },  // ₦500k+ = 10pts
      { min: 300000, score: 7 },   // ₦300k-500k = 7pts
      { min: 0, score: 3 }         // Below ₦300k = 3pts
    ]}

Q2: "What is your employment status?" → SELECT
    options: ["Employed", "Self-Employed", "Retired", "Unemployed"]
    scoringRules: { map: { Employed: 10, "Self-Employed": 7, Retired: 5 }}

Q3: "Do you have existing loans?" → BOOLEAN
    scoreWeight: 2
    scoringRules: { true: 3, false: 10 }

Strategy: WEIGHTED_SUM | passingScore: 40 | autoDecision: true`}</pre>
                            </CardContent>
                        </Card>
                    </CardContent>
                </Card>

                {/* DOCUMENTATION */}
                <Card>
                    <CardHeader className="pb-2">
                        <div className="flex items-center gap-2">
                            <Badge className="bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-950 dark:text-amber-400">DOCUMENTATION</Badge>
                            <span className="text-sm text-zinc-500">Types: KYC, VERIFICATION, CUSTOM</span>
                        </div>
                        <CardTitle className="text-base mt-2">Multi-Stage Document Upload &amp; Review</CardTitle>
                        <CardDescription>Collect documents from multiple parties with sequential approval stages and automatic routing.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="text-sm text-zinc-600 dark:text-zinc-400 space-y-2">
                            <p>
                                References a <strong>DocumentationPlan</strong> which defines two things:
                                a list of <strong>DocumentDefinition</strong> records (what documents are needed, who uploads them, file constraints)
                                and a list of <strong>ApprovalStage</strong> records (who reviews them, in what order, how rejections cascade).
                            </p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="border rounded-lg p-3 space-y-2">
                                <div className="font-medium text-sm">Document Definitions</div>
                                <div className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                                    <p>Each definition specifies:</p>
                                    <ul className="list-disc pl-4 space-y-0.5 text-xs">
                                        <li><strong>documentType</strong> — unique key (e.g. &ldquo;GOVERNMENT_ID&rdquo;, &ldquo;SALARY_SLIP&rdquo;)</li>
                                        <li><strong>uploadedBy</strong> — CUSTOMER, LENDER, DEVELOPER, PLATFORM, etc.</li>
                                        <li><strong>isRequired</strong> — optional documents are tracked but don&apos;t block progress</li>
                                        <li><strong>allowedMimeTypes</strong> — e.g. &ldquo;application/pdf,image/jpeg&rdquo;</li>
                                        <li><strong>maxSizeBytes</strong> — per-file size limit</li>
                                        <li><strong>minFiles / maxFiles</strong> — how many files per document type</li>
                                        <li><strong>expiryDays</strong> — documents expire after N days (re-upload required)</li>
                                        <li><strong>condition</strong> — JSON conditional (e.g. only required if employment=&ldquo;Self-Employed&rdquo;)</li>
                                    </ul>
                                </div>
                            </div>
                            <div className="border rounded-lg p-3 space-y-2">
                                <div className="font-medium text-sm">Approval Stages</div>
                                <div className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                                    <p>Sequential review pipeline:</p>
                                    <ul className="list-disc pl-4 space-y-0.5 text-xs">
                                        <li><strong>organizationTypeId</strong> — which org type reviews (PLATFORM, BANK, DEVELOPER)</li>
                                        <li><strong>autoTransition</strong> — auto-advance when all docs approved</li>
                                        <li><strong>waitForAllDocuments</strong> — block until every required doc is uploaded</li>
                                        <li><strong>onRejection</strong> — CASCADE_BACK (restart from stage 1), RESTART_CURRENT, or RESTART_FROM_STAGE</li>
                                        <li><strong>slaHours</strong> — time limit for review (for dashboards/alerts)</li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        <Card className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/30">
                            <CardContent className="pt-3">
                                <div className="font-medium text-xs text-amber-700 dark:text-amber-400 mb-1">Auto-Approval via autoApprove Flag</div>
                                <p className="text-xs text-amber-800 dark:text-amber-300">
                                    Documents marked with <strong>autoApprove: true</strong> on their DocumentDefinition are automatically approved on upload
                                    without manual review. This is configured per document, not derived from uploader-to-stage matching.
                                    Nobody should review their own documents — if a document doesn&apos;t need review, mark it autoApprove: true.
                                </p>
                            </CardContent>
                        </Card>

                        <div className="overflow-x-auto rounded-lg border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Stage Org Type</TableHead>
                                        <TableHead>Reviews Docs Uploaded By</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {[
                                        { stage: 'PLATFORM', reviews: 'CUSTOMER, PLATFORM' },
                                        { stage: 'BANK', reviews: 'LENDER' },
                                        { stage: 'DEVELOPER', reviews: 'DEVELOPER' },
                                        { stage: 'LEGAL', reviews: 'LEGAL' },
                                        { stage: 'INSURER', reviews: 'INSURER' },
                                        { stage: 'GOVERNMENT', reviews: 'GOVERNMENT' },
                                    ].map((row) => (
                                        <TableRow key={row.stage}>
                                            <TableCell className="font-mono text-xs">{row.stage}</TableCell>
                                            <TableCell className="text-sm text-zinc-600 dark:text-zinc-400">{row.reviews}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>

                        <Card className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/30">
                            <CardContent className="pt-3">
                                <div className="font-medium text-xs text-amber-700 dark:text-amber-400 mb-1">Example: Mortgage KYC Plan (7 documents, 2 stages)</div>
                                <pre className="text-xs font-mono text-amber-800 dark:text-amber-300 overflow-x-auto">{`Documents:
  1. Government-Issued ID        → CUSTOMER upload, required
  2. Proof of Income (3 months)  → CUSTOMER upload, required, maxFiles: 3
  3. Employment Verification     → CUSTOMER upload, required
  4. Bank Statements (6 months)  → CUSTOMER upload, required, pdf only
  5. Property Valuation Report   → PLATFORM upload, required
  6. Lender Preapproval Letter   → LENDER upload, required
  7. Tax Clearance Certificate   → CUSTOMER upload, optional, expiryDays: 365

Approval Stages:
  Stage 1: "QShelter Staff Review" (PLATFORM) — order: 1
    Reviews: docs 1-5 (CUSTOMER + PLATFORM uploads)
    waitForAllDocuments: true, slaHours: 24, onRejection: CASCADE_BACK
  Stage 2: "Bank Review" (BANK) — order: 2
    Reviews: doc 6 (LENDER upload, autoApprove: true)
    autoTransition: true, slaHours: 48`}</pre>
                            </CardContent>
                        </Card>
                    </CardContent>
                </Card>

                {/* PAYMENT */}
                <Card>
                    <CardHeader className="pb-2">
                        <div className="flex items-center gap-2">
                            <Badge className="bg-green-100 text-green-700 border-green-300 dark:bg-green-950 dark:text-green-400">PAYMENT</Badge>
                            <span className="text-sm text-zinc-500">Types: DOWNPAYMENT, MORTGAGE, BALLOON, CUSTOM</span>
                        </div>
                        <CardTitle className="text-base mt-2">Flexible Payment Collection with Amortisation</CardTitle>
                        <CardDescription>One-time payments, monthly installments, or custom schedules — all from the same engine.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="text-sm text-zinc-600 dark:text-zinc-400 space-y-2">
                            <p>
                                References a <strong>PaymentPlan</strong> which controls the schedule.
                                The phase definition adds <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">percentOfPrice</code> (how
                                much of the property price this phase covers) and <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">interestRate</code> (annual
                                interest for amortised payments).
                            </p>
                            <p>
                                Pricing now uses a <strong>two-layer model</strong>: listing-time promotions for display pricing
                                and settlement-time adjustments for final application balances. This avoids wallet round-trips for
                                direct disbursements (e.g. RSA/PFA paid directly to the platform).
                            </p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <Card className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/30">
                                <CardContent className="pt-3">
                                    <div className="font-medium text-xs text-green-700 dark:text-green-400 mb-1">Listing Layer: PropertyPromotion</div>
                                    <p className="text-xs text-green-800 dark:text-green-300">
                                        Promotions are attached to a property or variant and compute listing display values:
                                        <code className="text-[10px] bg-white dark:bg-zinc-800 px-1 rounded ml-1">originalPrice</code>,
                                        <code className="text-[10px] bg-white dark:bg-zinc-800 px-1 rounded ml-1">discountAmount</code>, and
                                        <code className="text-[10px] bg-white dark:bg-zinc-800 px-1 rounded ml-1">displayPrice</code>.
                                    </p>
                                </CardContent>
                            </Card>
                            <Card className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/30">
                                <CardContent className="pt-3">
                                    <div className="font-medium text-xs text-green-700 dark:text-green-400 mb-1">Settlement Layer: ApplicationAdjustment</div>
                                    <p className="text-xs text-green-800 dark:text-green-300">
                                        Applied adjustments (promo discount, third-party credit, surcharge) affect payment phase completion.
                                        Effective paid amount is computed as phase paid amount plus net reductions from adjustments.
                                    </p>
                                </CardContent>
                            </Card>
                        </div>

                        <Card className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/30">
                            <CardContent className="pt-3 space-y-3">
                                <div className="font-medium text-xs text-green-700 dark:text-green-400">Promotion &amp; Adjustment Runtime Rules</div>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div>
                                        <div className="text-[11px] font-medium text-green-800 dark:text-green-300 mb-1">PropertyPromotion (listing layer)</div>
                                        <ul className="text-[11px] text-green-800 dark:text-green-300 space-y-0.5 list-disc pl-4">
                                            <li>Scope: property-wide or variant-specific (via optional <code className="text-[10px] bg-white dark:bg-zinc-800 px-1 rounded">variantId</code>)</li>
                                            <li>Types: <code className="text-[10px] bg-white dark:bg-zinc-800 px-1 rounded">PERCENTAGE</code> or <code className="text-[10px] bg-white dark:bg-zinc-800 px-1 rounded">FIXED_AMOUNT</code></li>
                                            <li>Selection: active window + <code className="text-[10px] bg-white dark:bg-zinc-800 px-1 rounded">priority</code> order + best discount amount</li>
                                            <li>Output fields on listing variants: originalPrice, discountAmount, discountPercentage, displayPrice, activePromotion</li>
                                        </ul>
                                    </div>
                                    <div>
                                        <div className="text-[11px] font-medium text-green-800 dark:text-green-300 mb-1">ApplicationAdjustment (settlement layer)</div>
                                        <ul className="text-[11px] text-green-800 dark:text-green-300 space-y-0.5 list-disc pl-4">
                                            <li>Scope: application-level, phase-level, or installment-level</li>
                                            <li>Direction: <code className="text-[10px] bg-white dark:bg-zinc-800 px-1 rounded">REDUCTION</code> decreases balance; <code className="text-[10px] bg-white dark:bg-zinc-800 px-1 rounded">ADDITION</code> increases balance</li>
                                            <li>Status lifecycle: PENDING → APPROVED/REJECTED → APPLIED → REVERSED</li>
                                            <li>Idempotency: unique source tracking via <code className="text-[10px] bg-white dark:bg-zinc-800 px-1 rounded">sourceType + sourceReference</code> for non-reversed entries</li>
                                        </ul>
                                    </div>
                                </div>
                                <div className="text-[11px] text-green-800 dark:text-green-300">
                                    Completion math for payment phases: <strong>effectivePaid = paidAmount + Σ(reductions) - Σ(additions)</strong> and
                                    <strong> remaining = totalAmount - effectivePaid</strong>. If remaining ≤ 0, the phase is marked completed.
                                </div>
                            </CardContent>
                        </Card>

                        <div className="overflow-x-auto rounded-lg border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-48">PaymentPlan Field</TableHead>
                                        <TableHead>What It Controls</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {[
                                        { field: 'paymentFrequency', what: 'MONTHLY, BIWEEKLY, WEEKLY, ONE_TIME, CUSTOM, MINUTE (for testing)' },
                                        { field: 'frequencyMultiplier', what: 'e.g. 2 with MONTHLY = every 2 months' },
                                        { field: 'numberOfInstallments', what: 'Fixed count (e.g. 240 for 20-year monthly mortgage)' },
                                        { field: 'calculateInterestDaily', what: 'Whether interest accrues daily (vs. at each payment date)' },
                                        { field: 'gracePeriodDays', what: 'Days after due date before late penalties' },
                                        { field: 'allowFlexibleTerm', what: 'Customer can choose their own term within min/maxTermMonths' },
                                        { field: 'minTermMonths / maxTermMonths', what: 'Bounds for customer-selected terms (e.g. 60–360 months)' },
                                        { field: 'termStepMonths', what: 'Granularity of term selection (e.g. 12 = yearly increments)' },
                                        { field: 'maxAgeAtMaturity', what: 'Customer must be younger than this at loan maturity (e.g. 65)' },
                                        { field: 'collectFunds', what: 'false for phases that track payment but don\'t collect (e.g. bank-disbursed mortgage)' },
                                    ].map((row) => (
                                        <TableRow key={row.field}>
                                            <TableCell className="font-mono text-xs">{row.field}</TableCell>
                                            <TableCell className="text-sm text-zinc-600 dark:text-zinc-400">{row.what}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>

                        <Card className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/30">
                            <CardContent className="pt-3">
                                <div className="font-medium text-xs text-green-700 dark:text-green-400 mb-1">Example: Two Payment Phases in One Journey</div>
                                <pre className="text-xs font-mono text-green-800 dark:text-green-300 overflow-x-auto">{`Phase 4: "10% Downpayment"
  PaymentPlan: frequency=ONE_TIME, collectFunds=true
  Phase: percentOfPrice=10.0, interestRate=0
  → Customer pays ₦7,500,000 in a single lump sum

Phase 5: "90% Mortgage"  
  PaymentPlan: frequency=MONTHLY, numberOfInstallments=240,
               allowFlexibleTerm=true, minTermMonths=60, maxTermMonths=360,
               maxAgeAtMaturity=65, gracePeriodDays=15
  Phase: percentOfPrice=90.0, interestRate=9.5
  → ₦67,500,000 amortised at 9.5% p.a. over customer-selected term`}</pre>
                            </CardContent>
                        </Card>
                    </CardContent>
                </Card>

                {/* GATE */}
                <Card>
                    <CardHeader className="pb-2">
                        <div className="flex items-center gap-2">
                            <Badge className="bg-purple-100 text-purple-700 border-purple-300 dark:bg-purple-950 dark:text-purple-400">GATE</Badge>
                            <span className="text-sm text-zinc-500">Types: APPROVAL_GATE, ORG_KYB, ORG_VERIFICATION, CUSTOM</span>
                        </div>
                        <CardTitle className="text-base mt-2">Standalone Approval Checkpoints</CardTitle>
                        <CardDescription>A human decision point — no documents, no payments, just a reviewer making a call.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="text-sm text-zinc-600 dark:text-zinc-400 space-y-2">
                            <p>
                                References a <strong>GatePlan</strong> which specifies who reviews and how many approvals are needed.
                                Gates are useful for checkpoints like &ldquo;Sales Offer Acceptance&rdquo; where the developer reviews
                                the application and either accepts or rejects the customer.
                            </p>
                        </div>

                        <div className="overflow-x-auto rounded-lg border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-56">GatePlan Field</TableHead>
                                        <TableHead>What It Controls</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {[
                                        { field: 'requiredApprovals', what: 'Number of approvals needed to pass (e.g. 1 for single reviewer, 3 for committee)' },
                                        { field: 'reviewerOrganizationTypeId', what: 'Which org type reviews — PLATFORM, BANK, DEVELOPER, etc.' },
                                        { field: 'reviewerInstructions', what: 'Free-text instructions shown to the reviewer in the UI' },
                                    ].map((row) => (
                                        <TableRow key={row.field}>
                                            <TableCell className="font-mono text-xs">{row.field}</TableCell>
                                            <TableCell className="text-sm text-zinc-600 dark:text-zinc-400">{row.what}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="border rounded-lg p-3 space-y-2">
                                <div className="font-medium text-sm">Gate Actions</div>
                                <div className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                                    <p><code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">APPROVE</code> — Reviewer approves the gate</p>
                                    <p><code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">ACKNOWLEDGE</code> — Reviewer acknowledges (read-only)</p>
                                    <p><code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">CONFIRM</code> — Reviewer confirms a fact</p>
                                    <p><code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">CONSENT</code> — Reviewer gives consent (legal)</p>
                                </div>
                            </div>
                            <div className="border rounded-lg p-3 space-y-2">
                                <div className="font-medium text-sm">Rejection Behaviour</div>
                                <div className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                                    <p><code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">BLOCK</code> — Application is blocked (manual intervention)</p>
                                    <p><code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">RESTART_STEP</code> — Restart just this gate</p>
                                    <p><code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">RESTART_PHASE</code> — Restart the entire phase</p>
                                    <p><code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">TERMINATE</code> — Application terminated</p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </section>

            <Separator />

            {/* Event-driven phase progression */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Event-Driven Phase Progression</h2>
                <div className="space-y-4 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <p>
                        Phases don&apos;t just sit and wait — they can attach <strong>event handlers</strong> via
                        <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">PhaseEventAttachment</code>.
                        When a phase triggers an event (e.g. <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">ON_COMPLETE</code>,
                        <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">ON_PAYMENT_RECEIVED</code>),
                        attached handlers execute. This is how <strong>payment completion auto-advances the application</strong>.
                    </p>
                </div>

                <div className="overflow-x-auto rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Phase Trigger</TableHead>
                                <TableHead>When Fired</TableHead>
                                <TableHead>Typical Handler</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {[
                                { trigger: 'ON_ACTIVATE', when: 'Phase becomes active (status → IN_PROGRESS)', handler: 'Generate installment schedule, send notification' },
                                { trigger: 'ON_COMPLETE', when: 'Phase is completed', handler: 'Activate next phase, publish SNS event' },
                                { trigger: 'ON_CANCEL', when: 'Phase is cancelled', handler: 'Trigger refund flow, notify customer' },
                                { trigger: 'ON_PAYMENT_RECEIVED', when: 'Any payment posts to this phase', handler: 'Check if phase total is met, update progress' },
                                { trigger: 'ON_ALL_PAYMENTS_RECEIVED', when: 'All installments paid', handler: 'Mark phase completed, trigger ON_COMPLETE chain' },
                            ].map((row) => (
                                <TableRow key={row.trigger}>
                                    <TableCell className="font-mono text-xs">{row.trigger}</TableCell>
                                    <TableCell className="text-sm text-zinc-600 dark:text-zinc-400">{row.when}</TableCell>
                                    <TableCell className="text-sm text-zinc-500">{row.handler}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>

                <Card className="border-purple-200 bg-purple-50/50 dark:border-purple-800 dark:bg-purple-950/30">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm">Complete Event Chain: Payment → Phase Completion</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col gap-1 text-xs text-zinc-600 dark:text-zinc-400">
                            {[
                                { step: '1', label: 'Customer pays ₦7.5M to wallet', svc: '' },
                                { step: '2', label: 'Auto-allocate to PaymentInstallment (DOWNPAYMENT phase)', svc: 'payment-service' },
                                { step: '3', label: 'PaymentPhase.paidAmount updated (optimistic lock version check)', svc: 'payment-service' },
                                { step: '4', label: 'paidAmount ≥ totalAmount → phase status = COMPLETED', svc: 'payment-service' },
                                { step: '5', label: 'ON_COMPLETE event fires', svc: 'payment-service' },
                                { step: '6', label: 'Publish to SNS "payments" topic', svc: 'payment-service → SNS' },
                                { step: '7', label: 'SQS "mortgage-events" queue receives message', svc: 'SNS → SQS' },
                                { step: '8', label: 'mortgage-service consumer reads message', svc: 'mortgage-service' },
                                { step: '9', label: 'autoActivatePhases: true → next phase (MORTGAGE) activated', svc: 'mortgage-service' },
                                { step: '10', label: 'Customer notified: "Downpayment received, mortgage phase started"', svc: 'notification-service' },
                            ].map((item) => (
                                <div key={item.step} className="flex items-start gap-3">
                                    <span className="inline-flex items-center justify-center h-5 w-5 shrink-0 rounded-full bg-purple-100 text-purple-700 text-[10px] font-bold dark:bg-purple-900 dark:text-purple-300">{item.step}</span>
                                    <div>
                                        <span className="font-medium text-zinc-700 dark:text-zinc-300">{item.label}</span>
                                        {item.svc && <span className="text-zinc-400 ml-2">— {item.svc}</span>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </section>

            <Separator />

            {/* Concrete example: building a product */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Worked Example: MREIF 10/90 Mortgage</h2>
                <div className="space-y-4 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <p>
                        Here&apos;s exactly how the canonical demo scenario is configured. An admin (Adaeze) creates each plan
                        template, then assembles them into a payment method and links it to Sunrise Heights Estate.
                    </p>
                </div>

                <div className="space-y-4">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base">Step 1: Create Plan Templates</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <pre className="text-xs font-mono text-zinc-700 dark:text-zinc-300 overflow-x-auto leading-relaxed">{`POST /questionnaire-plans
{
  "name": "Mortgage Prequalification",
  "scoringStrategy": "WEIGHTED_SUM",
  "passingScore": 40,
  "autoDecisionEnabled": true,
  "questions": [
    { "questionKey": "monthly_income", "questionType": "NUMBER", "scoreWeight": 3, ... },
    { "questionKey": "employment_status", "questionType": "SELECT", "scoreWeight": 2, ... },
    ...6 questions total
  ]
}

POST /documentation-plans
{
  "name": "Mortgage KYC Documentation",
  "documentDefinitions": [
    { "documentType": "GOVERNMENT_ID", "uploadedBy": "CUSTOMER", "isRequired": true },
    { "documentType": "PREAPPROVAL_LETTER", "uploadedBy": "LENDER", "isRequired": true },
    ...7 documents
  ],
  "approvalStages": [
    { "name": "QShelter Staff Review", "order": 1, "organizationTypeCode": "PLATFORM", ... },
    { "name": "Bank Review", "order": 2, "organizationTypeCode": "BANK", "autoTransition": true }
  ]
}

POST /payment-plans (×2)
{
  "name": "Downpayment Lump Sum",
  "paymentFrequency": "ONE_TIME",
  "collectFunds": true
}
{
  "name": "Standard Monthly Mortgage",
  "paymentFrequency": "MONTHLY",
  "numberOfInstallments": 240,
  "allowFlexibleTerm": true,
  "minTermMonths": 60,
  "maxTermMonths": 360,
  "gracePeriodDays": 15
}

POST /gate-plans
{
  "name": "Developer Sales Offer",
  "requiredApprovals": 1,
  "reviewerOrganizationTypeCode": "DEVELOPER"
}`}</pre>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base">Step 2: Assemble Payment Method</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <pre className="text-xs font-mono text-zinc-700 dark:text-zinc-300 overflow-x-auto leading-relaxed">{`POST /payment-methods
{
  "name": "MREIF 10/90 Mortgage",
  "autoActivatePhases": true,
  "phases": [
    {
      "name": "Prequalification",
      "phaseCategory": "QUESTIONNAIRE",
      "order": 1,
      "questionnairePlanId": "<questionnaire-plan-id>"
    },
    {
      "name": "Sales Offer",
      "phaseCategory": "GATE",
      "order": 2,
      "gatePlanId": "<gate-plan-id>"
    },
    {
      "name": "KYC Documentation",
      "phaseCategory": "DOCUMENTATION",
      "order": 3,
      "documentationPlanId": "<documentation-plan-id>"
    },
    {
      "name": "10% Downpayment",
      "phaseCategory": "PAYMENT",
      "order": 4,
      "percentOfPrice": 10.0,
      "paymentPlanId": "<downpayment-plan-id>",
      "lockUnitOnComplete": true
    },
    {
      "name": "90% Mortgage",
      "phaseCategory": "PAYMENT",
      "order": 5,
      "percentOfPrice": 90.0,
      "interestRate": 9.5,
      "paymentPlanId": "<mortgage-plan-id>"
    }
  ]
}`}</pre>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base">Step 3: Link to Properties</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <pre className="text-xs font-mono text-zinc-700 dark:text-zinc-300 overflow-x-auto leading-relaxed">{`POST /properties/<sunrise-heights-id>/payment-methods
{
  "paymentMethodId": "<mreif-10-90-id>",
  "isDefault": true
}

// Now any customer browsing Sunrise Heights sees "MREIF 10/90 Mortgage"
// as an available purchase option. When they apply, the 5-phase journey
// is instantiated as ApplicationPhases on their application.`}</pre>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base">Step 4: Promotions &amp; Direct Credits (Optional)</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-xs text-zinc-500 mb-3">
                                Endpoints below are shown in gateway-facing format as used by the frontend proxy paths.
                            </p>
                            <pre className="text-xs font-mono text-zinc-700 dark:text-zinc-300 overflow-x-auto leading-relaxed">{`POST /property/properties/<sunrise-heights-id>/promotions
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
                </div>
            </section>

            <Separator />

            {/* Alternative journeys */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Alternative Journey Configurations</h2>
                <p className="text-[15px] text-zinc-600 dark:text-zinc-400">
                    The same engine supports completely different purchase flows. Here are examples showing the flexibility:
                </p>

                <div className="grid gap-4 sm:grid-cols-2">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base">Cash Purchase (2 phases)</CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                            <p>1. <Badge variant="outline" className="text-xs">DOCUMENTATION</Badge> KYC — collect ID + proof of funds</p>
                            <p>2. <Badge variant="outline" className="text-xs">PAYMENT</Badge> Full Payment — ONE_TIME, 100% of price</p>
                            <p className="text-xs text-zinc-400 mt-2">No questionnaire, no gate, no mortgage phase.</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base">Developer 40/60 Installment (4 phases)</CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                            <p>1. <Badge variant="outline" className="text-xs">QUESTIONNAIRE</Badge> Income Check</p>
                            <p>2. <Badge variant="outline" className="text-xs">DOCUMENTATION</Badge> Verification — employer letter only</p>
                            <p>3. <Badge variant="outline" className="text-xs">PAYMENT</Badge> 40% Initial — ONE_TIME</p>
                            <p>4. <Badge variant="outline" className="text-xs">PAYMENT</Badge> 60% Balance — MONTHLY over 24 months, 0% interest</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base">Government Housing Scheme (6 phases)</CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                            <p>1. <Badge variant="outline" className="text-xs">QUESTIONNAIRE</Badge> Eligibility (income caps)</p>
                            <p>2. <Badge variant="outline" className="text-xs">GATE</Badge> Government Approval — GOVERNMENT org type reviews</p>
                            <p>3. <Badge variant="outline" className="text-xs">DOCUMENTATION</Badge> Full KYC + tax clearance</p>
                            <p>4. <Badge variant="outline" className="text-xs">GATE</Badge> Bank Pre-Approval — BANK org type</p>
                            <p>5. <Badge variant="outline" className="text-xs">PAYMENT</Badge> 5% Downpayment</p>
                            <p>6. <Badge variant="outline" className="text-xs">PAYMENT</Badge> 95% Subsidised Mortgage — MONTHLY, 6% p.a.</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base">Rent-to-Own (5 phases)</CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                            <p>1. <Badge variant="outline" className="text-xs">QUESTIONNAIRE</Badge> Tenant Screening</p>
                            <p>2. <Badge variant="outline" className="text-xs">DOCUMENTATION</Badge> Lease Agreement</p>
                            <p>3. <Badge variant="outline" className="text-xs">PAYMENT</Badge> Monthly Rent+Equity — MONTHLY, 36 months</p>
                            <p>4. <Badge variant="outline" className="text-xs">GATE</Badge> Purchase Decision — CUSTOMER confirms</p>
                            <p>5. <Badge variant="outline" className="text-xs">PAYMENT</Badge> Remaining Balance — MONTHLY or ONE_TIME</p>
                        </CardContent>
                    </Card>
                </div>
            </section>

            <Separator />

            {/* Template → Runtime copy pattern */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Template → Runtime Instantiation</h2>
                <div className="space-y-4 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <p>
                        When a customer submits an application, the system creates a <strong>deep copy</strong> of the payment
                        method&apos;s phase definitions into runtime <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">ApplicationPhase</code> records.
                        Each phase gets a polymorphic extension:
                    </p>
                </div>

                <div className="overflow-x-auto rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Phase Category</TableHead>
                                <TableHead>Template Model</TableHead>
                                <TableHead>Runtime Extension</TableHead>
                                <TableHead>Snapshot Fields</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {[
                                { cat: 'QUESTIONNAIRE', template: 'QuestionnairePlan', runtime: 'QuestionnairePhase', snapshot: 'fieldsSnapshot' },
                                { cat: 'DOCUMENTATION', template: 'DocumentationPlan', runtime: 'DocumentationPhase', snapshot: 'documentDefinitionsSnapshot, approvalStagesSnapshot' },
                                { cat: 'PAYMENT', template: 'PaymentPlan', runtime: 'PaymentPhase', snapshot: 'paymentPlanSnapshot' },
                                { cat: 'GATE', template: 'GatePlan', runtime: 'GatePhase', snapshot: 'gatePlanSnapshot' },
                            ].map((row) => (
                                <TableRow key={row.cat}>
                                    <TableCell className="font-mono text-xs">{row.cat}</TableCell>
                                    <TableCell className="text-sm">{row.template}</TableCell>
                                    <TableCell className="text-sm">{row.runtime}</TableCell>
                                    <TableCell className="text-xs text-zinc-500 font-mono">{row.snapshot}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>

                <Card className="border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900">
                    <CardContent className="pt-4">
                        <h3 className="font-semibold text-sm mb-3">Why Snapshot?</h3>
                        <div className="text-sm text-zinc-600 dark:text-zinc-400 space-y-2">
                            <p>
                                <strong>Audit immutability:</strong> If an admin changes a questionnaire plan after 50 customers have applied,
                                those 50 applications retain the original questions and scoring rules. The snapshot is the
                                &ldquo;contract&rdquo; between the platform and the customer.
                            </p>
                            <p>
                                <strong>Optimistic locking:</strong> PaymentPhase includes a <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">version</code> field
                                for concurrent payment safety. Two simultaneous wallet credits won&apos;t double-count against the
                                phase total — the second write retries with the updated version.
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </section>

            <Separator />

            {/* Conditional documents */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Conditional &amp; Cross-Method Documents</h2>
                <div className="space-y-4 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <p>
                        The <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">DocumentRequirementRule</code> model
                        adds context-aware document requirements that go beyond what a static plan can express:
                    </p>
                </div>

                <div className="overflow-x-auto rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Context</TableHead>
                                <TableHead>Trigger</TableHead>
                                <TableHead>Example</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {[
                                {
                                    context: 'APPLICATION_PHASE',
                                    trigger: 'When a specific phaseCategory is active on a specific paymentMethod',
                                    example: 'Require "Tax Clearance" only for PAYMENT phases on the MREIF 10/90 method',
                                },
                                {
                                    context: 'PAYMENT_METHOD_CHANGE',
                                    trigger: 'When customer requests to switch from one paymentMethod to another',
                                    example: 'Switching from installment to mortgage requires additional income docs and a lender preapproval',
                                },
                            ].map((row) => (
                                <TableRow key={row.context}>
                                    <TableCell className="font-mono text-xs">{row.context}</TableCell>
                                    <TableCell className="text-sm text-zinc-600 dark:text-zinc-400">{row.trigger}</TableCell>
                                    <TableCell className="text-sm text-zinc-500">{row.example}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </section>

            <Separator />

            {/* Complete enum reference */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Quick Reference: Configuration Enums</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                    {[
                        {
                            name: 'PhaseCategory',
                            values: ['QUESTIONNAIRE', 'DOCUMENTATION', 'PAYMENT', 'GATE'],
                            description: 'The four fundamental phase types',
                        },
                        {
                            name: 'PaymentFrequency',
                            values: ['MONTHLY', 'BIWEEKLY', 'WEEKLY', 'ONE_TIME', 'CUSTOM', 'MINUTE'],
                            description: 'How often payments are due (MINUTE is for E2E testing)',
                        },
                        {
                            name: 'ScoringStrategy',
                            values: ['SUM', 'AVERAGE', 'WEIGHTED_SUM', 'MIN_ALL', 'CUSTOM'],
                            description: 'How questionnaire answers are scored',
                        },
                        {
                            name: 'RejectionBehavior',
                            values: ['CASCADE_BACK', 'RESTART_CURRENT', 'RESTART_FROM_STAGE'],
                            description: 'What happens when a document is rejected in review',
                        },
                        {
                            name: 'PhaseStatus',
                            values: ['PENDING', 'IN_PROGRESS', 'AWAITING_APPROVAL', 'ACTIVE', 'COMPLETED', 'SKIPPED', 'FAILED', 'SUPERSEDED'],
                            description: 'Lifecycle states for runtime phases',
                        },
                        {
                            name: 'UploadedBy',
                            values: ['CUSTOMER', 'LENDER', 'DEVELOPER', 'LEGAL', 'INSURER', 'PLATFORM', 'ORGANIZATION_ONBOARDER'],
                            description: 'Who uploads documents — determines routing to approval stages',
                        },
                    ].map((enumDef) => (
                        <Card key={enumDef.name}>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-mono">{enumDef.name}</CardTitle>
                                <CardDescription className="text-xs">{enumDef.description}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-wrap gap-1">
                                    {enumDef.values.map((v) => (
                                        <Badge key={v} variant="outline" className="text-xs font-mono">{v}</Badge>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </section>
        </article>
    );
}
