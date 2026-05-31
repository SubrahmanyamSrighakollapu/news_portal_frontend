'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { MoreVertical } from 'lucide-react';

type MenuItem = {
    label: string;
    icon?: React.ReactNode;
    danger?: boolean;
    disabled?: boolean;
    onClick: () => void;
};

type Props = {
    items: MenuItem[];
    ariaLabel?: string;
};

const clamp = (value: number, min: number, max: number) => {
    return Math.max(min, Math.min(max, value));
};

export const ActionMenu = ({ items, ariaLabel = 'More actions' }: Props) => {
    const buttonRef = useRef<HTMLButtonElement | null>(null);
    const panelRef = useRef<HTMLDivElement | null>(null);
    const [mounted, setMounted] = useState(false);
    const [open, setOpen] = useState(false);
    const [visible, setVisible] = useState(false);
    const [pos, setPos] = useState<{ top: number; left: number; width: number }>({
        top: 0,
        left: 0,
        width: 220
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

        const width = 220;
        const margin = 8;
        const vw = window.innerWidth;
        const vh = window.innerHeight;

        const left = clamp(rect.right - width, margin, vw - width - margin);
        const topPreferred = rect.bottom + 8;
        const top = clamp(topPreferred, margin, vh - margin);

        setPos({ top, left, width });
        setOpen(true);
    };

    const content = useMemo(() => {
        if (!mounted || !open) return null;

        return createPortal(
            <>
                <div className="fixed inset-0 z-[120]" onMouseDown={close} />
                <div
                    ref={panelRef}
                    className={`fixed z-[130] rounded-xl border border-border bg-card p-1 shadow-lg transition-all duration-150 ${
                        visible ? 'translate-y-0 scale-100 opacity-100' : '-translate-y-1 scale-[0.98] opacity-0'
                    }`}
                    style={{ top: pos.top, left: pos.left, width: pos.width, boxShadow: 'var(--shadow-lg)' }}
                >
                    {items.map((item) => (
                        <button
                            key={item.label}
                            disabled={item.disabled}
                            onClick={() => {
                                close();
                                item.onClick();
                            }}
                            className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                                item.danger
                                    ? 'text-danger hover:bg-danger/10'
                                    : 'text-foreground hover:bg-muted'
                            }`}
                        >
                            {item.icon && <span className="shrink-0 text-muted-foreground">{item.icon}</span>}
                            <span className="min-w-0 flex-1 truncate">{item.label}</span>
                        </button>
                    ))}
                </div>
            </>,
            document.body
        );
    }, [mounted, open, visible, pos.top, pos.left, pos.width, items]);

    return (
        <>
            <button
                ref={buttonRef}
                onClick={toggle}
                aria-label={ariaLabel}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
                <MoreVertical className="h-4 w-4" />
            </button>
            {content}
        </>
    );
};

