import { TextareaHTMLAttributes } from 'react';

type Props = TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = ({ className = '', ...props }: Props) => {
    return (
        <textarea
            {...props}
            className={`w-full rounded-lg border border-border bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 shadow-xs transition-all duration-150 focus:border-brand focus:outline-none focus:ring-3 focus:ring-[var(--brand-ring)] disabled:cursor-not-allowed disabled:opacity-50 resize-none ${className}`}
        />
    );
};
