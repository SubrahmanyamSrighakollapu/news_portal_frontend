const presets: Record<string, string> = {
    published:      'bg-success-light text-success border-success/20',
    pending_review: 'bg-warning-light text-warning border-warning/20',
    pending:        'bg-warning-light text-warning border-warning/20',
    draft:          'bg-muted text-muted-foreground border-border',
    rejected:       'bg-danger-light text-danger border-danger/20',
    active:         'bg-success-light text-success border-success/20',
    inactive:       'bg-muted text-muted-foreground border-border',
    featured:       'bg-warning-light text-warning border-warning/20',
};

export const StatusBadge = ({
    label,
    preset,
    dot = false,
}: {
    label: string;
    preset?: string;
    dot?: boolean;
}) => {
    const key = (preset ?? label).toLowerCase().replace(/\s+/g, '_');
    const cls = presets[key] ?? 'bg-muted text-muted-foreground border-border';
    return (
        <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${cls}`}>
            {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />}
            {label}
        </span>
    );
};
