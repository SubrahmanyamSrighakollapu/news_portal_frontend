import { buildQuery, del, get, patch, post, put } from '@/lib/services/http';

export type Headline = {
    id: number;
    title: string;
    link_type: 'ARTICLE' | 'CUSTOM_URL';
    article_id: number | null;
    article_title: string | null;
    custom_url: string | null;
    display_order: number;
    is_active: boolean;
    start_date: string | null;
    end_date: string | null;
    created_at?: string;
    updated_at?: string;
};

export type HeadlineListParams = {
    q?: string;
    is_active?: boolean;
    page?: number;
    limit?: number;
};

export const headlinesService = {
    list: async (params: HeadlineListParams = {}) => {
        const res = await get<Headline[]>(`/api/headlines${buildQuery(params)}`, true);
        return { items: res.data || [], pagination: res.pagination || null };
    },
    getById: async (id: number) => {
        const res = await get<Headline>(`/api/headlines/${id}`, true);
        return res.data;
    },
    create: async (payload: {
        title: string;
        link_type: 'ARTICLE' | 'CUSTOM_URL';
        article_id?: number | null;
        custom_url?: string | null;
        display_order?: number;
        start_date?: string | null;
        end_date?: string | null;
        is_active?: boolean;
    }) => {
        const res = await post<{ id: number }>('/api/headlines', payload, true);
        return res.data;
    },
    update: async (
        id: number,
        payload: {
            title: string;
            link_type: 'ARTICLE' | 'CUSTOM_URL';
            article_id?: number | null;
            custom_url?: string | null;
            display_order?: number;
            start_date?: string | null;
            end_date?: string | null;
            is_active?: boolean;
        }
    ) => {
        await put<null>(`/api/headlines/${id}`, payload, true);
    },
    toggle: async (id: number, is_active: boolean) => {
        await patch<null>(`/api/headlines/${id}/toggle`, { is_active }, true);
    },
    remove: async (id: number) => {
        await del<null>(`/api/headlines/${id}`, true);
    }
};

