import { ButtonHTMLAttributes } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline' | 'success';
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'icon';
};

export const Button = ({
    variant = 'primary',
    size = 'md',
    className = '',
    ...props
}: Props) => {
    const base =
        'inline-flex items-center justify-center gap-1.5 font-semibold tracking-[-0.01em] transition-all duration-150 disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 select-none whitespace-nowrap shrink-0';

    const sizes: Record<NonNullable<Props['size']>, string> = {
        xs:   'h-6 px-2 text-[11px] rounded-md',
        sm:   'h-8 px-3 text-xs rounded-lg',
        md:   'h-9 px-4 text-sm rounded-lg',
        lg:   'h-11 px-6 text-sm rounded-xl',
        icon: 'h-8 w-8 p-0 rounded-lg',
    };

    const variants: Record<NonNullable<Props['variant']>, string> = {
        primary:
            'bg-brand text-white shadow-sm hover:bg-brand-hover active:scale-[0.97]',
        secondary:
            'bg-muted text-foreground border border-border hover:bg-muted-2 hover:border-border-strong active:scale-[0.97]',
        outline:
            'bg-transparent text-foreground border border-border hover:bg-muted active:scale-[0.97]',
        ghost:
            'bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground active:scale-[0.97]',
        danger:
            'bg-danger-light text-danger border border-danger/20 hover:bg-danger/20 active:scale-[0.97]',
        success:
            'bg-success-light text-success border border-success/20 hover:bg-success/20 active:scale-[0.97]',
    };

    return (
        <button
            {...props}
            className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
        />
    );
};
