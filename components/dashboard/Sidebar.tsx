'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
    ChevronLeft,
    ChevronRight,
    Globe,
    Home,
    LayoutGrid,
    LogOut,
    Newspaper,
    PlusSquare,
    UserCog,
    UserPen,
    UserRound,
    Users
} from 'lucide-react';

import { useAuth } from '@/context/AuthContext';
import { getSidebarItems } from '@/lib/rbac';
import { API_BASE_URL } from '@/lib/env';

const roleLabel = (roleId: number) => {
    if (roleId === 1) return 'Admin';
    if (roleId === 2) return 'Editor';
    if (roleId === 3) return 'Journalist';
    return 'User';
};

const roleBadge = (roleId: number) => {
    if (roleId === 1) return 'bg-purple-500/20 text-purple-300 border-purple-500/20';
    if (roleId === 2) return 'bg-blue-500/20 text-blue-300 border-blue-500/20';
    if (roleId === 3) return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/20';
    return 'bg-white/10 text-white/60 border-white/10';
};

const Icon = ({ name }: { name?: string }) => {
    switch (name) {
        case 'home':
            return <Home className="h-[17px] w-[17px] shrink-0" />;
        case 'categories':
            return <LayoutGrid className="h-[17px] w-[17px] shrink-0" />;
        case 'users':
            return <Users className="h-[17px] w-[17px] shrink-0" />;
        case 'editors':
            return <UserCog className="h-[17px] w-[17px] shrink-0" />;
        case 'journalists':
            return <UserPen className="h-[17px] w-[17px] shrink-0" />;
        case 'news':
            return <Newspaper className="h-[17px] w-[17px] shrink-0" />;
        case 'create':
            return <PlusSquare className="h-[17px] w-[17px] shrink-0" />;
        case 'queue':
            return <LayoutGrid className="h-[17px] w-[17px] shrink-0" />;
        case 'globe':
            return <Globe className="h-[17px] w-[17px] shrink-0" />;
        case 'profile':
            return <UserRound className="h-[17px] w-[17px] shrink-0" />;
        default:
            return <LayoutGrid className="h-[17px] w-[17px] shrink-0" />;
    }
};

export const Sidebar = ({
    collapsed,
    onToggle
}: {
    collapsed: boolean;
    onToggle: () => void;
}) => {
    const pathname = usePathname();
    const router = useRouter();
    const { user, logout } = useAuth();
    const items = getSidebarItems(user?.role_id || 0);
    const displayName = user?.full_name || (user ? roleLabel(user.role_id) : 'User');
    const displayCode = user?.employee_code || user?.user_code || '';
    const profileImageUrl =
        user?.profile_image && (user.profile_image.startsWith('http') || user.profile_image.startsWith('data:'))
            ? user.profile_image
            : user?.profile_image
              ? `${API_BASE_URL}${user.profile_image.startsWith('/') ? '' : '/'}${user.profile_image}`
              : null;

    return (
        <aside
            className="relative flex h-full flex-col overflow-hidden transition-all duration-200"
            style={{
                width: collapsed ? '64px' : '240px',
                background: 'linear-gradient(180deg, #0f172a 0%, #1a1f35 100%)',
                borderRight: '1px solid rgba(255,255,255,0.06)'
            }}
        >
            {/* subtle grid texture */}
            <div
                className="pointer-events-none absolute inset-0 opacity-[0.025]"
                style={{
                    backgroundImage: 'linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)',
                    backgroundSize: '24px 24px'
                }}
            />

            {/* Logo row */}
            <div
                className={`relative flex h-14 shrink-0 items-center border-b ${collapsed ? 'justify-center px-0' : 'justify-between px-4'}`}
                style={{ borderColor: 'rgba(255,255,255,0.06)' }}
            >
                <div className="flex items-center gap-2.5 overflow-hidden">
                    <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-black text-white"
                        style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
                    >
                        NP
                    </div>
                    {!collapsed && (
                        <div className="min-w-0">
                            <div className="truncate text-[13px] font-bold tracking-wide text-white">NEWS PORTAL</div>
                            <div className="text-[9px] uppercase tracking-widest text-white/30">Editorial Platform</div>
                        </div>
                    )}
                </div>
                {!collapsed && (
                    <button
                        onClick={onToggle}
                        aria-label="Collapse sidebar"
                        className="flex h-7 w-7 items-center justify-center rounded-md text-white/30 transition-colors hover:bg-white/10 hover:text-white/70"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </button>
                )}
            </div>

            {/* Nav */}
            <nav className="relative flex-1 overflow-y-auto px-2 py-3">
                {!collapsed && (
                    <div className="mb-2 px-2.5 text-[9px] font-bold uppercase tracking-[0.15em] text-white/25">
                        Navigation
                    </div>
                )}
                <div className="space-y-0.5">
                    {items.map((item) => {
                        const active =
                            pathname === item.href ||
                            (item.href !== '/dashboard' && pathname.startsWith(item.href));
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                title={collapsed ? item.label : undefined}
                                className={`relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] transition-all duration-150 ${
                                    active
                                        ? 'text-white'
                                        : 'text-white/40 hover:bg-white/5 hover:text-white/80'
                                } ${collapsed ? 'justify-center' : ''}`}
                                style={active ? {
                                    background: 'linear-gradient(90deg, rgba(99,102,241,0.25) 0%, rgba(99,102,241,0.08) 100%)',
                                    boxShadow: 'inset 2px 0 0 #6366f1'
                                } : {}}
                            >
                                <Icon name={item.icon} />
                                {!collapsed && <span className={`truncate ${active ? 'font-semibold' : 'font-medium'}`}>{item.label}</span>}
                            </Link>
                        );
                    })}
                </div>
            </nav>

            {/* Footer */}
            <div
                className="relative shrink-0 border-t"
                style={{ borderColor: 'rgba(255,255,255,0.06)' }}
            >
                {collapsed ? (
                    <div className="flex flex-col items-center gap-1 p-2">
                        <button
                            onClick={onToggle}
                            title="Expand"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-white/30 transition-colors hover:bg-white/10 hover:text-white/70"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </button>
                        <button
                            title="Logout"
                            onClick={() => { logout(); router.replace('/login'); }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-white/30 transition-colors hover:bg-red-500/20 hover:text-red-400"
                        >
                            <LogOut className="h-4 w-4" />
                        </button>
                    </div>
                ) : (
                    <div className="p-3">
                        {/* User info */}
                        <div className="mb-2 flex items-center gap-2.5 rounded-lg px-2 py-2">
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
                                    style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
                                >
                                    {(displayName || 'U').slice(0, 1).toUpperCase()}
                                </div>
                            )}
                            <div className="min-w-0">
                                <div className="truncate text-xs font-semibold text-white/80">
                                    {displayName}
                                </div>
                                <div className="text-[10px] text-white/30">{displayCode || (user ? roleLabel(user.role_id) : '')}</div>
                            </div>
                            <span className={`ml-auto shrink-0 rounded-full border px-1.5 py-0.5 text-[9px] font-semibold ${roleBadge(user?.role_id || 0)}`}>
                                {user ? roleLabel(user.role_id) : ''}
                            </span>
                        </div>
                        <button
                            onClick={() => { logout(); router.replace('/login'); }}
                            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] font-medium text-white/30 transition-colors hover:bg-red-500/10 hover:text-red-400"
                        >
                            <LogOut className="h-4 w-4 shrink-0" />
                            Sign out
                        </button>
                    </div>
                )}
            </div>
        </aside>
    );
};
