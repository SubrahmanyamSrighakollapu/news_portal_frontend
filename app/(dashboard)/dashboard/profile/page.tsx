'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import {
    User, Mail, Phone, Briefcase, Calendar, MapPin,
    Globe, BookOpen, Tag, Hash,
    ShieldCheck, Pencil, X, Save, RefreshCw, AlertCircle,
    Star, FileText, PhoneCall
} from 'lucide-react';

import { apiFetch } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { API_BASE_URL } from '@/lib/env';

/* ── Types ── */
type EditorProfile = {
    id: number; user_code: string; full_name: string; email: string;
    mobile: string; status: string; is_active: number;
    first_name: string | null; last_name: string | null;
    gender: string | null; dob: string | null; profile_image: string | null;
    bio: string | null; alternate_mobile: string | null;
    address: string | null; city: string | null; state: string | null;
    country: string | null; pincode: string | null;
    employee_code: string | null; designation: string | null;
    joining_date: string | null; experience_years: number | null;
    linkedin_url: string | null; twitter_url: string | null;
    specialization: string | null; categories: string | null;
};

type JournalistProfile = EditorProfile & {
    portfolio_url: string | null;
    writing_languages: string | null;
};

type EditableFields = Partial<Pick<JournalistProfile,
    'full_name' | 'mobile' | 'alternate_mobile' | 'gender' | 'dob' |
    'bio' | 'address' | 'city' | 'state' | 'country' | 'pincode' |
    'designation' | 'experience_years' | 'linkedin_url' | 'twitter_url' |
    'specialization' | 'categories' | 'portfolio_url' | 'writing_languages'
>>;

/* ── Helpers ── */
const roleLabel = (id: number) => id === 1 ? 'Admin' : id === 2 ? 'Editor' : id === 3 ? 'Journalist' : 'User';
const roleGradient = (id: number) => {
    if (id === 1) return 'linear-gradient(135deg,#7c3aed,#4f46e5)';
    if (id === 2) return 'linear-gradient(135deg,#2563eb,#0ea5e9)';
    return 'linear-gradient(135deg,#059669,#10b981)';
};
const fmtDate = (s: string | null) =>
    s ? new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
const imgUrl = (p: string | null) =>
    !p ? null : p.startsWith('http') ? p : `${API_BASE_URL}${p.startsWith('/') ? '' : '/'}${p}`;

/* ── Field row ── */
const Field = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | null | undefined }) => (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/30 px-4 py-3.5">
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            {icon}
        </span>
        <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
            <div className="mt-0.5 text-sm font-semibold text-foreground break-words">{value || '—'}</div>
        </div>
    </div>
);

/* ── Edit field ── */
const EditField = ({ label, name, value, onChange, type = 'text', textarea }: {
    label: string; name: string; value: string;
    onChange: (n: string, v: string) => void;
    type?: string; textarea?: boolean;
}) => (
    <div className="space-y-1.5">
        <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{label}</label>
        {textarea
            ? <Textarea rows={3} value={value} onChange={e => onChange(name, e.target.value)} />
            : <Input type={type} value={value} onChange={e => onChange(name, e.target.value)} />
        }
    </div>
);

/* ── Section heading ── */
const Section = ({ title }: { title: string }) => (
    <div className="flex items-center gap-2 pt-2">
        <div className="h-3.5 w-0.5 rounded-full bg-brand" />
        <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">{title}</span>
    </div>
);

/* ════════════════════════════════════════════
   ADMIN PROFILE
════════════════════════════════════════════ */
function AdminProfile() {
    const { user } = useAuth();
    const [data, setData] = useState<Record<string, unknown> | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true); setError(null);
        try {
            const res = await apiFetch<{ success: boolean; data: Record<string, unknown> }>('/api/auth/me', { auth: true });
            setData(res.data);
        } catch (e) { setError(getErrorMessage(e)); }
        finally { setLoading(false); }
    }, []);
    useEffect(() => { load(); }, [load]);

    return (
        <div className="space-y-4">
            <Card>
                <CardHeader title="Account Information" subtitle="Your admin account details"
                    action={<Button variant="ghost" size="sm" onClick={load}><RefreshCw className="h-3.5 w-3.5" /> Refresh</Button>}
                />
                <CardBody>
                    {error && <ErrorBanner msg={error} />}
                    {loading ? <Spinner /> : (
                        <div className="grid gap-3 sm:grid-cols-2">
                            {/* <Field icon={<Hash className="h-3.5 w-3.5" />}    label="User ID"       value={String(user?.id ?? '—')} /> */}
                            <Field icon={<ShieldCheck className="h-3.5 w-3.5" />} label="Role"     value={roleLabel(user?.role_id ?? 0)} />
                            <Field icon={<Hash className="h-3.5 w-3.5" />}    label="User Code"     value={String(data?.user_code ?? '—')} />
                            <Field icon={<Mail className="h-3.5 w-3.5" />}    label="Email"         value={String(data?.email ?? '—')} />
                            <Field icon={<Phone className="h-3.5 w-3.5" />}   label="Mobile"        value={String(data?.mobile ?? '—')} />
                            {/* <Field icon={<Briefcase className="h-3.5 w-3.5" />} label="Designation" value={String(data?.designation ?? '—')} /> */}
                            <Field icon={<ShieldCheck className="h-3.5 w-3.5" />} label="Status"   value={String(data?.status ?? '—')} />
                            {/* <Field icon={<Clock className="h-3.5 w-3.5" />}   label="Role Name"     value={String(data?.role_name ?? '—')} /> */}
                        </div>
                    )}
                </CardBody>
            </Card>
        </div>
    );
}

