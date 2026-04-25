import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

const DOMAINS = [
    {
        name: 'User & Authentication',
        count: 12,
        models: [
            { name: 'User', description: 'NOT tenant-scoped — federated across tenants. One email = one user. Holds password hash, avatar, phone, status.' },
            { name: 'TenantMembership', description: 'Many-to-many: User ↔ Tenant. Carries roleId and isDefault flag. Unique [userId, tenantId].' },
            { name: 'Role', description: 'Tenant-scoped role records still exist for internal/admin flows, but the current direction is for parent integrations to provide role context directly.' },
            { name: 'Permission', description: 'Legacy path-based policy model still present in schema during retirement. No longer the runtime source of truth for authorization.' },
            { name: 'RolePermission', description: 'Legacy join model for the retired internal permission system. Scheduled for deletion as the lean access model is completed.' },
            { name: 'RefreshToken', description: 'JWT refresh tokens with expiry tracking.' },
            { name: 'PasswordReset', description: 'Password reset tokens with expiry.' },
            { name: 'UserSuspension', description: 'Suspension records with reason and duration.' },
            { name: 'EmailPreference', description: 'Per-user email notification preferences.' },
            { name: 'DeviceEndpoint', description: 'Push notification device tokens (FCM/APNs).' },
            { name: 'Social', description: 'OAuth social login connections (Google, etc.).' },
            { name: 'OAuthState', description: 'CSRF state tracking for OAuth flows.' },
        ],
    },
    {
        name: 'Tenant & Settings',
        count: 3,
        models: [
            { name: 'Tenant', description: 'Root entity for multi-tenancy. Name, domain, subscription tier.' },
            { name: 'Settings', description: 'Tenant-scoped key-value configuration.' },
            { name: 'ApiKey', description: 'Programmatic API access keys per tenant.' },
        ],
    },
    {
        name: 'Organisation',
        count: 5,
        models: [
            { name: 'Organization', description: 'Companies within a tenant — platform, banks, developers, legal firms, etc.' },
            { name: 'OrganizationType', description: 'Dynamic lookup table (PLATFORM, BANK, DEVELOPER, LEGAL, INSURER, GOVERNMENT). Tenant-scoped.' },
            { name: 'OrganizationTypeAssignment', description: 'Many-to-many: Organisation ↔ Type. Has isPrimary flag. Enables multi-type orgs (QShelter = PLATFORM + DEVELOPER).' },
            { name: 'OrganizationMember', description: 'Links users to organisations. No role field — abilities come from RBAC roles, not org membership.' },
            { name: 'OrganizationInvitation', description: 'Pending invitations to join an organisation. Email + role + expiry.' },
        ],
    },
    {
        name: 'Organisation Onboarding',
        count: 5,
        models: [
            { name: 'OnboardingFlow', description: 'Admin-defined sequence of phases for external org onboarding.' },
            { name: 'OnboardingFlowPhase', description: 'Ordered phases within an onboarding flow.' },
            { name: 'OrganizationOnboarding', description: 'Tracks an org\'s progress through its onboarding flow.' },
            { name: 'OnboardingPhase', description: 'Runtime phase instance for a specific org\'s onboarding.' },
            { name: 'BankDocumentRequirement', description: 'Document requirements specific to bank onboarding.' },
        ],
    },
    {
        name: 'Property',
        count: 10,
        models: [
            { name: 'Property', description: 'Root entity — name, address, GPS, category (SALE/RENT/SHORT_LET), type (APARTMENT/HOUSE/LAND), status, description. Tenant-scoped.' },
            { name: 'PropertyVariant', description: 'Unit types within a property (e.g., 2-bed, 3-bed). Price (₦), area (sqm), bedrooms, bathrooms, parking.' },
            { name: 'PropertyUnit', description: 'Individual purchasable units (e.g., A-201, Block A, Floor 2). Reservation status, locked-by application reference.' },
            { name: 'PropertyPromotion', description: 'Listing-time promotions on property or variant. Supports PERCENTAGE/FIXED_AMOUNT discounts, validity windows, priority, and max discount caps.' },
            { name: 'PropertyMedia', description: 'Gallery images per property. URL, caption, order.' },
            { name: 'PropertyDocument', description: 'Attached documents per property (building permits, certificates, etc.).' },
            { name: 'PropertyVariantMedia', description: 'Gallery images per variant.' },
            { name: 'PropertyVariantAmenity', description: 'Many-to-many: Variant ↔ Amenity.' },
            { name: 'PropertyAmenity', description: 'Many-to-many: Property ↔ Amenity (shared amenity catalogue).' },
            { name: 'Amenity', description: 'Shared catalogue — gym, pool, parking, elevator, etc.' },
        ],
    },
    {
        name: 'Plan Templates (Admin-Configured)',
        count: 5,
        models: [
            { name: 'QuestionnairePlan', description: 'Template for eligibility questionnaires. Has scoring strategy (MIN_ALL, WEIGHTED_AVERAGE), passing score, auto-decision flag.' },
            { name: 'QuestionnairePlanQuestion', description: 'Ordered questions with field type, constraints (min/max), scoring strategy, weight.' },
            { name: 'DocumentationPlan', description: 'Template for document collection. References DocumentDefinition records and ApprovalStage records.' },
            { name: 'GatePlan', description: 'Template for manual approval gates. Actor (ADMIN/CUSTOMER/SPECIFIC_ROLE), action (APPROVE/ACKNOWLEDGE/CONFIRM/CONSENT).' },
            { name: 'PaymentPlan', description: 'Template for payment schedules. Frequency, installment count, amounts, interest rate, term.' },
        ],
    },
    {
        name: 'Payment Method (Journey Configuration)',
        count: 4,
        models: [
            { name: 'PropertyPaymentMethod', description: 'A reusable journey template (e.g., "MREIF 10/90 Mortgage"). Composed of ordered phases.' },
            { name: 'PropertyPaymentMethodPhase', description: 'A phase within the journey — links to a plan template. Has category (QUESTIONNAIRE/DOCUMENTATION/PAYMENT/GATE), type, order.' },
            { name: 'PropertyPaymentMethodLink', description: 'Many-to-many: Property ↔ PaymentMethod. Attaches payment methods to properties.' },
            { name: 'PhaseEventAttachment', description: 'Event handlers triggered on phase completion (send email, lock unit, advance workflow, etc.).' },
        ],
    },
    {
        name: 'Application (Runtime)',
        count: 9,
        models: [
            { name: 'Application', description: 'Runtime instance of a customer\'s journey. Status: DRAFT → PENDING → ACTIVE → COMPLETED / CANCELLED / TERMINATED / TRANSFERRED / SUPERSEDED.' },
            { name: 'ApplicationPhase', description: 'Runtime phase instance. Status: PENDING → IN_PROGRESS → AWAITING_APPROVAL → ACTIVE → COMPLETED / SKIPPED / FAILED / SUPERSEDED.' },
            { name: 'CoApplicant', description: 'Joint application co-applicants linked to the primary application.' },
            { name: 'ApplicationOrganization', description: 'Links organisations (bank, developer, legal) involved in a specific application.' },
            { name: 'ApplicationRefund', description: 'Refund records for cancelled/terminated applications.' },
            { name: 'QuestionnairePhase', description: 'Runtime questionnaire data — answers, scores, review status.' },
            { name: 'GatePhase', description: 'Runtime gate phase — approval/acknowledgment tracking.' },
            { name: 'DocumentationPhase', description: 'Runtime documentation phase — tracks uploaded documents, stage progress.' },
            { name: 'PaymentPhase', description: 'Runtime payment phase — links to payment plan, tracks installment progress.' },
        ],
    },
    {
        name: 'Workflow Data',
        count: 13,
        models: [
            { name: 'ApplicationEvent', description: 'Audit trail — every state change recorded with type, actor, timestamp, payload.' },
            { name: 'PaymentInstallment', description: 'Individual installment records. Status: PENDING → PAID. Due date, amount, linked payments.' },
            { name: 'ApplicationPayment', description: 'Payment records linking wallet transactions to installments.' },
            { name: 'ApplicationAdjustment', description: 'Settlement-time amount adjustments (reductions/additions) scoped to application/phase/installment with status lifecycle and source references.' },
            { name: 'ApplicationDocument', description: 'Uploaded document metadata — S3 key, type, uploader, review status.' },
            { name: 'DocumentReview', description: 'Review decisions on documents — reviewer, status, comment.' },
            { name: 'ApprovalStageProgress', description: 'Tracks which approval stage is currently active and its completion status.' },
            { name: 'DocumentApproval', description: 'Per-document approval records within stage reviews.' },
            { name: 'DocumentTemplate', description: 'Template records for system-generated documents (offer letters).' },
            { name: 'OfferLetter', description: 'Generated offer letter metadata — provisional and final versions.' },
            { name: 'ApplicationTermination', description: 'Termination records — reason, initiator, refund details.' },
            { name: 'PaymentMethodChangeRequest', description: 'Requests to switch payment method mid-application.' },
            { name: 'DocumentRequirementRule', description: 'Conditional document logic — ties a document definition to a questionnaire answer.' },
        ],
    },
    {
        name: 'Document Definitions & Approval',
        count: 2,
        models: [
            { name: 'DocumentDefinition', description: 'Defines a document type (ID_CARD, BANK_STATEMENT, etc.), who uploads it (CUSTOMER, LENDER, etc.), and required/optional status.' },
            { name: 'ApprovalStage', description: 'Sequential approval stages within a documentation plan. Org type, SLA hours, rejection policy, auto-transition flag.' },
        ],
    },
    {
        name: 'Event System',
        count: 4,
        models: [
            { name: 'EventChannel', description: 'Notification channels — email, SMS, push, in-app.' },
            { name: 'EventType', description: 'Domain event type definitions (PAYMENT_PHASE_COMPLETED, APPLICATION_SUBMITTED, etc.).' },
            { name: 'EventHandler', description: 'Configurable handlers — type (SEND_EMAIL, SEND_SMS, CALL_WEBHOOK, LOCK_UNIT, ADVANCE_WORKFLOW), target, conditions.' },
            { name: 'DomainEvent', description: 'Persisted domain events for audit and replay.' },
        ],
    },
    {
        name: 'Qualification System',
        count: 6,
        models: [
            { name: 'QualificationFlow', description: 'Flow for qualifying organisations to offer specific payment methods.' },
            { name: 'QualificationFlowPhase', description: 'Phases within a qualification flow.' },
            { name: 'OrganizationPaymentMethod', description: 'Links qualified orgs to payment methods they can participate in.' },
            { name: 'PaymentMethodQualification', description: 'Tracks an org\'s qualification progress for a specific payment method.' },
            { name: 'PaymentMethodQualificationConfig', description: 'Configuration for qualification requirements.' },
            { name: 'OrganizationDocumentWaiver', description: 'Admin-granted waivers to skip certain documents for trusted partners.' },
        ],
    },
    {
        name: 'Transfer, Scheduling & Async',
        count: 7,
        models: [
            { name: 'PropertyTransferRequest', description: 'Buyer requests to transfer to a different unit. Status: PENDING → APPROVED → IN_PROGRESS → COMPLETED / REJECTED / FAILED.' },
            { name: 'ApprovalRequest', description: 'Generic approval request records.' },
            { name: 'WorkflowBlocker', description: 'Records what is blocking an application from progressing.' },
            { name: 'ScheduledJob', description: 'Cron-like jobs for recurring tasks (payment reminders, SLA checks).' },
            { name: 'DocumentExpiryWarning', description: 'Warnings for documents approaching expiry.' },
            { name: 'QuestionnaireField', description: 'Runtime questionnaire field data — answers and computed values.' },
            { name: 'AsyncJob', description: 'Background async operations tracking (bulk imports, report generation).' },
        ],
    },
    {
        name: 'Wallet & Transactions',
        count: 2,
        models: [
            { name: 'Wallet', description: 'Per-user wallet with balance. Credits go here; auto-allocation distributes to installments.' },
            { name: 'Transaction', description: 'Immutable transaction log — credits, debits, allocations, refunds. Links to wallet.' },
        ],
    },
];

