'use client';

import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Info, X, AlertTriangle } from 'lucide-react';

export type ToastVariant = 'success' | 'error' | 'info';

export type ToastItem = {
    id: string;
    title: string;
    message?: string;
    variant: ToastVariant;
};

type ToastApi = {
    notify: (toast: Omit<ToastItem, 'id'> & { id?: string }) => void;
    success: (title: string, message?: string) => void;
    error: (title: string, message?: string) => void;
    info: (title: string, message?: string) => void;
    remove: (id: string) => void;
};

const ToastContext = createContext<ToastApi | null>(null);

const clsByVariant: Record<ToastVariant, string> = {
    success: 'border-success/25 bg-success/10 text-success',
    error: 'border-danger/25 bg-danger/10 text-danger',
    info: 'border-border bg-card text-foreground'
};

const iconByVariant: Record<ToastVariant, React.ReactNode> = {
    success: <CheckCircle2 className="h-4 w-4" />,
    error: <AlertTriangle className="h-4 w-4" />,
    info: <Info className="h-4 w-4 text-muted-foreground" />
};

const makeId = () => {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
        return crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
    const [toasts, setToasts] = useState<ToastItem[]>([]);
    const timers = useRef<Record<string, number>>({});

    const remove = useCallback((id: string) => {
        const t = timers.current[id];
        if (t) window.clearTimeout(t);
        delete timers.current[id];
        setToasts((prev) => prev.filter((x) => x.id !== id));
    }, []);

    const notify = useCallback(
        (toast: Omit<ToastItem, 'id'> & { id?: string }) => {
            const id = toast.id || makeId();
            setToasts((prev) => [{ id, title: toast.title, message: toast.message, variant: toast.variant }, ...prev].slice(0, 5));
            timers.current[id] = window.setTimeout(() => remove(id), 3500);
        },
        [remove]
    );

    const api = useMemo<ToastApi>(
        () => ({
            notify,
            remove,
            success: (title, message) => notify({ title, message, variant: 'success' }),
            error: (title, message) => notify({ title, message, variant: 'error' }),
            info: (title, message) => notify({ title, message, variant: 'info' })
        }),
        [notify, remove]
    );

    return (
        <ToastContext.Provider value={api}>
            {children}
            <div className="pointer-events-none fixed right-4 top-4 z-[100] flex w-[360px] max-w-[calc(100vw-2rem)] flex-col gap-2">
                {toasts.map((t) => (
                    <div
                        key={t.id}
                        className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg backdrop-blur ${clsByVariant[t.variant]}`}
                        style={{ boxShadow: 'var(--shadow-lg)' }}
                    >
                        <div className="mt-0.5 shrink-0">{iconByVariant[t.variant]}</div>
                        <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-semibold">{t.title}</div>
                            {t.message && (
                                <div className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{t.message}</div>
                            )}
                        </div>
                        <button
                            onClick={() => remove(t.id)}
                            className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                            aria-label="Close"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
};

export const useToast = () => {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error('ToastProvider is missing');
    return ctx;
};