/* ════════════════════════════════════════════
   EDITOR / JOURNALIST PROFILE
════════════════════════════════════════════ */
function StaffProfile({ roleId }: { roleId: 2 | 3 }) {
    const { user } = useAuth();
    const endpoint = roleId === 2 ? `/api/editors/${user?.id}` : `/api/journalists/${user?.id}`;
    const updateEndpoint = roleId === 2 ? `/api/editors/${user?.id}` : `/api/journalists/${user?.id}`;

    const [profile, setProfile] = useState<JournalistProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState<EditableFields>({});

    const load = useCallback(async () => {
        setLoading(true); setError(null);
        try {
            const res = await apiFetch<{ success: boolean; data: JournalistProfile }>(endpoint, { auth: true });
            setProfile(res.data);
        } catch (e) { setError(getErrorMessage(e)); }
        finally { setLoading(false); }
    }, [endpoint]);
    useEffect(() => { load(); }, [load]);

    const startEdit = () => {
        if (!profile) return;
        setForm({
            full_name: profile.full_name ?? '',
            mobile: profile.mobile ?? '',
            alternate_mobile: profile.alternate_mobile ?? '',
            gender: profile.gender ?? '',
            dob: profile.dob ? profile.dob.split('T')[0] : '',
            bio: profile.bio ?? '',
            address: profile.address ?? '',
            city: profile.city ?? '',
            state: profile.state ?? '',
            country: profile.country ?? '',
            pincode: profile.pincode ?? '',
            designation: profile.designation ?? '',
            experience_years: profile.experience_years != null ? String(profile.experience_years) as unknown as number : undefined,
            linkedin_url: profile.linkedin_url ?? '',
            twitter_url: profile.twitter_url ?? '',
            specialization: profile.specialization ?? '',
            categories: profile.categories ?? '',
            ...(roleId === 3 ? {
                portfolio_url: (profile as JournalistProfile).portfolio_url ?? '',
                writing_languages: (profile as JournalistProfile).writing_languages ?? '',
            } : {})
        });
        setEditing(true);
    };

    const setField = (name: string, value: string) =>
        setForm(p => ({ ...p, [name]: value }));

    const save = async () => {
        setSaving(true); setError(null);
        try {
            await apiFetch(updateEndpoint, {
                method: 'PUT', auth: true,
                body: JSON.stringify({
                    ...form,
                    experience_years: form.experience_years ? Number(form.experience_years) : null,
                    dob: form.dob || null,
                })
            });
            setEditing(false);
            await load();
        } catch (e) { setError(getErrorMessage(e)); }
        finally { setSaving(false); }
    };

    return (
        <div className="space-y-5">
            {!editing && !loading && (
                <div className="flex justify-end">
                    <Button size="sm" onClick={startEdit}>
                        <Pencil className="h-3.5 w-3.5" /> Edit Profile
                    </Button>
                </div>
            )}

            {error && <ErrorBanner msg={error} />}
            {loading ? <Spinner /> : !profile ? null : editing ? (
                /* ── EDIT MODE ── */
                <Card>
                    <CardHeader title="Edit Profile" subtitle="Update your personal and professional details"
                        action={
                            <div className="flex items-center gap-2">
                                <Button variant="secondary" size="sm" onClick={() => setEditing(false)} disabled={saving}>
                                    <X className="h-3.5 w-3.5" /> Cancel
                                </Button>
                                <Button size="sm" onClick={save} disabled={saving}>
                                    {saving
                                        ? <><RefreshCw className="h-3.5 w-3.5 animate-spin" /> Saving…</>
                                        : <><Save className="h-3.5 w-3.5" /> Save Changes</>
                                    }
                                </Button>
                            </div>
                        }
                    />
                    <CardBody>
                        <div className="space-y-5">
                            <Section title="Personal Information" />
                            <div className="grid gap-4 sm:grid-cols-2">
                                <EditField label="Full Name"       name="full_name"       value={String(form.full_name ?? '')}       onChange={setField} />
                                <EditField label="Gender"          name="gender"          value={String(form.gender ?? '')}          onChange={setField} />
                                <EditField label="Date of Birth"   name="dob"             value={String(form.dob ?? '')}             onChange={setField} type="date" />
                                <EditField label="Mobile"          name="mobile"          value={String(form.mobile ?? '')}          onChange={setField} type="tel" />
                                <EditField label="Alternate Mobile" name="alternate_mobile" value={String(form.alternate_mobile ?? '')} onChange={setField} type="tel" />
                            </div>
                            <EditField label="Bio" name="bio" value={String(form.bio ?? '')} onChange={setField} textarea />

                            <Section title="Address" />
                            <div className="grid gap-4 sm:grid-cols-2">
                                <EditField label="Address"  name="address" value={String(form.address ?? '')} onChange={setField} />
                                <EditField label="City"     name="city"    value={String(form.city ?? '')}    onChange={setField} />
                                <EditField label="State"    name="state"   value={String(form.state ?? '')}   onChange={setField} />
                                <EditField label="Country"  name="country" value={String(form.country ?? '')} onChange={setField} />
                                <EditField label="Pincode"  name="pincode" value={String(form.pincode ?? '')} onChange={setField} />
                            </div>

                            <Section title="Professional" />
                            <div className="grid gap-4 sm:grid-cols-2">
                                <EditField label="Designation"       name="designation"       value={String(form.designation ?? '')}       onChange={setField} />
                                <EditField label="Experience (years)" name="experience_years" value={String(form.experience_years ?? '')}  onChange={setField} type="number" />
                                <EditField label="Specialization"    name="specialization"    value={String(form.specialization ?? '')}    onChange={setField} />
                                <EditField label="Categories"        name="categories"        value={String(form.categories ?? '')}        onChange={setField} />
                                {roleId === 3 && <>
                                    <EditField label="Portfolio URL"      name="portfolio_url"      value={String((form as { portfolio_url?: string }).portfolio_url ?? '')}      onChange={setField} />
                                    <EditField label="Writing Languages"  name="writing_languages"  value={String((form as { writing_languages?: string }).writing_languages ?? '')} onChange={setField} />
                                </>}
                            </div>

                            <Section title="Social Links" />
                            <div className="grid gap-4 sm:grid-cols-2">
                                <EditField label="LinkedIn URL" name="linkedin_url" value={String(form.linkedin_url ?? '')} onChange={setField} />
                                <EditField label="Twitter URL"  name="twitter_url"  value={String(form.twitter_url ?? '')}  onChange={setField} />
                            </div>
                        </div>
                    </CardBody>
                </Card>
            ) : (
                /* ── VIEW MODE ── */
                <div className="space-y-5">
                    {/* Personal */}
                    <Card>
                        <CardHeader title="Personal Information" />
                        <CardBody>
                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                <Field icon={<User className="h-3.5 w-3.5" />}       label="Full Name"        value={profile.full_name} />
                                <Field icon={<Mail className="h-3.5 w-3.5" />}       label="Email"            value={profile.email} />
                                <Field icon={<Phone className="h-3.5 w-3.5" />}      label="Mobile"           value={profile.mobile} />
                                <Field icon={<PhoneCall className="h-3.5 w-3.5" />}  label="Alternate Mobile" value={profile.alternate_mobile} />
                                <Field icon={<User className="h-3.5 w-3.5" />}       label="Gender"           value={profile.gender} />
                                <Field icon={<Calendar className="h-3.5 w-3.5" />}   label="Date of Birth"    value={fmtDate(profile.dob)} />
                            </div>
                            {profile.bio && (
                                <div className="mt-3 rounded-xl border border-border bg-muted/30 px-4 py-3.5">
                                    <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Bio</div>
                                    <p className="text-sm text-foreground leading-relaxed">{profile.bio}</p>
                                </div>
                            )}
                        </CardBody>
                    </Card>

                    {/* Address */}
                    <Card>
                        <CardHeader title="Address" />
                        <CardBody>
                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                <Field icon={<MapPin className="h-3.5 w-3.5" />} label="Address" value={profile.address} />
                                <Field icon={<MapPin className="h-3.5 w-3.5" />} label="City"    value={profile.city} />
                                <Field icon={<MapPin className="h-3.5 w-3.5" />} label="State"   value={profile.state} />
                                <Field icon={<Globe className="h-3.5 w-3.5" />}  label="Country" value={profile.country} />
                                <Field icon={<Hash className="h-3.5 w-3.5" />}   label="Pincode" value={profile.pincode} />
                            </div>
                        </CardBody>
                    </Card>

                    {/* Professional */}
                    <Card>
                        <CardHeader title="Professional Details" />
                        <CardBody>
                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                <Field icon={<Hash className="h-3.5 w-3.5" />}        label="User Code"        value={profile.user_code} />
                                {/* <Field icon={<Hash className="h-3.5 w-3.5" />}        label="Employee Code"    value={profile.employee_code} /> */}
                                <Field icon={<Briefcase className="h-3.5 w-3.5" />}   label="Designation"      value={profile.designation} />
                                <Field icon={<Calendar className="h-3.5 w-3.5" />}    label="Joining Date"     value={fmtDate(profile.joining_date)} />
                                <Field icon={<Star className="h-3.5 w-3.5" />}        label="Experience"       value={profile.experience_years != null ? `${profile.experience_years} years` : null} />
                                <Field icon={<BookOpen className="h-3.5 w-3.5" />}    label="Specialization"   value={profile.specialization} />
                                <Field icon={<Tag className="h-3.5 w-3.5" />}         label="Categories"       value={profile.categories} />
                                {roleId === 3 && <>
                                    <Field icon={<Globe className="h-3.5 w-3.5" />}   label="Portfolio URL"    value={(profile as JournalistProfile).portfolio_url} />
                                    <Field icon={<FileText className="h-3.5 w-3.5" />} label="Writing Languages" value={(profile as JournalistProfile).writing_languages} />
                                </>}
                            </div>
                        </CardBody>
                    </Card>

                    {/* Social */}
                    {(profile.linkedin_url || profile.twitter_url) && (
                        <Card>
                            <CardHeader title="Social Links" />
                            <CardBody>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    {/* <Field icon={<LinkedinIcon  className="h-3.5 w-3.5" />} label="LinkedIn" value={profile.linkedin_url} /> */}
                                    {/* <Field icon={<Twitter className="h-3.5 w-3.5" />}  label="Twitter"  value={profile.twitter_url} /> */}
                                </div>
                            </CardBody>
                        </Card>
                    )}
                </div>
            )}
        </div>
    );
}