export default function DataModelPage() {
    return (
        <article className="space-y-10">
            <header className="space-y-3">
                <Badge variant="outline" className="text-emerald-700 border-emerald-300 bg-emerald-50">Section 6</Badge>
                <h1 className="text-3xl font-bold tracking-tight">Data Model</h1>
                <p className="text-lg text-zinc-500 max-w-2xl">
                    94 Prisma models across 14 domain areas. Schema source: <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">api/shared/common/prisma/schema.prisma</code>.
                </p>
            </header>

            <Separator />

            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Key Design Decisions</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                    {[
                        { title: 'Tenant isolation via Prisma middleware', detail: 'createTenantPrisma() wrapper automatically filters all queries by tenantId. Models in TENANT_SCOPED_MODELS array get automatic WHERE clause injection. Models with optional tenantId (global templates) are in OPTIONAL_TENANT_MODELS.' },
                        { title: 'User is NOT tenant-scoped', detail: 'The User model exists outside tenant boundaries. A single email maps to one user globally. Tenant membership is via the TenantMembership join table.' },
                        { title: 'Template → Runtime pattern', detail: 'Admin configures templates (QuestionnairePlan, DocumentationPlan, PaymentPlan) attached to PropertyPaymentMethod phases. At application creation, templates are copied into runtime instances (ApplicationPhase → QuestionnairePhase, DocumentationPhase, PaymentPhase).' },
                        { title: 'No role on OrganizationMember', detail: 'Organisation membership is purely associative. Abilities are resolved from tenant membership and/or parent-provided role context, not org-level roles. This separates "who you work for" from "what you can do".' },
                    ].map((item) => (
                        <Card key={item.title}>
                            <CardContent className="pt-4">
                                <div className="font-medium text-sm text-emerald-700 dark:text-emerald-400">{item.title}</div>
                                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">{item.detail}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </section>

            <Separator />

            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Key Enums</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                    {[
                        { name: 'PhaseCategory', values: 'QUESTIONNAIRE, DOCUMENTATION, PAYMENT, GATE' },
                        { name: 'ApplicationStatus', values: 'DRAFT, PENDING, ACTIVE, COMPLETED, CANCELLED, TERMINATED, TRANSFERRED, SUPERSEDED' },
                        { name: 'PhaseStatus', values: 'PENDING, IN_PROGRESS, AWAITING_APPROVAL, ACTIVE, COMPLETED, SKIPPED, FAILED, SUPERSEDED' },
                        { name: 'StepType', values: 'UPLOAD, REVIEW, SIGNATURE, APPROVAL, EXTERNAL_CHECK, WAIT, GENERATE_DOCUMENT, PRE_APPROVAL, UNDERWRITING, GATE' },
                        { name: 'PaymentFrequency', values: 'MONTHLY, BIWEEKLY, WEEKLY, ONE_TIME, CUSTOM, MINUTE' },
                        { name: 'UploadedBy', values: 'CUSTOMER, LENDER, DEVELOPER, LEGAL, INSURER, PLATFORM, ORGANIZATION_ONBOARDER' },
                        { name: 'ReviewDecision', values: 'PENDING, APPROVED, REJECTED, CHANGES_REQUESTED, WAIVED, REVERTED' },
                        { name: 'PromotionDiscountType', values: 'PERCENTAGE, FIXED_AMOUNT' },
                        { name: 'ApplicationAdjustmentType', values: 'PROMO_DISCOUNT, THIRD_PARTY_CREDIT, WAIVER, MANUAL_ADJUSTMENT, SURCHARGE, CORRECTION' },
                        { name: 'AdjustmentDirection', values: 'REDUCTION, ADDITION' },
                        { name: 'ApplicationAdjustmentStatus', values: 'PENDING, APPROVED, REJECTED, APPLIED, REVERSED' },
                        { name: 'AdjustmentSourceType', values: 'MANUAL, PROMO, RSA_PFA, BANK_DIRECT, SYSTEM' },
                        { name: 'TerminationType', values: 'BUYER_WITHDRAWAL, SELLER_WITHDRAWAL, MUTUAL_AGREEMENT, PAYMENT_DEFAULT, DOCUMENT_FAILURE, FRAUD, FORCE_MAJEURE, PROPERTY_UNAVAILABLE, REGULATORY, OTHER' },
                        { name: 'EventHandlerType', values: 'SEND_EMAIL, SEND_SMS, SEND_PUSH, CALL_WEBHOOK, ADVANCE_WORKFLOW, RUN_AUTOMATION, LOCK_UNIT' },
                    ].map((e) => (
                        <Card key={e.name}>
                            <CardContent className="pt-4">
                                <div className="font-mono text-sm font-medium text-emerald-700 dark:text-emerald-400">{e.name}</div>
                                <p className="text-xs text-zinc-500 mt-1 font-mono">{e.values}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </section>

            <Separator />

            <section className="space-y-8">
                <h2 className="text-2xl font-semibold">Entity Map by Domain</h2>
                <p className="text-[15px] text-zinc-600 dark:text-zinc-400">
                    Each domain groups logically related models. Total: <strong>{DOMAINS.reduce((sum, d) => sum + d.count, 0)} models</strong> across {DOMAINS.length} domains.
                </p>
                {DOMAINS.map((domain) => (
                    <div key={domain.name} className="space-y-3">
                        <div className="flex items-center gap-3">
                            <h3 className="text-lg font-semibold">{domain.name}</h3>
                            <Badge variant="outline" className="text-xs">{domain.count} models</Badge>
                        </div>
                        <Card>
                            <CardContent className="pt-4">
                                <div className="space-y-3">
                                    {domain.models.map((model) => (
                                        <div key={model.name} className="flex gap-3">
                                            <code className="text-sm font-mono text-emerald-600 dark:text-emerald-400 shrink-0 w-56">{model.name}</code>
                                            <span className="text-sm text-zinc-600 dark:text-zinc-400">{model.description}</span>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                ))}
            </section>
        </article>
    );
}
