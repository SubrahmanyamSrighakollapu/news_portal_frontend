import { InputHTMLAttributes } from 'react';

type Props = InputHTMLAttributes<HTMLInputElement>;

export const Input = ({ className = '', ...props }: Props) => {
    return (
        <input
            {...props}
            className={`h-10 w-full rounded-lg border border-border bg-card px-3.5 text-sm text-foreground placeholder:text-muted-foreground/60 shadow-xs transition-all duration-150 focus:border-brand focus:outline-none focus:ring-3 focus:ring-[var(--brand-ring)] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
        />
    );
};