/* ── Shared helpers ── */
const Spinner = () => (
    <div className="flex items-center gap-2.5 py-8 text-sm text-muted-foreground">
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-border border-t-brand" />
        Loading profile…
    </div>
);
const ErrorBanner = ({ msg }: { msg: string }) => (
    <div className="flex items-start gap-2.5 rounded-xl border border-danger/20 bg-danger-light px-4 py-3 text-sm text-danger">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
        {msg}
    </div>
);

/* ════════════════════════════════════════════
   ROOT
════════════════════════════════════════════ */
export default function ProfilePage() {
    const { user } = useAuth();
    const roleId = user?.role_id ?? 0;
    const gradient = roleGradient(roleId);
    const name = user?.full_name || roleLabel(roleId);
    const avatarUrl = imgUrl(user?.profile_image ?? null);

    return (
        <div className="mx-auto max-w-4xl space-y-5">
            {/* Top banner — always shown */}
            <div className="relative overflow-hidden rounded-2xl p-6 text-white"
                style={{ background: gradient, boxShadow: 'var(--shadow-lg)' }}>
                <div className="pointer-events-none absolute inset-0 opacity-[0.05]"
                    style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.8) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.8) 1px,transparent 1px)', backgroundSize: '28px 28px' }} />
                <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/10 blur-2xl" />
                <div className="relative flex items-center gap-5">
                    {avatarUrl ? (
                        <Image src={avatarUrl} alt="Profile" width={64} height={64} unoptimized
                            className="h-16 w-16 shrink-0 rounded-2xl object-cover ring-2 ring-white/30" />
                    ) : (
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-2xl font-black"
                            style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)' }}>
                            {name.slice(0, 1).toUpperCase()}
                        </div>
                    )}
                    <div>
                        <div className="text-xl font-black">{name}</div>
                        {/* <div className="mt-0.5 text-sm text-white/60">
                            {user?.designation || roleLabel(roleId)} · ID #{user?.id}
                        </div> */}
                        <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest">
                            <span className="h-1.5 w-1.5 rounded-full bg-white" />
                            {roleLabel(roleId)} Account
                        </div>
                    </div>
                </div>
            </div>

            {/* Role-specific content */}
            {roleId === 1 && <AdminProfile />}
            {roleId === 2 && <StaffProfile roleId={2} />}
            {roleId === 3 && <StaffProfile roleId={3} />}
        </div>
    );
}
