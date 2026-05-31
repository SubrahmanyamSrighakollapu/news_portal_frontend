'use client';

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState
} from 'react';

import { apiFetch } from '@/lib/api';
import {
    AuthUser,
    clearToken,
    getToken,
    getUserFromToken,
    setToken
} from '@/lib/auth';

type AuthState = {
    token: string | null;
    user: AuthUser | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
};

const AuthContext = createContext<AuthState | null>(null);

export const AuthProvider = ({
    children
}: {
    children: React.ReactNode;
}) => {
    const [token, setTokenState] = useState<string | null>(null);
    const [user, setUser] = useState<AuthUser | null>(null);
    const [loading, setLoading] = useState(true);

    const bootstrap = useCallback(async () => {
        const t = getToken();
        if (!t) {
            setTokenState(null);
            setUser(null);
            setLoading(false);
            return;
        }

        const u = getUserFromToken(t);
        if (!u) {
            clearToken();
            setTokenState(null);
            setUser(null);
            setLoading(false);
            return;
        }

        setTokenState(t);
        try {
            const me = await apiFetch<{
                success: boolean;
                data: AuthUser;
            }>('/api/auth/me', { auth: true });
            setUser({ ...u, ...(me.data || {}) });
        } catch {
            clearToken();
            setTokenState(null);
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        bootstrap();
    }, [bootstrap]);

    const login = useCallback(async (email: string, password: string) => {
        const res = await apiFetch<{
            success: boolean;
            token: string;
            data?: { user?: Partial<AuthUser> };
        }>('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });

        setToken(res.token);
        setTokenState(res.token);
        const tokenUser = getUserFromToken(res.token);
        const partial = res.data?.user || {};
        if (tokenUser) {
            setUser({ ...tokenUser, ...partial });
        } else {
            setUser(null);
        }
        try {
            const me = await apiFetch<{ success: boolean; data: AuthUser }>('/api/auth/me', { auth: true });
            setUser((prev) => ({ ...(prev || {}), ...(me.data || {}) } as AuthUser));
        } catch {}
    }, []);

    const logout = useCallback(() => {
        clearToken();
        setTokenState(null);
        setUser(null);
    }, []);

    const value = useMemo(
        () => ({
            token,
            user,
            loading,
            login,
            logout
        }),
        [token, user, loading, login, logout]
    );

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error('AuthProvider is missing');
    }
    return ctx;
};
