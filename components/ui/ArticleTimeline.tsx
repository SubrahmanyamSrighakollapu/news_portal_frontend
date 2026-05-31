import {
    FileEdit, Send, Eye, CheckCircle2, XCircle, Globe,
    EyeOff, Archive, RotateCcw, ShieldCheck, UserCheck,
    Clock, MessageSquare, Loader2, AlertCircle
} from 'lucide-react';
import type { TimelineEntry } from '@/lib/services/news';

/* ── per-status visual config ── */
type Cfg = {
    icon: React.ReactNode;
    label: string;
    iconBg: string;   // icon circle bg
    iconText: string; // icon color
    ring: string;     // ring around icon
    badge: string;    // pill bg + text
    line: string;     // connector line
};

const STATUS: Record<string, Cfg> = {
    JOURNALIST_DRAFT:         { icon: <FileEdit   className="h-3.5 w-3.5" />, label: 'Draft Created',        iconBg: 'bg-slate-100',   iconText: 'text-slate-500',   ring: 'ring-slate-200',   badge: 'bg-slate-100 text-slate-600',    line: 'bg-slate-200' },
    ADMIN_DRAFT:              { icon: <FileEdit   className="h-3.5 w-3.5" />, label: 'Admin Draft',          iconBg: 'bg-slate-100',   iconText: 'text-slate-500',   ring: 'ring-slate-200',   badge: 'bg-slate-100 text-slate-600',    line: 'bg-slate-200' },
    EDITOR_PENDING:           { icon: <Send       className="h-3.5 w-3.5" />, label: 'Sent to Editor',       iconBg: 'bg-blue-100',    iconText: 'text-blue-600',    ring: 'ring-blue-100',    badge: 'bg-blue-50 text-blue-700',       line: 'bg-blue-200' },
    UNDER_REVIEW:             { icon: <Eye        className="h-3.5 w-3.5" />, label: 'Under Review',         iconBg: 'bg-indigo-100',  iconText: 'text-indigo-600',  ring: 'ring-indigo-100',  badge: 'bg-indigo-50 text-indigo-700',   line: 'bg-indigo-200' },
    EDITOR_CHANGES_REQUESTED: { icon: <RotateCcw  className="h-3.5 w-3.5" />, label: 'Changes Requested',    iconBg: 'bg-amber-100',   iconText: 'text-amber-600',   ring: 'ring-amber-100',   badge: 'bg-amber-50 text-amber-700',     line: 'bg-amber-200' },
    CHANGES_REQUESTED:        { icon: <RotateCcw  className="h-3.5 w-3.5" />, label: 'Changes Requested',    iconBg: 'bg-amber-100',   iconText: 'text-amber-600',   ring: 'ring-amber-100',   badge: 'bg-amber-50 text-amber-700',     line: 'bg-amber-200' },
    ADMIN_REVIEW:             { icon: <ShieldCheck className="h-3.5 w-3.5" />,label: 'Admin Review',         iconBg: 'bg-violet-100',  iconText: 'text-violet-600',  ring: 'ring-violet-100',  badge: 'bg-violet-50 text-violet-700',   line: 'bg-violet-200' },
    APPROVED:                 { icon: <CheckCircle2 className="h-3.5 w-3.5" />,label: 'Approved',            iconBg: 'bg-emerald-100', iconText: 'text-emerald-600', ring: 'ring-emerald-100', badge: 'bg-emerald-50 text-emerald-700', line: 'bg-emerald-200' },
    PUBLISHED:                { icon: <Globe      className="h-3.5 w-3.5" />, label: 'Published',            iconBg: 'bg-green-100',   iconText: 'text-green-600',   ring: 'ring-green-100',   badge: 'bg-green-50 text-green-700',     line: 'bg-green-200' },
    UNPUBLISHED:              { icon: <EyeOff     className="h-3.5 w-3.5" />, label: 'Unpublished',          iconBg: 'bg-orange-100',  iconText: 'text-orange-600',  ring: 'ring-orange-100',  badge: 'bg-orange-50 text-orange-700',   line: 'bg-orange-200' },
    REJECTED:                 { icon: <XCircle    className="h-3.5 w-3.5" />, label: 'Rejected',             iconBg: 'bg-red-100',     iconText: 'text-red-600',     ring: 'ring-red-100',     badge: 'bg-red-50 text-red-700',         line: 'bg-red-200' },
    ARCHIVED:                 { icon: <Archive    className="h-3.5 w-3.5" />, label: 'Archived',             iconBg: 'bg-gray-100',    iconText: 'text-gray-500',    ring: 'ring-gray-200',    badge: 'bg-gray-100 text-gray-600',      line: 'bg-gray-200' },
    ACCEPTED:                 { icon: <UserCheck  className="h-3.5 w-3.5" />, label: 'Accepted by Editor',   iconBg: 'bg-teal-100',    iconText: 'text-teal-600',    ring: 'ring-teal-100',    badge: 'bg-teal-50 text-teal-700',       line: 'bg-teal-200' },
};

