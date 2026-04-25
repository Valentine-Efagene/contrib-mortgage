import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

const FEATURES = [
    {
        domain: 'Property Management',
        service: 'property-service',
        items: [
            'Property CRUD with address, GPS coordinates, category (SALE/RENT/SHORT_LET), type (APARTMENT/HOUSE/LAND/COMMERCIAL), and publication status',
            'Property variants — multiple unit types per property (e.g., 2-bed, 3-bed, penthouse) with independent pricing (₦), area (sqm), bedrooms, bathrooms, parking, media gallery, and amenity links',
            'Property units — individual purchasable units within a variant (e.g., Unit A-201 in Block A, Floor 2). Each unit tracks reservation status and locked-by application',
            'Listing promotions — PropertyPromotion supports percentage/fixed discounts at property or variant scope, with active windows (startsAt/endsAt), priority, and maxDiscount caps',
            'Media management — gallery images and documents per property and variant, supporting presigned S3 upload',
            'Amenity linking — shared amenity catalogue with many-to-many links to properties and variants',
            'Payment method linking — admins attach payment methods (mortgage, installment, etc.) to properties via PropertyPaymentMethodLink',
        ],
    },
    {
        domain: 'Application Lifecycle',
        service: 'mortgage-service',
        items: [
            'Application creation from a property unit + payment method — copies phase templates into runtime ApplicationPhase records',
            'Status progression: DRAFT → PENDING → ACTIVE → COMPLETED (or CANCELLED / TERMINATED / TRANSFERRED / SUPERSEDED)',
            'Phase-by-phase advancement — each phase (questionnaire, documentation, payment, gate) must complete before the next activates',
            'Co-applicant support — joint applications with linked secondary applicants',
            'Application organisation linking — tracks which organisations (bank, developer, legal) are involved in each application',
        ],
    },
    {
        domain: 'Questionnaire System',
        service: 'mortgage-service',
        items: [
            'Admin-configurable questionnaire plans with ordered questions, field types (NUMBER, SELECT, CURRENCY, TEXT), and optional constraints (min/max)',
            'Scoring engine — each question has a scoring strategy (RANGE/EXACT/MIN_THRESHOLD/MAX_THRESHOLD) with configurable mapping (e.g., age ≤55 → 100 points)',
            'Weighted scoring — questions can have weight 0 (used for logic, not scoring) or weight 1+',
            'Plan-level strategy: MIN_ALL (all questions must pass), WEIGHTED_AVERAGE, or PASS_FAIL',
            'Auto-decision vs manual review — admin can enable auto-approve/reject based on passing score',
            'Conditional document logic — questionnaire answers (e.g., mortgage_type=JOINT) can trigger additional document requirements in later phases',
        ],
    },
    {
        domain: 'Document Workflow',
        service: 'mortgage-service + documents-service',
        items: [
            'Documentation plans define required document types, who uploads them (CUSTOMER, LENDER, DEVELOPER, PLATFORM, LEGAL), and whether they are conditional',
            'Sequential approval stages — each plan has ordered ApprovalStage records with an organisation type, SLA hours, and rejection policy (CASCADE_BACK)',
            'Stage-to-uploader routing: PLATFORM stage reviews CUSTOMER + PLATFORM uploads; BANK stage reviews LENDER uploads; etc.',
            'Auto-approval via autoApprove flag on DocumentDefinition — documents marked autoApprove: true are approved on upload without manual review',
            'Review decisions: PENDING → APPROVED / REJECTED / CHANGES_REQUESTED / WAIVED / REVERTED',
            'Presigned S3 upload — documents-service generates time-limited upload URLs; files go directly to S3, metadata tracked in ApplicationDocument',
            'Conditional documents — DocumentRequirementRule ties a document definition to a questionnaire answer (e.g., SPOUSE_ID only if applicant_age question answered as JOINT)',
        ],
    },
    {
        domain: 'Payment System',
        service: 'payment-service',
        items: [
            'Wallet-based architecture — each user has a Wallet with a balance. Payments are credits to the wallet, tracked as Transactions',
            'Auto-allocation — when a wallet is credited, the system automatically allocates funds to the oldest unpaid PaymentInstallment',
            'Settlement adjustments — ApplicationAdjustment records promo discounts, RSA/PFA direct credits, waivers, surcharges, and corrections with source traceability (sourceType/sourceReference)',
            'Phase completion math includes adjustments: effectivePaid = paidAmount + reductions - additions; adjustments can complete a payment phase when remaining ≤ 0',
            'Payment plans define the schedule: frequency (ONE_TIME, MONTHLY, QUARTERLY, WEEKLY, BIWEEKLY), number of installments, amounts, interest rate, term',
            'Installment tracking — PaymentInstallment records with status (PENDING → PAID), due dates, amounts, and linked ApplicationPayment records',
            'Event-driven phase completion — when the last installment of a payment phase is paid, a PAYMENT_PHASE_COMPLETED event fires via SNS → SQS → mortgage-service',
        ],
    },
    {
        domain: 'Payment Method Configuration',
        service: 'mortgage-service',
        items: [
            'Payment methods are admin-configured journey templates composed of ordered phases (PropertyPaymentMethodPhase)',
            'Each phase references a plan template: QuestionnairePlan, DocumentationPlan, PaymentPlan, or GatePlan',
            'Phase categories: QUESTIONNAIRE, DOCUMENTATION, PAYMENT, GATE — with sub-types like PRE_APPROVAL, KYC, VERIFICATION, DOWNPAYMENT, MORTGAGE, BALLOON',
            'Phase-level event attachments — PhaseEventAttachment links event handlers (email, SMS, webhook, lock-unit, advance-workflow) to phase completion',
        ],
    },
    {
        domain: 'Mortgage Flow (MREIF 10/90)',
        service: 'mortgage-service + payment-service',
        items: [
            'Canonical 5-phase journey: Prequalification → Sales Offer → Preapproval Documentation → 10% Downpayment → Mortgage Offer',
            '10% downpayment as ONE_TIME payment via wallet credit → auto-allocation → phase completion event',
            'Two-stage document review in KYC: Stage 1 (PLATFORM) reviews customer docs, Stage 2 (BANK) reviews lender docs',
            'Conditional SPOUSE_ID requirement based on mortgage_type=JOINT questionnaire answer',
            'Sales offer auto-approved (developer uploads, autoApprove: true on doc definition)',
            'Mortgage offer auto-approved (lender uploads, autoApprove: true → application COMPLETED)',
        ],
    },
    {
        domain: 'Installment Purchases',
        service: 'mortgage-service + payment-service',
        items: [
            'Four-phase journey: Prequalification → KYC Documentation → Installment Payment → Final Offer Letter',
            'No bank involvement — payment directly from customer to platform',
            'Equal installments (e.g., 4 × ₦11.25M quarterly for a ₦45M property)',
            'Legal officer (not lender) uploads the final offer letter',
            'Shorter term (12 months typical) vs mortgage (20+ years)',
        ],
    },
    {
        domain: 'Unit Locking',
        service: 'mortgage-service',
        items: [
            'Configurable lockUnitOnComplete flag per phase — admin decides which phase completion reserves the unit',
            'First-come-first-served: the first buyer to complete the locking phase gets exclusive reservation',
            'Competing applications are set to SUPERSEDED status with notification to affected buyers',
            'Superseded buyers can: transfer to a different unit (preserving progress) or cancel with refund',
            'Lock released if the locking buyer\'s application is terminated',
        ],
    },
    {
        domain: 'Property Transfer',
        service: 'mortgage-service',
        items: [
            'Buyer requests transfer to a different unit via POST /applications/:id/transfer-requests',
            'Admin reviews: sees source application summary, target unit details, computed price adjustment',
            'Atomic execution: new application created (copies buyer info, sets transferredFromId), completed steps migrated as references, payments get MIGRATED status, original application → TRANSFERRED',
            'Price adjustment handling: surplus → credit, deficit → ADD_TO_MORTGAGE or additional payment phase',
            'Buyer resumes from where they left off in the new application',
        ],
    },
    {
        domain: 'Organisation Onboarding',
        service: 'mortgage-service + parent integration API',
        items: [
            'OnboardingFlow defines the sequence of phases external organisations go through to join the platform',
            'OrganizationOnboarding tracks an org\'s progress through the flow',
            'QualificationFlow — separate flow for qualifying organisations to offer specific payment methods (e.g., bank must be qualified to offer MREIF 10/90)',
            'OrganizationPaymentMethod — links qualified orgs to the payment methods they can participate in',
            'Document waivers — OrganizationDocumentWaiver allows admins to skip certain documents for trusted partners',
        ],
    },
    {
        domain: 'Contract Termination',
        service: 'mortgage-service',
        items: [
            'ApplicationTermination records the reason (BUYER_WITHDRAWAL, SELLER_WITHDRAWAL, MUTUAL_AGREEMENT, PAYMENT_DEFAULT, DOCUMENT_FAILURE, FRAUD, FORCE_MAJEURE, etc.), initiated-by user, and refund details',
            'Terminates active application → TERMINATED status',
            'Releases unit lock if applicable',
            'Triggers refund calculation via ApplicationRefund',
            'Notification events to all parties (customer, bank, developer)',
        ],
    },
];

