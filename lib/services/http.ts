import { apiFetch } from '@/lib/api';

export type ApiSuccess<T> = {
    success: true;
    message?: string;
    data: T;
    meta?: Record<string, unknown>;
    pagination?: {
        page: number;
        limit: number;
        total: number;
        total_pages: number;
    } | null;
};

export type ApiErrorPayload = {
    success: false;
    message: string;
    errors?: Array<{ field?: string; message: string }>;
    error_code?: string;
};

export const buildQuery = (params: Record<string, unknown>) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
        if (v === undefined || v === null || v === '') continue;
        sp.set(k, String(v));
    }
    const q = sp.toString();
    return q ? `?${q}` : '';
};

export const get = async <T>(path: string, auth = true) => {
    return apiFetch<ApiSuccess<T>>(path, { auth });
};

export const post = async <T>(path: string, body: unknown, auth = true) => {
    return apiFetch<ApiSuccess<T>>(path, {
        method: 'POST',
        auth,
        body: body instanceof FormData ? body : JSON.stringify(body)
    });
};

export const put = async <T>(path: string, body: unknown, auth = true) => {
    return apiFetch<ApiSuccess<T>>(path, {
        method: 'PUT',
        auth,
        body: body instanceof FormData ? body : JSON.stringify(body)
    });
};

export const patch = async <T>(path: string, body: unknown, auth = true) => {
    return apiFetch<ApiSuccess<T>>(path, {
        method: 'PATCH',
        auth,
        body: body instanceof FormData ? body : JSON.stringify(body)
    });
};

export const del = async <T>(path: string, auth = true) => {
    return apiFetch<ApiSuccess<T>>(path, {
        method: 'DELETE',
        auth
    });
};
