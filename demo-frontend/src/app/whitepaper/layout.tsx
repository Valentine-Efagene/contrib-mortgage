'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
    FileText,
    Lightbulb,
    Users,
    Layers,
    Server,
    GitBranch,
    Database,
    Map,
    Shield,
    ArrowLeft,
    Settings2,
} from 'lucide-react';

const NAV_ITEMS = [
    { href: '/whitepaper', label: 'Overview', icon: FileText, exact: true },
    { href: '/whitepaper/vision', label: 'Vision & Problem', icon: Lightbulb },
    { href: '/whitepaper/users', label: 'Users & Personas', icon: Users },
    { href: '/whitepaper/features', label: 'Core Features', icon: Layers },
    { href: '/whitepaper/configuration', label: 'Configuration Engine', icon: Settings2 },
    { href: '/whitepaper/mortgage-flow', label: 'Mortgage Flow', icon: GitBranch },
    { href: '/whitepaper/architecture', label: 'Architecture', icon: Server },
    { href: '/whitepaper/data-model', label: 'Data Model', icon: Database },
    { href: '/whitepaper/access-control', label: 'Access Control', icon: Shield },
    { href: '/whitepaper/roadmap', label: 'Roadmap', icon: Map },
];

export default function WhitepaperLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    return (
        <div className="min-h-screen bg-white dark:bg-zinc-950">
            {/* Top bar */}
            <header className="sticky top-0 z-50 border-b bg-white/90 backdrop-blur-sm dark:bg-zinc-950/90">
                <div className="flex h-14 items-center px-6 gap-4">
                    <Link
                        href="/"
                        className="flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Home
                    </Link>
                    <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-800" />
                    <div className="flex items-center gap-2">
                        <div className="h-6 w-6 rounded bg-emerald-600 flex items-center justify-center">
                            <span className="text-white font-bold text-[10px]">QS</span>
                        </div>
                        <span className="font-semibold text-sm">QShelter Whitepaper</span>
                    </div>
                    <span className="ml-auto text-xs text-zinc-400 font-mono">v1.0 — February 2026</span>
                </div>
            </header>

            <div className="flex">
                {/* Sidebar */}
                <aside className="sticky top-14 hidden md:block w-64 shrink-0 border-r h-[calc(100vh-3.5rem)] overflow-y-auto py-6 px-4">
                    <nav className="space-y-1">
                        {NAV_ITEMS.map((item) => {
                            const Icon = item.icon;
                            const isActive = item.exact
                                ? pathname === item.href
                                : pathname.startsWith(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={cn(
                                        'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                                        isActive
                                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                                            : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100'
                                    )}
                                >
                                    <Icon className="h-4 w-4 shrink-0" />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>
                </aside>

                {/* Mobile nav */}
                <div className="md:hidden sticky top-14 z-40 border-b bg-white dark:bg-zinc-950 w-full overflow-x-auto">
                    <nav className="flex gap-1 px-4 py-2">
                        {NAV_ITEMS.map((item) => {
                            const isActive = item.exact
                                ? pathname === item.href
                                : pathname.startsWith(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={cn(
                                        'whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
                                        isActive
                                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                                            : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                                    )}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                {/* Content */}
                <main className="flex-1 min-w-0 max-w-4xl px-8 py-10 lg:px-12">
                    {children}
                </main>
            </div>
        </div>
    );
}