export default function FeaturesPage() {
    return (
        <article className="space-y-10">
            <header className="space-y-3">
                <Badge variant="outline" className="text-emerald-700 border-emerald-300 bg-emerald-50">Section 3</Badge>
                <h1 className="text-3xl font-bold tracking-tight">Core Features</h1>
                <p className="text-lg text-zinc-500 max-w-2xl">
                    Twelve feature domains covering the complete property acquisition lifecycle — from listing management to contract termination.
                </p>
            </header>

            <Separator />

            <div className="space-y-8">
                {FEATURES.map((feature, index) => (
                    <section key={feature.domain} className="space-y-3">
                        <div className="flex items-center gap-3">
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold dark:bg-emerald-950 dark:text-emerald-400">
                                {index + 1}
                            </span>
                            <h2 className="text-xl font-semibold">{feature.domain}</h2>
                            <Badge variant="outline" className="text-xs font-mono">{feature.service}</Badge>
                        </div>
                        <Card>
                            <CardContent className="pt-4">
                                <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
                                    {feature.items.map((item, i) => (
                                        <li key={i} className="flex gap-2">
                                            <span className="text-emerald-500 mt-0.5 shrink-0">•</span>
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                        {index < FEATURES.length - 1 && <Separator className="mt-6" />}
                    </section>
                ))}
            </div>
        </article>
    );
}
