'use client';

import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { DataTable, Pagination } from '@/components/ui/DataTable';
import { Input } from '@/components/ui/Input';
import { ActionMenu } from '@/components/ui/ActionMenu';
import { Modal } from '@/components/ui/Modal';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useToast } from '@/context/ToastContext';
import { getErrorMessage } from '@/lib/errors';
import { newsService, ArticleRow, PendingComment, TimelineEntry } from '@/lib/services/news';
import { CheckCircle2, Clock, MessageSquareText, Pencil, Send, Shuffle, XCircle } from 'lucide-react';
import { ArticleTimeline } from '@/components/ui/ArticleTimeline';

const fmtDate = (s: string) =>
    new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const statusLabel = (status: string) => {
    const s = String(status || '');
    const map: Record<string, string> = {
        ADMIN_DRAFT: 'Draft',
        ADMIN_REVIEW: 'Admin Review',
        APPROVED: 'Approved',
        PUBLISHED: 'Published'
    };
    return map[s] || s;
};

export default function AdminReviewPage() {
    const toast = useToast();

    const [items, setItems] = useState<ArticleRow[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [page, setPage] = useState(1);
    const [status, setStatus] = useState<'ADMIN_DRAFT' | 'ADMIN_REVIEW' | 'APPROVED' | 'PUBLISHED'>('ADMIN_REVIEW');

    const [reassignOpen, setReassignOpen] = useState(false);
    const [reassignBusy, setReassignBusy] = useState(false);
    const [reassignRow, setReassignRow] = useState<ArticleRow | null>(null);
    const [editorOptions, setEditorOptions] = useState<Array<{ id: number; full_name: string }>>([]);
    const [newEditorId, setNewEditorId] = useState<number | null>(null);

    const [publishOpen, setPublishOpen] = useState(false);
    const [publishBusy, setPublishBusy] = useState(false);
    const [publishRow, setPublishRow] = useState<ArticleRow | null>(null);
    const [publishStartLocal, setPublishStartLocal] = useState('');
    const [publishEndLocal, setPublishEndLocal] = useState('');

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

    useEffect(() => setPage(1), [debouncedSearch, status]);

    const load = async () => {
        setError(null);
        setLoading(true);
        try {
            const res = await newsService.list({ status, q: debouncedSearch || undefined, page, limit: 10 });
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
    }, [page, debouncedSearch, status]);

    const approve = async (row: ArticleRow) => {
        try {
            await newsService.adminApprove(row.id);
            toast.success('Approved', row.title);
            await load();
        } catch (e: unknown) {
            toast.error('Approve failed', getErrorMessage(e));
        }
    };

    const requestChanges = async (row: ArticleRow) => {
        const comments = prompt('Enter change request message');
        if (!comments?.trim()) return;
        try {
            await newsService.adminRequestChanges(row.id, { comments: comments.trim() });
            toast.success('Requested', 'Changes requested');
            await load();
        } catch (e: unknown) {
            toast.error('Request failed', getErrorMessage(e));
        }
    };

    const reject = async (row: ArticleRow) => {
        const comments = prompt('Enter rejection reason');
        if (!comments?.trim()) return;
        try {
            await newsService.adminReject(row.id, { comments: comments.trim() });
            toast.success('Rejected', 'Article rejected');
            await load();
        } catch (e: unknown) {
            toast.error('Reject failed', getErrorMessage(e));
        }
    };

    const unpublish = async (row: ArticleRow) => {
        try {
            await newsService.adminUnpublish(row.id);
            toast.success('Unpublished', row.title);
            await load();
        } catch (e: unknown) {
            toast.error('Unpublish failed', getErrorMessage(e));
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

    const openPublish = (row: ArticleRow) => {
        setPublishRow(row);
        setPublishStartLocal('');
        setPublishEndLocal('');
        setPublishOpen(true);
    };

    const doPublish = async () => {
        if (!publishRow) return;
        const start = publishStartLocal.trim();
        if (!start) {
            toast.error('Publish start required', 'Please select publish start date/time');
            return;
        }
        setPublishBusy(true);
        try {
            const publish_start_date = start.replace('T', ' ') + ':00';
            const publish_end_date = publishEndLocal.trim() ? publishEndLocal.trim().replace('T', ' ') + ':00' : undefined;
            await newsService.adminPublish(publishRow.id, { publish_start_date, publish_end_date });
            toast.success('Published', publishRow.title);
            setPublishOpen(false);
            await load();
        } catch (e: unknown) {
            toast.error('Publish failed', getErrorMessage(e));
        } finally {
            setPublishBusy(false);
        }
    };

    const openReassign = async (row: ArticleRow) => {
        setReassignRow(row);
        setEditorOptions([]);
        setNewEditorId(null);
        setReassignOpen(true);
        try {
            const editors = await newsService.options.editorsByCategory(row.category_id);
            setEditorOptions(editors);
            setNewEditorId(editors.length > 0 ? editors[0].id : null);
        } catch (e: unknown) {
            toast.error('Failed to load editors', getErrorMessage(e));
        }
    };

    const doReassign = async () => {
        if (!reassignRow) return;
        if (!newEditorId) {
            toast.error('Editor required', 'Please select an editor');
            return;
        }
        setReassignBusy(true);
        try {
            await newsService.reassign(reassignRow.id, { new_editor_id: newEditorId });
            toast.success('Reassigned', 'Sent back to editor pending');
            setReassignOpen(false);
            await load();
        } catch (e: unknown) {
            toast.error('Reassign failed', getErrorMessage(e));
        } finally {
            setReassignBusy(false);
        }
    };

    return (
        <div className="space-y-5">
            <Card>
                <CardHeader
                    title="Admin Queue"
                    subtitle="Review, approve, request changes, reject, publish"
                    action={
                        <div className="flex items-center gap-2">
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search title or slug…"
                                className="w-64"
                            />
                            <select
                                value={status}
                                onChange={(e) =>
                                    setStatus(e.target.value as 'ADMIN_DRAFT' | 'ADMIN_REVIEW' | 'APPROVED' | 'PUBLISHED')
                                }
                                className="h-9 rounded-lg border border-border bg-card px-3 text-sm text-foreground transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                            >
                                <option value="ADMIN_DRAFT">Draft</option>
                                <option value="ADMIN_REVIEW">Admin Review</option>
                                <option value="APPROVED">Approved</option>
                                <option value="PUBLISHED">Published</option>
                            </select>
                        </div>
                    }
                />

                {error && <div className="px-6 py-3 text-sm text-danger">{error}</div>}

                <DataTable<ArticleRow>
                    loading={loading}
                    rows={items}
                    keyForRow={(r) => r.id}
                    pagination={pagination}
                    onPageChange={setPage}
                    emptyTitle="No articles"
                    emptySubtitle="Nothing to review right now."
                    columns={[
                        {
                            header: 'Article',
                            cell: (a) => (
                                <div className="min-w-0">
                                    <div className="truncate font-semibold text-foreground">{a.title}</div>
                                    <div className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground/70">
                                        {a.slug}
                                    </div>
                                </div>
                            )
                        },
                        {
                            header: 'Author',
                            className: 'w-32',
                            cell: (a) => <span className="text-sm text-muted-foreground">{a.created_by_name || '—'}</span>
                        },
                        {
                            header: 'Editor',
                            className: 'w-32',
                            cell: (a) => <span className="text-sm text-muted-foreground">{a.assigned_editor_name || '—'}</span>
                        },
                        {
                            header: 'Category',
                            className: 'w-28',
                            cell: (a) => <span className="text-sm text-muted-foreground">{a.category_name || '—'}</span>
                        },
                        {
                            header: 'Status',
                            className: 'w-36',
                            cell: (a) => <StatusBadge label={statusLabel(a.current_status)} dot />
                        },
                        {
                            header: 'Updated',
                            className: 'w-32',
                            cell: (a) => <span className="text-xs text-muted-foreground">{fmtDate(a.updated_at)}</span>
                        },
                        {
                            header: 'Actions',
                            className: 'w-12 text-right',
                            cell: (a) => (
                                <div className="flex justify-end">
                                    <ActionMenu
                                        items={[
                                            {
                                                label: 'Open',
                                                icon: <Pencil className="h-4 w-4" />,
                                                onClick: () => (window.location.href = `/dashboard/news/edit/${a.id}`)
                                            },
                                            {
                                                label: 'View Comment',
                                                icon: <MessageSquareText className="h-4 w-4" />,
                                                disabled: !a.has_pending_comment,
                                                onClick: () => openComment(a)
                                            },
                                            {
                                                label: 'Timeline',
                                                icon: <Clock className="h-4 w-4" />,
                                                onClick: () => openTimeline(a)
                                            },
                                            {
                                                label: 'Approve',
                                                icon: <CheckCircle2 className="h-4 w-4" />,
                                                disabled: a.current_status !== 'ADMIN_REVIEW',
                                                onClick: () => approve(a)
                                            },
                                            {
                                                label: 'Request Changes',
                                                icon: <Send className="h-4 w-4" />,
                                                disabled: a.current_status !== 'ADMIN_REVIEW',
                                                onClick: () => requestChanges(a)
                                            },
                                            {
                                                label: 'Reject',
                                                icon: <XCircle className="h-4 w-4" />,
                                                disabled: a.current_status !== 'ADMIN_REVIEW',
                                                danger: true,
                                                onClick: () => reject(a)
                                            },
                                            {
                                                label: 'Publish',
                                                icon: <Send className="h-4 w-4" />,
                                                disabled: !['APPROVED', 'ADMIN_DRAFT'].includes(a.current_status),
                                                onClick: () => openPublish(a)
                                            },
                                            {
                                                label: 'Unpublish',
                                                icon: <XCircle className="h-4 w-4" />,
                                                disabled: a.current_status !== 'PUBLISHED',
                                                onClick: () => unpublish(a)
                                            },
                                            {
                                                label: 'Reassign Editor',
                                                icon: <Shuffle className="h-4 w-4" />,
                                                disabled: !['EDITOR_PENDING', 'UNDER_REVIEW', 'ADMIN_REVIEW', 'CHANGES_REQUESTED'].includes(
                                                    a.current_status
                                                ),
                                                onClick: () => openReassign(a)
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
                open={reassignOpen}
                onClose={() => setReassignOpen(false)}
                title="Reassign Editor"
                description="Moves the article back to Editor Pending and unlocks it."
                size="md"
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setReassignOpen(false)} disabled={reassignBusy}>
                            Cancel
                        </Button>
                        <Button onClick={doReassign} disabled={reassignBusy || !newEditorId}>
                            {reassignBusy ? 'Reassigning…' : 'Reassign'}
                        </Button>
                    </>
                }
            >
                <div className="space-y-3">
                    <div className="text-sm font-semibold text-foreground">{reassignRow?.title}</div>
                    <div className="space-y-1.5">
                        <div className="text-xs font-semibold text-muted-foreground">New Editor</div>
                        <select
                            value={newEditorId ?? ''}
                            onChange={(e) => setNewEditorId(Number(e.target.value))}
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

            <Modal
                open={publishOpen}
                onClose={() => setPublishOpen(false)}
                title="Publish Schedule"
                description={publishRow ? `Publishing: ${publishRow.title}` : 'Select publish start and end date/time.'}
                size="md"
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setPublishOpen(false)} disabled={publishBusy}>
                            Cancel
                        </Button>
                        <Button onClick={doPublish} disabled={publishBusy || !publishStartLocal.trim()}>
                            {publishBusy ? 'Publishing…' : 'Publish'}
                        </Button>
                    </>
                }
            >
                <div className="space-y-4">
                    <div className="space-y-1.5">
                        <div className="text-xs font-semibold text-muted-foreground">Publish Start</div>
                        <Input
                            type="datetime-local"
                            value={publishStartLocal}
                            onChange={(e) => setPublishStartLocal(e.target.value)}
                            disabled={publishBusy}
                        />
                    </div>
                    <div className="space-y-1.5">
                        <div className="text-xs font-semibold text-muted-foreground">Publish End (optional)</div>
                        <Input
                            type="datetime-local"
                            value={publishEndLocal}
                            onChange={(e) => setPublishEndLocal(e.target.value)}
                            disabled={publishBusy}
                        />
                    </div>
                </div>
            </Modal>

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
        </div>
    );
}
