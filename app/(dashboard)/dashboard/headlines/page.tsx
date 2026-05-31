'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataTable, Pagination } from '@/components/ui/DataTable';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/context/ToastContext';
import { getErrorMessage } from '@/lib/errors';
import { headlinesService, Headline } from '@/lib/services/headlines';
import { ActionMenu } from '@/components/ui/ActionMenu';
import { AlertTriangle, ExternalLink, Link2, Pencil, Plus, Search, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';
import { newsService, ArticleRow } from '@/lib/services/news';

type LinkType = 'ARTICLE' | 'CUSTOM_URL';

const toLocalInput = (isoOrNull: string | null) => {
    if (!isoOrNull) return '';
    const d = new Date(isoOrNull);
    if (Number.isNaN(d.getTime())) return '';
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const fromLocalInput = (value: string) => {
    if (!value) return null;
    return new Date(value).toISOString();
};

export default function HeadlinesPage() {
    const toast = useToast();
    const [items, setItems] = useState<Headline[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [page, setPage] = useState(1);
    const [limit] = useState(10);

    const [createOpen, setCreateOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [selected, setSelected] = useState<Headline | null>(null);
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);

    const [publishedArticles, setPublishedArticles] = useState<Array<{ id: number; title: string }>>([]);
    const [loadingArticles, setLoadingArticles] = useState(false);

    const [form, setForm] = useState({
        title: '',
        link_type: 'ARTICLE' as LinkType,
        article_id: '',
        custom_url: '',
        display_order: '',
        start_date: '',
        end_date: '',
        is_active: true
    });

    const loadArticles = useCallback(async () => {
        setLoadingArticles(true);
        try {
            const res = await newsService.list({ status: 'PUBLISHED', page: 1, limit: 50 });
            const rows: ArticleRow[] = res.items || [];
            setPublishedArticles(
                rows.map((r) => ({
                    id: r.id,
                    title: r.title
                }))
            );
        } catch {
            setPublishedArticles([]);
        } finally {
            setLoadingArticles(false);
        }
    }, []);

    const load = useCallback(async () => {
        setError(null);
        setLoading(true);
        try {
            const res = await headlinesService.list({ page, limit, q: debouncedSearch || undefined });
            setItems(res.items);
            setPagination(res.pagination);
        } catch (e: unknown) {
            setError(getErrorMessage(e));
        } finally {
            setLoading(false);
        }
    }, [page, limit, debouncedSearch]);

    useEffect(() => {
        load();
    }, [load]);

    useEffect(() => {
        const t = window.setTimeout(() => setDebouncedSearch(search), 300);
        return () => window.clearTimeout(t);
    }, [search]);

    useEffect(() => {
        setPage(1);
    }, [debouncedSearch]);

    useEffect(() => {
        loadArticles();
    }, [loadArticles]);

    const openCreate = () => {
        setFormError(null);
        setSelected(null);
        setForm({
            title: '',
            link_type: 'ARTICLE',
            article_id: '',
            custom_url: '',
            display_order: '',
            start_date: '',
            end_date: '',
            is_active: true
        });
        setCreateOpen(true);
    };

    const openEdit = (h: Headline) => {
        setFormError(null);
        setSelected(h);
        setForm({
            title: h.title || '',
            link_type: h.link_type,
            article_id: h.article_id ? String(h.article_id) : '',
            custom_url: h.custom_url || '',
            display_order: String(h.display_order ?? 0),
            start_date: toLocalInput(h.start_date),
            end_date: toLocalInput(h.end_date),
            is_active: Boolean(h.is_active)
        });
        setEditOpen(true);
    };

    const validateForm = () => {
        if (!form.title.trim()) return 'Headline Title is required';
        if (!['ARTICLE', 'CUSTOM_URL'].includes(form.link_type)) return 'Link Type is invalid';
        if (form.link_type === 'ARTICLE' && !form.article_id) return 'Select Article is required';
        if (form.link_type === 'CUSTOM_URL' && !form.custom_url.trim()) return 'Custom URL is required';
        if (form.display_order && Number.isNaN(Number(form.display_order))) return 'Display Order must be a number';
        if (form.start_date && form.end_date) {
            const s = new Date(form.start_date).getTime();
            const e = new Date(form.end_date).getTime();
            if (!Number.isNaN(s) && !Number.isNaN(e) && e <= s) return 'End Date must be greater than Start Date';
        }
        return null;
    };

    const payload = useMemo(() => {
        const display_order = form.display_order ? Number(form.display_order) : 0;
        const start_date = fromLocalInput(form.start_date);
        const end_date = fromLocalInput(form.end_date);
        return {
            title: form.title.trim(),
            link_type: form.link_type,
            article_id: form.link_type === 'ARTICLE' ? Number(form.article_id) : null,
            custom_url: form.link_type === 'CUSTOM_URL' ? form.custom_url.trim() : null,
            display_order: Number.isFinite(display_order) ? display_order : 0,
            start_date,
            end_date,
            is_active: Boolean(form.is_active)
        };
    }, [form]);

    const submitCreate = async () => {
        const v = validateForm();
        if (v) {
            setFormError(v);
            return;
        }
        setSaving(true);
        try {
            await headlinesService.create(payload);
            toast.success('Headline created', payload.title);
            setCreateOpen(false);
            await load();
        } catch (e: unknown) {
            const msg = getErrorMessage(e);
            setFormError(msg);
            toast.error('Create failed', msg);
        } finally {
            setSaving(false);
        }
    };

    const submitEdit = async () => {
        if (!selected) return;
        const v = validateForm();
        if (v) {
            setFormError(v);
            return;
        }
        setSaving(true);
        try {
            await headlinesService.update(selected.id, payload);
            toast.success('Headline updated', payload.title);
            setEditOpen(false);
            await load();
        } catch (e: unknown) {
            const msg = getErrorMessage(e);
            setFormError(msg);
            toast.error('Update failed', msg);
        } finally {
            setSaving(false);
        }
    };

    const requestDelete = (h: Headline) => {
        setSelected(h);
        setConfirmDeleteOpen(true);
    };

    const confirmDelete = async () => {
        if (!selected) return;
        setSaving(true);
        try {
            await headlinesService.remove(selected.id);
            toast.success('Headline deleted', selected.title);
            setConfirmDeleteOpen(false);
            await load();
        } catch (e: unknown) {
            toast.error('Delete failed', getErrorMessage(e));
        } finally {
            setSaving(false);
        }
    };

    const toggleActive = async (h: Headline) => {
        try {
            await headlinesService.toggle(h.id, !h.is_active);
            toast.success(h.is_active ? 'Deactivated' : 'Activated', h.title);
            await load();
        } catch (e: unknown) {
            toast.error('Update failed', getErrorMessage(e));
        }
    };

    const FormBody = (
        <div className="space-y-4">
            {formError && (
                <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <AlertTriangle className="h-4 w-4" />
                    <div className="min-w-0">{formError}</div>
                </div>
            )}

            <div>
                <div className="mb-1 text-xs font-semibold text-muted-foreground">Headline Title</div>
                <Input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <div className="mb-1 text-xs font-semibold text-muted-foreground">Link Type</div>
                    <select
                        className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
                        value={form.link_type}
                        onChange={(e) => setForm((p) => ({ ...p, link_type: e.target.value as LinkType }))}
                    >
                        <option value="ARTICLE">ARTICLE</option>
                        <option value="CUSTOM_URL">CUSTOM URL</option>
                    </select>
                </div>
                <div>
                    <div className="mb-1 text-xs font-semibold text-muted-foreground">Display Order</div>
                    <Input
                        value={form.display_order}
                        onChange={(e) => setForm((p) => ({ ...p, display_order: e.target.value }))}
                        placeholder="0"
                    />
                </div>
            </div>

            {form.link_type === 'ARTICLE' ? (
                <div>
                    <div className="mb-1 text-xs font-semibold text-muted-foreground">Select Article</div>
                    <select
                        className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
                        value={form.article_id}
                        onChange={(e) => setForm((p) => ({ ...p, article_id: e.target.value }))}
                        disabled={loadingArticles}
                    >
                        <option value="">Select article</option>
                        {publishedArticles.map((a) => (
                            <option key={a.id} value={String(a.id)}>
                                {a.title}
                            </option>
                        ))}
                    </select>
                </div>
            ) : (
                <div>
                    <div className="mb-1 text-xs font-semibold text-muted-foreground">Custom URL</div>
                    <Input
                        value={form.custom_url}
                        onChange={(e) => setForm((p) => ({ ...p, custom_url: e.target.value }))}
                        placeholder="https://example.com/..."
                    />
                </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <div className="mb-1 text-xs font-semibold text-muted-foreground">Start Date</div>
                    <input
                        type="datetime-local"
                        className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
                        value={form.start_date}
                        onChange={(e) => setForm((p) => ({ ...p, start_date: e.target.value }))}
                    />
                </div>
                <div>
                    <div className="mb-1 text-xs font-semibold text-muted-foreground">End Date</div>
                    <input
                        type="datetime-local"
                        className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
                        value={form.end_date}
                        onChange={(e) => setForm((p) => ({ ...p, end_date: e.target.value }))}
                    />
                </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
                />
                Active
            </label>
        </div>
    );

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader title="Headlines" subtitle="Manage trending headlines for homepage sections" />
                <CardBody>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="relative w-full sm:max-w-sm">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search headline…"
                                className="pl-9"
                            />
                        </div>
                        <Button onClick={openCreate}>
                            <Plus className="mr-2 h-4 w-4" />
                            Create Headline
                        </Button>
                    </div>

                    {error && (
                        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    <div className="mt-4">
                        <DataTable<Headline>
                            columns={[
                                { header: 'Headline', cell: (r) => <div className="font-semibold">{r.title}</div> },
                                {
                                    header: 'Type',
                                    cell: (r) => (
                                        <div className="inline-flex items-center gap-2">
                                            {r.link_type === 'ARTICLE' ? (
                                                <Link2 className="h-4 w-4 text-muted-foreground" />
                                            ) : (
                                                <ExternalLink className="h-4 w-4 text-muted-foreground" />
                                            )}
                                            <span>{r.link_type}</span>
                                        </div>
                                    )
                                },
                                { header: 'Linked Article', cell: (r) => r.article_title || '—' },
                                { header: 'Display Order', cell: (r) => String(r.display_order ?? 0) },
                                { header: 'Active', cell: (r) => (r.is_active ? 'Yes' : 'No') },
                                { header: 'Start Date', cell: (r) => (r.start_date ? new Date(r.start_date).toLocaleString() : '—') },
                                { header: 'End Date', cell: (r) => (r.end_date ? new Date(r.end_date).toLocaleString() : '—') },
                                {
                                    header: 'Actions',
                                    className: 'w-14 text-right',
                                    cell: (r) => (
                                        <div className="flex justify-end">
                                            <ActionMenu
                                                items={[
                                                    { label: 'View / Edit', icon: <Pencil className="h-4 w-4" />, onClick: () => openEdit(r) },
                                                    {
                                                        label: r.is_active ? 'Deactivate' : 'Activate',
                                                        icon: r.is_active ? <ToggleLeft className="h-4 w-4" /> : <ToggleRight className="h-4 w-4" />,
                                                        onClick: () => toggleActive(r)
                                                    },
                                                    { label: 'Delete', icon: <Trash2 className="h-4 w-4" />, onClick: () => requestDelete(r), danger: true }
                                                ]}
                                            />
                                        </div>
                                    )
                                }
                            ]}
                            rows={items}
                            loading={loading}
                            pagination={pagination || undefined}
                            onPageChange={(p) => setPage(p)}
                            emptyTitle="No headlines found"
                            emptySubtitle="Create a headline to show trending items on the homepage."
                        />
                    </div>
                </CardBody>
            </Card>

            <Modal
                open={createOpen}
                onClose={() => setCreateOpen(false)}
                title="Create Headline"
                description="Configure title, link type and visibility schedule."
                size="lg"
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setCreateOpen(false)} disabled={saving}>
                            Cancel
                        </Button>
                        <Button onClick={submitCreate} disabled={saving}>
                            {saving ? 'Saving…' : 'Create'}
                        </Button>
                    </>
                }
            >
                {FormBody}
            </Modal>

            <Modal
                open={editOpen}
                onClose={() => setEditOpen(false)}
                title="Edit Headline"
                description="Update headline details and visibility."
                size="lg"
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setEditOpen(false)} disabled={saving}>
                            Cancel
                        </Button>
                        <Button onClick={submitEdit} disabled={saving}>
                            {saving ? 'Saving…' : 'Save'}
                        </Button>
                    </>
                }
            >
                {FormBody}
            </Modal>

            <ConfirmDialog
                open={confirmDeleteOpen}
                onClose={() => setConfirmDeleteOpen(false)}
                title="Delete Headline"
                message={`Delete headline "${selected?.title || ''}"?`}
                confirmText={saving ? 'Deleting…' : 'Delete'}
                confirmVariant="danger"
                onConfirm={confirmDelete}
                disabled={saving}
            />
        </div>
    );
}
