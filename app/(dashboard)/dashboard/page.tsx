'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import { useAuth } from '@/context/AuthContext';
import { getSidebarItems } from '@/lib/rbac';
import { apiFetch } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';

type DashboardSummary = {
    role_id: number;
    users?: {
        active_editors?: number;
        active_journalists?: number;
    };
    articles?: Record<string, number | undefined>;
    headlines?: {
        total?: number;
        active?: number;
    };
    polls?: {
        total?: number;
        active?: number;
        total_votes?: number;
    };
    seo?: {
        total_keywords?: number;
        most_used?: Array<{ id: number; keyword: string; usage_count: number }>;
    };
};

const roleLabel = (roleId: number) => {
    if (roleId === 1) return 'Admin';
    if (roleId === 2) return 'Editor';
    if (roleId === 3) return 'Journalist';
    return 'User';
};

const roleConfig = (roleId: number) => {
    if (roleId === 1) return { gradient: 'linear-gradient(135deg, #6d28d9 0%, #4f46e5 100%)', tag: 'Full Platform Access' };
    if (roleId === 2) return { gradient: 'linear-gradient(135deg, #1d4ed8 0%, #0284c7 100%)', tag: 'Editorial Access' };
    if (roleId === 3) return { gradient: 'linear-gradient(135deg, #065f46 0%, #059669 100%)', tag: 'Journalist Access' };
    return { gradient: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)', tag: 'Dashboard' };
};

const iconMap: Record<string, React.ReactNode> = {
    categories: <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>,
    users:      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none"><path d="M16 19c0-2.2-1.8-4-4-4s-4 1.8-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><path d="M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" stroke="currentColor" strokeWidth="1.5" /></svg>,
    news:       <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none"><path d="M6 7h9M6 11h12M6 15h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><path d="M4 4h16v16H4V4Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>,
    create:     <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>,
    queue:      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none"><path d="M7 7h10M7 12h10M7 17h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><path d="M5 4h14v16H5V4Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>,
    globe:      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none"><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" stroke="currentColor" strokeWidth="1.5" /><path d="M3 12h18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><path d="M12 3c3 3.5 3 14 0 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><path d="M12 3c-3 3.5-3 14 0 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>,
    profile:    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none"><path d="M20 21c0-4-3.6-7-8-7s-8 3-8 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke="currentColor" strokeWidth="1.5" /></svg>,
};

