import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
    Lightbulb,
    Users,
    Layers,
    Server,
    GitBranch,
    Database,
    Map,
    Shield,
    ArrowRight,
    Settings2,
} from 'lucide-react';

const SECTIONS = [
    { href: '/whitepaper/vision', label: 'Vision & Problem', icon: Lightbulb, description: 'Why QShelter exists, the market gap it fills, and the value it delivers to each stakeholder.' },
    { href: '/whitepaper/users', label: 'Users & Personas', icon: Users, description: 'The seven actor archetypes, their goals, and how they interact inside the platform.' },
    { href: '/whitepaper/features', label: 'Core Features', icon: Layers, description: 'Twelve feature domains — from property management to contract termination.' },
    { href: '/whitepaper/configuration', label: 'Configuration Engine', icon: Settings2, description: 'The core selling point — how payment methods, phases, and plan templates compose into arbitrarily complex purchase journeys without code changes.' },
    { href: '/whitepaper/mortgage-flow', label: 'Mortgage Flow', icon: GitBranch, description: 'The canonical 5-phase MREIF 10/90 journey: questionnaire → sales offer → KYC → downpayment → mortgage offer.' },
    { href: '/whitepaper/architecture', label: 'Architecture', icon: Server, description: 'Seven serverless microservices, AWS infrastructure diagrams, event-driven communication, and key engineering decisions.' },
    { href: '/whitepaper/data-model', label: 'Data Model', icon: Database, description: '92 Prisma models across 14 domain areas — the full entity map.' },
    { href: '/whitepaper/access-control', label: 'Access Control', icon: Shield, description: 'Tenant isolation, federated users, integration context handling, and RBAC enforcement boundaries.' },
    { href: '/whitepaper/roadmap', label: 'Roadmap', icon: Map, description: 'Eight phases from foundation infrastructure through scale — 20 planned features.' },
];

export default function WhitepaperOverview() {
    return (
        <article className="space-y-12">
            {/* Title block */}
            <header className="space-y-4">
                <div className="flex items-center gap-3">
                    <Badge variant="outline" className="text-emerald-700 border-emerald-300 bg-emerald-50">Whitepaper v1.0</Badge>
                    <Badge variant="outline" className="text-zinc-500">April 2026</Badge>
                </div>
                <h1 className="text-4xl font-bold tracking-tight">QShelter Platform</h1>
                <p className="text-xl text-zinc-500 max-w-2xl">
                    A technical whitepaper covering QShelter as a tenant-isolated external FSM platform that upstream applications can integrate without hard domain coupling.
                </p>
            </header>

            <Separator />

            {/* Executive summary */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Executive Summary</h2>
                <div className="prose prose-zinc dark:prose-invert max-w-none space-y-4 text-[15px] leading-relaxed">
                    <p>
                        <strong>QShelter</strong> is a multi-tenant orchestration platform for configurable real-estate purchase journeys. It can operate as an external finite-state-machine engine that upstream applications plug into, while preserving strict tenant isolation.
                    </p>
                    <p>
                        The platform serves <strong>seven distinct actor types</strong> (admin, mortgage ops, agent, lender ops, legal, finance, and customer) across <strong>six organisation types</strong> (Platform, Bank, Developer, Legal, Insurer, Government). Every piece of data is tenant-isolated; a single user can hold different roles in different tenants.
                    </p>
                    <p>
                        Day-to-day development is <strong>LocalStack-first</strong> for speed and cost control, with AWS staging/prod parity maintained for deployment. The backend remains a serverless microservices monorepo and the frontend is a Next.js 15 application hosted on AWS Amplify.
                    </p>
                </div>
            </section>

            {/* Key numbers */}
            <section>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                        { label: 'Services', value: '7' },
                        { label: 'Prisma Models', value: '92' },
                        { label: 'System Roles', value: '7' },
                        { label: 'Org Types', value: '6' },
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

            <Separator />

            {/* Section index */}
            <section className="space-y-6">
                <h2 className="text-2xl font-semibold">Document Sections</h2>
                <div className="grid gap-4 md:grid-cols-2">
                    {SECTIONS.map((section) => {
                        const Icon = section.icon;
                        return (
                            <Link key={section.href} href={section.href} className="group">
                                <Card className="h-full transition-colors group-hover:border-emerald-300 dark:group-hover:border-emerald-700">
                                    <CardHeader className="pb-2">
                                        <CardTitle className="flex items-center gap-2 text-base">
                                            <Icon className="h-4 w-4 text-emerald-600" />
                                            {section.label}
                                            <ArrowRight className="h-3.5 w-3.5 ml-auto opacity-0 group-hover:opacity-100 transition-opacity text-emerald-600" />
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <CardDescription className="text-sm">{section.description}</CardDescription>
                                    </CardContent>
                                </Card>
                            </Link>
                        );
                    })}
                </div>
            </section>

            <Separator />

            {/* Tech snapshot */}
            <section className="space-y-4">
                <h2 className="text-2xl font-semibold">Technology Snapshot</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                    <Card>
                        <CardHeader className="pb-2"><CardTitle className="text-base">Backend</CardTitle></CardHeader>
                        <CardContent className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                            <p>Node.js 20 &middot; TypeScript &middot; Express &middot; Prisma ORM 7</p>
                            <p>AWS Lambda &middot; API Gateway HTTP API v2 &middot; Aurora MySQL Serverless v2</p>
                            <p>SNS/SQS event bus &middot; S3 &middot; Secrets Manager &middot; SSM Parameter Store</p>
                            <p>Serverless Framework v4 &middot; AWS CDK (infra)</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2"><CardTitle className="text-base">Frontend</CardTitle></CardHeader>
                        <CardContent className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                            <p>Next.js 15 &middot; React 19 &middot; TypeScript</p>
                            <p>TailwindCSS &middot; shadcn/ui &middot; TanStack Query</p>
                            <p>Zod validation &middot; AWS Amplify hosting</p>
                            <p>Playwright E2E tests (32-step mortgage flow)</p>
                        </CardContent>
                    </Card>
                </div>
            </section>
        </article>
    );
}
