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
import { seoKeywordsService, SeoKeyword } from '@/lib/services/seoKeywords';
import { ActionMenu } from '@/components/ui/ActionMenu';
import { AlertTriangle, Pencil, Plus, Search, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';

export default function SeoKeywordsPage() {
    const toast = useToast();
    const [items, setItems] = useState<SeoKeyword[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [page, setPage] = useState(1);
    const [limit] = useState(10);

    const [createOpen, setCreateOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [selected, setSelected] = useState<SeoKeyword | null>(null);
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);

    const [form, setForm] = useState({
        keyword: '',
        priority: '',
        search_volume: '',
        is_active: true
    });

    const load = useCallback(async () => {
        setError(null);
        setLoading(true);
        try {
            const res = await seoKeywordsService.list({ page, limit, q: debouncedSearch || undefined });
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
        setForm({
            keyword: '',
            priority: '0',
            search_volume: '',
            is_active: true
        });
        setCreateOpen(true);
    };

    const openEdit = (k: SeoKeyword) => {
        setFormError(null);
        setSelected(k);
        setForm({
            keyword: k.keyword || '',
            priority: String(k.priority ?? 0),
            search_volume: k.search_volume !== null && k.search_volume !== undefined ? String(k.search_volume) : '',
            is_active: Boolean(k.is_active)
        });
        setEditOpen(true);
    };

    const validateForm = () => {
        if (!form.keyword.trim()) return 'Keyword is required';
        if (form.priority && Number.isNaN(Number(form.priority))) return 'Priority must be a number';
        if (form.search_volume && Number.isNaN(Number(form.search_volume))) return 'Search volume must be a number';
        return null;
    };

    const payload = useMemo(() => {
        const priority = form.priority ? Number(form.priority) : 0;
        const search_volume = form.search_volume ? Number(form.search_volume) : null;
        return {
            keyword: form.keyword.trim(),
            priority: Number.isFinite(priority) ? priority : 0,
            search_volume: search_volume !== null && Number.isFinite(search_volume) ? search_volume : null,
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
            await seoKeywordsService.create(payload);
            toast.success('Keyword created', payload.keyword);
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
            await seoKeywordsService.update(selected.id, payload);
            toast.success('Keyword updated', payload.keyword);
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

    const toggleActive = async (k: SeoKeyword) => {
        try {
            await seoKeywordsService.toggle(k.id, !k.is_active);
            toast.success(k.is_active ? 'Deactivated' : 'Activated', k.keyword);
            await load();
        } catch (e: unknown) {
            toast.error('Update failed', getErrorMessage(e));
        }
    };

    const requestDelete = (k: SeoKeyword) => {
        setSelected(k);
        setConfirmDeleteOpen(true);
    };

    const confirmDelete = async () => {
        if (!selected) return;
        setSaving(true);
        try {
            await seoKeywordsService.remove(selected.id);
            toast.success('Keyword deleted', selected.keyword);
            setConfirmDeleteOpen(false);
            await load();
        } catch (e: unknown) {
            toast.error('Delete failed', getErrorMessage(e));
        } finally {
            setSaving(false);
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
                <div className="mb-1 text-xs font-semibold text-muted-foreground">Keyword</div>
                <Input value={form.keyword} onChange={(e) => setForm((p) => ({ ...p, keyword: e.target.value }))} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <div className="mb-1 text-xs font-semibold text-muted-foreground">Priority</div>
                    <Input value={form.priority} onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))} placeholder="0" />
                </div>
                <div>
                    <div className="mb-1 text-xs font-semibold text-muted-foreground">Search Volume (optional)</div>
                    <Input
                        value={form.search_volume}
                        onChange={(e) => setForm((p) => ({ ...p, search_volume: e.target.value }))}
                        placeholder="e.g. 1000"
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
                <CardHeader title="SEO Keywords" subtitle="Maintain SEO keywords used across articles and pages" />
                <CardBody>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="relative w-full sm:max-w-sm">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search keyword…" className="pl-9" />
                        </div>
                        <Button onClick={openCreate}>
                            <Plus className="mr-2 h-4 w-4" />
                            Create Keyword
                        </Button>
                    </div>

                    {error && (
                        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
                    )}

                    <div className="mt-4">
                        <DataTable<SeoKeyword>
                            columns={[
                                { header: 'Keyword', cell: (r) => <div className="font-semibold">{r.keyword}</div> },
                                { header: 'Priority', cell: (r) => String(r.priority ?? 0) },
                                { header: 'Active', cell: (r) => (r.is_active ? 'Yes' : 'No') },
                                { header: 'Usage Count', cell: (r) => String(r.usage_count ?? 0) },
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
                            emptyTitle="No keywords found"
                            emptySubtitle="Create SEO keywords to improve discoverability."
                        />
                    </div>
                </CardBody>
            </Card>

            <Modal
                open={createOpen}
                onClose={() => setCreateOpen(false)}
                title="Create Keyword"
                description="Add keyword and priority."
                size="md"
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
                title="Edit Keyword"
                description={selected?.keyword || ''}
                size="md"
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
                title="Delete Keyword"
                message={`Delete keyword "${selected?.keyword || ''}"? This also removes mappings.`}
                confirmText={saving ? 'Deleting…' : 'Delete'}
                confirmVariant="danger"
                onConfirm={confirmDelete}
                disabled={saving}
            />
        </div>
    );
}

