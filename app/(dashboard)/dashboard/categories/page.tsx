'use client';

import { useCallback, useEffect, useState } from 'react';

import { getErrorMessage } from '@/lib/errors';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Textarea } from '@/components/ui/Textarea';
import { DataTable, Pagination } from '@/components/ui/DataTable';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useToast } from '@/context/ToastContext';
import { Category, categoriesService } from '@/lib/services/categories';
import { ActionMenu } from '@/components/ui/ActionMenu';
import { AlertTriangle, Pencil, Plus, Search, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';

export default function CategoriesPage() {
    const toast = useToast();
    const [items, setItems] = useState<Category[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [page, setPage] = useState(1);
    const [limit] = useState(10);

    const [createOpen, setCreateOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [selected, setSelected] = useState<Category | null>(null);
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
    const [saving, setSaving] = useState(false);

    const [form, setForm] = useState({
        category_name: '',
        description: '',
        parent_category_id: '',
        display_order: ''
    });
    const [formError, setFormError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setError(null);
        setLoading(true);
        try {
            const res = await categoriesService.list({ page, limit, search: debouncedSearch });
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
            category_name: '',
            description: '',
            parent_category_id: '',
            display_order: ''
        });
        setCreateOpen(true);
    };

    const openEdit = (c: Category) => {
        setFormError(null);
        setSelected(c);
        setForm({
            category_name: c.category_name || '',
            description: c.description || '',
            parent_category_id:
                c.parent_category_id !== undefined && c.parent_category_id !== null
                    ? String(c.parent_category_id)
                    : '',
            display_order:
                c.display_order !== undefined && c.display_order !== null
                    ? String(c.display_order)
                    : ''
        });
        setEditOpen(true);
    };

    const validateForm = () => {
        if (!form.category_name.trim()) return 'Category name is required';
        if (form.display_order && Number.isNaN(Number(form.display_order))) {
            return 'Display order must be a number';
        }
        if (form.parent_category_id && Number.isNaN(Number(form.parent_category_id))) {
            return 'Parent category id must be a number';
        }
        return null;
    };

    const submitCreate = async () => {
        const v = validateForm();
        if (v) {
            setFormError(v);
            return;
        }
        setSaving(true);
        try {
            await categoriesService.create({
                category_name: form.category_name.trim(),
                description: form.description?.trim() || undefined,
                parent_category_id: form.parent_category_id ? Number(form.parent_category_id) : null,
                display_order: form.display_order ? Number(form.display_order) : null
            });
            toast.success('Category created', form.category_name.trim());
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
            await categoriesService.update(selected.id, {
                category_name: form.category_name.trim(),
                description: form.description?.trim() || undefined,
                parent_category_id: form.parent_category_id ? Number(form.parent_category_id) : null,
                display_order: form.display_order ? Number(form.display_order) : null
            });
            toast.success('Category updated', form.category_name.trim());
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

    const requestDelete = (c: Category) => {
        setSelected(c);
        setConfirmDeleteOpen(true);
    };

    const confirmDelete = async () => {
        if (!selected) return;
        setSaving(true);
        try {
            await categoriesService.remove(selected.id);
            toast.success('Category deleted', selected.category_name);
            setConfirmDeleteOpen(false);
            await load();
        } catch (e: unknown) {
            const msg = getErrorMessage(e);
            toast.error('Delete failed', msg);
        } finally {
            setSaving(false);
        }
    };

    const toggleActive = async (c: Category) => {
        const next = !(c.is_active ?? true);
        try {
            await categoriesService.setActive(c.id, next);
            toast.success('Category status updated', next ? 'Activated' : 'Deactivated');
            setItems((prev) =>
                prev.map((x) => (x.id === c.id ? { ...x, is_active: next } : x))
            );
        } catch (e: unknown) {
            toast.error('Status update failed', getErrorMessage(e));
        }
    };

    return (
        <div className="space-y-5">
            <Card>
                <CardHeader
                    title="Category Management"
                    subtitle={loading ? 'Loading…' : `${pagination?.total ?? items.length} total categories`}
                    action={
                        <div className="flex items-center gap-2">
                            <div className="relative w-56">
                                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    placeholder="Search categories…"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full pl-9"
                                />
                            </div>
                            <Button onClick={openCreate}>
                                <Plus className="h-4 w-4" />
                                New Category
                            </Button>
                        </div>
                    }
                />
                {error && (
                    <CardBody className="pt-4">
                        <div className="flex items-start gap-2 rounded-lg border border-danger/20 bg-danger/5 px-3 py-2.5 text-xs text-danger">
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                            {error}
                        </div>
                    </CardBody>
                )}

                <DataTable<Category>
                    columns={[
                        // {
                        //     header: 'ID',
                        //     className: 'text-xs text-muted-foreground w-[90px]',
                        //     cell: (c) => <span className="text-xs text-muted-foreground">{c.id}</span>
                        // },
                        {
                            header: 'Name',
                            cell: (c) => <span className="font-medium text-foreground">{c.category_name}</span>
                        },
                        {
                            header: 'Slug',
                            cell: (c) => (
                                <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs text-muted-foreground">
                                    {c.slug}
                                </span>
                            )
                        },
                        {
                            header: 'Status',
                            cell: (c) => (
                                <span
                                    className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold ${
                                        (c.is_active ?? true)
                                            ? 'border-success/20 bg-success/10 text-success'
                                            : 'border-border bg-muted text-muted-foreground'
                                    }`}
                                >
                                    {(c.is_active ?? true) ? 'ACTIVE' : 'INACTIVE'}
                                </span>
                            )
                        },
                        {
                            header: 'Description',
                            cell: (c) => <span className="text-muted-foreground">{c.description || '—'}</span>
                        },
                        {
                            header: 'Actions',
                            className: 'w-14 text-right',
                            cell: (c) => (
                                <div className="flex justify-end">
                                    <ActionMenu
                                        items={[
                                            {
                                                label: 'Edit',
                                                icon: <Pencil className="h-4 w-4" />,
                                                onClick: () => openEdit(c)
                                            },
                                            {
                                                label: (c.is_active ?? true) ? 'Deactivate' : 'Activate',
                                                icon: (c.is_active ?? true) ? (
                                                    <ToggleLeft className="h-4 w-4" />
                                                ) : (
                                                    <ToggleRight className="h-4 w-4" />
                                                ),
                                                onClick: () => toggleActive(c)
                                            },
                                            {
                                                label: 'Delete',
                                                icon: <Trash2 className="h-4 w-4" />,
                                                danger: true,
                                                onClick: () => requestDelete(c)
                                            }
                                        ]}
                                    />
                                </div>
                            )
                        }
                    ]}
                    rows={items}
                    loading={loading}
                    pagination={pagination}
                    onPageChange={(p) => setPage(p)}
                    keyForRow={(c) => c.id}
                    emptyTitle="No categories"
                    emptySubtitle="Create a category to start organizing news."
                />
            </Card>

            <Modal
                open={createOpen}
                onClose={() => setCreateOpen(false)}
                title="Create Category"
                description="Add a new news category"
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
                <div className="space-y-3">
                    <div className="space-y-1.5">
                        <div className="text-xs font-semibold text-muted-foreground">Category Name</div>
                        <Input
                            value={form.category_name}
                            onChange={(e) => setForm((p) => ({ ...p, category_name: e.target.value }))}
                            placeholder="e.g. Politics"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <div className="text-xs font-semibold text-muted-foreground">Description</div>
                        <Textarea
                            value={form.description}
                            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                            placeholder="Optional"
                            rows={3}
                        />
                    </div>
                    {formError && (
                        <div className="rounded-lg border border-danger/20 bg-danger/5 px-3 py-2 text-xs text-danger">
                            {formError}
                        </div>
                    )}
                </div>
            </Modal>

            <Modal
                open={editOpen}
                onClose={() => setEditOpen(false)}
                title="Edit Category"
                description="Update category details"
                size="lg"
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setEditOpen(false)} disabled={saving}>
                            Cancel
                        </Button>
                        <Button onClick={submitEdit} disabled={saving}>
                            {saving ? 'Saving…' : 'Save Changes'}
                        </Button>
                    </>
                }
            >
                <div className="space-y-3">
                    <div className="space-y-1.5">
                        <div className="text-xs font-semibold text-muted-foreground">Category Name</div>
                        <Input
                            value={form.category_name}
                            onChange={(e) => setForm((p) => ({ ...p, category_name: e.target.value }))}
                        />
                    </div>
                    <div className="space-y-1.5">
                        <div className="text-xs font-semibold text-muted-foreground">Description</div>
                        <Textarea
                            value={form.description}
                            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                            rows={3}
                        />
                    </div>
                    {formError && (
                        <div className="rounded-lg border border-danger/20 bg-danger/5 px-3 py-2 text-xs text-danger">
                            {formError}
                        </div>
                    )}
                </div>
            </Modal>

            <ConfirmDialog
                open={confirmDeleteOpen}
                title="Delete category?"
                description={
                    selected ? `This will disable "${selected.category_name}" for all users.` : undefined
                }
                loading={saving}
                onClose={() => setConfirmDeleteOpen(false)}
                onConfirm={confirmDelete}
                confirmText="Delete"
                confirmVariant="danger"
            />
        </div>
    );
}