export default function DashboardHomePage() {
    const { user } = useAuth();
    const items = getSidebarItems(user?.role_id || 0).filter(i => i.href !== '/dashboard');
    const cfg = roleConfig(user?.role_id || 0);

    const roleId = Number(user?.role_id || 0);
    const [summary, setSummary] = useState<DashboardSummary | null>(null);
    const [loadingSummary, setLoadingSummary] = useState(false);
    const [summaryError, setSummaryError] = useState<string | null>(null);

    useEffect(() => {
        if (!roleId) return;
        const load = async () => {
            setLoadingSummary(true);
            setSummaryError(null);
            try {
                const res = await apiFetch<{ success: boolean; data: DashboardSummary }>('/api/dashboard/summary', { auth: true });
                setSummary(res.data);
            } catch (e) {
                setSummaryError(getErrorMessage(e));
            } finally {
                setLoadingSummary(false);
            }
        };
        load();
    }, [roleId]);

    const cards = (() => {
        const s = summary || {};
        if (roleId === 1) {
            return [
                { label: 'Active Journalists', value: s?.users?.active_journalists ?? 0 },
                { label: 'Active Editors', value: s?.users?.active_editors ?? 0 },
                { label: 'Published Articles', value: s?.articles?.published ?? 0 },
                { label: 'Admin Review', value: s?.articles?.admin_review ?? 0 },
                { label: 'Editor Pending', value: s?.articles?.editor_pending ?? 0 },
                { label: 'Under Review', value: s?.articles?.under_review ?? 0 },
                { label: 'Total Headlines', value: s?.headlines?.total ?? 0 },
                { label: 'Active Headlines', value: s?.headlines?.active ?? 0 },
                { label: 'Active Polls', value: s?.polls?.active ?? 0 },
                { label: 'Total Poll Votes', value: s?.polls?.total_votes ?? 0 },
                { label: 'Total SEO Keywords', value: s?.seo?.total_keywords ?? 0 }
            ];
        }
        if (roleId === 2) {
            return [
                { label: 'Pending', value: s?.articles?.editor_pending ?? 0 },
                { label: 'Under Review', value: s?.articles?.under_review ?? 0 },
                { label: 'Sent to Admin', value: s?.articles?.admin_review ?? 0 },
                { label: 'Changes Requested', value: (s?.articles?.changes_requested ?? 0) + (s?.articles?.editor_changes_requested ?? 0) },
            ];
        }
        if (roleId === 3) {
            return [
                { label: 'Drafts', value: s?.articles?.drafts ?? 0 },
                { label: 'In Review', value: s?.articles?.in_review ?? 0 },
                { label: 'Changes Requested', value: s?.articles?.changes_requested ?? 0 },
                { label: 'Published', value: s?.articles?.published ?? 0 },
            ];
        }
        return [];
    })();

    return (
        <div className="space-y-6">

            {/* Welcome banner */}
            <div
                className="relative overflow-hidden rounded-2xl p-7 text-white"
                style={{ background: cfg.gradient, boxShadow: 'var(--shadow-lg)' }}
            >
                {/* Grid texture */}
                <div className="pointer-events-none absolute inset-0 opacity-[0.05]"
                    style={{
                        backgroundImage: 'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)',
                        backgroundSize: '36px 36px'
                    }}
                />
                {/* Glow */}
                <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
                <div className="absolute -bottom-8 left-1/3 h-32 w-32 rounded-full bg-white/10 blur-2xl" />

                <div className="relative flex items-start justify-between gap-6">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-widest backdrop-blur-sm">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                            {cfg.tag}
                        </div>
                        <h1 className="mt-4 text-3xl font-black tracking-tight">
                            Welcome back, {user ? roleLabel(user.role_id) : 'User'}
                        </h1>
                        <p className="mt-1.5 text-sm text-white/65">
                            Your editorial workspace is ready
                        </p>
                    </div>
                    <div className="hidden shrink-0 text-right sm:block">
                        <div className="text-[10px] font-bold uppercase tracking-widest text-white/40">Role</div>
                        <div className="mt-1 text-2xl font-black">{user ? roleLabel(user.role_id) : '—'}</div>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div>
                <div className="mb-4 flex items-center gap-2.5">
                    <div className="h-4 w-0.5 rounded-full bg-brand" />
                    <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                        Dashboard
                    </span>
                </div>

                {summaryError && (
                    <div className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">
                        {summaryError}
                    </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {cards.map((c) => (
                        <div
                            key={c.label}
                            className="rounded-2xl border border-border bg-card px-5 py-4"
                            style={{ boxShadow: 'var(--shadow-sm)' }}
                        >
                            <div className="text-2xl font-black text-foreground">
                                {loadingSummary ? '—' : Number(c.value || 0).toLocaleString()}
                            </div>
                            <div className="mt-1 text-xs font-semibold text-muted-foreground">{c.label}</div>
                        </div>
                    ))}
                </div>

                {roleId === 1 && (summary?.seo?.most_used?.length || 0) > 0 && (
                    <div className="mt-5 rounded-2xl border border-border bg-card px-5 py-4" style={{ boxShadow: 'var(--shadow-sm)' }}>
                        <div className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">Most Used Keywords</div>
                        <div className="mt-3 flex flex-wrap gap-2">
                            {summary?.seo?.most_used?.map((k) => (
                                <div
                                    key={k.id}
                                    className="inline-flex items-center gap-2 rounded-full border border-border bg-muted px-3 py-1 text-xs font-semibold text-foreground"
                                >
                                    <span>{k.keyword}</span>
                                    <span className="rounded-full bg-foreground/10 px-2 py-0.5 text-[11px] text-foreground">
                                        {k.usage_count}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Quick access */}
            <div>
                <div className="mb-4 flex items-center gap-2.5">
                    <div className="h-4 w-0.5 rounded-full bg-brand" />
                    <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                        Quick Access
                    </span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lg"
                            style={{ boxShadow: 'var(--shadow-sm)' }}
                        >
                            {/* Hover glow */}
                            <div className="absolute inset-0 bg-gradient-to-br from-brand/[0.04] to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />

                            <div className="relative flex items-center gap-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-muted-foreground transition-all duration-200 group-hover:border-brand/30 group-hover:bg-brand group-hover:text-white">
                                    {iconMap[item.icon ?? ''] ?? iconMap['news']}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="text-sm font-bold text-foreground">{item.label}</div>
                                    <div className="mt-0.5 text-xs text-muted-foreground">Open module</div>
                                </div>
                                <svg className="h-4 w-4 shrink-0 text-muted-foreground/30 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-brand" viewBox="0 0 24 24" fill="none">
                                    <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}
