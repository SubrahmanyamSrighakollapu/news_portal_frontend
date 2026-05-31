import { buildQuery, del, get, patch, post, put } from '@/lib/services/http';

export type PollListItem = {
    id: number;
    question: string;
    start_date: string | null;
    end_date: string | null;
    is_active: boolean;
    total_votes: number;
    created_at?: string;
};

export type PollOption = {
    id: number;
    option_text: string;
    vote_count?: number;
    percentage?: number;
};

export type PollDetail = {
    id: number;
    question: string;
    description: string | null;
    start_date: string | null;
    end_date: string | null;
    is_active: boolean;
    options: PollOption[];
};

export type PollResults = {
    poll: {
        id: number;
        question: string;
        description: string | null;
        start_date: string | null;
        end_date: string | null;
        is_active: boolean;
    };
    total_votes: number;
    winner_option_id: number | null;
    options: Array<PollOption & { vote_count: number; percentage: number }>;
};

export type PollListParams = {
    q?: string;
    page?: number;
    limit?: number;
};

export const pollsService = {
    list: async (params: PollListParams = {}) => {
        const res = await get<PollListItem[]>(`/api/polls${buildQuery(params)}`, true);
        return { items: res.data || [], pagination: res.pagination || null };
    },
    getById: async (id: number) => {
        const res = await get<PollDetail>(`/api/polls/${id}`, true);
        return res.data;
    },
    create: async (payload: {
        question: string;
        description?: string | null;
        options: string[];
        start_date?: string | null;
        end_date?: string | null;
        is_active?: boolean;
    }) => {
        const res = await post<{ id: number }>('/api/polls', payload, true);
        return res.data;
    },
    update: async (
        id: number,
        payload: {
            question: string;
            description?: string | null;
            options: string[];
            start_date?: string | null;
            end_date?: string | null;
            is_active?: boolean;
        }
    ) => {
        await put<null>(`/api/polls/${id}`, payload, true);
    },
    toggle: async (id: number, is_active: boolean) => {
        await patch<null>(`/api/polls/${id}/toggle`, { is_active }, true);
    },
    remove: async (id: number) => {
        await del<null>(`/api/polls/${id}`, true);
    },
    results: async (id: number) => {
        const res = await get<PollResults>(`/api/polls/${id}/results`, true);
        return res.data;
    }
};

