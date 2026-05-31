'use client';

import { Button } from '@/components/ui/Button';

export type Pagination = {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
};

export type Column<T> = {
    header: string;
    className?: string;
    cell: (row: T) => React.ReactNode;
};

const EmptyState = ({
    title,
    subtitle,
    label
}: {
    title: string;
    subtitle: string;
    label?: string;
}) => {
    return (
        <div className="flex w-full flex-col items-center justify-center px-6 py-16 text-center">
            <div className="relative mb-8 flex h-24 w-24 items-center justify-center">
                <div
                    className="absolute inset-[-18px] rounded-full border border-dashed border-border"
                    style={{ animation: 'spin 18s linear infinite' }}
                >
                    <span className="absolute top-1/2 -left-[3.5px] h-[7px] w-[7px] -translate-y-1/2 rounded-full bg-muted-foreground/40" />
                </div>
                <div className="absolute inset-[-4px] animate-pulse rounded-full border border-border opacity-60" />
                <div className="relative z-10 flex h-24 w-24 items-center justify-center rounded-full border border-border bg-muted">
                    <GlobeIcon className="h-9 w-9 text-muted-foreground" />
                </div>
            </div>

            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-1 text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
                <span className="h-1 w-1 animate-pulse rounded-full bg-muted-foreground/60" />
                {label || '360° coverage'}
            </div>

            <h2 className="mb-2.5 text-[22px] font-medium tracking-tight text-foreground">{title}</h2>
            <p className="mb-8 max-w-[320px] text-sm leading-relaxed text-muted-foreground">{subtitle}</p>

            <div className="mb-8 h-px w-10 bg-border" />

            <div className="flex w-52 flex-col gap-2" aria-hidden="true">
                <div className="h-[3px] w-full animate-pulse rounded-full bg-border" />
                <div className="h-[3px] w-[65%] animate-pulse rounded-full bg-border" />
                <div className="h-[3px] w-[80%] animate-pulse rounded-full bg-border" />
            </div>
        </div>
    );
};

function GlobeIcon({ className }: { className?: string }) {
    return (
        <svg
            className={className}
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.4}
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
            <path d="M2 12h20" />
        </svg>
    );
}

export const DataTable = <T,>({
    columns,
    rows,
    loading,
    emptyTitle = 'No data',
    emptySubtitle = 'Nothing to show here yet.',
    pagination,
    onPageChange,
    keyForRow
}: {
    columns: Column<T>[];
    rows: T[];
    loading?: boolean;
    emptyTitle?: string;
    emptySubtitle?: string;
    pagination?: Pagination | null;
    onPageChange?: (page: number) => void;
    keyForRow?: (row: T, index: number) => string | number;
}) => {
    const safeKeyForRow =
        keyForRow ||
        ((row: T, index: number) => {
            const r = row as unknown as Record<string, unknown>;
            const candidate = r?.id ?? r?._id ?? r?.slug ?? r?.key;
            if (typeof candidate === 'string' || typeof candidate === 'number') return candidate;
            return index;
        });

    return (
        <div className="overflow-x-auto">
            {loading ? (
                <div className="flex items-center gap-2 px-6 py-8 text-sm text-muted-foreground">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-border border-t-brand" />
                    Loading…
                </div>
            ) : rows.length === 0 ? (
                <EmptyState title={emptyTitle} subtitle={emptySubtitle} />
            ) : (
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="border-b border-border bg-muted/40">
                            {columns.map((c) => (
                                <th
                                    key={c.header}
                                    className={`px-6 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground ${c.className || ''}`}
                                >
                                    {c.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {rows.map((row, index) => (
                            <tr
                                key={safeKeyForRow(row, index)}
                                className="transition-colors hover:bg-muted/30"
                            >
                                {columns.map((c) => (
                                    <td key={c.header} className={`px-6 py-3.5 ${c.className || ''}`}>
                                        {c.cell(row)}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            {pagination && onPageChange && (
                <div className="flex items-center justify-between gap-3 border-t border-border px-6 py-3">
                    <div className="text-xs text-muted-foreground">
                        Page {pagination.page} of {pagination.total_pages} · {pagination.total} total
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => onPageChange(Math.max(1, pagination.page - 1))}
                            disabled={pagination.page <= 1}
                        >
                            Prev
                        </Button>
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => onPageChange(Math.min(pagination.total_pages, pagination.page + 1))}
                            disabled={pagination.page >= pagination.total_pages}
                        >
                            Next
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};
