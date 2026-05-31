'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

type Props = {
    categories: string | null | undefined;
    maxVisible?: number;
};

const clamp = (value: number, min: number, max: number) => {
    return Math.max(min, Math.min(max, value));
};

export const CategoryPills = ({ categories, maxVisible = 2 }: Props) => {
    const list = useMemo(() => {
        if (!categories) return [];
        return categories
            .split(',')
            .map((x) => x.trim())
            .filter(Boolean);
    }, [categories]);

    const visibleItems = list.slice(0, maxVisible);
    const extraItems = list.slice(maxVisible);

    const buttonRef = useRef<HTMLButtonElement | null>(null);
    const panelRef = useRef<HTMLDivElement | null>(null);
    const [mounted, setMounted] = useState(false);
    const [open, setOpen] = useState(false);
    const [visible, setVisible] = useState(false);
    const [pos, setPos] = useState<{ top: number; left: number; width: number }>({
        top: 0,
        left: 0,
        width: 340
    });

    useEffect(() => setMounted(true), []);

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

    const toggle = () => {
        if (open) {
            close();
            return;
        }

        const rect = buttonRef.current?.getBoundingClientRect();
        if (!rect) return;

        const width = 340;
        const margin = 8;
        const vw = window.innerWidth;
        const vh = window.innerHeight;

        const left = clamp(rect.right - width, margin, vw - width - margin);
        const topPreferred = rect.bottom + 8;
        const top = clamp(topPreferred, margin, vh - margin);

        setPos({ top, left, width });
        setOpen(true);
    };

    if (list.length === 0) {
        return <span className="text-muted-foreground">—</span>;
    }

    return (
        <>
            <div className="flex max-w-[280px] items-center justify-start gap-1.5">
                {visibleItems.map((x) => (
                    <span
                        key={x}
                        className="inline-flex max-w-[140px] shrink-0 items-center rounded-full border border-border bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground"
                        title={x}
                    >
                        <span className="truncate">{x}</span>
                    </span>
                ))}
                {extraItems.length > 0 && (
                    <button
                        ref={buttonRef}
                        type="button"
                        onClick={toggle}
                        className="inline-flex shrink-0 items-center rounded-full border border-border bg-card px-2 py-0.5 text-xs font-bold text-foreground transition-colors hover:bg-muted"
                        title={extraItems.join(', ')}
                    >
                        +{extraItems.length}
                    </button>
                )}
            </div>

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
                                <div className="text-xs font-bold text-foreground">Categories</div>
                                <button
                                    type="button"
                                    onClick={close}
                                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                    aria-label="Close"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                            <div className="max-h-48 overflow-y-auto p-3.5">
                                <div className="flex flex-wrap gap-1.5">
                                    {list.map((x) => (
                                        <span
                                            key={x}
                                            className="inline-flex max-w-full items-center rounded-full border border-border bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground"
                                            title={x}
                                        >
                                            <span className="truncate">{x}</span>
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </>,
                    document.body
                )}
        </>
    );
};
