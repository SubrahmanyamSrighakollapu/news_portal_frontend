'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { ChevronDown, Menu, Monitor, Moon, Search, Sun } from 'lucide-react';

import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { API_BASE_URL } from '@/lib/env';

const pageMeta: Record<string, { title: string; tag?: string }> = {
    '/dashboard':              { title: 'Dashboard',       tag: 'Home' },
    '/dashboard/categories':   { title: 'Categories',      tag: 'Admin' },
    '/dashboard/users':        { title: 'Users',           tag: 'Admin' },
    '/dashboard/news/my':      { title: 'My Articles',     tag: 'Journalist' },
    '/dashboard/news/create':  { title: 'Write Article',   tag: 'New' },
    '/dashboard/news/pending': { title: 'Review Queue',    tag: 'Editor' },
    '/dashboard/news/published':{ title: 'Published News', tag: 'Live' },
    '/dashboard/profile':      { title: 'Profile',         tag: 'Account' },
};

const roleLabel = (roleId: number) => {
    if (roleId === 1) return 'Admin';
    if (roleId === 2) return 'Editor';
    if (roleId === 3) return 'Journalist';
    return 'User';
};

const roleAvatarGradient = (roleId: number) => {
    if (roleId === 1) return 'linear-gradient(135deg, #7c3aed, #a855f7)';
    if (roleId === 2) return 'linear-gradient(135deg, #2563eb, #3b82f6)';
    if (roleId === 3) return 'linear-gradient(135deg, #059669, #10b981)';
    return 'linear-gradient(135deg, #4f46e5, #7c3aed)';
};

export const Topbar = ({
    sidebarCollapsed,
    onToggleSidebar
}: {
    sidebarCollapsed: boolean;
    onToggleSidebar: () => void;
}) => {
    const { mode, toggle, setMode } = useTheme();
    const { user } = useAuth();
    const pathname = usePathname();

    const meta = pageMeta[pathname] ?? { title: 'Dashboard' };
    const displayName = user?.full_name || (user ? roleLabel(user.role_id) : 'User');
    const displayCode = user?.employee_code || user?.user_code || '';
    const profileImageUrl =
        user?.profile_image && (user.profile_image.startsWith('http') || user.profile_image.startsWith('data:'))
            ? user.profile_image
            : user?.profile_image
              ? `${API_BASE_URL}${user.profile_image.startsWith('/') ? '' : '/'}${user.profile_image}`
              : null;

    return (
        <header
            className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-border bg-card px-5"
            style={{ boxShadow: 'var(--shadow-xs)' }}
        >
            {/* Left */}
            <div className="flex items-center gap-3">
                {sidebarCollapsed && (
                    <button
                        onClick={onToggleSidebar}
                        aria-label="Expand sidebar"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                        <Menu className="h-4 w-4" />
                    </button>
                )}

                {/* Page title + tag */}
                <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-foreground">{meta.title}</span>
                    {meta.tag && (
                        <span
                            className="hidden rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider sm:inline-block"
                            style={{
                                background: meta.tag === 'New' || meta.tag === 'Live'
                                    ? 'linear-gradient(90deg, #dc2626, #ef4444)'
                                    : 'var(--brand-light)',
                                color: meta.tag === 'New' || meta.tag === 'Live' ? '#fff' : 'var(--brand)'
                            }}
                        >
                            {meta.tag === 'Live' && (
                                <span className="mr-1 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-white align-middle" />
                            )}
                            {meta.tag}
                        </span>
                    )}
                </div>

                {/* Search */}
                <div className="relative hidden w-52 sm:block">
                    <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground/50" />
                    <input
                        placeholder="Search articles..."
                        className="h-8 w-full rounded-lg border border-border bg-muted pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground/50 transition-all focus:border-brand focus:bg-card focus:outline-none focus:ring-2 focus:ring-brand/10"
                    />
                </div>
            </div>

            {/* Right */}
            <div className="flex items-center gap-1">
                {/* Theme */}
                <button
                    onClick={() => toggle()}
                    title={mode === 'dark' ? 'Light mode' : 'Dark mode'}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                    {mode === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>

                <button
                    onClick={() => setMode('system')}
                    title="System theme"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                    <Monitor className="h-4 w-4" />
                </button>

                <div className="mx-1.5 h-5 w-px bg-border" />

                {/* Profile */}
                <Link
                    href="/dashboard/profile"
                    className="flex items-center gap-2.5 rounded-xl border border-transparent px-2.5 py-1.5 transition-all hover:border-border hover:bg-muted"
                >
                    {profileImageUrl ? (
                        <Image
                            src={profileImageUrl}
                            alt="Profile"
                            width={28}
                            height={28}
                            unoptimized
                            className="h-7 w-7 shrink-0 rounded-full object-cover"
                        />
                    ) : (
                        <div
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                            style={{ background: user ? roleAvatarGradient(user.role_id) : 'var(--brand)' }}
                        >
                            {(displayName || 'U').slice(0, 1).toUpperCase()}
                        </div>
                    )}
                    <div className="hidden sm:block">
                        <div className="text-xs font-semibold leading-tight text-foreground">
                            {displayName}
                        </div>
                        <div className="text-[10px] leading-tight text-muted-foreground">
                            {displayCode || (user ? roleLabel(user.role_id) : '')}
                        </div>
                    </div>
                    <ChevronDown className="hidden h-3.5 w-3.5 text-muted-foreground sm:block" />
                </Link>
            </div>
        </header>
    );
};
