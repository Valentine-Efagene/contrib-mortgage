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

const SERVICES = [
    {
        name: 'parent-auth-api',
        port: 'external',
        description: 'External integration API for authentication, personas, and account lifecycle. QShelter consumes this boundary rather than owning auth runtime.',
        endpoints: ['POST /auth/login', 'POST /auth/refresh', 'GET /auth/personas', 'GET /auth/profile'],
    },
    {
        name: 'mortgage-service',
        port: 3002,
        description: 'Applications, phases, questionnaires, documentation plans, payment methods, document review workflows. Consumes SQS events for payment-phase completion.',
        endpoints: ['CRUD /applications', 'POST /applications/:id/submit', 'POST /applications/:id/documents/:docId/review', 'POST /applications/:id/adjustments', 'GET /applications/:id/adjustments', 'CRUD /payment-plans', 'CRUD /documentation-plans', 'CRUD /payment-methods'],
    },
    {
        name: 'property-service',
        port: 3003,
        description: 'Properties, variants, units, media, amenities, payment method linking. Developer-facing CRUD and customer-facing search.',
        endpoints: ['CRUD /properties', 'GET /properties/search', 'CRUD /properties/:id/variants', 'CRUD /properties/:id/variants/:vid/units', 'CRUD /properties/:id/promotions', 'POST /properties/:id/publish'],
    },
    {
        name: 'payment-service',
        port: 3004,
        description: 'Wallets, transactions, payment installments, auto-allocation. Publishes PAYMENT_PHASE_COMPLETED events via SNS.',
        endpoints: ['POST /wallets/:id/credit', 'GET /wallets/:id/balance', 'GET /installments', 'POST /installments/:id/pay'],
    },
    {
        name: 'documents-service',
        port: 3005,
        description: 'Document storage metadata and presigned S3 URL generation. Files go directly to S3; this service only tracks metadata.',
        endpoints: ['POST /documents/upload-url', 'GET /documents/:id', 'GET /documents/:id/download-url'],
    },
    {
        name: 'notification-service',
        port: 3006,
        description: 'Email and SMS notifications via SNS. Consumes notification events from SQS queue.',
        endpoints: ['POST /notifications/send', 'GET /notifications', 'PUT /notifications/:id/read'],
    },
    {
        name: 'uploader-service',
        port: 3007,
        description: 'File upload via presigned S3 URLs. Dedicated service for generating time-limited upload credentials.',
        endpoints: ['POST /upload', 'POST /upload/presigned'],
    },
];

