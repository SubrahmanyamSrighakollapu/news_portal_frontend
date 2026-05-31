'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { DataTable, Pagination } from '@/components/ui/DataTable';
import { Input } from '@/components/ui/Input';
import { ActionMenu } from '@/components/ui/ActionMenu';
import { useToast } from '@/context/ToastContext';
import { getErrorMessage } from '@/lib/errors';
import { newsService, ArticleRow, PendingComment, TimelineEntry } from '@/lib/services/news';
import { buildQuery } from '@/lib/services/http';
import { Clock, MessageSquareText, Pencil, Send, Trash2 } from 'lucide-react';
import { ArticleTimeline } from '@/components/ui/ArticleTimeline';
import { Modal } from '@/components/ui/Modal';

const fmtDate = (s: string) =>
    new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const statusLabel = (status: string) => {
    const s = String(status || '');
    const map: Record<string, string> = {
        ADMIN_DRAFT: 'Admin Draft',
        JOURNALIST_DRAFT: 'Draft',
        EDITOR_PENDING: 'Editor Pending',
        UNDER_REVIEW: 'Under Review',
        ADMIN_REVIEW: 'Admin Review',
        EDITOR_CHANGES_REQUESTED: 'Editor Changes Requested',
        CHANGES_REQUESTED: 'Changes Requested',
        APPROVED: 'Approved',
        PUBLISHED: 'Published',
        UNPUBLISHED: 'Unpublished',
        ARCHIVED: 'Archived',
        REJECTED: 'Rejected'
    };
    return map[s] || s;
};

