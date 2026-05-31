import { buildQuery, del, get, patch, post, put } from '@/lib/services/http';

export type NewsCategoryOption = {
    id: number;
    category_name: string;
};

export type EditorOption = {
    id: number;
    user_code?: string | null;
    full_name: string;
};

export type ArticleRow = {
    id: number;
    title: string;
    slug: string;
    short_description: string | null;
    category_id: number;
    category_name: string | null;
    created_by: number;
    created_by_name: string | null;
    assigned_editor_id: number | null;
    assigned_editor_name: string | null;
    current_status: string;
    has_pending_comment?: boolean;
    revision_count: number;
    is_locked: boolean;
    locked_by: number | null;
    publish_start_date: string | null;
    publish_end_date: string | null;
    published_at: string | null;
    is_featured: boolean;
    view_count: number;
    created_at: string;
    updated_at: string;
};

export type PendingComment = {
    id: number;
    comment_type: string;
    comment: string;
    commented_by: number;
    commented_by_name: string | null;
    commented_by_role_id: number | null;
    commented_by_role_name: string | null;
    created_at: string;
};

export type TimelineEntry = {
    id: number;
    old_status: string | null;
    new_status: string;
    changed_by: number;
    changed_by_name: string | null;
    changed_by_role_id: number | null;
    changed_by_role_name: string | null;
    comments: string | null;
    created_at: string;
};

export type ArticleDetail = {
    id: number;
    title: string;
    slug: string;
    short_description: string | null;
    content: string;
    featured_image: string | null;
    category_id: number;
    category_name: string | null;
    created_by: number;
    created_by_name: string | null;
    assigned_editor_id: number | null;
    assigned_editor_name: string | null;
    current_status: string;
    revision_count: number;
    is_locked: boolean;
    locked_by: number | null;
    locked_by_name: string | null;
    locked_at: string | null;
    publish_start_date: string | null;
    publish_end_date: string | null;
    published_by: number | null;
    published_at: string | null;
    is_featured: boolean;
    featured_at: string | null;
    view_count: number;
    seo_keywords?: Array<{ id: number; keyword: string }>;
    seo_keyword_ids?: number[];
    created_at: string;
    updated_at: string;
};

export type ArticleListParams = {
    status?: string;
    category_id?: number;
    q?: string;
    page?: number;
    limit?: number;
};

export type Paged<T> = {
    items: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        total_pages: number;
    } | null;
};

export const newsService = {
    list: async (params: ArticleListParams = {}): Promise<Paged<ArticleRow>> => {
        const res = await get<ArticleRow[]>(`/api/news${buildQuery(params)}`, true);
        return { items: res.data || [], pagination: res.pagination || null };
    },
    getById: async (id: number) => {
        const res = await get<ArticleDetail>(`/api/news/${id}`, true);
        return res.data;
    },
    getTimeline: async (id: number) => {
        const res = await get<TimelineEntry[]>(`/api/news/${id}/timeline`, true);
        return res.data || [];
    },
    getPendingComment: async (id: number) => {
        const res = await get<PendingComment | null>(`/api/news/${id}/pending-comment`, true);
        return res.data ?? null;
    },
    createDraft: async (payload: {
        title: string;
        short_description?: string;
        content: string;
        featured_image_file?: File;
        category_id: number;
        seo_keyword_ids?: number[];
    }) => {
        const body: unknown = payload.featured_image_file
            ? (() => {
                  const fd = new FormData();
                  fd.append('title', payload.title);
                  fd.append('content', payload.content);
                  fd.append('category_id', String(payload.category_id));
                  if (payload.short_description) fd.append('short_description', payload.short_description);
                  if (payload.seo_keyword_ids) fd.append('seo_keyword_ids', JSON.stringify(payload.seo_keyword_ids));
                  fd.append('featured_image', payload.featured_image_file);
                  return fd;
              })()
            : payload;

        const res = await post<{ id: number; slug: string }>('/api/news', body, true);
        return res.data;
    },
    update: async (
        id: number,
        payload: {
            title?: string;
            short_description?: string;
            content?: string;
            featured_image_file?: File;
            category_id?: number;
            seo_keyword_ids?: number[];
        }
    ) => {
        const body: unknown = payload.featured_image_file
            ? (() => {
                  const fd = new FormData();
                  if (payload.title) fd.append('title', payload.title);
                  if (payload.content) fd.append('content', payload.content);
                  if (payload.short_description) fd.append('short_description', payload.short_description);
                  if (payload.category_id !== undefined) fd.append('category_id', String(payload.category_id));
                  if (payload.seo_keyword_ids) fd.append('seo_keyword_ids', JSON.stringify(payload.seo_keyword_ids));
                  fd.append('featured_image', payload.featured_image_file);
                  return fd;
              })()
            : payload;

        const res = await put<{ id: number; slug: string }>(`/api/news/${id}`, body, true);
        return res.data;
    },
    remove: async (id: number) => {
        await del<null>(`/api/news/${id}`, true);
    },
    submitToEditor: async (id: number, payload: { assigned_editor_id: number; comments?: string }) => {
        await post<null>(`/api/news/${id}/submit-to-editor`, payload, true);
    },
    accept: async (id: number) => {
        await patch<null>(`/api/news/${id}/accept`, {}, true);
    },
    reassign: async (id: number, payload: { new_editor_id: number; comments?: string }) => {
        await patch<null>(`/api/news/${id}/reassign`, payload, true);
    },
    sendToAdmin: async (id: number, payload?: { comments?: string }) => {
        await patch<null>(`/api/news/${id}/send-to-admin`, payload || {}, true);
    },
    editorRequestChanges: async (id: number, payload: { comments: string }) => {
        await patch<null>(`/api/news/${id}/editor/request-changes`, payload, true);
    },
    adminApprove: async (id: number, payload?: { comments?: string }) => {
        await patch<null>(`/api/news/${id}/admin/approve`, payload || {}, true);
    },
    adminRequestChanges: async (id: number, payload: { comments: string }) => {
        await patch<null>(`/api/news/${id}/admin/request-changes`, payload, true);
    },
    adminReject: async (id: number, payload: { comments: string }) => {
        await patch<null>(`/api/news/${id}/admin/reject`, payload, true);
    },
    adminPublish: async (id: number, payload?: { publish_start_date?: string; publish_end_date?: string }) => {
        await patch<null>(`/api/news/${id}/admin/publish`, payload || {}, true);
    },
    adminUnpublish: async (id: number, payload?: { comments?: string }) => {
        await patch<null>(`/api/news/${id}/admin/unpublish`, payload || {}, true);
    },
    options: {
        categories: async () => {
            const res = await get<NewsCategoryOption[]>('/api/news/options/categories', true);
            return res.data || [];
        },
        editorsByCategory: async (category_id: number) => {
            const res = await get<EditorOption[]>(
                `/api/news/options/editors${buildQuery({ category_id })}`,
                true
            );
            return res.data || [];
        }
    }
};
