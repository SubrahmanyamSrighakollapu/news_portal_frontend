import { decodeJwtPayload } from '@/lib/jwt';

export type AuthUser = {
    id: number;
    role_id: number;
    user_code?: string;
    role_name?: string;
    full_name?: string;
    email?: string;
    mobile?: string | null;
    profile_image?: string | null;
    employee_code?: string | null;
    designation?: string | null;
};

const TOKEN_KEY = 'news_portal_token';

export const getToken = () => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(TOKEN_KEY);
};

export const setToken = (token: string) => {
    localStorage.setItem(TOKEN_KEY, token);
};

export const clearToken = () => {
    localStorage.removeItem(TOKEN_KEY);
};

export const getUserFromToken = (token: string): AuthUser | null => {
    const payload = decodeJwtPayload<{ id?: number; role_id?: number; user_code?: string }>(token);
    if (!payload?.id || !payload?.role_id) return null;
    return {
        id: Number(payload.id),
        role_id: Number(payload.role_id),
        user_code: payload.user_code ? String(payload.user_code) : undefined
    };
};
