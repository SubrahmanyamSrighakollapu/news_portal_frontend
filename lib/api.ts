import { API_BASE_URL } from '@/lib/env';
import { getToken } from '@/lib/auth';

type ApiOptions = RequestInit & {
    auth?: boolean;
};

export class ApiError extends Error {
    status: number;
    payload: unknown;

    constructor(status: number, message: string, payload: unknown) {
        super(message);
        this.status = status;
        this.payload = payload;
    }
}

export const apiFetch = async <T>(
    path: string,
    options: ApiOptions = {}
): Promise<T> => {
    const url =
        path.startsWith('http') ? path : `${API_BASE_URL}${path}`;

    const headers = new Headers(options.headers);
    const isFormData =
        typeof FormData !== 'undefined' && options.body instanceof FormData;
    if (!isFormData && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
    }

    if (options.auth) {
        const token = getToken();
        if (token) {
            headers.set('Authorization', `Bearer ${token}`);
        }
    }

    const res = await fetch(url, {
        ...options,
        headers
    });

    const text = await res.text();
    const payload = text ? safeJsonParse(text) : null;

    if (!res.ok) {
        const messageFromPayload = (() => {
            if (typeof payload !== 'object' || payload === null) return null;
            if (!('message' in payload)) return null;
            const msg = (payload as Record<string, unknown>).message;
            return typeof msg === 'string' ? msg : null;
        })();

        const message: string =
            messageFromPayload ?? `Request failed with status ${res.status}`;
        throw new ApiError(res.status, message, payload);
    }

    return payload as T;
};

const safeJsonParse = (value: string) => {
    try {
        return JSON.parse(value);
    } catch {
        return value;
    }
};
