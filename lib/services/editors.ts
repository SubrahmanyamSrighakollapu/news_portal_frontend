import { buildQuery, del, get, patch, post, put } from '@/lib/services/http';

export type EditorRow = {
    id: number;
    user_code?: string | null;
    full_name: string;
    email: string;
    mobile: string | null;
    status: string;
    is_active: boolean;
    categories: string | null;
};

export type EditorDetail = EditorRow & {
    gender?: string | null;
    dob?: string | null;
    profile_image?: string | null;
    bio?: string | null;
    alternate_mobile?: string | null;
    address?: string | null;
    city?: string | null;
    state?: string | null;
    country?: string | null;
    pincode?: string | null;
    employee_code?: string | null;
    designation?: string | null;
    joining_date?: string | null;
    experience_years?: number | null;
    linkedin_url?: string | null;
    twitter_url?: string | null;
    specialization?: string | null;
};

export type EditorListParams = {
    page?: number;
    limit?: number;
    search?: string;
    sort_by?: string;
    sort_order?: 'ASC' | 'DESC';
};

export type CategoryRef = {
    id: number;
    category_name: string;
};

export const editorsService = {
    list: async (params: EditorListParams = {}) => {
        const res = await get<EditorRow[]>(`/api/editors${buildQuery(params)}`, true);
        return { items: res.data || [], pagination: res.pagination || null };
    },
    getById: async (id: number) => {
        const res = await get<EditorDetail>(`/api/editors/${id}`, true);
        return res.data;
    },
    create: async (payload: {
        full_name: string;
        email: string;
        password: string;
        mobile?: string;
        category_ids?: number[];
        first_name?: string;
        last_name?: string;
        gender?: string;
        dob?: string;
        profile_image?: string;
        profile_image_file?: File;
        bio?: string;
        alternate_mobile?: string;
        address?: string;
        city?: string;
        state?: string;
        country?: string;
        pincode?: string;
        employee_code?: string;
        designation?: string;
        joining_date?: string;
        experience_years?: number | string;
        linkedin_url?: string;
        twitter_url?: string;
        specialization?: string;
    }) => {
        const body: unknown = payload.profile_image_file
            ? (() => {
                  const fd = new FormData();
                  for (const [k, v] of Object.entries(payload)) {
                      if (v === undefined || v === null || v === '') continue;
                      if (k === 'profile_image_file') continue;
                      if (k === 'category_ids' && Array.isArray(v)) {
                          fd.append(k, JSON.stringify(v));
                          continue;
                      }
                      fd.append(k, String(v));
                  }
                  fd.append('profile_image', payload.profile_image_file);
                  return fd;
              })()
            : payload;

        const res = await post<{ id: number; user_code?: string | null }>(
            '/api/editors',
            body,
            true
        );
        return res.data;
    },
    update: async (
        id: number,
        payload: {
            full_name?: string;
            mobile?: string;
            status?: string;
            gender?: string;
            dob?: string;
            profile_image?: string;
            profile_image_file?: File;
            bio?: string;
            alternate_mobile?: string;
            address?: string;
            city?: string;
            state?: string;
            country?: string;
            pincode?: string;
            employee_code?: string;
            designation?: string;
            joining_date?: string;
            experience_years?: number | string;
            linkedin_url?: string;
            twitter_url?: string;
            specialization?: string;
        }
    ) => {
        const body: unknown = payload.profile_image_file
            ? (() => {
                  const fd = new FormData();
                  for (const [k, v] of Object.entries(payload)) {
                      if (v === undefined || v === null || v === '') continue;
                      if (k === 'profile_image_file') continue;
                      fd.append(k, String(v));
                  }
                  fd.append('profile_image', payload.profile_image_file);
                  return fd;
              })()
            : payload;

        await put<null>(`/api/editors/${id}`, body, true);
    },
    remove: async (id: number) => {
        await del<null>(`/api/editors/${id}`, true);
    },
    setActive: async (id: number, is_active: boolean) => {
        await patch<null>(`/api/editors/status/${id}`, { is_active }, true);
    },
    listCategories: async (id: number) => {
        const res = await get<CategoryRef[]>(`/api/editors/categories/${id}`, true);
        return res.data || [];
    },
    updateCategories: async (id: number, category_ids: number[]) => {
        await put<null>(`/api/editors/categories/${id}`, { category_ids }, true);
    }
};
