'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataTable, Pagination } from '@/components/ui/DataTable';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Textarea } from '@/components/ui/Textarea';
import { useToast } from '@/context/ToastContext';
import { getErrorMessage } from '@/lib/errors';
import { pollsService, PollDetail, PollListItem, PollResults } from '@/lib/services/polls';
import { ActionMenu } from '@/components/ui/ActionMenu';
import { AlertTriangle, BarChart3, Pencil, Plus, Search, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';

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

export default function PollsPage() {
    const toast = useToast();
    const [items, setItems] = useState<PollListItem[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [page, setPage] = useState(1);
    const [limit] = useState(10);

    const [createOpen, setCreateOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [analyticsOpen, setAnalyticsOpen] = useState(false);
    const [selected, setSelected] = useState<PollListItem | null>(null);
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);

    const [detail, setDetail] = useState<PollDetail | null>(null);
    const [results, setResults] = useState<PollResults | null>(null);
    const [loadingResults, setLoadingResults] = useState(false);

    const [form, setForm] = useState({
        question: '',
        description: '',
        start_date: '',
        end_date: '',
        is_active: true,
        options: ['','']
    });

    const load = useCallback(async () => {
        setError(null);
        setLoading(true);
        try {
            const res = await pollsService.list({ page, limit, q: debouncedSearch || undefined });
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

    const openCreate = () => {
        setFormError(null);
        setSelected(null);
        setDetail(null);
        setForm({
            question: '',
            description: '',
            start_date: '',
            end_date: '',
            is_active: true,
            options: ['','']
        });
        setCreateOpen(true);
    };

    const openEdit = async (p: PollListItem) => {
        setFormError(null);
        setSelected(p);
        setDetail(null);
        setSaving(true);
        try {
            const d = await pollsService.getById(p.id);
            setDetail(d);
            setForm({
                question: d.question,
                description: d.description || '',
                start_date: toLocalInput(d.start_date),
                end_date: toLocalInput(d.end_date),
                is_active: Boolean(d.is_active),
                options: (d.options || []).map((o) => o.option_text)
            });
            setEditOpen(true);
        } catch (e: unknown) {
            toast.error('Load failed', getErrorMessage(e));
        } finally {
            setSaving(false);
        }
    };

    const validateForm = () => {
        if (!form.question.trim()) return 'Question is required';
        const opts = form.options.map((x) => x.trim()).filter(Boolean);
        if (opts.length < 2) return 'Minimum 2 options are required';
        if (form.start_date && form.end_date) {
            const s = new Date(form.start_date).getTime();
            const e = new Date(form.end_date).getTime();
            if (!Number.isNaN(s) && !Number.isNaN(e) && e <= s) return 'End Date must be greater than Start Date';
        }
        return null;
    };

    const payload = useMemo(() => {
        return {
            question: form.question.trim(),
            description: form.description.trim() || null,
            options: form.options.map((x) => x.trim()).filter(Boolean),
            start_date: fromLocalInput(form.start_date),
            end_date: fromLocalInput(form.end_date),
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
            await pollsService.create(payload);
            toast.success('Poll created', payload.question);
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
            await pollsService.update(selected.id, payload);
            toast.success('Poll updated', payload.question);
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

    const toggleActive = async (p: PollListItem) => {
        try {
            await pollsService.toggle(p.id, !p.is_active);
            toast.success(p.is_active ? 'Deactivated' : 'Activated', p.question);
            await load();
        } catch (e: unknown) {
            toast.error('Update failed', getErrorMessage(e));
        }
    };

    const requestDelete = (p: PollListItem) => {
        setSelected(p);
        setConfirmDeleteOpen(true);
    };

    const confirmDelete = async () => {
        if (!selected) return;
        setSaving(true);
        try {
            await pollsService.remove(selected.id);
            toast.success('Poll deleted', selected.question);
            setConfirmDeleteOpen(false);
            await load();
        } catch (e: unknown) {
            toast.error('Delete failed', getErrorMessage(e));
        } finally {
            setSaving(false);
        }
    };

    const openAnalytics = async (p: PollListItem) => {
        setSelected(p);
        setAnalyticsOpen(true);
        setLoadingResults(true);
        setResults(null);
        try {
            const r = await pollsService.results(p.id);
            setResults(r);
        } catch (e: unknown) {
            toast.error('Failed to load analytics', getErrorMessage(e));
            setAnalyticsOpen(false);
        } finally {
            setLoadingResults(false);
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
                <div className="mb-1 text-xs font-semibold text-muted-foreground">Question</div>
                <Input value={form.question} onChange={(e) => setForm((p) => ({ ...p, question: e.target.value }))} />
            </div>

            <div>
                <div className="mb-1 text-xs font-semibold text-muted-foreground">Description</div>
                <Textarea
                    value={form.description}
                    onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                    rows={3}
                />
            </div>

            <div>
                <div className="mb-1 text-xs font-semibold text-muted-foreground">Options (minimum 2)</div>
                <div className="space-y-2">
                    {form.options.map((opt, idx) => (
                        <div key={idx} className="flex gap-2">
                            <Input
                                value={opt}
                                onChange={(e) =>
                                    setForm((p) => ({
                                        ...p,
                                        options: p.options.map((x, i) => (i === idx ? e.target.value : x))
                                    }))
                                }
                                placeholder={`Option ${idx + 1}`}
                            />
                            <Button
                                variant="secondary"
                                disabled={form.options.length <= 2}
                                onClick={() => setForm((p) => ({ ...p, options: p.options.filter((_, i) => i !== idx) }))}
                            >
                                Remove
                            </Button>
                        </div>
                    ))}
                    <Button variant="secondary" onClick={() => setForm((p) => ({ ...p, options: [...p.options, ''] }))}>
                        Add Option
                    </Button>
                </div>
            </div>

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
                <input type="checkbox" checked={form.is_active} onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))} />
                Active
            </label>
        </div>
    );

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader title="Polls" subtitle="Create and manage public opinion polls" />
                <CardBody>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="relative w-full sm:max-w-sm">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search poll…" className="pl-9" />
                        </div>
                        <Button onClick={openCreate}>
                            <Plus className="mr-2 h-4 w-4" />
                            Create Poll
                        </Button>
                    </div>

                    {error && (
                        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
                    )}

                    <div className="mt-4">
                        <DataTable<PollListItem>
                            columns={[
                                { header: 'Question', cell: (r) => <div className="font-semibold">{r.question}</div> },
                                { header: 'Total Votes', cell: (r) => String(r.total_votes ?? 0) },
                                { header: 'Start Date', cell: (r) => (r.start_date ? new Date(r.start_date).toLocaleString() : '—') },
                                { header: 'End Date', cell: (r) => (r.end_date ? new Date(r.end_date).toLocaleString() : '—') },
                                { header: 'Status', cell: (r) => (r.is_active ? 'Active' : 'Inactive') },
                                {
                                    header: 'Actions',
                                    className: 'w-14 text-right',
                                    cell: (r) => (
                                        <div className="flex justify-end">
                                            <ActionMenu
                                                items={[
                                                    { label: 'View / Edit', icon: <Pencil className="h-4 w-4" />, onClick: () => openEdit(r) },
                                                    { label: 'Analytics', icon: <BarChart3 className="h-4 w-4" />, onClick: () => openAnalytics(r) },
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
                            emptyTitle="No polls found"
                            emptySubtitle="Create a poll to collect public opinion."
                        />
                    </div>
                </CardBody>
            </Card>

            <Modal
                open={createOpen}
                onClose={() => setCreateOpen(false)}
                title="Create Poll"
                description="Add question, options and schedule."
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
                title="Edit Poll"
                description={detail ? detail.question : 'Update poll details.'}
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

            <Modal
                open={analyticsOpen}
                onClose={() => setAnalyticsOpen(false)}
                title="Poll Analytics"
                description={selected?.question || ''}
                size="lg"
                footer={null}
            >
                {loadingResults ? (
                    <div className="text-sm text-muted-foreground">Loading…</div>
                ) : !results ? (
                    <div className="text-sm text-muted-foreground">No data available.</div>
                ) : (
                    <div className="space-y-4">
                        <div className="text-sm font-semibold text-foreground">Total Votes: {results.total_votes}</div>
                        <div className="space-y-3">
                            {results.options.map((o) => (
                                <div key={o.id} className="rounded-xl border border-border bg-card px-4 py-3">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="text-sm font-semibold text-foreground">
                                            {o.option_text} {results.winner_option_id === o.id ? ' (Winner)' : ''}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            {o.vote_count} votes · {o.percentage}%
                                        </div>
                                    </div>
                                    <div className="mt-2 h-2 w-full rounded-full bg-border">
                                        <div
                                            className="h-2 rounded-full bg-foreground"
                                            style={{ width: `${Math.min(Math.max(o.percentage, 0), 100)}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </Modal>

            <ConfirmDialog
                open={confirmDeleteOpen}
                onClose={() => setConfirmDeleteOpen(false)}
                title="Delete Poll"
                message={`Delete poll "${selected?.question || ''}"? This also removes votes.`}
                confirmText={saving ? 'Deleting…' : 'Delete'}
                confirmVariant="danger"
                onConfirm={confirmDelete}
                disabled={saving}
            />
        </div>
    );
}

