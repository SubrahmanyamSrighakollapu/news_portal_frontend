'use client';

import { InputHTMLAttributes } from 'react';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
    label: string;
};

export const Checkbox = ({ label, className = '', ...props }: Props) => {
    return (
        <label className={`flex cursor-pointer items-center gap-2 text-sm text-foreground ${className}`}>
            <input
                {...props}
                type="checkbox"
                className="h-4 w-4 rounded border-border text-brand accent-brand"
            />
            <span className="text-sm">{label}</span>
        </label>
    );
};