const DECISIONS = [
    {
        title: 'Prisma with MariaDB Adapter, connectionLimit: 1',
        category: 'Database',
        rationale: 'Each Lambda container handles exactly one request at a time. Setting connectionLimit: 1 prevents pool exhaustion — with 100 concurrent Lambda containers at limit=5, that would be 500 database connections. We use @prisma/adapter-mariadb (PrismaMariaDb) instead of the default query engine for better serverless compatibility. The Prisma client is a module-scope singleton created via top-level await — not recreated per request.',
        code: 'connectionLimit: isAws ? 1 : 3  // Lambda: one request per container',
    },
    {
        title: 'ESM Output with CJS Compatibility Banner',
        category: 'Build',
        rationale: 'esbuild bundles to ESM format (.mjs) targeting Node.js 20. But some dependencies expect CommonJS globals (__dirname, __filename, require). A banner shim injects these via createRequire() and fileURLToPath(). External: @prisma/client, @aws-sdk/* (Lambda runtime provides these).',
        code: 'banner: { js: \'import { createRequire } from "module"; import { fileURLToPath } from "url"; const require = createRequire(import.meta.url);\' }',
    },
    {
        title: 'HTTP API v2 (AWS) vs REST API v1 (LocalStack)',
        category: 'API Gateway',
        rationale: 'AWS staging uses httpApi (API Gateway v2). LocalStack Community doesn\'t support v2, so we maintain a separate serverless.localstack.yml with http events (REST API v1). Both configs must be kept in sync for route parity.',
        code: 'httpApi (AWS) → timeout: 120s | http (LocalStack) → timeout: 29s (v1 hard limit)',
    },
    {
        title: 'ConfigService Singleton with SSM Pagination',
        category: 'Configuration',
        rationale: 'All config is loaded from SSM Parameter Store at /qshelter/{stage}/ with a 5-minute cache. Critical fix: SSM GetParametersByPath defaults to 10 results per page but we have 20+ parameters. A do...while(nextToken) pagination loop is mandatory. Database credentials combine SSM (host/port) with Secrets Manager (username/password).',
        code: 'do { result = await ssmClient.send(cmd); } while (nextToken = result.NextToken)',
    },
    {
        title: 'SNS/SQS Fan-Out for Inter-Service Events',
        category: 'Events',
        rationale: 'Services publish to SNS topics (payments, notifications, contract-events). SQS queues subscribe with message attribute filters. Fan-out: the payments topic delivers to both the payments queue (payment-service) and the mortgage-events queue (mortgage-service). Dead-letter queues with maxReceiveCount: 3.',
        code: 'SNS payments topic → SQS payments queue + SQS mortgage-events queue (filter: PAYMENT_PHASE_COMPLETED)',
    },
    {
        title: 'Aurora Serverless v2 with 0.5 ACU Minimum',
        category: 'Database',
        rationale: 'Aurora MySQL 8.0 (VER_3_10_0) is configured with serverlessV2MinCapacity: 0.5 and max: 2 ACU. The database no longer scales to zero; this keeps latency stable at the cost of a baseline database charge. Public subnet for dev (not production). Credentials auto-generated and stored in Secrets Manager.',
        code: 'serverlessV2MinCapacity: 0.5, serverlessV2MaxCapacity: 2',
    },
    {
        title: 'Tenant Context + Integration Boundary Checks',
        category: 'Authentication',
        rationale: 'The current direction is to preserve tenant isolation while reducing hard dependencies on authorizer-specific middleware assumptions. Route enforcement is moving toward explicit API-level integration checks and tenant-scoped RBAC boundaries.',
        code: 'tenant context + role boundary checks at API layer (integration-friendly)',
    },
    {
        title: 'Serverless Express Lazy Initialization',
        category: 'Lambda',
        rationale: 'The Express app is wrapped with @codegenie/serverless-express. The serverlessExpress instance is created lazily on first invocation and then reused across warm invocations to avoid repeated bootstrap work.',
        code: 'let instance = null; handler = async (event, context) => { if (!instance) { instance = serverlessExpress({ app }); } return instance(event, context); }',
    },
    {
        title: 'Dual CDK Stacks (AWS + LocalStack)',
        category: 'Infrastructure',
        rationale: 'real-estate-stack.ts creates VPC, RDS, NAT, security groups for AWS. localstack-stack.ts skips these (LocalStack Community doesn\'t support them) and uses hardcoded Docker MySQL. Both create identical S3 buckets, SNS topics, SQS queues, and SSM parameters — services read config by path, so both stacks must provide the same parameter names.',
        code: 'AWS: --context stage=staging | LocalStack: --context stage=localstack',
    },
    {
        title: 'npm Scripts for Deploy, Never Raw npx sls deploy',
        category: 'Deployment',
        rationale: 'Every service has deploy:localstack and deploy:staging npm scripts that build first, then deploy. Running npx sls deploy directly deploys whatever stale artifact is in dist/. Real-world bug: a source code change wasn\'t reflected in the deployed Lambda because the build step was skipped.',
        code: '"deploy:staging": "npm run build && npx sls deploy --stage staging"',
    },
    {
        title: 'Shared npm Package (@valentine-efagene/qshelter-common)',
        category: 'Monorepo',
        rationale: 'All entities, enums, types, middleware, and utilities live in a published npm package. Services resolve it from the npm registry at build time — not from workspace links or file: references. Must publish (npm run patch) before deploying after any change. Current version: 2.0.200+. Includes Prisma schema, generated client, AWS SDK wrappers, tenant utilities, and event publishers.',
        code: '"patch": "npm version patch && npm run build && npm publish --access public"',
    },
    {
        title: 'S3 Presigned URLs for File Upload',
        category: 'Storage',
        rationale: 'Backend generates time-limited presigned PUT URLs. Frontend uploads directly to S3 — files never pass through Lambda. S3 bucket has versioning, encryption (S3_MANAGED), CORS for GET/PUT/POST, lifecycle rules (30d old versions, 7d abort multipart), and BLOCK_ALL public access.',
        code: 'uploader-service → presigned URL → frontend PUT to S3 → metadata in ApplicationDocument',
    },
];

