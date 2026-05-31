'use client';

import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';

import { useAuth } from '@/context/AuthContext';
import { canAccessRoute } from '@/lib/rbac';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { Topbar } from '@/components/dashboard/Topbar';
import { NewsLoader } from '@/components/ui/NewsLoader';

export const DashboardShell = ({
    children
}: {
    children: React.ReactNode;
}) => {
    const router = useRouter();
    const pathname = usePathname();
    const { token, user, loading } = useAuth();
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

    const allowed = useMemo(() => {
        if (!user) return false;
        return canAccessRoute(user.role_id, pathname);
    }, [user, pathname]);

    useEffect(() => {
        const saved = localStorage.getItem('news_portal_sidebar_collapsed');
        setSidebarCollapsed(saved === '1');
    }, []);

    useEffect(() => {
        if (loading) return;
        if (!token || !user) {
            router.replace('/login');
        }
    }, [token, user, loading, router]);

    if (loading || !token || !user) {
        return <NewsLoader />;
    }

    const toggleSidebar = () => {
        const next = !sidebarCollapsed;
        setSidebarCollapsed(next);
        localStorage.setItem('news_portal_sidebar_collapsed', next ? '1' : '0');
    };

    return (
        <div className="flex h-screen overflow-hidden bg-background text-foreground">
            <Sidebar collapsed={sidebarCollapsed} onToggle={toggleSidebar} />
            <div className="flex flex-1 flex-col overflow-hidden">
                <Topbar sidebarCollapsed={sidebarCollapsed} onToggleSidebar={toggleSidebar} />
                <main className="flex-1 overflow-y-auto p-6" style={{ background: 'var(--background)' }}>
                    {allowed ? (
                        children
                    ) : (
                        <div className="flex h-full items-center justify-center">
                            <div className="max-w-sm text-center">
                                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-danger/10">
                                    <svg className="h-6 w-6 text-danger" viewBox="0 0 24 24" fill="none">
                                        <path d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </div>
                                <div className="text-sm font-semibold text-foreground">Access Denied</div>
                                <div className="mt-1 text-xs text-muted-foreground">
                                    Your role does not have permission to view this page.
                                </div>
                                <Link
                                    href="/dashboard"
                                    className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
                                >
                                    ← Back to Dashboard
                                </Link>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};
