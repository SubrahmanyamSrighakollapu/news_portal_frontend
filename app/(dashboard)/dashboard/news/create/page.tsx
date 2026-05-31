'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

import { apiFetch } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Textarea } from '@/components/ui/Textarea';
import { MultiSelect, MultiSelectOption } from '@/components/ui/MultiSelect';
import { newsService } from '@/lib/services/news';
import { useAuth } from '@/context/AuthContext';
import { seoKeywordsService } from '@/lib/services/seoKeywords';

const Label = ({ children, required }: { children: React.ReactNode; required?: boolean }) => (
    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
        {children}{required && <span className="ml-0.5 text-danger">*</span>}
    </label>
);

export default function CreateNewsPage() {
    const router = useRouter();
    const { user } = useAuth();
    const roleId = Number(user?.role_id || 0);
    const isAdmin = roleId === 1;

    const [title, setTitle] = useState('');
    const [shortDescription, setShortDescription] = useState('');
    const [content, setContent] = useState('');
    const [featuredImageFile, setFeaturedImageFile] = useState<File | null>(null);
    const [categoryId, setCategoryId] = useState<number | null>(null);
    const [assignedEditorId, setAssignedEditorId] = useState<number | null>(null);
    const [seoKeywordIds, setSeoKeywordIds] = useState<number[]>([]);
    const [seoKeywordOptions, setSeoKeywordOptions] = useState<MultiSelectOption[]>([]);

    const [categoryOptions, setCategoryOptions] = useState<Array<{ id: number; category_name: string }>>([]);
    const [editorOptions, setEditorOptions] = useState<Array<{ id: number; full_name: string }>>([]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [publishOpen, setPublishOpen] = useState(false);
    const [publishStartLocal, setPublishStartLocal] = useState('');
    const [publishEndLocal, setPublishEndLocal] = useState('');

    useEffect(() => {
        const load = async () => {
            try {
                const res = await apiFetch<{ success: boolean; data: Array<{ id: number; category_name: string }> }>(
                    '/api/news/options/categories',
                    { auth: true }
                );
                setCategoryOptions(res.data || []);
            } catch (e: unknown) {
                setError(e instanceof Error ? e.message : 'Failed to load categories');
            }
        };
        load();
    }, []);

    useEffect(() => {
        const loadKeywords = async () => {
            try {
                const res = await seoKeywordsService.list({ page: 1, limit: 100, is_active: true });
                setSeoKeywordOptions(
                    (res.items || []).map((k) => ({
                        value: k.id,
                        label: k.keyword
                    }))
                );
            } catch {
                setSeoKeywordOptions([]);
            }
        };
        loadKeywords();
    }, []);

    useEffect(() => {
        if (!categoryId) {
            setEditorOptions([]);
            setAssignedEditorId(null);
            return;
        }
        if (isAdmin) return;
        const load = async () => {
            try {
                const editors = await newsService.options.editorsByCategory(categoryId);
                setEditorOptions(editors);
                setAssignedEditorId(null);
            } catch {
                setEditorOptions([]);
                setAssignedEditorId(null);
            }
        };
        load();
    }, [categoryId, isAdmin]);

    const canSave = !!title.trim() && !!content.trim() && !!categoryId;
    const canSend = canSave && !!assignedEditorId;

    const saveDraft = async () => {
        setError(null);
        setLoading(true);
        try {
            if (!categoryId) return;
            await newsService.createDraft({
                title: title.trim(),
                short_description: shortDescription.trim() || undefined,
                content: content.trim(),
                featured_image_file: featuredImageFile || undefined,
                category_id: categoryId,
                seo_keyword_ids: seoKeywordIds
            });
            router.replace(isAdmin ? '/dashboard/news/review' : '/dashboard/news/my');
        } catch (e: unknown) {
            setError(getErrorMessage(e));
        } finally {
            setLoading(false);
        }
    };

    const submitToEditor = async () => {
        setError(null);
        setLoading(true);
        try {
            if (!categoryId) return;
            if (!assignedEditorId) {
                setError('Please select an editor for this category');
                return;
            }
            const created = await newsService.createDraft({
                title: title.trim(),
                short_description: shortDescription.trim() || undefined,
                content: content.trim(),
                featured_image_file: featuredImageFile || undefined,
                category_id: categoryId,
                seo_keyword_ids: seoKeywordIds
            });
            await newsService.submitToEditor(created.id, { assigned_editor_id: assignedEditorId });
            router.replace('/dashboard/news/my');
        } catch (e: unknown) {
            setError(getErrorMessage(e));
        } finally {
            setLoading(false);
        }
    };

    const publishNow = async () => {
        setError(null);
        setLoading(true);
        try {
            if (!categoryId) return;
            const start = publishStartLocal.trim();
            if (!start) {
                setError('Please select publish start date/time');
                return;
            }
            const created = await newsService.createDraft({
                title: title.trim(),
                short_description: shortDescription.trim() || undefined,
                content: content.trim(),
                featured_image_file: featuredImageFile || undefined,
                category_id: categoryId,
                seo_keyword_ids: seoKeywordIds
            });
            const publish_start_date = start.replace('T', ' ') + ':00';
            const publish_end_date = publishEndLocal.trim() ? publishEndLocal.trim().replace('T', ' ') + ':00' : undefined;
            await newsService.adminPublish(created.id, { publish_start_date, publish_end_date });
            router.replace('/dashboard/news/published');
        } catch (e: unknown) {
            setError(getErrorMessage(e));
        } finally {
            setLoading(false);
        }
    };

    const editorLabel = useMemo(() => {
        if (!assignedEditorId) return '';
        return editorOptions.find((x) => x.id === assignedEditorId)?.full_name || '';
    }, [assignedEditorId, editorOptions]);

    return (
        <div className="mx-auto max-w-5xl space-y-5">
            {/* Page header */}
            <div className="flex items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-black tracking-tight text-foreground">Write Article</h1>
                    <p className="mt-0.5 text-sm text-muted-foreground">Compose your article and save as draft or submit for review</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant="secondary"
                        disabled={loading || !canSave}
                        onClick={saveDraft}
                    >
                        Save Draft
                    </Button>
                    <Button
                        disabled={loading || (isAdmin ? !canSave : !canSend)}
                        onClick={
                            isAdmin
                                ? () => {
                                      setPublishStartLocal('');
                                      setPublishEndLocal('');
                                      setPublishOpen(true);
                                  }
                                : submitToEditor
                        }
                    >
                        {loading ? (
                            <span className="flex items-center gap-2">
                                <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4Z" />
                                </svg>
                                Submitting…
                            </span>
                        ) : isAdmin ? 'Publish' : 'Send to Editor'}
                    </Button>
                </div>
            </div>

            {error && (
                <div className="flex items-start gap-2.5 rounded-xl border border-danger/20 bg-danger-light px-4 py-3 text-sm text-danger">
                    <svg className="mt-0.5 h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
                        <path d="M12 8v4m0 4h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                    {error}
                </div>
            )}

            <Modal
                open={publishOpen}
                onClose={() => setPublishOpen(false)}
                title="Publish Schedule"
                description="Select publish start and end date/time."
                size="md"
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setPublishOpen(false)} disabled={loading}>
                            Cancel
                        </Button>
                        <Button onClick={publishNow} disabled={loading || !publishStartLocal.trim() || !canSave}>
                            {loading ? 'Publishing…' : 'Publish'}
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
                            disabled={loading}
                        />
                    </div>
                    <div className="space-y-1.5">
                        <div className="text-xs font-semibold text-muted-foreground">Publish End (optional)</div>
                        <Input
                            type="datetime-local"
                            value={publishEndLocal}
                            onChange={(e) => setPublishEndLocal(e.target.value)}
                            disabled={loading}
                        />
                    </div>
                </div>
            </Modal>

            {/* Two-column layout */}
            <div className="grid gap-5 lg:grid-cols-[1fr_280px]">

                {/* Main writing area */}
                <div className="space-y-4">
                    {/* Title */}
                    <div
                        className="overflow-hidden rounded-2xl border border-border bg-card"
                        style={{ boxShadow: 'var(--shadow-md)' }}
                    >
                        <div className="border-b border-border px-5 py-3">
                            <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Article Title</span>
                        </div>
                        <div className="p-5">
                            <input
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                placeholder="Enter a compelling headline…"
                                className="w-full bg-transparent text-xl font-bold text-foreground placeholder:text-muted-foreground/40 focus:outline-none"
                            />
                        </div>
                    </div>

                    {/* Summary */}
                    <div
                        className="overflow-hidden rounded-2xl border border-border bg-card"
                        style={{ boxShadow: 'var(--shadow-md)' }}
                    >
                        <div className="flex items-center justify-between border-b border-border px-5 py-3">
                            <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Summary</span>
                            <span className="text-[11px] text-muted-foreground">{shortDescription.length} chars</span>
                        </div>
                        <div className="p-5">
                            <Textarea
                                rows={3}
                                value={shortDescription}
                                onChange={e => setShortDescription(e.target.value)}
                                placeholder="Brief summary shown in article previews…"
                                className="w-full resize-none bg-transparent text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none"
                            />
                        </div>
                    </div>

                    {/* Content */}
                    <div
                        className="overflow-hidden rounded-2xl border border-border bg-card"
                        style={{ boxShadow: 'var(--shadow-md)' }}
                    >
                        <div className="flex items-center justify-between border-b border-border px-5 py-3">
                            <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                                Content <span className="text-danger">*</span>
                            </span>
                            <span className="text-[11px] text-muted-foreground">{content.length} chars</span>
                        </div>
                        <div className="p-5">
                            <Textarea
                                rows={18}
                                value={content}
                                onChange={e => setContent(e.target.value)}
                                placeholder="Write your full article here…"
                                className="w-full resize-none bg-transparent text-sm leading-relaxed text-foreground placeholder:text-muted-foreground/40 focus:outline-none"
                            />
                        </div>
                    </div>
                </div>

                {/* Sidebar metadata */}
                <div className="space-y-4">
                    <div
                        className="overflow-hidden rounded-2xl border border-border bg-card"
                        style={{ boxShadow: 'var(--shadow-md)' }}
                    >
                        <div className="border-b border-border px-5 py-3">
                            <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Metadata</span>
                        </div>
                        <div className="space-y-4 p-5">
                            <div>
                                <Label required>Category</Label>
                                <select
                                    value={categoryId ?? ''}
                                    onChange={(e) => {
                                        const next = e.target.value ? Number(e.target.value) : null;
                                        setCategoryId(next);
                                    }}
                                    className="h-9 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                                >
                                    <option value="">Select category</option>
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
                                />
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
                                />
                                <div className="mt-1 text-[11px] text-muted-foreground">
                                    Keywords help search discoverability and related articles.
                                </div>
                            </div>
                            {!isAdmin && (
                                <div>
                                    <Label required>Assign Editor</Label>
                                    <select
                                        value={assignedEditorId ?? ''}
                                        onChange={(e) => {
                                            const next = e.target.value ? Number(e.target.value) : null;
                                            setAssignedEditorId(next);
                                        }}
                                        className="h-9 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:opacity-60"
                                        disabled={!categoryId || editorOptions.length === 0}
                                    >
                                        <option value="">
                                            {editorOptions.length === 0 ? 'No active editors for this category' : 'Select editor'}
                                        </option>
                                        {editorOptions.map((ed) => (
                                            <option key={ed.id} value={ed.id}>
                                                {ed.full_name}
                                            </option>
                                        ))}
                                    </select>
                                    {editorLabel && (
                                        <div className="mt-1 text-xs text-muted-foreground">Selected: {editorLabel}</div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Publish actions (sticky feel) */}
                    <div
                        className="overflow-hidden rounded-2xl border border-border bg-card"
                        style={{ boxShadow: 'var(--shadow-md)' }}
                    >
                        <div className="border-b border-border px-5 py-3">
                            <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Publish</span>
                        </div>
                        <div className="space-y-2.5 p-5">
                            <Button
                                className="w-full"
                                disabled={loading || (isAdmin ? !canSave : !canSend)}
                                onClick={isAdmin ? publishNow : submitToEditor}
                            >
                                {isAdmin ? 'Publish' : 'Send to Editor'}
                            </Button>
                            <Button
                                variant="secondary"
                                className="w-full"
                                disabled={loading || !canSave}
                                onClick={saveDraft}
                            >
                                Save as Draft
                            </Button>
                            <p className="text-center text-[11px] text-muted-foreground">
                                {isAdmin ? 'Drafts are visible in Admin Queue' : 'Drafts are only visible to you'}
                            </p>
                        </div>
                    </div>

                    {/* Checklist */}
                    <div className="rounded-2xl border border-border bg-card p-5" style={{ boxShadow: 'var(--shadow-sm)' }}>
                        <div className="mb-3 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Checklist</div>
                        <div className="space-y-2">
                            {[
                                { label: 'Title added',    done: !!title.trim() },
                                { label: 'Content written', done: content.length > 50 },
                                { label: 'Category set',   done: !!categoryId },
                                { label: 'Summary added',  done: !!shortDescription.trim() },
                            ].map(item => (
                                <div key={item.label} className="flex items-center gap-2">
                                    <div className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${item.done ? 'bg-success' : 'border border-border bg-muted'}`}>
                                        {item.done && (
                                            <svg className="h-2.5 w-2.5 text-white" viewBox="0 0 24 24" fill="none">
                                                <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        )}
                                    </div>
                                    <span className={`text-xs ${item.done ? 'text-foreground' : 'text-muted-foreground'}`}>{item.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
