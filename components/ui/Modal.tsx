'use client';

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';

import { Button } from '@/components/ui/Button';
import { X } from 'lucide-react';

type Props = {
    open: boolean;
    title: string;
    description?: string;
    children: React.ReactNode;
    onClose: () => void;
    footer?: React.ReactNode;
    size?: 'sm' | 'md' | 'lg';
    closeOnOverlayClick?: boolean;
    variant?: 'center' | 'right';
};

const sizeClass: Record<NonNullable<Props['size']>, string> = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-xl'
};

export const Modal = ({
    open,
    title,
    description,
    children,
    onClose,
    footer,
    size = 'md',
    closeOnOverlayClick = false,
    variant = 'center'
}: Props) => {
    const [mounted, setMounted] = useState(false);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (!open) {
            setVisible(false);
            return;
        }
        const t = window.setTimeout(() => setVisible(true), 10);
        return () => window.clearTimeout(t);
    }, [open]);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, onClose]);

    const body = useMemo(() => {
        if (!open) return null;

        const isRight = variant === 'right';
        const containerClass = isRight ? 'fixed inset-0 z-[90] flex items-stretch justify-end' : 'fixed inset-0 z-[90] flex items-center justify-center p-4';
        const panelClass = isRight
            ? `relative h-full w-full ${sizeClass[size]} overflow-hidden border-l border-border bg-card shadow-lg transition-all duration-200 ${
                  visible ? 'translate-x-0 opacity-100' : 'translate-x-2 opacity-0'
              }`
            : `relative w-full ${sizeClass[size]} overflow-hidden rounded-2xl border border-border bg-card shadow-lg transition-all duration-200 ${
                  visible ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-1 scale-[0.99] opacity-0'
              }`;

        return (
            <div className={containerClass}>
                <div
                    className={`absolute inset-0 bg-black/35 transition-opacity duration-200 ${visible ? 'opacity-100' : 'opacity-0'}`}
                    onMouseDown={() => {
                        if (closeOnOverlayClick) onClose();
                    }}
                />
                <div
                    className={panelClass}
                    style={{ boxShadow: 'var(--shadow-lg)' }}
                    onMouseDown={(e) => e.stopPropagation()}
                >
                    <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
                        <div className="min-w-0">
                            <div className="truncate text-sm font-bold text-foreground">{title}</div>
                            {description && (
                                <div className="mt-0.5 text-xs text-muted-foreground">{description}</div>
                            )}
                        </div>
                        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close">
                            <X className="h-4 w-4" />
                        </Button>
                    </div>

                    <div className={`${isRight ? 'h-[calc(100vh-72px)]' : 'max-h-[70vh]'} overflow-y-auto px-6 py-5`}>
                        {children}
                    </div>

                    {footer && (
                        <div className="flex items-center justify-end gap-2 border-t border-border px-6 py-4">
                            {footer}
                        </div>
                    )}
                </div>
            </div>
        );
    }, [open, visible, title, description, children, onClose, footer, size, closeOnOverlayClick, variant]);

    if (!mounted) return null;
    return createPortal(body, document.body);
};
