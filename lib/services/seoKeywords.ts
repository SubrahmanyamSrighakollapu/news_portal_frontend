import { buildQuery, del, get, patch, post, put } from '@/lib/services/http';

export type SeoKeyword = {
    id: number;
    keyword: string;
    search_volume: number | null;
    priority: number;
    is_active: boolean;
    usage_count?: number;
    created_at?: string;
};

export type SeoKeywordListParams = {
    q?: string;
    is_active?: boolean;
    page?: number;
    limit?: number;
};

export const seoKeywordsService = {
    list: async (params: SeoKeywordListParams = {}) => {
        const res = await get<SeoKeyword[]>(`/api/seo-keywords${buildQuery(params)}`, true);
        return { items: res.data || [], pagination: res.pagination || null };
    },
    getById: async (id: number) => {
        const res = await get<SeoKeyword>(`/api/seo-keywords/${id}`, true);
        return res.data;
    },
    create: async (payload: { keyword: string; priority?: number; search_volume?: number | null; is_active?: boolean }) => {
        const res = await post<{ id: number }>('/api/seo-keywords', payload, true);
        return res.data;
    },
    update: async (
        id: number,
        payload: { keyword: string; priority?: number; search_volume?: number | null; is_active?: boolean }
    ) => {
        await put<null>(`/api/seo-keywords/${id}`, payload, true);
    },
    toggle: async (id: number, is_active: boolean) => {
        await patch<null>(`/api/seo-keywords/${id}/toggle`, { is_active }, true);
    },
    remove: async (id: number) => {
        await del<null>(`/api/seo-keywords/${id}`, true);
    }
};

