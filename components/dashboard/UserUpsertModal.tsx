'use client';

import { useEffect, useMemo, useState } from 'react';

import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { MultiSelect } from '@/components/ui/MultiSelect';
import { FormField } from '@/components/ui/FormField';
import { Textarea } from '@/components/ui/Textarea';
import { Calendar, FileUp } from 'lucide-react';
import { API_BASE_URL } from '@/lib/env';

export type UserUpsertForm = {
    full_name: string;
    email: string;
    mobile: string;
    password: string;
    status: string;
    category_ids: number[];

    gender: string;
    dob: string;
    profile_image: string;
    profile_image_file: File | null;
    bio: string;
    alternate_mobile: string;
    address: string;
    city: string;
    state: string;
    country: string;
    pincode: string;
    employee_code: string;
    designation: string;
    joining_date: string;
    experience_years: string;
    linkedin_url: string;
    twitter_url: string;
    portfolio_url: string;
    specialization: string;
    writing_languages: string;
};

export type CategoryOption = { id: number; category_name: string };

type Props = {
    open: boolean;
    mode: 'create' | 'edit';
    entityLabel: string;
    initial: Partial<UserUpsertForm>;
    categories: CategoryOption[];
    allowCategoryAssignment?: boolean;
    allowStatus?: boolean;
    loading?: boolean;
    onClose: () => void;
    onSubmit: (data: UserUpsertForm) => void;
};

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const UserUpsertModal = ({
    open,
    mode,
    entityLabel,
    initial,
    categories,
    allowCategoryAssignment = true,
    allowStatus = true,
    loading = false,
    onClose,
    onSubmit
}: Props) => {
    const normalizeDate = (v: unknown) => {
        if (!v) return '';
        const s = String(v);
        if (s.includes('T')) return s.slice(0, 10);
        if (s.length >= 10) return s.slice(0, 10);
        return s;
    };

    const [form, setForm] = useState<UserUpsertForm>({
        full_name: '',
        email: '',
        mobile: '',
        password: '',
        status: 'ACTIVE',
        category_ids: [],

        gender: '',
        dob: '',
        profile_image: '',
        profile_image_file: null,
        bio: '',
        alternate_mobile: '',
        address: '',
        city: '',
        state: '',
        country: '',
        pincode: '',
        employee_code: '',
        designation: '',
        joining_date: '',
        experience_years: '',
        linkedin_url: '',
        twitter_url: '',
        portfolio_url: '',
        specialization: '',
        writing_languages: ''
    });
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!open) return;
        setError(null);
        setForm({
            full_name: initial.full_name || '',
            email: initial.email || '',
            mobile: initial.mobile || '',
            password: '',
            status: initial.status || 'ACTIVE',
            category_ids: initial.category_ids || [],

            gender: initial.gender || '',
            dob: normalizeDate(initial.dob),
            profile_image: initial.profile_image || '',
            profile_image_file: null,
            bio: initial.bio || '',
            alternate_mobile: initial.alternate_mobile || '',
            address: initial.address || '',
            city: initial.city || '',
            state: initial.state || '',
            country: initial.country || '',
            pincode: initial.pincode || '',
            employee_code: initial.employee_code || '',
            designation: initial.designation || '',
            joining_date: normalizeDate(initial.joining_date),
            experience_years: initial.experience_years || '',
            linkedin_url: initial.linkedin_url || '',
            twitter_url: initial.twitter_url || '',
            portfolio_url: initial.portfolio_url || '',
            specialization: initial.specialization || '',
            writing_languages: initial.writing_languages || ''
        });
    }, [open, initial]);

    const title = mode === 'create' ? `Create ${entityLabel}` : `Edit ${entityLabel}`;
    const description =
        mode === 'create'
            ? `Add a new ${entityLabel.toLowerCase()} and optionally assign categories.`
            : `Update ${entityLabel.toLowerCase()} details and assignments.`;

    const submit = () => {
        setError(null);

        if (!form.full_name.trim()) {
            setError('Full name is required');
            return;
        }
        if (!form.mobile.trim()) {
            setError('Mobile number is required');
            return;
        }
        if (!form.email.trim() || !emailRe.test(form.email.trim())) {
            setError('Valid email is required');
            return;
        }
        if (mode === 'create' && form.password.trim().length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }
        if (allowStatus && form.status && !['ACTIVE', 'INACTIVE', 'BLOCKED'].includes(form.status)) {
            setError('Invalid status');
            return;
        }

        onSubmit({
            ...form,
            full_name: form.full_name.trim(),
            email: form.email.trim(),
            mobile: form.mobile.trim(),
            password: form.password
        });
    };

    const onPickProfileImage = async (file: File | null) => {
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            setError('Please upload an image file');
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setError('Profile image must be <= 5MB');
            return;
        }
        setForm((p) => ({ ...p, profile_image_file: file }));
    };

    const categoryOptions = useMemo(
        () => categories.map((c) => ({ value: c.id, label: c.category_name })),
        [categories]
    );

    return (
        <Modal
            open={open}
            onClose={onClose}
            title={title}
            description={description}
            size="lg"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button onClick={submit} disabled={loading}>
                        {loading ? 'Saving…' : mode === 'create' ? 'Create' : 'Save Changes'}
                    </Button>
                </>
            }
        >
            <div className="space-y-6">
                <div className="rounded-2xl border border-border bg-muted/10 p-4">
                    <div className="text-xs font-bold text-foreground">Account</div>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <FormField label="Full Name" required>
                            <Input
                                value={form.full_name}
                                onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
                                placeholder="Full name"
                            />
                        </FormField>

                        <FormField label="Email" required>
                            <Input
                                value={form.email}
                                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                                placeholder="name@company.com"
                                disabled={mode === 'edit'}
                            />
                        </FormField>

                        <FormField label="Mobile" required>
                            <Input
                                value={form.mobile}
                                onChange={(e) => setForm((p) => ({ ...p, mobile: e.target.value }))}
                                placeholder="Enter mobile number"
                            />
                        </FormField>

                        {mode === 'create' ? (
                            <FormField label="Password" required>
                                <Input
                                    value={form.password}
                                    onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                                    placeholder="Minimum 6 characters"
                                    type="password"
                                />
                            </FormField>
                        ) : allowStatus ? (
                            <FormField label="Status">
                                <select
                                    value={form.status}
                                    onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                                    className="h-9 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                                >
                                    <option value="ACTIVE">ACTIVE</option>
                                    <option value="INACTIVE">INACTIVE</option>
                                    <option value="BLOCKED">BLOCKED</option>
                                </select>
                            </FormField>
                        ) : (
                            <div />
                        )}

                        {allowCategoryAssignment && (
                            <MultiSelect
                                className="sm:col-span-2"
                                label="Categories (multi-select)"
                                value={form.category_ids}
                                options={categoryOptions}
                                onChange={(ids) => setForm((p) => ({ ...p, category_ids: ids }))}
                                placeholder="Choose categories for assignment"
                                disabled={loading}
                            />
                        )}
                    </div>

                    {error && (
                        <div className="mt-3 rounded-lg border border-danger/20 bg-danger/5 px-3 py-2 text-xs text-danger">
                            {error}
                        </div>
                    )}
                </div>

                {(mode === 'create' || mode === 'edit') && (
                    <div className="rounded-2xl border border-border bg-card p-4">
                        <div className="text-xs font-bold text-foreground">Profile</div>
                        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <FormField label="Gender">
                                <select
                                    value={form.gender}
                                    onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))}
                                    className="h-9 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                                >
                                    <option value="">Select</option>
                                    <option value="MALE">MALE</option>
                                    <option value="FEMALE">FEMALE</option>
                                    <option value="OTHER">OTHER</option>
                                </select>
                            </FormField>
                            <FormField label="DOB">
                                <div className="relative">
                                    <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <Input
                                        value={form.dob}
                                        onChange={(e) => setForm((p) => ({ ...p, dob: e.target.value }))}
                                        type="date"
                                        className="pl-9"
                                    />
                                </div>
                            </FormField>

                            {/* <FormField label="Employee Code">
                                <Input
                                    value={form.employee_code}
                                    onChange={(e) => setForm((p) => ({ ...p, employee_code: e.target.value }))}
                                    placeholder="Optional"
                                />
                            </FormField> */}
                            <FormField label="Designation">
                                <Input
                                    value={form.designation}
                                    onChange={(e) => setForm((p) => ({ ...p, designation: e.target.value }))}
                                    placeholder="Optional"
                                />
                            </FormField>

                            <FormField label="Joining Date">
                                <Input
                                    value={form.joining_date}
                                    onChange={(e) => setForm((p) => ({ ...p, joining_date: e.target.value }))}
                                    type="date"
                                />
                            </FormField>
                            <FormField label="Experience (years)">
                                <Input
                                    value={form.experience_years}
                                    onChange={(e) => setForm((p) => ({ ...p, experience_years: e.target.value }))}
                                    placeholder="0"
                                />
                            </FormField>

                            <FormField label="Profile Picture" className="sm:col-span-2">
                                <div className="space-y-2">
                                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground transition-colors hover:bg-muted">
                                        <FileUp className="h-4 w-4" />
                                        <span>Upload profile picture</span>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e) => onPickProfileImage(e.target.files?.[0] || null)}
                                        />
                                    </label>
                                    {form.profile_image && (
                                        <a
                                            href={
                                                form.profile_image.startsWith('http') ||
                                                form.profile_image.startsWith('data:')
                                                    ? form.profile_image
                                                    : `${API_BASE_URL}${
                                                          form.profile_image.startsWith('/') ? '' : '/'
                                                      }${form.profile_image}`
                                            }
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex text-xs font-semibold text-brand hover:underline"
                                        >
                                            View current file
                                        </a>
                                    )}
                                </div>
                            </FormField>
                            <FormField label="Bio" className="sm:col-span-2">
                                <Textarea
                                    value={form.bio}
                                    onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
                                    placeholder="Optional"
                                    rows={3}
                                />
                            </FormField>

                            <FormField label="Alternate Mobile">
                                <Input
                                    value={form.alternate_mobile}
                                    onChange={(e) => setForm((p) => ({ ...p, alternate_mobile: e.target.value }))}
                                    placeholder="Optional"
                                />
                            </FormField>
                            <FormField label="Pincode">
                                <Input
                                    value={form.pincode}
                                    onChange={(e) => setForm((p) => ({ ...p, pincode: e.target.value }))}
                                    placeholder="Optional"
                                />
                            </FormField>

                            <FormField label="Address" className="sm:col-span-2">
                                <Textarea
                                    value={form.address}
                                    onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                                    placeholder="Optional"
                                    rows={3}
                                />
                            </FormField>
                            <FormField label="City">
                                <Input
                                    value={form.city}
                                    onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                                    placeholder="Optional"
                                />
                            </FormField>
                            <FormField label="State">
                                <Input
                                    value={form.state}
                                    onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
                                    placeholder="Optional"
                                />
                            </FormField>
                            <FormField label="Country">
                                <Input
                                    value={form.country}
                                    onChange={(e) => setForm((p) => ({ ...p, country: e.target.value }))}
                                    placeholder="Optional"
                                />
                            </FormField>
                            <FormField label="Specialization">
                                <Input
                                    value={form.specialization}
                                    onChange={(e) => setForm((p) => ({ ...p, specialization: e.target.value }))}
                                    placeholder="Optional"
                                />
                            </FormField>

                            <FormField label="LinkedIn URL" className="sm:col-span-2">
                                <Input
                                    value={form.linkedin_url}
                                    onChange={(e) => setForm((p) => ({ ...p, linkedin_url: e.target.value }))}
                                    placeholder="Optional"
                                />
                            </FormField>
                            <FormField label="Twitter URL" className="sm:col-span-2">
                                <Input
                                    value={form.twitter_url}
                                    onChange={(e) => setForm((p) => ({ ...p, twitter_url: e.target.value }))}
                                    placeholder="Optional"
                                />
                            </FormField>

                            <FormField label="Portfolio URL (Journalist)" className="sm:col-span-2">
                                <Input
                                    value={form.portfolio_url}
                                    onChange={(e) => setForm((p) => ({ ...p, portfolio_url: e.target.value }))}
                                    placeholder="Optional"
                                />
                            </FormField>
                            <FormField label="Writing Languages (Journalist)" className="sm:col-span-2">
                                <Input
                                    value={form.writing_languages}
                                    onChange={(e) => setForm((p) => ({ ...p, writing_languages: e.target.value }))}
                                    placeholder="Optional"
                                />
                            </FormField>
                        </div>
                    </div>
                )}
            </div>
        </Modal>
    );
}
