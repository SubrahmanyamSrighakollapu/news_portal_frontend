'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { DataTable, Pagination } from '@/components/ui/DataTable';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ActionMenu } from '@/components/ui/ActionMenu';
import { CategoryPills } from '@/components/ui/CategoryPills';
import { useToast } from '@/context/ToastContext';
import { getErrorMessage } from '@/lib/errors';
import { AlertTriangle, Pencil, Plus, Search, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';

import { categoriesService, Category } from '@/lib/services/categories';
import { journalistsService, JournalistRow } from '@/lib/services/journalists';
import { UserUpsertModal, UserUpsertForm } from '@/components/dashboard/UserUpsertModal';

export default function JournalistsPage() {
    const toast = useToast();

    const [items, setItems] = useState<JournalistRow[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [categories, setCategories] = useState<Category[]>([]);
    const categoryOptions = useMemo(
        () => categories.map((c) => ({ id: c.id, category_name: c.category_name })),
        [categories]
    );

    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [page, setPage] = useState(1);
    const [limit] = useState(10);

    const [modalOpen, setModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
    const [selected, setSelected] = useState<JournalistRow | null>(null);
    const [modalInitial, setModalInitial] = useState<Partial<UserUpsertForm>>({});
    const [modalSaving, setModalSaving] = useState(false);
    const [modalLoading, setModalLoading] = useState(false);

    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
    const [confirmBusy, setConfirmBusy] = useState(false);

    const load = useCallback(async () => {
        setError(null);
        setLoading(true);
        try {
            const res = await journalistsService.list({ page, limit, search: debouncedSearch });
            setItems(res.items);
            setPagination(res.pagination);
        } catch (e: unknown) {
            setError(getErrorMessage(e));
        } finally {
            setLoading(false);
        }
    }, [page, limit, debouncedSearch]);

    const loadCategories = async () => {
        try {
            const res = await categoriesService.list({ page: 1, limit: 200 });
            setCategories(res.items);
        } catch {
            setCategories([]);
        }
    };

    useEffect(() => {
        loadCategories();
    }, []);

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
        setSelected(null);
        setModalMode('create');
        setModalInitial({ status: 'ACTIVE', category_ids: [] });
        setModalOpen(true);
    };

    const openEdit = async (row: JournalistRow) => {
        setSelected(row);
        setModalMode('edit');
        setModalLoading(true);
        setModalOpen(true);
        try {
            const [details, assigned] = await Promise.all([
                journalistsService.getById(row.id),
                journalistsService.listCategories(row.id)
            ]);
            setModalInitial({
                full_name: details?.full_name || row.full_name,
                email: details?.email || row.email,
                mobile: details?.mobile || '',
                status: details?.status || row.status || 'ACTIVE',
                category_ids: assigned.map((c) => c.id),

                gender: details?.gender || '',
                dob: details?.dob || '',
                profile_image: details?.profile_image || '',
                bio: details?.bio || '',
                alternate_mobile: details?.alternate_mobile || '',
                address: details?.address || '',
                city: details?.city || '',
                state: details?.state || '',
                country: details?.country || '',
                pincode: details?.pincode || '',
                employee_code: details?.employee_code || '',
                designation: details?.designation || '',
                joining_date: details?.joining_date || '',
                experience_years:
                    details?.experience_years === null || details?.experience_years === undefined
                        ? ''
                        : String(details.experience_years),
                linkedin_url: details?.linkedin_url || '',
                twitter_url: details?.twitter_url || '',
                portfolio_url: details?.portfolio_url || '',
                specialization: details?.specialization || '',
                writing_languages: details?.writing_languages || ''
            });
        } catch (e: unknown) {
            toast.error('Failed to load journalist details', getErrorMessage(e));
            setModalInitial({
                full_name: row.full_name,
                email: row.email,
                mobile: row.mobile || '',
                status: row.status || 'ACTIVE',
                category_ids: []
            });
        } finally {
            setModalLoading(false);
        }
    };

    const requestDelete = (row: JournalistRow) => {
        setSelected(row);
        setConfirmDeleteOpen(true);
    };

    const confirmDelete = async () => {
        if (!selected) return;
        setConfirmBusy(true);
        try {
            await journalistsService.remove(selected.id);
            toast.success('Journalist deleted', selected.full_name);
            setConfirmDeleteOpen(false);
            await load();
        } catch (e: unknown) {
            toast.error('Delete failed', getErrorMessage(e));
        } finally {
            setConfirmBusy(false);
        }
    };

    const toggleActive = async (row: JournalistRow) => {
        try {
            await journalistsService.setActive(row.id, !row.is_active);
            toast.success('Status updated', !row.is_active ? 'Activated' : 'Deactivated');
            setItems((prev) =>
                prev.map((x) => (x.id === row.id ? { ...x, is_active: !row.is_active } : x))
            );
        } catch (e: unknown) {
            toast.error('Status update failed', getErrorMessage(e));
        }
    };

    const submit = async (data: UserUpsertForm) => {
        setModalSaving(true);
        try {
            if (modalMode === 'create') {
                await journalistsService.create({
                    full_name: data.full_name,
                    email: data.email,
                    password: data.password,
                    mobile: data.mobile || undefined,
                    category_ids: data.category_ids,

                    gender: data.gender || undefined,
                    dob: data.dob || undefined,
                    profile_image: data.profile_image || undefined,
                    profile_image_file: data.profile_image_file || undefined,
                    bio: data.bio || undefined,
                    alternate_mobile: data.alternate_mobile || undefined,
                    address: data.address || undefined,
                    city: data.city || undefined,
                    state: data.state || undefined,
                    country: data.country || undefined,
                    pincode: data.pincode || undefined,
                    employee_code: data.employee_code || undefined,
                    designation: data.designation || undefined,
                    joining_date: data.joining_date || undefined,
                    experience_years: data.experience_years || undefined,
                    linkedin_url: data.linkedin_url || undefined,
                    twitter_url: data.twitter_url || undefined,
                    portfolio_url: data.portfolio_url || undefined,
                    specialization: data.specialization || undefined,
                    writing_languages: data.writing_languages || undefined
                });
                toast.success('Journalist created', data.full_name);
                setModalOpen(false);
                await load();
                return;
            }

            if (!selected) return;
            await journalistsService.update(selected.id, {
                full_name: data.full_name,
                mobile: data.mobile || undefined,
                status: data.status || undefined,
                gender: data.gender || undefined,
                dob: data.dob || undefined,
                profile_image: data.profile_image || undefined,
                profile_image_file: data.profile_image_file || undefined,
                bio: data.bio || undefined,
                alternate_mobile: data.alternate_mobile || undefined,
                address: data.address || undefined,
                city: data.city || undefined,
                state: data.state || undefined,
                country: data.country || undefined,
                pincode: data.pincode || undefined,
                employee_code: data.employee_code || undefined,
                designation: data.designation || undefined,
                joining_date: data.joining_date || undefined,
                experience_years: data.experience_years || undefined,
                linkedin_url: data.linkedin_url || undefined,
                twitter_url: data.twitter_url || undefined,
                portfolio_url: data.portfolio_url || undefined,
                specialization: data.specialization || undefined,
                writing_languages: data.writing_languages || undefined
            });
            await journalistsService.updateCategories(selected.id, data.category_ids);
            toast.success('Journalist updated', data.full_name);
            setModalOpen(false);
            await load();
        } catch (e: unknown) {
            toast.error(modalMode === 'create' ? 'Create failed' : 'Update failed', getErrorMessage(e));
        } finally {
            setModalSaving(false);
        }
    };

    return (
        <div className="space-y-5">
            <Card>
                <CardHeader
                    title="Journalists"
                    subtitle={loading ? 'Loading…' : `${pagination?.total ?? items.length} journalists`}
                    action={
                        <div className="flex items-center gap-2">
                            <div className="relative w-56">
                                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    placeholder="Search journalists…"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="h-9 w-full pl-9"
                                />
                            </div>
                            <Button onClick={openCreate}>
                                <Plus className="h-4 w-4" />
                                New Journalist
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

                <DataTable<JournalistRow>
                    columns={[
                        {
                            header: 'Code',
                            className: 'w-[120px]',
                            cell: (r) => (
                                <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs text-muted-foreground">
                                    {r.user_code || '—'}
                                </span>
                            )
                        },
                        {
                            header: 'Name',
                            cell: (r) => <span className="font-medium text-foreground">{r.full_name}</span>
                        },
                        {
                            header: 'Email',
                            cell: (r) => <span className="text-muted-foreground">{r.email}</span>
                        },
                        {
                            header: 'Mobile',
                            cell: (r) => <span className="text-muted-foreground">{r.mobile || '—'}</span>
                        },
                        {
                            header: 'Status',
                            cell: (r) => (
                                <span className="inline-flex rounded-full border border-border bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                                    {r.status}
                                </span>
                            )
                        },
                        {
                            header: 'Active',
                            cell: (r) => (
                                <span
                                    className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold ${
                                        r.is_active
                                            ? 'border-success/20 bg-success/10 text-success'
                                            : 'border-border bg-muted text-muted-foreground'
                                    }`}
                                >
                                    {r.is_active ? 'YES' : 'NO'}
                                </span>
                            )
                        },
                        {
                            header: 'Categories',
                            cell: (r) => (
                                <CategoryPills categories={r.categories} maxVisible={3} />
                            )
                        },
                        {
                            header: 'Actions',
                            className: 'w-14 text-right',
                            cell: (r) => (
                                <div className="flex justify-end">
                                    <ActionMenu
                                        items={[
                                            {
                                                label: 'Edit',
                                                icon: <Pencil className="h-4 w-4" />,
                                                onClick: () => openEdit(r)
                                            },
                                            {
                                                label: r.is_active ? 'Deactivate' : 'Activate',
                                                icon: r.is_active ? (
                                                    <ToggleLeft className="h-4 w-4" />
                                                ) : (
                                                    <ToggleRight className="h-4 w-4" />
                                                ),
                                                onClick: () => toggleActive(r)
                                            },
                                            {
                                                label: 'Delete',
                                                icon: <Trash2 className="h-4 w-4" />,
                                                danger: true,
                                                onClick: () => requestDelete(r)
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
                    keyForRow={(r) => r.id}
                    emptyTitle="No journalists"
                    emptySubtitle="Create a journalist to start drafting news."
                />
            </Card>

            <UserUpsertModal
                open={modalOpen}
                mode={modalMode}
                entityLabel="Journalist"
                initial={modalInitial}
                categories={categoryOptions}
                loading={modalSaving || modalLoading}
                onClose={() => setModalOpen(false)}
                onSubmit={submit}
            />

            <ConfirmDialog
                open={confirmDeleteOpen}
                title="Delete journalist?"
                description={selected ? `This will disable "${selected.full_name}".` : undefined}
                loading={confirmBusy}
                onClose={() => setConfirmDeleteOpen(false)}
                onConfirm={confirmDelete}
                confirmText="Delete"
                confirmVariant="danger"
            />
        </div>
    );
}
