'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Mail, Lock, Eye, EyeOff, ArrowRight, Loader2,
    AlertCircle, Newspaper, Shield, Users, Zap, CheckCircle2
} from 'lucide-react';

import { useAuth } from '@/context/AuthContext';
import { getErrorMessage } from '@/lib/errors';
import { NewsLoader } from '@/components/ui/NewsLoader';

export default function LoginPage() {
    const router = useRouter();
    const { login } = useAuth();
    const [email, setEmail]               = useState('');
    const [password, setPassword]         = useState('');
    const [showPass, setShowPass]         = useState(false);
    const [loading, setLoading]           = useState(false);
    const [transitioning, setTransitioning] = useState(false);
    const [error, setError]               = useState<string | null>(null);

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        try {
            await login(email, password);
            setTransitioning(true);
            setTimeout(() => router.replace('/dashboard'), 3000);
        } catch (err: unknown) {
            setError(getErrorMessage(err));
            setLoading(false);
        }
    };

    if (transitioning) return <NewsLoader message="Welcome! Preparing your dashboard…" />;

    return (
        <div className="flex min-h-screen w-full">

            {/* ── Left panel ── */}
            <div
                className="relative hidden w-[52%] flex-col overflow-hidden lg:flex"
                style={{ background: 'linear-gradient(160deg,#0f172a 0%,#1e1b4b 55%,#312e81 100%)' }}
            >
                {/* Grid texture */}
                <div className="pointer-events-none absolute inset-0 opacity-[0.035]"
                    style={{
                        backgroundImage: 'linear-gradient(rgba(255,255,255,0.7) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.7) 1px,transparent 1px)',
                        backgroundSize: '40px 40px'
                    }} />
                {/* Glow blobs */}
                <div className="absolute -left-24 top-1/4 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />
                <div className="absolute -right-16 bottom-1/3 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />
                <div className="absolute left-1/2 top-3/4 h-48 w-48 -translate-x-1/2 rounded-full bg-blue-500/10 blur-3xl" />

                <div className="relative flex flex-1 flex-col justify-between p-12">
                    {/* Brand */}
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
                            style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}>
                            <Newspaper className="h-5 w-5" />
                        </div>
                        <div>
                            <div className="text-sm font-bold tracking-widest text-white">NEWS PORTAL</div>
                            <div className="text-[10px] uppercase tracking-widest text-white/40">Editorial Platform</div>
                        </div>
                    </div>

                    {/* Hero */}
                    <div>
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1.5">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-400" />
                            <span className="text-[11px] font-semibold uppercase tracking-widest text-red-400">Live Editorial Dashboard</span>
                        </div>

                        <h1 className="text-[2.6rem] font-black leading-[1.15] tracking-tight text-white">
                            Where Stories<br />
                            <span className="bg-clip-text text-transparent"
                                style={{ backgroundImage: 'linear-gradient(90deg,#818cf8,#c084fc)' }}>
                                Come to Life
                            </span>
                        </h1>
                        <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/50">
                            Manage your newsroom end-to-end — from drafting articles to publishing breaking stories across every channel.
                        </p>

                        {/* Feature list */}
                        <div className="mt-8 space-y-3">
                            {[
                                { icon: <Shield className="h-4 w-4" />,   text: 'Role-based access control for Admin, Editor & Journalist' },
                                { icon: <Zap className="h-4 w-4" />,      text: 'Real-time editorial workflow and review queue' },
                                { icon: <Users className="h-4 w-4" />,    text: 'Manage your full newsroom team in one place' },
                                { icon: <CheckCircle2 className="h-4 w-4" />, text: 'Publish, feature, and moderate articles instantly' },
                            ].map((f, i) => (
                                <div key={i} className="flex items-start gap-3">
                                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white/60">
                                        {f.icon}
                                    </span>
                                    <span className="text-sm text-white/55">{f.text}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] text-white/25">© 2025 News Portal</span>
                        <span className="text-[11px] text-white/25">Secure · Role-based · Realtime</span>
                    </div>
                </div>
            </div>

            {/* ── Right panel ── */}
            <div className="flex flex-1 flex-col items-center justify-center bg-[#f8f9ff] px-6 py-12 lg:px-16">

                {/* Mobile brand */}
                <div className="mb-10 flex items-center gap-2.5 lg:hidden">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl text-white"
                        style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}>
                        <Newspaper className="h-4.5 w-4.5" />
                    </div>
                    <span className="text-sm font-bold tracking-widest text-foreground">NEWS PORTAL</span>
                </div>

                <div className="w-full max-w-[400px]">
                    {/* Heading */}
                    <div className="mb-8">
                        <h2 className="text-[2rem] font-black tracking-tight text-foreground">Welcome back</h2>
                        <p className="mt-1.5 text-sm text-muted-foreground">
                            Sign in to access your editorial dashboard
                        </p>
                    </div>

                    <form onSubmit={onSubmit} className="space-y-4">
                        {/* Email */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                Email Address
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/50" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    placeholder="you@newsportal.com"
                                    required
                                    className="h-12 w-full rounded-xl border border-border bg-white pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground/40 shadow-xs transition-all focus:border-brand focus:outline-none focus:ring-3 focus:ring-[var(--brand-ring)]"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                Password
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/50" />
                                <input
                                    type={showPass ? 'text' : 'password'}
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    placeholder="••••••••••"
                                    required
                                    className="h-12 w-full rounded-xl border border-border bg-white pl-10 pr-11 text-sm text-foreground placeholder:text-muted-foreground/40 shadow-xs transition-all focus:border-brand focus:outline-none focus:ring-3 focus:ring-[var(--brand-ring)]"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPass(v => !v)}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/50 hover:text-muted-foreground"
                                    tabIndex={-1}
                                >
                                    {showPass
                                        ? <EyeOff className="h-4 w-4" />
                                        : <Eye className="h-4 w-4" />
                                    }
                                </button>
                            </div>
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="flex items-start gap-2.5 rounded-xl border border-danger/20 bg-danger-light px-4 py-3 text-sm text-danger">
                                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                                {error}
                            </div>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex h-12 w-full items-center justify-center gap-2.5 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-70 active:scale-[0.99] mt-2"
                            style={{ background: 'linear-gradient(135deg,#4f46e5 0%,#7c3aed 100%)', boxShadow: '0 4px 14px 0 rgba(79,70,229,0.35)' }}
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Verifying credentials…
                                </>
                            ) : (
                                <>
                                    Sign in to Dashboard
                                    <ArrowRight className="h-4 w-4" />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Role pills */}
                    <div className="mt-8 space-y-3">
                        <div className="flex items-center gap-3">
                            <div className="h-px flex-1 bg-border" />
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Access Roles</span>
                            <div className="h-px flex-1 bg-border" />
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            {[
                                { role: 'Admin',      color: 'bg-purple-50 border-purple-200 text-purple-700' },
                                { role: 'Editor',     color: 'bg-blue-50 border-blue-200 text-blue-700' },
                                { role: 'Journalist', color: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
                            ].map(r => (
                                <div key={r.role} className={`rounded-lg border px-3 py-2 text-center text-xs font-semibold ${r.color}`}>
                                    {r.role}
                                </div>
                            ))}
                        </div>
                    </div>

                    <p className="mt-6 text-center text-[11px] text-muted-foreground/50">
                        Protected by role-based access control
                    </p>
                </div>
            </div>
        </div>
    );
}
