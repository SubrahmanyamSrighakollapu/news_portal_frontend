import { buildQuery, del, get, patch, post, put } from '@/lib/services/http';

export type Category = {
    id: number;
    category_name: string;
    slug: string;
    description: string | null;
    parent_category_id?: number | null;
    display_order?: number | null;
    is_active?: boolean;
    created_at?: string;
};

export type CategoryListParams = {
    page?: number;
    limit?: number;
    search?: string;
    sort_by?: string;
    sort_order?: 'ASC' | 'DESC';
};

export const categoriesService = {
    list: async (params: CategoryListParams = {}) => {
        const res = await get<Category[]>(`/api/categories${buildQuery(params)}`, true);
        return { items: res.data || [], pagination: res.pagination || null };
    },
    create: async (payload: {
        category_name: string;
        description?: string;
        parent_category_id?: number | null;
        display_order?: number | null;
    }) => {
        const res = await post<{ id: number }>('/api/categories', payload, true);
        return res.data;
    },
    update: async (
        id: number,
        payload: {
            category_name: string;
            description?: string;
            parent_category_id?: number | null;
            display_order?: number | null;
        }
    ) => {
        await put<null>(`/api/categories/${id}`, payload, true);
    },
    remove: async (id: number) => {
        await del<null>(`/api/categories/${id}`, true);
    },
    setActive: async (id: number, is_active: boolean) => {
        await patch<null>(`/api/categories/status/${id}`, { is_active }, true);
    }
};

