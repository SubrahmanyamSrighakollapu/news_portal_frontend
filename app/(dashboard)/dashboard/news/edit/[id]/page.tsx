'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Modal } from '@/components/ui/Modal';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MultiSelect, MultiSelectOption } from '@/components/ui/MultiSelect';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { getErrorMessage } from '@/lib/errors';
import { newsService } from '@/lib/services/news';
import { API_BASE_URL } from '@/lib/env';
import { seoKeywordsService } from '@/lib/services/seoKeywords';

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

export default function EditNewsPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const toast = useToast();
    const { user } = useAuth();

    const articleId = Number(id);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [categoryOptions, setCategoryOptions] = useState<Array<{ id: number; category_name: string }>>([]);
    const [editorOptions, setEditorOptions] = useState<Array<{ id: number; full_name: string }>>([]);

    const [form, setForm] = useState({
        title: '',
        short_description: '',
        content: '',
        featured_image: '',
        category_id: 0
    });
    const [featuredImageFile, setFeaturedImageFile] = useState<File | null>(null);
    const [currentStatus, setCurrentStatus] = useState('');
    const [isLocked, setIsLocked] = useState(false);
    const [lockedBy, setLockedBy] = useState<number | null>(null);
    const [seoKeywordIds, setSeoKeywordIds] = useState<number[]>([]);
    const [seoKeywordOptions, setSeoKeywordOptions] = useState<MultiSelectOption[]>([]);

    const [submitOpen, setSubmitOpen] = useState(false);
    const [submitBusy, setSubmitBusy] = useState(false);
    const [assignedEditorId, setAssignedEditorId] = useState<number | null>(null);

    const [reassignOpen, setReassignOpen] = useState(false);
    const [reassignBusy, setReassignBusy] = useState(false);
    const [newEditorId, setNewEditorId] = useState<number | null>(null);

    const [publishOpen, setPublishOpen] = useState(false);
    const [publishBusy, setPublishBusy] = useState(false);
    const [publishStartLocal, setPublishStartLocal] = useState('');
    const [publishEndLocal, setPublishEndLocal] = useState('');

    const roleId = Number(user?.role_id || 0);
    const canChangeCategory = roleId === 1 || roleId === 3;
    const backHref =
        roleId === 1 ? '/dashboard/news/review' : roleId === 2 ? '/dashboard/news/pending' : '/dashboard/news/my';

    const load = async () => {
        setError(null);
        setLoading(true);
        try {
            const [detail, cats, keywords] = await Promise.all([
                newsService.getById(articleId),
                newsService.options.categories(),
                seoKeywordsService.list({ page: 1, limit: 100, is_active: true })
            ]);
            setCurrentStatus(detail.current_status);
            setIsLocked(!!detail.is_locked);
            setLockedBy(detail.locked_by ?? null);
            setForm({
                title: detail.title || '',
                short_description: detail.short_description || '',
                content: detail.content || '',
                featured_image: detail.featured_image || '',
                category_id: detail.category_id
            });
            setSeoKeywordIds(detail.seo_keyword_ids || detail.seo_keywords?.map((k) => k.id) || []);
            setFeaturedImageFile(null);
            setCategoryOptions(cats);
            setSeoKeywordOptions(
                (keywords.items || []).map((k) => ({
                    value: k.id,
                    label: k.keyword
                }))
            );

            try {
                const editors = await newsService.options.editorsByCategory(detail.category_id);
                setEditorOptions(editors);
                setAssignedEditorId(editors.length > 0 ? editors[0].id : null);
                setNewEditorId(editors.length > 0 ? editors[0].id : null);
            } catch {
                setEditorOptions([]);
                setAssignedEditorId(null);
                setNewEditorId(null);
            }
        } catch (e: unknown) {
            setError(getErrorMessage(e));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!articleId) return;
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [articleId]);

    useEffect(() => {
        if (!form.category_id) return;
        const loadEditors = async () => {
            try {
                const editors = await newsService.options.editorsByCategory(form.category_id);
                setEditorOptions(editors);
                setAssignedEditorId(editors.length > 0 ? editors[0].id : null);
                setNewEditorId(editors.length > 0 ? editors[0].id : null);
            } catch {
                setEditorOptions([]);
                setAssignedEditorId(null);
                setNewEditorId(null);
            }
        };
        loadEditors();
    }, [form.category_id]);

    const canSubmitToEditor =
        roleId === 3 && ['JOURNALIST_DRAFT', 'CHANGES_REQUESTED', 'EDITOR_CHANGES_REQUESTED', 'REJECTED'].includes(currentStatus);
    const canSendToAdmin = roleId === 2 && currentStatus === 'UNDER_REVIEW';
    const canAccept = roleId === 2 && currentStatus === 'EDITOR_PENDING';
    const canReassign = (roleId === 1 || roleId === 2) && ['EDITOR_PENDING', 'UNDER_REVIEW', 'ADMIN_REVIEW'].includes(currentStatus);
    const canAdminReview = roleId === 1 && currentStatus === 'ADMIN_REVIEW';
    const canPublish = roleId === 1 && ['APPROVED', 'ADMIN_DRAFT'].includes(currentStatus);
    const canUnpublish = roleId === 1 && currentStatus === 'PUBLISHED';
    const canEditorRequestChanges = roleId === 2 && currentStatus === 'UNDER_REVIEW';

    const canEditNow =
        (roleId === 1 && ['ADMIN_DRAFT', 'ADMIN_REVIEW', 'APPROVED', 'UNPUBLISHED'].includes(currentStatus)) ||
        (roleId === 2 &&
            ['UNDER_REVIEW', 'CHANGES_REQUESTED'].includes(currentStatus) &&
            (!isLocked || Number(lockedBy) === Number(user?.id))) ||
        (roleId === 3 && ['JOURNALIST_DRAFT', 'CHANGES_REQUESTED', 'EDITOR_CHANGES_REQUESTED'].includes(currentStatus));

    const save = async () => {
        setError(null);
        setSaving(true);
        try {
            await newsService.update(articleId, {
                title: form.title.trim() || undefined,
                short_description: form.short_description.trim() || undefined,
                content: form.content.trim() || undefined,
                featured_image_file: featuredImageFile || undefined,
                category_id: canChangeCategory ? form.category_id : undefined,
                seo_keyword_ids: seoKeywordIds
            });
            toast.success('Saved', 'Article updated successfully');
            await load();
        } catch (e: unknown) {
            toast.error('Save failed', getErrorMessage(e));
        } finally {
            setSaving(false);
        }
    };

    const accept = async () => {
        try {
            await newsService.accept(articleId);
            toast.success('Accepted', 'You can now edit this article');
            await load();
        } catch (e: unknown) {
            toast.error('Accept failed', getErrorMessage(e));
        }
    };

    const sendToAdmin = async () => {
        try {
            await newsService.sendToAdmin(articleId);
            toast.success('Sent', 'Sent to admin review');
            router.replace('/dashboard/news/pending');
        } catch (e: unknown) {
            toast.error('Send failed', getErrorMessage(e));
        }
    };

    const editorRequestChanges = async () => {
        const comments = prompt('Enter changes required message');
        if (!comments?.trim()) return;
        try {
            await newsService.editorRequestChanges(articleId, { comments: comments.trim() });
            toast.success('Requested', 'Sent back to journalist');
            await load();
        } catch (e: unknown) {
            toast.error('Request failed', getErrorMessage(e));
        }
    };

    const adminApprove = async () => {
        try {
            await newsService.adminApprove(articleId);
            toast.success('Approved', 'Article approved');
            await load();
        } catch (e: unknown) {
            toast.error('Approve failed', getErrorMessage(e));
        }
    };

    const adminRequestChanges = async () => {
        const comments = prompt('Enter change request message');
        if (!comments?.trim()) return;
        try {
            await newsService.adminRequestChanges(articleId, { comments: comments.trim() });
            toast.success('Requested', 'Changes requested');
            await load();
        } catch (e: unknown) {
            toast.error('Request failed', getErrorMessage(e));
        }
    };

    const adminReject = async () => {
        const comments = prompt('Enter rejection reason');
        if (!comments?.trim()) return;
        try {
            await newsService.adminReject(articleId, { comments: comments.trim() });
            toast.success('Rejected', 'Article rejected');
            await load();
        } catch (e: unknown) {
            toast.error('Reject failed', getErrorMessage(e));
        }
    };

    const adminPublish = async () => {
        setPublishStartLocal('');
        setPublishEndLocal('');
        setPublishOpen(true);
    };

    const doPublish = async () => {
        const start = publishStartLocal.trim();
        if (!start) {
            toast.error('Publish start required', 'Please select publish start date/time');
            return;
        }
        setPublishBusy(true);
        try {
            const publish_start_date = start.replace('T', ' ') + ':00';
            const publish_end_date = publishEndLocal.trim() ? publishEndLocal.trim().replace('T', ' ') + ':00' : undefined;
            await newsService.adminPublish(articleId, { publish_start_date, publish_end_date });
            toast.success('Published', 'Article published');
            setPublishOpen(false);
            await load();
        } catch (e: unknown) {
            toast.error('Publish failed', getErrorMessage(e));
        } finally {
            setPublishBusy(false);
        }
    };

    const adminUnpublish = async () => {
        try {
            await newsService.adminUnpublish(articleId);
            toast.success('Unpublished', 'Article unpublished');
            await load();
        } catch (e: unknown) {
            toast.error('Unpublish failed', getErrorMessage(e));
        }
    };

    const openSubmit = () => {
        setSubmitOpen(true);
    };

    const doSubmit = async () => {
        if (!assignedEditorId) {
            toast.error('Editor required', 'Please select an editor');
            return;
        }
        setSubmitBusy(true);
        try {
            await newsService.submitToEditor(articleId, { assigned_editor_id: assignedEditorId });
            toast.success('Submitted', 'Sent to editor');
            setSubmitOpen(false);
            router.replace('/dashboard/news/my');
        } catch (e: unknown) {
            toast.error('Submit failed', getErrorMessage(e));
        } finally {
            setSubmitBusy(false);
        }
    };

    const doReassign = async () => {
        if (!newEditorId) {
            toast.error('Editor required', 'Please select an editor');
            return;
        }
        setReassignBusy(true);
        try {
            await newsService.reassign(articleId, { new_editor_id: newEditorId });
            toast.success('Reassigned', 'Moved back to editor pending');
            setReassignOpen(false);
            await load();
        } catch (e: unknown) {
            toast.error('Reassign failed', getErrorMessage(e));
        } finally {
            setReassignBusy(false);
        }
    };

    const canSave = canEditNow && !!form.title.trim() && !!form.content.trim() && !!form.category_id;

    const statusText = useMemo(() => statusLabel(currentStatus), [currentStatus]);

    return (
        <div className="space-y-5">
            <Card>
                <CardHeader
                    title={loading ? 'Edit Article' : form.title || 'Edit Article'}
                    subtitle={loading ? 'Loading…' : `Status: ${statusText}`}
                    action={
                        <div className="flex items-center gap-2">
                            {!!currentStatus && <StatusBadge label={statusText} dot />}
                            <Button variant="secondary" size="sm" onClick={() => router.replace(backHref)}>
                                Back
                            </Button>
                        </div>
                    }
                />

                {error && <div className="px-6 py-3 text-sm text-danger">{error}</div>}
                {!error && !loading && !canEditNow && (
                    <div className="px-6 py-3 text-sm text-muted-foreground">
                        {roleId === 2 && currentStatus === 'EDITOR_PENDING'
                            ? 'Accept the article to start review and enable editing.'
                            : roleId === 3 && ['EDITOR_PENDING', 'UNDER_REVIEW', 'ADMIN_REVIEW'].includes(currentStatus)
                              ? 'This article is in review, editing is disabled.'
                              : 'Editing is disabled for the current status.'}
                    </div>
                )}

                <div className="grid gap-5 px-6 py-5 lg:grid-cols-[1fr_320px]">
                    <div className="space-y-4">
                        <div>
                            <Label required>Title</Label>
                            <Input
                                value={form.title}
                                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                                placeholder="Headline"
                                disabled={loading || !canEditNow}
                            />
                        </div>
                        <div>
                            <Label>Summary</Label>
                            <Textarea
                                rows={3}
                                value={form.short_description}
                                onChange={(e) => setForm((p) => ({ ...p, short_description: e.target.value }))}
                                placeholder="Short description"
                                disabled={loading || !canEditNow}
                            />
                        </div>
                        <div>
                            <Label required>Content</Label>
                            <Textarea
                                rows={16}
                                value={form.content}
                                onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
                                placeholder="Write the full article…"
                                disabled={loading || !canEditNow}
                            />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <Label required>Category</Label>
                            <select
                                value={form.category_id}
                                onChange={(e) => setForm((p) => ({ ...p, category_id: Number(e.target.value) }))}
                                className="h-9 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:opacity-60"
                                disabled={loading || !canChangeCategory || !canEditNow}
                            >
                                {categoryOptions.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.category_name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <Label>Featured Image</Label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => setFeaturedImageFile(e.target.files?.[0] || null)}
                                className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-muted file:px-3 file:py-2 file:text-sm file:font-semibold file:text-foreground hover:file:bg-muted/80"
                                disabled={loading || !canEditNow}
                            />
                            {form.featured_image && !featuredImageFile && (
                                <a
                                    href={
                                        form.featured_image.startsWith('http') || form.featured_image.startsWith('data:')
                                            ? form.featured_image
                                            : `${API_BASE_URL}${form.featured_image.startsWith('/') ? '' : '/'}${form.featured_image}`
                                    }
                                    target="_blank"
                                    rel="noreferrer"
                                    className="mt-2 inline-flex text-xs font-semibold text-brand hover:underline"
                                >
                                    View current file
                                </a>
                            )}
                            {featuredImageFile && (
                                <div className="mt-2 text-xs text-muted-foreground">
                                    Selected: <span className="font-semibold text-foreground">{featuredImageFile.name}</span>
                                </div>
                            )}
                        </div>
                        <div>
                            <MultiSelect
                                label="SEO Keywords"
                                value={seoKeywordIds}
                                options={seoKeywordOptions}
                                onChange={setSeoKeywordIds}
                                placeholder="Search and select keywords…"
                                disabled={loading || !canEditNow}
                            />
                            <div className="mt-1 text-[11px] text-muted-foreground">
                                Used for meta keywords, search, and related articles (public integration later).
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Button className="w-full" onClick={save} disabled={saving || loading || !canSave}>
                                {saving ? 'Saving…' : 'Save Changes'}
                            </Button>

                            {canAccept && (
                                <Button className="w-full" onClick={accept} disabled={loading}>
                                    Accept (Start Review)
                                </Button>
                            )}
                            {canSendToAdmin && (
                                <Button className="w-full" onClick={sendToAdmin} disabled={loading}>
                                    Send to Admin
                                </Button>
                            )}
                            {canEditorRequestChanges && (
                                <Button variant="secondary" className="w-full" onClick={editorRequestChanges} disabled={loading}>
                                    Request Changes (Journalist)
                                </Button>
                            )}
                            {canSubmitToEditor && (
                                <Button className="w-full" onClick={openSubmit} disabled={loading}>
                                    Send to Editor
                                </Button>
                            )}
                            {canReassign && (
                                <Button
                                    variant="secondary"
                                    className="w-full"
                                    onClick={() => setReassignOpen(true)}
                                    disabled={loading}
                                >
                                    Reassign Editor
                                </Button>
                            )}

                            {canAdminReview && (
                                <>
                                    <Button className="w-full" onClick={adminApprove} disabled={loading}>
                                        Approve
                                    </Button>
                                    <Button variant="secondary" className="w-full" onClick={adminRequestChanges} disabled={loading}>
                                        Request Changes
                                    </Button>
                                    <Button variant="secondary" className="w-full" onClick={adminReject} disabled={loading}>
                                        Reject
                                    </Button>
                                </>
                            )}

                            {canPublish && (
                                <Button className="w-full" onClick={adminPublish} disabled={loading}>
                                    Publish
                                </Button>
                            )}
                            {canUnpublish && (
                                <Button variant="secondary" className="w-full" onClick={adminUnpublish} disabled={loading}>
                                    Unpublish
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </Card>

            <Modal
                open={publishOpen}
                onClose={() => setPublishOpen(false)}
                title="Publish Schedule"
                description="Select publish start and end date/time."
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
                open={submitOpen}
                onClose={() => setSubmitOpen(false)}
                title="Send to Editor"
                description="Choose an active editor for this category."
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
            </Modal>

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
            </Modal>
        </div>
    );
}

const Label = ({ children, required }: { children: React.ReactNode; required?: boolean }) => (
    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
        {children}
        {required && <span className="ml-0.5 text-danger">*</span>}
    </label>
);
