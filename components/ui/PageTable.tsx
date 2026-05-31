'use client';

import { useEffect, useRef, useState } from 'react';

/* ─────────────────────────────────────────────
   KebabMenu
───────────────────────────────────────────── */
export type MenuAction = {
    label: string;
    icon: React.ReactNode;
    onClick: () => void;
    variant?: 'default' | 'danger';
    separator?: boolean; // draws a line ABOVE this item
};

export const KebabMenu = ({ actions }: { actions: MenuAction[] }) => {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const handler = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, [open]);

    return (
        <div ref={ref} className="relative inline-block">
            <button
                onClick={() => setOpen(v => !v)}
                className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-all duration-150 ${
                    open
                        ? 'border-brand/30 bg-brand-light text-brand'
                        : 'border-transparent bg-transparent text-muted-foreground hover:border-border hover:bg-muted hover:text-foreground'
                }`}
                aria-label="Actions"
            >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                    <circle cx="12" cy="5"  r="1.5" />
                    <circle cx="12" cy="12" r="1.5" />
                    <circle cx="12" cy="19" r="1.5" />
                </svg>
            </button>

            {open && (
                <div
                    className="absolute right-0 z-50 mt-1.5 w-52 overflow-hidden rounded-xl border border-border bg-card py-1"
                    style={{ boxShadow: 'var(--shadow-xl)' }}
                >
                    {actions.map((action, i) => (
                        <div key={i}>
                            {action.separator && (
                                <div className="my-1 border-t border-border" />
                            )}
                            <button
                                onClick={() => { setOpen(false); action.onClick(); }}
                                className={`flex w-full items-center gap-3 px-3.5 py-2.5 text-left text-sm font-medium transition-colors duration-100 ${
                                    action.variant === 'danger'
                                        ? 'text-danger hover:bg-danger-light'
                                        : 'text-foreground hover:bg-muted'
                                }`}
                            >
                                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                                    action.variant === 'danger'
                                        ? 'bg-danger-light text-danger'
                                        : 'bg-muted text-muted-foreground'
                                }`}>
                                    {action.icon}
                                </span>
                                {action.label}
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

/* ─────────────────────────────────────────────
   PageTable
───────────────────────────────────────────── */
type Column<T> = {
    header: string;
    className?: string;
    cell: (row: T) => React.ReactNode;
};

type Props<T> = {
    columns: Column<T>[];
    rows: T[];
    keyFn: (row: T) => string | number;
    loading?: boolean;
    emptyTitle?: string;
    emptySubtitle?: string;
};

export function PageTable<T>({
    columns,
    rows,
    keyFn,
    loading,
    emptyTitle = 'No data',
    emptySubtitle,
}: Props<T>) {
    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center gap-3 py-20">
                <div className="relative h-8 w-8">
                    <div className="absolute inset-0 animate-spin rounded-full border-2 border-border border-t-brand" />
                </div>
                <span className="text-xs font-medium text-muted-foreground">Loading data…</span>
            </div>
        );
    }

    if (rows.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-muted">
                    <svg className="h-6 w-6 text-muted-foreground" viewBox="0 0 24 24" fill="none">
                        <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        <path d="M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v0a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2Z" stroke="currentColor" strokeWidth="1.5" />
                        <path d="M9 12h6M9 16h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                </div>
                <div>
                    <div className="text-sm font-bold text-foreground">{emptyTitle}</div>
                    {emptySubtitle && (
                        <div className="mt-0.5 text-xs text-muted-foreground">{emptySubtitle}</div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead>
                    <tr
                        className="border-y border-border"
                        style={{ background: 'var(--muted)' }}
                    >
                        {columns.map((col, i) => (
                            <th
                                key={i}
                                className={`px-5 py-3 text-[11px] font-bold uppercase tracking-[0.07em] text-muted-foreground ${col.className ?? ''}`}
                            >
                                {col.header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row) => (
                        <tr
                            key={keyFn(row)}
                            className="group relative border-b border-border/60 transition-colors duration-100 last:border-b-0 hover:bg-brand-light/40"
                        >
                            {columns.map((col, i) => (
                                <td
                                    key={i}
                                    className={`px-5 py-4 align-middle ${col.className ?? ''} ${
                                        i === 0
                                            ? 'relative before:absolute before:inset-y-0 before:left-0 before:w-0 before:rounded-r before:bg-brand before:transition-all before:duration-150 group-hover:before:w-0.5'
                                            : ''
                                    }`}
                                >
                                    {col.cell(row)}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
