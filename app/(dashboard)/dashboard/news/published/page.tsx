'use client';

import { useEffect, useState } from 'react';

import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { DataTable, Pagination } from '@/components/ui/DataTable';
import { ActionMenu } from '@/components/ui/ActionMenu';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { getErrorMessage } from '@/lib/errors';
import { newsService } from '@/lib/services/news';
import { ExternalLink, ToggleLeft } from 'lucide-react';

type PublicArticle = {
    id: number;
    title: string;
    slug: string;
    short_description: string | null;
    category_id: number;
    category_name: string | null;
    created_by_name: string | null;
    published_at: string | null;
    view_count: number;
};

const fmtDate = (s: string | null) =>
    s ? new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

export default function PublishedNewsPage() {
    const { user } = useAuth();
    const toast = useToast();

    const [items, setItems] = useState<PublicArticle[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);

    const load = async () => {
        setError(null);
        setLoading(true);
        try {
            const res = await apiFetch<{
                success: boolean;
                data: PublicArticle[];
                pagination?: { page: number; limit: number; total: number; total_pages: number };
            }>(`/api/public/news?limit=10&page=${page}`);
            setItems(res.data || []);
            setPagination(res.pagination || null);
        } catch (e: unknown) {
            setError(getErrorMessage(e));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page]);

    const isAdmin = Number(user?.role_id || 0) === 1;

    const unpublish = async (id: number, title: string) => {
        try {
            await newsService.adminUnpublish(id);
            toast.success('Unpublished', title);
            await load();
        } catch (e: unknown) {
            toast.error('Unpublish failed', getErrorMessage(e));
        }
    };

    return (
        <div className="space-y-5">
            <Card>
                <CardHeader
                    title="Published News"
                    subtitle="Live public feed"
                    action={
                        <Button variant="secondary" size="sm" onClick={load}>
                            Refresh
                        </Button>
                    }
                />

                {error && <div className="px-6 py-3 text-sm text-danger">{error}</div>}

                <DataTable<PublicArticle>
                    loading={loading}
                    rows={items}
                    keyForRow={(r) => r.id}
                    pagination={pagination}
                    onPageChange={setPage}
                    emptyTitle="No published articles"
                    emptySubtitle="Approved articles will appear here once published."
                    columns={[
                        {
                            header: 'Article',
                            cell: (a) => (
                                <div className="min-w-0">
                                    <div className="truncate font-semibold text-foreground">{a.title}</div>
                                    {a.short_description && (
                                        <div className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                                            {a.short_description}
                                        </div>
                                    )}
                                </div>
                            )
                        },
                        {
                            header: 'Category',
                            className: 'w-28',
                            cell: (a) => <span className="text-sm text-muted-foreground">{a.category_name || '—'}</span>
                        },
                        {
                            header: 'Published',
                            className: 'w-32',
                            cell: (a) => <span className="text-xs text-muted-foreground">{fmtDate(a.published_at)}</span>
                        },
                        {
                            header: 'Views',
                            className: 'w-20',
                            cell: (a) => (
                                <span className="text-sm font-bold text-foreground">{a.view_count.toLocaleString()}</span>
                            )
                        },
                        {
                            header: 'Status',
                            className: 'w-20',
                            cell: () => <StatusBadge label="Published" preset="published" dot />
                        },
                        {
                            header: 'Actions',
                            className: 'w-12 text-right',
                            cell: (a) => (
                                <div className="flex justify-end">
                                    <ActionMenu
                                        items={[
                                            {
                                                label: 'Open public',
                                                icon: <ExternalLink className="h-4 w-4" />,
                                                onClick: () => window.open(`/api/public/news/slug/${a.slug}`, '_blank')
                                            },
                                            ...(isAdmin
                                                ? [
                                                      {
                                                          label: 'Unpublish',
                                                          icon: <ToggleLeft className="h-4 w-4" />,
                                                          onClick: () => unpublish(a.id, a.title)
                                                      }
                                                  ]
                                                : [])
                                        ]}
                                    />
                                </div>
                            )
                        }
                    ]}
                />
            </Card>
        </div>
    );
}
