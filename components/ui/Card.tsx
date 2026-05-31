export const Card = ({
    children,
    className = ''
}: {
    children: React.ReactNode;
    className?: string;
}) => (
    <div
        className={`overflow-hidden rounded-2xl border border-border bg-card text-card-foreground ${className}`}
        style={{ boxShadow: 'var(--shadow-md)' }}
    >
        {children}
    </div>
);

export const CardHeader = ({
    title,
    subtitle,
    action,
    accent = false
}: {
    title: string;
    subtitle?: string;
    action?: React.ReactNode;
    accent?: boolean;
}) => (
    <div
        className={`flex items-center justify-between gap-4 px-6 py-4 ${accent ? 'border-b-2 border-brand' : 'border-b border-border'}`}
    >
        <div className="min-w-0">
            <div className="text-[15px] font-bold tracking-tight text-foreground">{title}</div>
            {subtitle && (
                <div className="mt-0.5 text-xs text-muted-foreground">{subtitle}</div>
            )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
    </div>
);

export const CardBody = ({
    children,
    className = ''
}: {
    children: React.ReactNode;
    className?: string;
}) => <div className={`px-6 py-5 ${className}`}>{children}</div>;

export const CardFooter = ({
    children,
    className = ''
}: {
    children: React.ReactNode;
    className?: string;
}) => (
    <div className={`flex items-center justify-between gap-3 border-t border-border bg-muted/30 px-6 py-3.5 ${className}`}>
        {children}
    </div>
);