export default function MyNewsPage() {
    const toast = useToast();

    const [items, setItems] = useState<ArticleRow[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [page, setPage] = useState(1);

    const [submitOpen, setSubmitOpen] = useState(false);
    const [submitBusy, setSubmitBusy] = useState(false);
    const [submitRow, setSubmitRow] = useState<ArticleRow | null>(null);
    const [editorOptions, setEditorOptions] = useState<Array<{ id: number; full_name: string }>>([]);
    const [assignedEditorId, setAssignedEditorId] = useState<number | null>(null);

    const [commentOpen, setCommentOpen] = useState(false);
    const [commentBusy, setCommentBusy] = useState(false);
    const [commentData, setCommentData] = useState<PendingComment | null>(null);
    const [commentTitle, setCommentTitle] = useState('');

    const [timelineOpen, setTimelineOpen] = useState(false);
    const [timelineBusy, setTimelineBusy] = useState(false);
    const [timelineItems, setTimelineItems] = useState<TimelineEntry[]>([]);
    const [timelineTitle, setTimelineTitle] = useState('');

    useEffect(() => {
        const t = window.setTimeout(() => setDebouncedSearch(search), 300);
        return () => window.clearTimeout(t);
    }, [search]);

    useEffect(() => setPage(1), [debouncedSearch]);

    const load = async () => {
        setError(null);
        setLoading(true);
        try {
            const res = await newsService.list({ page, limit: 10, q: debouncedSearch || undefined });
            setItems(res.items);
            setPagination(res.pagination);
        } catch (e: unknown) {
            setError(getErrorMessage(e));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page, debouncedSearch]);

    const canSubmit = (row: ArticleRow) => {
        return ['JOURNALIST_DRAFT', 'CHANGES_REQUESTED', 'EDITOR_CHANGES_REQUESTED', 'REJECTED'].includes(row.current_status);
    };

    const canEdit = (row: ArticleRow) => {
        return ['JOURNALIST_DRAFT', 'CHANGES_REQUESTED', 'EDITOR_CHANGES_REQUESTED'].includes(row.current_status);
    };

    const openSubmit = async (row: ArticleRow) => {
        setSubmitRow(row);
        setAssignedEditorId(null);
        setEditorOptions([]);
        setSubmitOpen(true);
        try {
            const editors = await newsService.options.editorsByCategory(row.category_id);
            setEditorOptions(editors);
            setAssignedEditorId(editors.length > 0 ? editors[0].id : null);
        } catch (e: unknown) {
            toast.error('Failed to load editors', getErrorMessage(e));
        }
    };

    const doSubmit = async () => {
        if (!submitRow) return;
        if (!assignedEditorId) {
            toast.error('Editor required', 'Please select an editor for this category');
            return;
        }
        setSubmitBusy(true);
        try {
            await newsService.submitToEditor(submitRow.id, { assigned_editor_id: assignedEditorId });
            toast.success('Submitted', 'Sent to editor successfully');
            setSubmitOpen(false);
            await load();
        } catch (e: unknown) {
            toast.error('Submit failed', getErrorMessage(e));
        } finally {
            setSubmitBusy(false);
        }
    };

    const doDelete = async (row: ArticleRow) => {
        if (!confirm(`Delete article "${row.title}"?`)) return;
        try {
            await newsService.remove(row.id);
            toast.success('Deleted', row.title);
            await load();
        } catch (e: unknown) {
            toast.error('Delete failed', getErrorMessage(e));
        }
    };

    const openComment = async (row: ArticleRow) => {
        setCommentTitle(row.title);
        setCommentData(null);
        setCommentOpen(true);
        setCommentBusy(true);
        try {
            const data = await newsService.getPendingComment(row.id);
            setCommentData(data);
        } catch (e: unknown) {
            toast.error('Failed to load comment', getErrorMessage(e));
            setCommentOpen(false);
        } finally {
            setCommentBusy(false);
        }
    };

    const openTimeline = async (row: ArticleRow) => {
        setTimelineTitle(row.title);
        setTimelineItems([]);
        setTimelineOpen(true);
        setTimelineBusy(true);
        try {
            const data = await newsService.getTimeline(row.id);
            setTimelineItems(data);
        } catch (e: unknown) {
            toast.error('Failed to load timeline', getErrorMessage(e));
            setTimelineOpen(false);
        } finally {
            setTimelineBusy(false);
        }
    };

    const publishedCount = useMemo(
        () => items.filter((a) => a.current_status === 'PUBLISHED').length,
        [items]
    );
    const pendingCount = useMemo(
        () => items.filter((a) => ['EDITOR_PENDING', 'UNDER_REVIEW', 'ADMIN_REVIEW'].includes(a.current_status)).length,
        [items]
    );
    const draftCount = useMemo(
        () => items.filter((a) => a.current_status === 'JOURNALIST_DRAFT').length,
        [items]
    );

    return (
        <div className="space-y-5">
            {!loading && items.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                        { label: 'Total', value: items.length, color: 'text-brand' },
                        { label: 'Published', value: publishedCount, color: 'text-success' },
                        { label: 'In Review', value: pendingCount, color: 'text-warning' },
                        { label: 'Drafts', value: draftCount, color: 'text-muted-foreground' }
                    ].map((s) => (
                        <div
                            key={s.label}
                            className="rounded-xl border border-border bg-card px-4 py-3.5"
                            style={{ boxShadow: 'var(--shadow-sm)' }}
                        >
                            <div className={`text-2xl font-black ${s.color}`}>{s.value}</div>
                            <div className="mt-0.5 text-xs text-muted-foreground">{s.label}</div>
                        </div>
                    ))}
                </div>
            )}

            <Card>
                <CardHeader
                    title="My Articles"
                    subtitle="Drafts and submissions"
                    action={
                        <div className="flex items-center gap-2">
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search title or slug…"
                                className="w-64"
                            />
                            <Link href="/dashboard/news/create">
                                <Button size="sm">New</Button>
                            </Link>
                        </div>
                    }
                />

                {error && (
                    <div className="px-6 py-3 text-sm text-danger">{error}</div>
                )}

                <DataTable<ArticleRow>
                    rows={items}
                    loading={loading}
                    pagination={pagination}
                    onPageChange={setPage}
                    keyForRow={(r) => r.id}
                    emptyTitle="No articles"
                    emptySubtitle="Create your first draft."
                    columns={[
                        {
                            header: 'Title',
                            cell: (r) => (
                                <div className="min-w-0">
                                    <div className="truncate font-semibold text-foreground">{r.title}</div>
                                    <div className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground/70">
                                        {r.slug}
                                    </div>
                                </div>
                            )
                        },
                        {
                            header: 'Category',
                            className: 'w-44',
                            cell: (r) => <span className="text-muted-foreground">{r.category_name || '—'}</span>
                        },
                        {
                            header: 'Status',
                            className: 'w-40',
                            cell: (r) => <StatusBadge label={statusLabel(r.current_status)} dot />
                        },
                        {
                            header: 'Updated',
                            className: 'w-32',
                            cell: (r) => <span className="text-xs text-muted-foreground">{fmtDate(r.updated_at)}</span>
                        },
                        {
                            header: 'Actions',
                            className: 'w-14 text-right',
                            cell: (r) => (
                                <div className="flex justify-end">
                                    <ActionMenu
                                        items={[
                                            {
                                                label: canEdit(r) ? 'Edit' : 'Open',
                                                icon: <Pencil className="h-4 w-4" />,
                                                onClick: () => {
                                                    window.location.href = `/dashboard/news/edit/${r.id}${buildQuery({ slug: r.slug })}`;
                                                }
                                            },
                                            {
                                                label: 'View Comment',
                                                icon: <MessageSquareText className="h-4 w-4" />,
                                                disabled: !r.has_pending_comment,
                                                onClick: () => openComment(r)
                                            },
                                            {
                                                label: 'Timeline',
                                                icon: <Clock className="h-4 w-4" />,
                                                onClick: () => openTimeline(r)
                                            },
                                            {
                                                label: 'Submit to editor',
                                                icon: <Send className="h-4 w-4" />,
                                                disabled: !canSubmit(r),
                                                onClick: () => openSubmit(r)
                                            },
                                            {
                                                label: 'Delete',
                                                icon: <Trash2 className="h-4 w-4" />,
                                                danger: true,
                                                onClick: () => doDelete(r)
                                            }
                                        ]}
                                    />
                                </div>
                            )
                        }
                    ]}
                />
            </Card>

            <Modal
                open={commentOpen}
                onClose={() => setCommentOpen(false)}
                title="Latest Comment"
                description={commentTitle}
                size="md"
                footer={null}
            >
                {commentBusy ? (
                    <div className="text-sm text-muted-foreground">Loading…</div>
                ) : !commentData ? (
                    <div className="text-sm text-muted-foreground">No comment available.</div>
                ) : (
                    <div className="space-y-3">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <div className="text-xs font-semibold text-muted-foreground">Commented By</div>
                                <div className="text-sm font-semibold text-foreground">
                                    {commentData.commented_by_name || '—'}
                                    {commentData.commented_by_role_name ? ` (${commentData.commented_by_role_name})` : ''}
                                </div>
                            </div>
                            <div>
                                <div className="text-xs font-semibold text-muted-foreground">Commented On</div>
                                <div className="text-sm font-semibold text-foreground">
                                    {new Date(commentData.created_at).toLocaleString()}
                                </div>
                            </div>
                        </div>
                        <div>
                            <div className="text-xs font-semibold text-muted-foreground">Comment</div>
                            <div className="mt-1 whitespace-pre-wrap rounded-xl border border-border bg-muted/30 px-4 py-3 text-sm text-foreground">
                                {commentData.comment}
                            </div>
                        </div>
                    </div>
                )}
            </Modal>

            <Modal
                open={timelineOpen}
                onClose={() => setTimelineOpen(false)}
                title="Article Timeline"
                description={timelineTitle}
                size="lg"
                variant="right"
                footer={null}
            >
                <ArticleTimeline items={timelineItems} loading={timelineBusy} />
            </Modal>

            <Modal
                open={submitOpen}
                onClose={() => setSubmitOpen(false)}
                title="Send to Editor"
                description="Choose an active editor for this article category."
                size="md"
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setSubmitOpen(false)} disabled={submitBusy}>
                            Cancel
                        </Button>
                        <Button onClick={doSubmit} disabled={submitBusy || !assignedEditorId}>
                            {submitBusy ? 'Sending…' : 'Send'}
                        </Button>
                    </>
                }
            >
                <div className="space-y-3">
                    <div className="text-sm font-semibold text-foreground">{submitRow?.title}</div>
                    <div className="space-y-1.5">
                        <div className="text-xs font-semibold text-muted-foreground">Editor</div>
                        <select
                            value={assignedEditorId ?? ''}
                            onChange={(e) => setAssignedEditorId(Number(e.target.value))}
                            className="h-9 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:opacity-60"
                            disabled={editorOptions.length === 0}
                        >
                            {editorOptions.length === 0 ? (
                                <option value="">No active editors for this category</option>
                            ) : (
                                editorOptions.map((ed) => (
                                    <option key={ed.id} value={ed.id}>
                                        {ed.full_name}
                                    </option>
                                ))
                            )}
                        </select>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