const fallback: Cfg = {
    icon: <AlertCircle className="h-3.5 w-3.5" />,
    label: '',
    iconBg: 'bg-muted', iconText: 'text-muted-foreground',
    ring: 'ring-border', badge: 'bg-muted text-muted-foreground', line: 'bg-border',
};

const cfg = (s: string) => STATUS[s] ?? fallback;

/* ── date helpers ── */
const fmtDate = (s: string) =>
    new Date(s).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

const fmtTime = (s: string) =>
    new Date(s).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

/* ── role avatar gradient ── */
const avatarGrad = (roleId: number | null) => {
    if (roleId === 1) return 'linear-gradient(135deg,#7c3aed,#4f46e5)';
    if (roleId === 2) return 'linear-gradient(135deg,#2563eb,#3b82f6)';
    if (roleId === 3) return 'linear-gradient(135deg,#059669,#10b981)';
    return 'linear-gradient(135deg,#64748b,#94a3b8)';
};

/* ════════════════════════════════════════════ */
export function ArticleTimeline({
    items,
    loading,
}: {
    items: TimelineEntry[];
    loading: boolean;
}) {
    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center gap-3 py-20">
                <Loader2 className="h-6 w-6 animate-spin text-brand" />
                <span className="text-xs font-medium text-muted-foreground">Loading timeline…</span>
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-muted">
                    <Clock className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="text-sm font-semibold text-foreground">No timeline events</div>
                <div className="text-xs text-muted-foreground">
                    Activity will appear here as the article moves through the workflow.
                </div>
            </div>
        );
    }

    return (
        <div className="py-1">
            {items.map((entry, idx) => {
                const c = cfg(entry.new_status);
                const isLast = idx === items.length - 1;
                const label = c.label || entry.new_status.replace(/_/g, ' ');
                const initials = (entry.changed_by_name || '?')
                    .split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();

                return (
                    <div key={entry.id} className="flex gap-3.5">

                        {/* ── Left: icon + connector ── */}
                        <div className="flex flex-col items-center">
                            {/* Icon circle */}
                            <div className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-4 ${c.iconBg} ${c.iconText} ${c.ring}`}>
                                {c.icon}
                            </div>
                            {/* Connector line */}
                            {!isLast && (
                                <div className={`mt-1 w-px flex-1 ${c.line} min-h-[20px]`} />
                            )}
                        </div>

                        {/* ── Right: card ── */}
                        <div className={`min-w-0 flex-1 pb-5 ${isLast ? 'pb-2' : ''}`}>

                            {/* Top row: badge + date/time */}
                            <div className="flex flex-wrap items-start justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${c.badge}`}>
                                        {label}
                                    </span>
                                    {entry.old_status && (
                                        <span className="text-[11px] text-muted-foreground">
                                            ← <span className="font-medium">{entry.old_status.replace(/_/g, ' ')}</span>
                                        </span>
                                    )}
                                </div>

                                {/* Date + time — separated clearly */}
                                <div className="flex shrink-0 flex-col items-end gap-0.5">
                                    <span className="text-[11px] font-semibold text-foreground">
                                        {fmtDate(entry.created_at)}
                                    </span>
                                    <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                                        <Clock className="h-3 w-3" />
                                        {fmtTime(entry.created_at)}
                                    </span>
                                </div>
                            </div>

                            {/* Actor row */}
                            <div className="mt-2 flex items-center gap-2">
                                <div
                                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white"
                                    style={{ background: avatarGrad(entry.changed_by_role_id) }}
                                >
                                    {initials}
                                </div>
                                <span className="text-xs font-semibold text-foreground">
                                    {entry.changed_by_name || 'System'}
                                </span>
                                {entry.changed_by_role_name && (
                                    <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                                        {entry.changed_by_role_name}
                                    </span>
                                )}
                            </div>

                            {/* Comment bubble */}
                            {entry.comments && (
                                <div className="mt-2.5 flex items-start gap-2 rounded-xl border border-border bg-muted/50 px-3 py-2.5">
                                    <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                                    <p className="whitespace-pre-wrap text-xs leading-relaxed text-foreground">
                                        {entry.comments}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
