'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Search, X } from 'lucide-react';

export type MultiSelectOption = {
    value: number;
    label: string;
};

type Props = {
    label: string;
    value: number[];
    options: MultiSelectOption[];
    onChange: (value: number[]) => void;
    placeholder?: string;
    disabled?: boolean;
    className?: string;
};

export const MultiSelect = ({
    label,
    value,
    options,
    onChange,
    placeholder = 'Select one or more…',
    disabled = false,
    className = ''
}: Props) => {
    const buttonRef = useRef<HTMLButtonElement | null>(null);
    const panelRef = useRef<HTMLDivElement | null>(null);
    const [mounted, setMounted] = useState(false);
    const [open, setOpen] = useState(false);
    const [visible, setVisible] = useState(false);
    const [query, setQuery] = useState('');
    const [pos, setPos] = useState<{ top: number; left: number; width: number }>({ top: 0, left: 0, width: 420 });

    useEffect(() => setMounted(true), []);

    const selectedLabels = useMemo(() => {
        const set = new Set(value);
        return options.filter((o) => set.has(o.value)).map((o) => o.label);
    }, [options, value]);

    const close = () => {
        setVisible(false);
        window.setTimeout(() => setOpen(false), 140);
    };

    useEffect(() => {
        if (!open) return;
        const t = window.setTimeout(() => setVisible(true), 10);
        return () => window.clearTimeout(t);
    }, [open]);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') close();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open]);

    useEffect(() => {
        if (!open) return;
        const onClick = (e: MouseEvent) => {
            const target = e.target as Node;
            if (buttonRef.current?.contains(target)) return;
            if (panelRef.current?.contains(target)) return;
            close();
        };
        window.addEventListener('mousedown', onClick);
        return () => window.removeEventListener('mousedown', onClick);
    }, [open]);

    const toggleOpen = () => {
        if (disabled) return;
        if (open) {
            close();
            return;
        }

        const rect = buttonRef.current?.getBoundingClientRect();
        if (!rect) return;
        const width = Math.min(520, Math.max(360, rect.width));
        const margin = 8;
        const vw = window.innerWidth;
        const vh = window.innerHeight;

        const left = Math.max(margin, Math.min(rect.left, vw - width - margin));
        const topPreferred = rect.bottom + 8;
        const top = Math.min(topPreferred, vh - margin);

        setQuery('');
        setPos({ top, left, width });
        setOpen(true);
    };

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return options;
        return options.filter((o) => o.label.toLowerCase().includes(q));
    }, [options, query]);

    const pickedSet = useMemo(() => new Set(value), [value]);

    return (
        <div className={`space-y-1.5 ${className}`}>
            <div className="text-xs font-semibold text-muted-foreground">{label}</div>
            <button
                ref={buttonRef}
                type="button"
                disabled={disabled}
                onClick={toggleOpen}
                className="flex min-h-10 w-full items-center justify-between gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-left text-sm text-foreground shadow-xs transition-all duration-150 focus:border-brand focus:outline-none focus:ring-3 focus:ring-[var(--brand-ring)] disabled:cursor-not-allowed disabled:opacity-50"
            >
                <div className="min-w-0 flex-1">
                    {selectedLabels.length === 0 ? (
                        <span className="text-sm text-muted-foreground/70">{placeholder}</span>
                    ) : (
                        <div
                            className={`flex flex-nowrap items-center gap-1.5 ${
                                selectedLabels.length > 3 ? 'overflow-x-auto' : ''
                            }`}
                            style={{ maxWidth: '270px' }}
                        >
                            {selectedLabels.map((x) => (
                                <span
                                    key={x}
                                    className="inline-flex max-w-full items-center rounded-full border border-border bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground"
                                >
                                    <span className="truncate">{x}</span>
                                </span>
                            ))}
                        </div>
                    )}
                </div>
                <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
            </button>

            {mounted &&
                open &&
                createPortal(
                    <>
                        <div className="fixed inset-0 z-[120]" onMouseDown={close} />
                        <div
                            ref={panelRef}
                            className={`fixed z-[130] overflow-hidden rounded-2xl border border-border bg-card shadow-lg transition-all duration-150 ${
                                visible ? 'translate-y-0 scale-100 opacity-100' : '-translate-y-1 scale-[0.98] opacity-0'
                            }`}
                            style={{ top: pos.top, left: pos.left, width: pos.width, boxShadow: 'var(--shadow-lg)' }}
                        >
                            <div className="flex items-center justify-between gap-2 border-b border-border px-3.5 py-3">
                                <div className="text-xs font-bold text-foreground">Select {label.toLowerCase()}</div>
                                <button
                                    type="button"
                                    onClick={close}
                                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                    aria-label="Close"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                            <div className="p-3.5">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                        placeholder="Search…"
                                        className="h-10 w-full rounded-xl border border-border bg-muted pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground/60 transition-all focus:border-brand focus:bg-card focus:outline-none focus:ring-3 focus:ring-[var(--brand-ring)]"
                                    />
                                </div>

                                <div className="mt-3 max-h-64 overflow-y-auto rounded-xl border border-border bg-card">
                                    {filtered.length === 0 ? (
                                        <div className="px-3 py-6 text-center text-xs text-muted-foreground">
                                            No matches found
                                        </div>
                                    ) : (
                                        filtered.map((o) => {
                                            const checked = pickedSet.has(o.value);
                                            return (
                                                <button
                                                    key={o.value}
                                                    type="button"
                                                    onClick={() => {
                                                        if (checked) {
                                                            onChange(value.filter((x) => x !== o.value));
                                                        } else {
                                                            onChange([...value, o.value]);
                                                        }
                                                    }}
                                                    className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-muted"
                                                >
                                                    <span className="min-w-0 flex-1 truncate">{o.label}</span>
                                                    <span
                                                        className={`inline-flex h-6 w-6 items-center justify-center rounded-lg border ${
                                                            checked
                                                                ? 'border-brand/30 bg-brand/10 text-brand'
                                                                : 'border-border text-transparent'
                                                        }`}
                                                    >
                                                        <Check className="h-4 w-4" />
                                                    </span>
                                                </button>
                                            );
                                        })
                                    )}
                                </div>

                                <div className="mt-3 flex items-center justify-between gap-2">
                                    <button
                                        type="button"
                                        onClick={() => onChange([])}
                                        className="text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
                                        disabled={value.length === 0}
                                    >
                                        Clear
                                    </button>
                                    <div className="text-xs text-muted-foreground">
                                        Selected: <span className="font-semibold text-foreground">{value.length}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>,
                    document.body
                )}
        </div>
    );
};
