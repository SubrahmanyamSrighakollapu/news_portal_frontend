'use client';

export const FormField = ({
    label,
    required = false,
    children,
    className = ''
}: {
    label: string;
    required?: boolean;
    children: React.ReactNode;
    className?: string;
}) => {
    return (
        <div className={`space-y-1.5 ${className}`}>
            <div className="text-xs font-semibold text-muted-foreground">
                {label}
                {required && <span className="ml-1 text-danger">*</span>}
            </div>
            {children}
        </div>
    );
};