export default function ArchitecturePage() {
    return (
        <article className="space-y-10">
            <header className="space-y-3">
                <Badge variant="outline" className="text-emerald-700 border-emerald-300 bg-emerald-50">Section 5</Badge>
                <h1 className="text-3xl font-bold tracking-tight">Architecture</h1>
                <p className="text-lg text-zinc-500 max-w-2xl">
                    Seven serverless microservices, event-driven communication, and the engineering decisions that shape the system.
                </p>
            </header>

            <Separator />

            {/* High-level architecture */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">System Overview</h2>
                <div className="space-y-4 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <p>
                        QShelter is a <strong>serverless microservices monorepo</strong> with LocalStack as the primary development runtime and AWS as deployment target. Each service is a standalone Express application bundled with esbuild into a single <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">.mjs</code> file. Services share a MySQL database via Prisma ORM with tenant-scoping boundaries.
                    </p>
                    <p>
                        Inter-service communication is <strong>event-driven</strong> via SNS topics and SQS queues. The primary event flow is payment completion: when a wallet credit settles the last installment, the payment-service publishes to the <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">payments</code> SNS topic, which fans out to SQS queues consumed by both payment-service and mortgage-service.
                    </p>
                    <p>
                        Infrastructure is defined in AWS CDK (TypeScript) with two stacks: one for AWS staging/prod and one for LocalStack local development. Both stacks create identical SSM parameters so services can be environment-agnostic.
                    </p>
                </div>
            </section>

            <Separator />

            {/* AWS Infrastructure Map */}
            <section className="space-y-6">
                <h2 className="text-2xl font-semibold">AWS Infrastructure Map</h2>
                <p className="text-[15px] text-zinc-600 dark:text-zinc-400">
                    Every resource below is provisioned by the CDK stack in <code className="text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">infrastructure/lib/real-estate-stack.ts</code>.
                </p>

                {/* Networking */}
                <div className="space-y-3">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        <span className="inline-flex items-center justify-center h-6 w-6 rounded bg-blue-100 text-blue-700 text-xs font-bold dark:bg-blue-950 dark:text-blue-400">1</span>
                        Networking &amp; Compute
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <Card className="border-blue-200 dark:border-blue-800">
                            <CardContent className="pt-4 space-y-2">
                                <div className="flex items-center gap-2">
                                    <Badge className="bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-950 dark:text-blue-400 text-xs">VPC</Badge>
                                    <span className="text-sm font-medium">10.0.0.0/16 · 2 AZs</span>
                                </div>
                                <div className="text-xs text-zinc-500 space-y-1">
                                    <p><strong>Private subnets (2):</strong> Lambda functions</p>
                                    <p><strong>Public subnets (2):</strong> Aurora MySQL, NAT Gateway</p>
                                    <p><strong>NAT Gateway:</strong> 1 instance (~$32/mo) — Lambda outbound to AWS services</p>
                                </div>
                            </CardContent>
                        </Card>
                        <Card className="border-blue-200 dark:border-blue-800">
                            <CardContent className="pt-4 space-y-2">
                                <div className="flex items-center gap-2">
                                    <Badge className="bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-950 dark:text-blue-400 text-xs">API Gateway</Badge>
                                    <span className="text-sm font-medium">HTTP API v2 (shared)</span>
                                </div>
                                <div className="text-xs text-zinc-500 space-y-1">
                                    <p><strong>Provisioning:</strong> API owning service writes HTTP API ID to SSM</p>
                                    <p><strong>Consumers:</strong> Core backend services attach via shared API ID</p>
                                    <p><strong>Timeout:</strong> 120s · <strong>Access boundary:</strong> tenant-scoped API enforcement</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Lambda grid */}
                    <Card>
                        <CardContent className="pt-4">
                            <div className="text-sm font-medium mb-3">7 Lambda Functions (Private Subnets)</div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                {[
                                    { name: 'mortgage', note: 'SQS consumer' },
                                    { name: 'property', note: '' },
                                    { name: 'payment', note: 'SQS consumer' },
                                    { name: 'documents', note: '' },
                                    { name: 'notification', note: 'SQS consumer' },
                                    { name: 'uploader', note: '' },
                                ].map((svc) => (
                                    <div key={svc.name} className="rounded-lg border bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-center">
                                        <div className="text-xs font-mono font-medium text-emerald-600">{svc.name}</div>
                                        <div className="text-[10px] text-zinc-400 mt-0.5">512MB · Node 20</div>
                                        {svc.note && <div className="text-[10px] text-blue-500 mt-0.5">{svc.note}</div>}
                                    </div>
                                ))}
                            </div>
                            <div className="text-xs text-zinc-400 mt-3 space-y-0.5">
                                <p>All: Express + serverless-express · Prisma 7 + MariaDB adapter · connectionLimit: 1 · ESM (.mjs) with CJS banner</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Database & Storage */}
                <div className="space-y-3">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        <span className="inline-flex items-center justify-center h-6 w-6 rounded bg-amber-100 text-amber-700 text-xs font-bold dark:bg-amber-950 dark:text-amber-400">2</span>
                        Database &amp; Storage
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <Card className="border-amber-200 dark:border-amber-800">
                            <CardContent className="pt-4 space-y-2">
                                <div className="flex items-center gap-2">
                                    <Badge className="bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-950 dark:text-amber-400 text-xs">Aurora MySQL</Badge>
                                    <span className="text-sm font-medium">Serverless v2</span>
                                </div>
                                <div className="text-xs text-zinc-500 space-y-1">
                                    <p><strong>Engine:</strong> MySQL 8.0 (VER_3_10_0)</p>
                                    <p><strong>Capacity:</strong> 0.5–2 ACU (minimum floor, no scale-to-zero)</p>
                                    <p><strong>Database:</strong> qshelter_&#123;stage&#125;</p>
                                    <p><strong>Credentials:</strong> Auto-generated → Secrets Manager</p>
                                    <p><strong>Security:</strong> Lambda SG → port 3306</p>
                                    <p><strong>Subnet:</strong> Public (dev only — private for prod)</p>
                                    <p><strong>Wake-up:</strong> ~30s after idle period</p>
                                </div>
                            </CardContent>
                        </Card>
                        <Card className="border-amber-200 dark:border-amber-800">
                            <CardContent className="pt-4 space-y-2">
                                <div className="flex items-center gap-2">
                                    <Badge className="bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-950 dark:text-amber-400 text-xs">S3</Badge>
                                    <span className="text-sm font-medium">&#123;prefix&#125;-uploads-&#123;account&#125;</span>
                                </div>
                                <div className="text-xs text-zinc-500 space-y-1">
                                    <p><strong>Access:</strong> BLOCK_ALL public · Presigned PUT/GET URLs</p>
                                    <p><strong>Encryption:</strong> S3-Managed (SSE-S3)</p>
                                    <p><strong>Versioning:</strong> Enabled</p>
                                    <p><strong>CORS:</strong> GET, PUT, POST (all origins in dev)</p>
                                    <p><strong>Lifecycle:</strong> 30d old versions · 7d abort multipart</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Messaging */}
                <div className="space-y-3">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        <span className="inline-flex items-center justify-center h-6 w-6 rounded bg-purple-100 text-purple-700 text-xs font-bold dark:bg-purple-950 dark:text-purple-400">3</span>
                        Messaging (SNS/SQS Fan-Out)
                    </h3>

                    {/* SNS topics */}
                    <div className="grid gap-3 sm:grid-cols-3">
                        {[
                            { topic: 'notifications', subscribers: ['notifications queue → notification-service'] },
                            { topic: 'contract-events', subscribers: ['contract-events queue'] },
                            { topic: 'payments', subscribers: ['payments queue → payment-service', 'mortgage-events queue → mortgage-service (filtered: phase.payment_completed)'] },
                        ].map((t) => (
                            <Card key={t.topic} className="border-purple-200 dark:border-purple-800">
                                <CardContent className="pt-4 space-y-2">
                                    <div className="flex items-center gap-2">
                                        <Badge className="bg-purple-100 text-purple-700 border-purple-300 dark:bg-purple-950 dark:text-purple-400 text-xs">SNS</Badge>
                                        <span className="text-xs font-mono font-medium">{t.topic}</span>
                                    </div>
                                    <div className="text-xs text-zinc-500 space-y-1">
                                        {t.subscribers.map((s) => (
                                            <p key={s} className="flex items-start gap-1.5">
                                                <span className="text-purple-400 mt-0.5">↓</span>
                                                <span>{s}</span>
                                            </p>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    {/* DLQ */}
                    <Card className="border-red-200 dark:border-red-800 sm:max-w-sm">
                        <CardContent className="pt-4 space-y-1">
                            <div className="flex items-center gap-2">
                                <Badge className="bg-red-100 text-red-700 border-red-300 dark:bg-red-950 dark:text-red-400 text-xs">DLQ</Badge>
                                <span className="text-sm font-medium">Dead Letter Queue</span>
                            </div>
                            <p className="text-xs text-zinc-500">All queues → DLQ after 3 failed receives · 14-day retention</p>
                        </CardContent>
                    </Card>

                    {/* Key event flow */}
                    <Card className="border-purple-200 bg-purple-50/50 dark:border-purple-800 dark:bg-purple-950/30">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm">Key Event Flow: Payment → Phase Completion</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-col gap-1 text-xs text-zinc-600 dark:text-zinc-400">
                                {[
                                    { step: '1', label: 'Wallet credit received', service: 'payment-service' },
                                    { step: '2', label: 'Auto-allocate to PaymentInstallment', service: 'payment-service' },
                                    { step: '3', label: 'PaymentPhase.paidAmount updated (optimistic lock)', service: 'payment-service' },
                                    { step: '4', label: 'paidAmount ≥ totalAmount → phase COMPLETED', service: 'payment-service' },
                                    { step: '5', label: 'Publish to SNS payments topic', service: 'payment-service → SNS' },
                                    { step: '6', label: 'Fan-out: payments queue + mortgage-events queue (filtered)', service: 'SNS → SQS' },
                                    { step: '7', label: 'Receive phase.payment_completed event', service: 'mortgage-service' },
                                    { step: '8', label: 'autoActivatePhases → activate next phase', service: 'mortgage-service' },
                                    { step: '9', label: 'ON_ACTIVATE event triggers handlers (notifications, schedule generation)', service: 'mortgage-service' },
                                ].map((item) => (
                                    <div key={item.step} className="flex items-start gap-3">
                                        <span className="inline-flex items-center justify-center h-5 w-5 shrink-0 rounded-full bg-purple-100 text-purple-700 text-[10px] font-bold dark:bg-purple-900 dark:text-purple-300">{item.step}</span>
                                        <div>
                                            <span className="font-medium text-zinc-700 dark:text-zinc-300">{item.label}</span>
                                            <span className="text-zinc-400 ml-2">— {item.service}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Configuration & Secrets */}
                <div className="space-y-3">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        <span className="inline-flex items-center justify-center h-6 w-6 rounded bg-emerald-100 text-emerald-700 text-xs font-bold dark:bg-emerald-950 dark:text-emerald-400">4</span>
                        Configuration &amp; Secrets
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <Card className="border-emerald-200 dark:border-emerald-800">
                            <CardContent className="pt-4 space-y-2">
                                <div className="flex items-center gap-2">
                                    <Badge className="bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-400 text-xs">Secrets Manager</Badge>
                                </div>
                                <div className="text-xs text-zinc-500 space-y-0.5">
                                    <p>DB credentials (auto-generated by RDS)</p>
                                    <p>JWT access &amp; refresh secrets</p>
                                    <p>Notification config (email/SMS)</p>
                                    <p>Bootstrap secret</p>
                                    <p>Google OAuth client secret</p>
                                </div>
                            </CardContent>
                        </Card>
                        <Card className="border-emerald-200 dark:border-emerald-800">
                            <CardContent className="pt-4 space-y-2">
                                <div className="flex items-center gap-2">
                                    <Badge className="bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-400 text-xs">SSM Parameter Store</Badge>
                                    <span className="text-xs font-mono text-zinc-400">/qshelter/&#123;stage&#125;/</span>
                                </div>
                                <div className="text-xs text-zinc-500 columns-2 gap-4">
                                    {[
                                        'vpc-id', 'db-host', 'db-port', 'db-security-group-id',
                                        'lambda-security-group-id', 'private-subnet-ids',
                                        'database-secret-arn', 's3-bucket-name', 'http-api-id',
                                        'event-bus-name', 'event-bus-arn',
                                        'sns-notifications-arn', 'sns-contract-events-arn', 'sns-payments-arn',
                                        'sqs-notifications-url', 'sqs-payments-url', 'sqs-mortgage-events-url', 'sqs-dlq-url',
                                        'bootstrap-secret', 'jwt-access-secret', 'jwt-refresh-secret', 'google-client-id',
                                    ].map((p) => (
                                        <p key={p} className="font-mono text-[10px] leading-relaxed">{p}</p>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <Card className="border-emerald-200 dark:border-emerald-800">
                            <CardContent className="pt-4 space-y-2">
                                <div className="flex items-center gap-2">
                                    <Badge className="bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-400 text-xs">EventBridge</Badge>
                                    <span className="text-sm font-medium">&#123;prefix&#125;-event-bus</span>
                                </div>
                                <p className="text-xs text-zinc-500">Provisioned for future use · Logs to CloudWatch</p>
                            </CardContent>
                        </Card>
                        <Card className="border-emerald-200 dark:border-emerald-800">
                            <CardContent className="pt-4 space-y-2">
                                <div className="flex items-center gap-2">
                                    <Badge className="bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-400 text-xs">CloudWatch</Badge>
                                    <span className="text-sm font-medium">Log Groups</span>
                                </div>
                                <p className="text-xs text-zinc-500">One per service · 1-week retention · Event bus logs</p>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Request Lifecycle */}
                <div className="space-y-3">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        <span className="inline-flex items-center justify-center h-6 w-6 rounded bg-zinc-200 text-zinc-700 text-xs font-bold dark:bg-zinc-800 dark:text-zinc-300">5</span>
                        Request Lifecycle
                    </h3>
                    <Card>
                        <CardContent className="pt-4">
                            <div className="flex flex-col gap-0">
                                {[
                                    { label: 'Client', detail: 'Browser / Postman / E2E test', color: 'bg-zinc-100 dark:bg-zinc-800 border-zinc-300' },
                                    { label: 'API Gateway HTTP v2', detail: 'Route matching → Lambda invoke (no authorizer)', color: 'bg-blue-50 dark:bg-blue-950 border-blue-200' },
                                    { label: 'Lambda Cold Start', detail: 'Prisma pool (top-level await) → config load → serverless-express instance cached', color: 'bg-amber-50 dark:bg-amber-950 border-amber-200', cold: true },
                                    { label: 'Express Middleware', detail: 'CORS → JSON parser → tenant/context resolution → route match → requireRole() → Zod validation', color: 'bg-emerald-50 dark:bg-emerald-950 border-emerald-200' },
                                    { label: 'Service Layer', detail: 'createTenantPrisma(tenantId) → business logic → prisma.$transaction()', color: 'bg-emerald-50 dark:bg-emerald-950 border-emerald-200' },
                                    { label: 'Prisma 7 + MariaDB Adapter', detail: 'Single connection per container · reused across warm invocations', color: 'bg-amber-50 dark:bg-amber-950 border-amber-200' },
                                    { label: 'Aurora MySQL Serverless', detail: '0.5 ACU minimum baseline · no zero-capacity state · warm: <10ms', color: 'bg-amber-50 dark:bg-amber-950 border-amber-200' },
                                ].map((step, i, arr) => (
                                    <div key={step.label}>
                                        <div className={`rounded-lg border px-4 py-2.5 ${step.color}`}>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-medium">{step.label}</span>
                                                {step.cold && <Badge variant="outline" className="text-[10px] h-4 px-1.5 border-amber-300 text-amber-600">cold start only</Badge>}
                                            </div>
                                            <p className="text-xs text-zinc-500 mt-0.5">{step.detail}</p>
                                        </div>
                                        {i < arr.length - 1 && (
                                            <div className="flex justify-center py-0.5">
                                                <div className="text-zinc-300 dark:text-zinc-600 text-xs">↓</div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                            <div className="mt-3 flex justify-center">
                                <Badge variant="outline" className="text-xs text-zinc-400">Response: JSON → Express → serverless-express → Lambda → API Gateway → Client</Badge>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Deployment architecture */}
                <div className="space-y-3">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        <span className="inline-flex items-center justify-center h-6 w-6 rounded bg-zinc-200 text-zinc-700 text-xs font-bold dark:bg-zinc-800 dark:text-zinc-300">6</span>
                        Deployment Pipeline
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-3">
                        <Card>
                            <CardContent className="pt-4 space-y-2">
                                <div className="text-sm font-medium">CDK Stack</div>
                                <p className="text-xs text-zinc-500">Deploys VPC, Aurora, S3, SNS, SQS, SSM, Secrets Manager, EventBridge. All resource IDs/ARNs written to SSM Parameter Store.</p>
                                <Badge variant="outline" className="text-[10px] font-mono">cdk deploy --context stage=staging</Badge>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-4 space-y-2">
                                <div className="text-sm font-medium">Serverless Framework v4</div>
                                <p className="text-xs text-zinc-500">Each service: <code className="text-[10px] bg-zinc-100 dark:bg-zinc-800 px-1 rounded">npm run build</code> → esbuild → <code className="text-[10px] bg-zinc-100 dark:bg-zinc-800 px-1 rounded">sls deploy</code>. Deploy the API-owning service first so <code className="text-[10px] bg-zinc-100 dark:bg-zinc-800 px-1 rounded">/qshelter/{'{stage}'}/http-api-id</code> exists.</p>
                                <div className="flex gap-1 flex-wrap">
                                    <Badge variant="outline" className="text-[10px] font-mono">serverless.yml</Badge>
                                    <Badge variant="outline" className="text-[10px] font-mono">serverless.localstack.yml</Badge>
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-4 space-y-2">
                                <div className="text-sm font-medium">Shared Package</div>
                                <p className="text-xs text-zinc-500">@valentine-efagene/qshelter-common — Prisma schema, auth middleware, ConfigService, event publishers, types/enums.</p>
                                <Badge variant="outline" className="text-[10px] font-mono">npm run patch → npm publish</Badge>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </section>

            <Separator />

            {/* Service table */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Services</h2>
                <p className="text-[15px] text-zinc-600 dark:text-zinc-400">
                    Core services run on Node.js 20 with 512 MB memory. Authentication is delegated to the parent integration API.
                </p>
                <div className="space-y-4">
                    {SERVICES.map((service) => (
                        <Card key={service.name}>
                            <CardHeader className="pb-2">
                                <CardTitle className="flex items-center gap-3 text-base">
                                    <code className="text-emerald-600">{service.name}</code>
                                    <Badge variant="outline" className="text-xs font-mono">:{service.port}</Badge>
                                </CardTitle>
                                <CardDescription>{service.description}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-wrap gap-1.5">
                                    {service.endpoints.map((ep) => (
                                        <Badge key={ep} variant="secondary" className="text-xs font-mono">{ep}</Badge>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </section>

            <Separator />

            {/* Tech stack */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Technology Stack</h2>
                <div className="overflow-x-auto rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-40">Layer</TableHead>
                                <TableHead>Technology</TableHead>
                                <TableHead>Notes</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {[
                                { layer: 'Runtime', tech: 'Node.js 20 (nodejs20.x)', notes: 'Lambda runtime, ES modules (.mjs output)' },
                                { layer: 'Language', tech: 'TypeScript 5', notes: 'Strict mode, tsc for type checking, esbuild for bundling' },
                                { layer: 'Framework', tech: 'Express 4/5', notes: 'Wrapped with @codegenie/serverless-express for Lambda' },
                                { layer: 'ORM', tech: 'Prisma 7 + @prisma/adapter-mariadb', notes: 'Driver-based adapter (PrismaMariaDb), not default engine' },
                                { layer: 'Database', tech: 'Aurora MySQL Serverless v2', notes: 'MySQL 8.0 (VER_3_10_0), 0.5–2 ACU, no scale-to-zero' },
                                { layer: 'Validation', tech: 'Zod', notes: 'Runtime validation + OpenAPI generation via @asteasolutions/zod-to-openapi' },
                                { layer: 'API Gateway', tech: 'HTTP API v2 (AWS) / REST v1 (local)', notes: 'Dual configs: serverless.yml + serverless.localstack.yml' },
                                { layer: 'Events', tech: 'SNS + SQS', notes: '3 topics, 5 queues (incl. DLQ), message attribute filtering' },
                                { layer: 'Storage', tech: 'S3', notes: 'Presigned URLs, versioning, SSE-S3, lifecycle rules' },
                                { layer: 'Secrets', tech: 'Secrets Manager + SSM', notes: 'DB creds in Secrets Manager, config in SSM (/qshelter/{stage})' },
                                { layer: 'IaC', tech: 'AWS CDK (TypeScript)', notes: 'Two stacks: RealEstateStack (AWS) + LocalStackStack (local)' },
                                { layer: 'Deployment', tech: 'Serverless Framework v4', notes: 'npm build → sls deploy, per-service configs' },
                                { layer: 'Frontend', tech: 'Next.js 15 + React 19', notes: 'shadcn/ui, TanStack Query, Amplify hosting' },
                                { layer: 'Testing', tech: 'Playwright + Jest + Vitest', notes: '32-step E2E flow, API-level tests, service unit tests' },
                                { layer: 'Monorepo', tech: 'pnpm workspaces', notes: 'Shared package published to npm, not workspace-linked' },
                            ].map((row) => (
                                <TableRow key={row.layer}>
                                    <TableCell className="font-medium text-sm">{row.layer}</TableCell>
                                    <TableCell className="text-sm">{row.tech}</TableCell>
                                    <TableCell className="text-sm text-zinc-500">{row.notes}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </section>

            <Separator />

            {/* Architectural decisions */}
            <section className="space-y-6">
                <h2 className="text-2xl font-semibold">Key Architectural Decisions</h2>
                <p className="text-[15px] text-zinc-600 dark:text-zinc-400">
                    These are the design choices that shape the codebase — each backed by a concrete rationale from production experience.
                </p>
                <div className="space-y-4">
                    {DECISIONS.map((decision) => (
                        <Card key={decision.title}>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-base flex items-center gap-2">
                                    {decision.title}
                                    <Badge variant="outline" className="text-xs">{decision.category}</Badge>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <p className="text-sm text-zinc-600 dark:text-zinc-400">{decision.rationale}</p>
                                <pre className="text-xs bg-zinc-50 dark:bg-zinc-900 border rounded p-3 overflow-x-auto font-mono text-zinc-700 dark:text-zinc-300">
                                    {decision.code}
                                </pre>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </section>

            <Separator />

            {/* Cost */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Cost Profile</h2>
                <Card>
                    <CardContent className="pt-4 text-sm text-zinc-600 dark:text-zinc-400 space-y-2">
                        <p><strong>Dev/staging environment:</strong> ~$90/month</p>
                        <p><strong>Breakdown:</strong> NAT Gateway (~$32), Aurora Serverless v2 (0.5 ACU minimum baseline + variable usage), Lambda (pay-per-invocation), API Gateway (request-based), S3 (storage/requests), CloudWatch Logs (ingestion + retention), SNS/SQS (request-based), Secrets Manager ($0.40/secret/month + API calls), and SSM Parameter Store (API interaction costs and advanced-tier costs when used).</p>
                        <p><strong>Cost optimisation:</strong> Aurora no longer scales to 0 ACU, so database spend has a minimum floor even when traffic is low. Optimisation focuses on teardown during inactivity, log retention controls, and minimizing unnecessary invocations/requests across Lambda, API Gateway, SNS/SQS, SSM, and Secrets Manager.</p>
                    </CardContent>
                </Card>
            </section>
        </article>
    );
}
