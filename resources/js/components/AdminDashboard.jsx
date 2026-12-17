import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';
import {
    applyInstitutionTheme,
    DEFAULT_THEME,
    DEFAULT_VISIBLE_FIELDS,
    VISIBLE_FIELD_OPTIONS,
} from '../lib/theme';
import { InstitutionLogo } from './InstitutionLogo';

const REQUIREMENT_FIELDS = [
    { key: 'req_good_moral', label: 'Good Moral' },
    { key: 'req_report_card', label: 'Report Card' },
    { key: 'req_form_137', label: 'Form 137' },
    { key: 'req_birth_cert', label: 'Birth Certificate' },
    { key: 'req_admission_slip', label: 'Admission Slip' },
    { key: 'req_tor', label: 'TOR (Transferee)', transfereeOnly: true },
];

function emptyUserForm(actor, institutions) {
    return {
        role: 'student',
        institution_id: actor.role === 'institution_admin'
            ? String(actor.institution_id || '')
            : String(institutions[0]?.id || ''),
        name: '',
        email: '',
        password: '',
        is_active: true,
        profile: {
            student_number: '',
            first_name: '',
            middle_name: '',
            last_name: '',
            suffix: '',
            current_address: '',
            permanent_address: '',
            guardian_full_name: '',
            guardian_relation: '',
            is_transferee: false,
            req_good_moral: 'not_submitted',
            req_report_card: 'not_submitted',
            req_form_137: 'not_submitted',
            req_birth_cert: 'not_submitted',
            req_admission_slip: 'not_submitted',
            req_tor: 'not_submitted',
            course: '',
            birthdate: '',
            contact_email: '',
            contact_phone: '',
        },
    };
}

function emptyInstitutionForm() {
    return {
        name: '',
        short_name: '',
        slug: '',
        email_domain: '',
        logo_url: '',
        primary_color: DEFAULT_THEME.primary_color,
        secondary_color: DEFAULT_THEME.secondary_color,
        accent_color: DEFAULT_THEME.accent_color,
        tagline: '',
        privacy_policy_title: 'Data Privacy Notice',
        privacy_policy_summary: '',
        privacy_policy_url: '',
        play_store_url: 'https://play.google.com/store/apps/details?id=com.studentprofile.app',
        deep_link_scheme: 'studentprofile://open',
        is_active: true,
        visible_fields: { ...DEFAULT_VISIBLE_FIELDS },
    };
}

export function AdminDashboard({ user, onLogout, onRefreshUser }) {
    const isSuperAdmin = user.role === 'super_admin';
    const [activeTab, setActiveTab] = useState('users');
    const [institutions, setInstitutions] = useState([]);
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState('');
    const [filterInstitutionId, setFilterInstitutionId] = useState('');
    const [loading, setLoading] = useState(true);
    const [banner, setBanner] = useState({ type: '', text: '' });

    // User Create / Edit Modal State
    const [userModalOpen, setUserModalOpen] = useState(false);
    const [editingUserId, setEditingUserId] = useState(null);
    const [userForm, setUserForm] = useState(() => emptyUserForm(user, []));
    const [savingUser, setSavingUser] = useState(false);

    // Institution Create / Edit Modal State
    const [instModalOpen, setInstModalOpen] = useState(false);
    const [editingInstId, setEditingInstId] = useState(null);
    const [instForm, setInstForm] = useState(() => emptyInstitutionForm());
    const [savingInst, setSavingInst] = useState(false);

    async function loadData(currentSearch = search, currentInst = filterInstitutionId) {
        setLoading(true);
        try {
            const [instRes, usersRes] = await Promise.all([
                api.getInstitutions(),
                api.getUsers({
                    search: currentSearch,
                    institution_id: isSuperAdmin ? currentInst : undefined,
                }),
            ]);
            setInstitutions(instRes.data || []);
            setUsers(usersRes.data || []);
        } catch (err) {
            setBanner({ type: 'error', text: err.message || 'Failed to load data.' });
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
    }, []);

    function openCreateUser() {
        setEditingUserId(null);
        setUserForm(emptyUserForm(user, institutions));
        setUserModalOpen(true);
    }

    function openEditUser(target) {
        const p = target.student_profile || {};
        const reqMap = p.requirements_map || {};
        setEditingUserId(target.id);
        setUserForm({
            role: target.role,
            institution_id: target.institution_id ? String(target.institution_id) : '',
            name: target.name || '',
            email: target.email || '',
            password: '',
            is_active: Boolean(target.is_active),
            profile: {
                student_number: p.student_number || '',
                first_name: p.first_name || '',
                middle_name: p.middle_name || '',
                last_name: p.last_name || '',
                suffix: p.suffix || '',
                current_address: p.current_address || '',
                permanent_address: p.permanent_address || '',
                guardian_full_name: p.guardian_full_name || '',
                guardian_relation: p.guardian_relation || '',
                is_transferee: Boolean(p.is_transferee),
                req_good_moral: reqMap.req_good_moral || 'not_submitted',
                req_report_card: reqMap.req_report_card || 'not_submitted',
                req_form_137: reqMap.req_form_137 || 'not_submitted',
                req_birth_cert: reqMap.req_birth_cert || 'not_submitted',
                req_admission_slip: reqMap.req_admission_slip || 'not_submitted',
                req_tor: reqMap.req_tor || 'not_submitted',
                course: p.course || '',
                birthdate: p.birthdate || '',
                contact_email: p.contact_email || target.email || '',
                contact_phone: p.contact_phone || '',
            },
        });
        setUserModalOpen(true);
    }

    async function handleSaveUser(event) {
        event.preventDefault();
        setSavingUser(true);
        setBanner({ type: '', text: '' });

        try {
            const payload = {
                role: userForm.role,
                institution_id:
                    userForm.role === 'super_admin' ? null : Number(userForm.institution_id) || null,
                name: userForm.name || undefined,
                email: userForm.email.trim(),
                is_active: userForm.is_active,
            };

            if (userForm.password) {
                payload.password = userForm.password;
            }

            if (userForm.role === 'student') {
                payload.profile = {
                    ...userForm.profile,
                    birthdate: userForm.profile.birthdate || null,
                    contact_email: userForm.profile.contact_email || userForm.email.trim(),
                };
            }

            if (editingUserId) {
                await api.updateUser(editingUserId, payload);
                setBanner({ type: 'success', text: 'User record updated.' });
            } else {
                await api.createUser(payload);
                setBanner({ type: 'success', text: 'New user created.' });
            }

            setUserModalOpen(false);
            await loadData();
        } catch (err) {
            setBanner({ type: 'error', text: err.message || 'Unable to save user.' });
        } finally {
            setSavingUser(false);
        }
    }

    async function handleDeleteUser(target) {
        if (!window.confirm(`Delete ${target.name} (${target.email})?`)) {
            return;
        }
        try {
            await api.deleteUser(target.id);
            setBanner({ type: 'success', text: 'User deleted.' });
            await loadData();
        } catch (err) {
            setBanner({ type: 'error', text: err.message || 'Unable to delete user.' });
        }
    }

    function openCreateInstitution() {
        setEditingInstId(null);
        setInstForm(emptyInstitutionForm());
        setInstModalOpen(true);
    }

    function openEditInstitution(inst) {
        setEditingInstId(inst.id);
        setInstForm({
            name: inst.name || '',
            short_name: inst.short_name || '',
            slug: inst.slug || '',
            email_domain: inst.email_domain || '',
            logo_url: inst.logo_url || '',
            primary_color: inst.theme?.primary_color || DEFAULT_THEME.primary_color,
            secondary_color: inst.theme?.secondary_color || DEFAULT_THEME.secondary_color,
            accent_color: inst.theme?.accent_color || DEFAULT_THEME.accent_color,
            tagline: inst.tagline || '',
            privacy_policy_title: inst.privacy?.title || 'Data Privacy Notice',
            privacy_policy_summary: inst.privacy?.summary || '',
            privacy_policy_url: inst.privacy?.url || '',
            play_store_url: inst.app_links?.play_store_url || '',
            deep_link_scheme: inst.app_links?.deep_link_scheme || '',
            is_active: Boolean(inst.is_active),
            visible_fields: { ...DEFAULT_VISIBLE_FIELDS, ...(inst.visible_fields || {}) },
        });
        setInstModalOpen(true);
    }

    async function handleSaveInstitution(event) {
        event.preventDefault();
        setSavingInst(true);
        setBanner({ type: '', text: '' });

        try {
            const payload = {
                ...instForm,
                logo_url: instForm.logo_url || null,
                privacy_policy_url: instForm.privacy_policy_url || null,
                play_store_url: instForm.play_store_url || null,
                deep_link_scheme: instForm.deep_link_scheme || null,
            };

            if (editingInstId) {
                const updated = await api.updateInstitution(editingInstId, payload);
                if (user.institution_id === editingInstId && updated.data) {
                    applyInstitutionTheme(updated.data);
                    onRefreshUser();
                }
                setBanner({ type: 'success', text: 'Institution branding and privacy rules saved.' });
            } else {
                await api.createInstitution(payload);
                setBanner({ type: 'success', text: 'Institution created.' });
            }

            setInstModalOpen(false);
            await loadData();
        } catch (err) {
            setBanner({ type: 'error', text: err.message || 'Unable to save institution.' });
        } finally {
            setSavingInst(false);
        }
    }

    const headerInstitution = user.institution || null;
    const primaryColor = headerInstitution?.theme?.primary_color || '#1e3a8a';
    const secondaryColor = headerInstitution?.theme?.secondary_color || '#0f172a';

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Top Navigation */}
            <header className="text-white" style={{ backgroundColor: secondaryColor }}>
                <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <InstitutionLogo institution={headerInstitution} size="sm" />
                        <div>
                            <h1 className="text-sm font-semibold">
                                {isSuperAdmin
                                    ? 'Platform Super Admin Console'
                                    : `${headerInstitution?.name || 'Institution'} Admin`}
                            </h1>
                            <p className="text-xs text-slate-300">{user.email}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <nav className="flex items-center gap-1 rounded-lg bg-white/10 p-1">
                            <button
                                type="button"
                                onClick={() => setActiveTab('users')}
                                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                                    activeTab === 'users'
                                        ? 'bg-white text-slate-900'
                                        : 'text-slate-200 hover:text-white'
                                }`}
                            >
                                {isSuperAdmin ? 'Users & Students' : 'Students'}
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('institutions')}
                                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                                    activeTab === 'institutions'
                                        ? 'bg-white text-slate-900'
                                        : 'text-slate-200 hover:text-white'
                                }`}
                            >
                                {isSuperAdmin ? 'Institutions' : 'Branding & Privacy'}
                            </button>
                        </nav>

                        <button
                            type="button"
                            onClick={onLogout}
                            className="rounded-lg border border-white/20 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10 cursor-pointer"
                        >
                            Sign out
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
                {banner.text && (
                    <div
                        className={`rounded-lg px-4 py-3 text-sm border ${
                            banner.type === 'error'
                                ? 'bg-red-50 border-red-200 text-red-700'
                                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        }`}
                    >
                        {banner.text}
                    </div>
                )}

                {activeTab === 'users' && (
                    <section className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-lg font-semibold text-slate-900">
                                    {isSuperAdmin ? 'Accounts & Student Profiles' : 'Enrolled Students'}
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Create student accounts, assign courses, and verify submitted requirements.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={openCreateUser}
                                className="rounded-lg px-4 py-2 text-sm font-semibold text-white cursor-pointer"
                                style={{ backgroundColor: primaryColor }}
                            >
                                {isSuperAdmin ? 'Create User' : 'Add Student'}
                            </button>
                        </div>

                        {/* Search & Filter */}
                        <div className="flex flex-wrap gap-3">
                            <input
                                type="search"
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    loadData(e.target.value, filterInstitutionId);
                                }}
                                placeholder="Search by name, email, student ID, or course..."
                                className="flex-1 min-w-64 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-400"
                            />
                            {isSuperAdmin && (
                                <select
                                    value={filterInstitutionId}
                                    onChange={(e) => {
                                        setFilterInstitutionId(e.target.value);
                                        loadData(search, e.target.value);
                                    }}
                                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                                >
                                    <option value="">All Institutions</option>
                                    {institutions.map((inst) => (
                                        <option key={inst.id} value={inst.id}>
                                            {inst.name} (@{inst.email_domain})
                                        </option>
                                    ))}
                                </select>
                            )}
                        </div>

                        {/* Users Table */}
                        <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    <tr>
                                        <th className="px-4 py-3">User</th>
                                        <th className="px-4 py-3">Role / School</th>
                                        <th className="px-4 py-3">Course</th>
                                        <th className="px-4 py-3">Requirements</th>
                                        <th className="px-4 py-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {loading ? (
                                        <tr>
                                            <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                                                Loading records...
                                            </td>
                                        </tr>
                                    ) : users.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                                                No matching accounts found.
                                            </td>
                                        </tr>
                                    ) : (
                                        users.map((item) => {
                                            const summary = item.student_profile?.requirements_summary;
                                            return (
                                                <tr key={item.id} className="hover:bg-slate-50/70">
                                                    <td className="px-4 py-3">
                                                        <p className="font-medium text-slate-900">{item.name}</p>
                                                        <p className="text-xs text-slate-500 font-mono">
                                                            {item.email}
                                                        </p>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                                                            {item.role_label}
                                                        </span>
                                                        {item.institution && (
                                                            <p className="mt-1 text-xs text-slate-500">
                                                                {item.institution.short_name || item.institution.name}
                                                            </p>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 text-xs text-slate-700">
                                                        {item.student_profile?.course || '—'}
                                                        {item.student_profile?.is_transferee && (
                                                            <span className="ml-1.5 inline-flex rounded bg-indigo-50 px-1.5 py-0.5 text-[11px] font-medium text-indigo-700">
                                                                Transferee
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 text-xs text-slate-700">
                                                        {summary ? (
                                                            <span>
                                                                {summary.submitted} / {summary.total} submitted
                                                            </span>
                                                        ) : (
                                                            '—'
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditUser(item)}
                                                            className="text-xs font-medium text-slate-700 hover:text-slate-950 underline cursor-pointer"
                                                        >
                                                            Edit
                                                        </button>
                                                        {item.id !== user.id && (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleDeleteUser(item)}
                                                                className="text-xs font-medium text-red-600 hover:text-red-800 underline cursor-pointer"
                                                            >
                                                                Delete
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>
                )}

                {activeTab === 'institutions' && (
                    <section className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-lg font-semibold text-slate-900">
                                    {isSuperAdmin
                                        ? 'Registered Institutions'
                                        : 'Institution Branding & Privacy Policy'}
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Configure email domains, aesthetic colors, logos, data privacy notices, and visible student fields.
                                </p>
                            </div>
                            {isSuperAdmin && (
                                <button
                                    type="button"
                                    onClick={openCreateInstitution}
                                    className="rounded-lg px-4 py-2 text-sm font-semibold text-white cursor-pointer"
                                    style={{ backgroundColor: primaryColor }}
                                >
                                    Add Institution
                                </button>
                            )}
                        </div>

                        <div className="grid gap-5 md:grid-cols-2">
                            {institutions.map((inst) => {
                                const visibleCount = VISIBLE_FIELD_OPTIONS.filter(
                                    (opt) => inst.visible_fields?.[opt.key],
                                ).length;
                                return (
                                    <article
                                        key={inst.id}
                                        className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4"
                                    >
                                        <div>
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex items-center gap-3">
                                                    <InstitutionLogo institution={inst} size="md" />
                                                    <div>
                                                        <h3 className="font-semibold text-slate-900">
                                                            {inst.name}
                                                        </h3>
                                                        <p className="text-xs font-mono text-slate-500">
                                                            @{inst.email_domain}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    {[
                                                        inst.theme?.primary_color,
                                                        inst.theme?.secondary_color,
                                                        inst.theme?.accent_color,
                                                    ].map((hex, idx) => (
                                                        <span
                                                            key={idx}
                                                            className="h-4 w-4 rounded-full border border-slate-200"
                                                            style={{ backgroundColor: hex }}
                                                            title={hex}
                                                        />
                                                    ))}
                                                </div>
                                            </div>

                                            <p className="mt-3 text-xs text-slate-600 line-clamp-2">
                                                {inst.privacy?.summary || 'No data privacy summary configured.'}
                                            </p>

                                            <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-500">
                                                <span>{inst.students_count ?? 0} students</span>
                                                <span>
                                                    {visibleCount} / {VISIBLE_FIELD_OPTIONS.length} fields visible
                                                </span>
                                            </div>
                                        </div>

                                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                                            <a
                                                href={inst.app_links?.qr_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-xs font-medium text-slate-600 hover:text-slate-900 underline"
                                            >
                                                Open QR Landing Page
                                            </a>
                                            <button
                                                type="button"
                                                onClick={() => openEditInstitution(inst)}
                                                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                                            >
                                                Configure
                                            </button>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    </section>
                )}
            </main>

            {/* User & Student Profile Modal */}
            {userModalOpen && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="w-full max-w-2xl rounded-2xl bg-white shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white">
                            <h3 className="text-base font-semibold text-slate-900">
                                {editingUserId ? 'Edit Account & Student Profile' : 'Create Account'}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setUserModalOpen(false)}
                                className="text-sm text-slate-500 hover:text-slate-900 cursor-pointer"
                            >
                                Close
                            </button>
                        </div>

                        <form onSubmit={handleSaveUser} className="p-6 space-y-6">
                            {/* Account Credentials */}
                            <div className="grid gap-4 sm:grid-cols-2">
                                {isSuperAdmin && (
                                    <div>
                                        <label className="block text-xs font-medium text-slate-700">Role</label>
                                        <select
                                            value={userForm.role}
                                            onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                        >
                                            <option value="student">Student</option>
                                            <option value="institution_admin">Institution Admin</option>
                                            <option value="super_admin">Super Admin</option>
                                        </select>
                                    </div>
                                )}

                                {isSuperAdmin && userForm.role !== 'super_admin' && (
                                    <div>
                                        <label className="block text-xs font-medium text-slate-700">
                                            Institution
                                        </label>
                                        <select
                                            required
                                            value={userForm.institution_id}
                                            onChange={(e) =>
                                                setUserForm({ ...userForm, institution_id: e.target.value })
                                            }
                                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                        >
                                            <option value="">Select institution</option>
                                            {institutions.map((inst) => (
                                                <option key={inst.id} value={inst.id}>
                                                    {inst.name} (@{inst.email_domain})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}

                                {userForm.role !== 'student' && (
                                    <div className="sm:col-span-2">
                                        <label className="block text-xs font-medium text-slate-700">
                                            Full Name
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={userForm.name}
                                            onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                        />
                                    </div>
                                )}

                                <div>
                                    <label className="block text-xs font-medium text-slate-700">
                                        Login Email
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        value={userForm.email}
                                        onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-slate-700">
                                        Password {editingUserId ? '(leave blank to keep)' : ''}
                                    </label>
                                    <input
                                        type="password"
                                        required={!editingUserId}
                                        minLength={8}
                                        value={userForm.password}
                                        onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    />
                                </div>
                            </div>

                            {/* Student Profile Fields */}
                            {userForm.role === 'student' && (
                                <div className="space-y-5 border-t border-slate-200 pt-5">
                                    <h4 className="text-sm font-semibold text-slate-900">Student Profile Details</h4>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className="block text-xs font-medium text-slate-700">
                                                First Name *
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={userForm.profile.first_name}
                                                onChange={(e) =>
                                                    setUserForm({
                                                        ...userForm,
                                                        profile: { ...userForm.profile, first_name: e.target.value },
                                                    })
                                                }
                                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-slate-700">
                                                Middle Name
                                            </label>
                                            <input
                                                type="text"
                                                value={userForm.profile.middle_name}
                                                onChange={(e) =>
                                                    setUserForm({
                                                        ...userForm,
                                                        profile: { ...userForm.profile, middle_name: e.target.value },
                                                    })
                                                }
                                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-slate-700">
                                                Last Name *
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={userForm.profile.last_name}
                                                onChange={(e) =>
                                                    setUserForm({
                                                        ...userForm,
                                                        profile: { ...userForm.profile, last_name: e.target.value },
                                                    })
                                                }
                                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-slate-700">
                                                Suffix (e.g. Jr., III)
                                            </label>
                                            <input
                                                type="text"
                                                value={userForm.profile.suffix}
                                                onChange={(e) =>
                                                    setUserForm({
                                                        ...userForm,
                                                        profile: { ...userForm.profile, suffix: e.target.value },
                                                    })
                                                }
                                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-slate-700">
                                                Student Number
                                            </label>
                                            <input
                                                type="text"
                                                value={userForm.profile.student_number}
                                                onChange={(e) =>
                                                    setUserForm({
                                                        ...userForm,
                                                        profile: {
                                                            ...userForm.profile,
                                                            student_number: e.target.value,
                                                        },
                                                    })
                                                }
                                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-slate-700">
                                                Course
                                            </label>
                                            <input
                                                type="text"
                                                value={userForm.profile.course}
                                                onChange={(e) =>
                                                    setUserForm({
                                                        ...userForm,
                                                        profile: { ...userForm.profile, course: e.target.value },
                                                    })
                                                }
                                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-slate-700">
                                                Birthdate
                                            </label>
                                            <input
                                                type="date"
                                                value={userForm.profile.birthdate}
                                                onChange={(e) =>
                                                    setUserForm({
                                                        ...userForm,
                                                        profile: { ...userForm.profile, birthdate: e.target.value },
                                                    })
                                                }
                                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-slate-700">
                                                Phone Number
                                            </label>
                                            <input
                                                type="text"
                                                value={userForm.profile.contact_phone}
                                                onChange={(e) =>
                                                    setUserForm({
                                                        ...userForm,
                                                        profile: {
                                                            ...userForm.profile,
                                                            contact_phone: e.target.value,
                                                        },
                                                    })
                                                }
                                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div className="sm:col-span-2">
                                            <label className="block text-xs font-medium text-slate-700">
                                                Contact Email
                                            </label>
                                            <input
                                                type="email"
                                                value={userForm.profile.contact_email}
                                                onChange={(e) =>
                                                    setUserForm({
                                                        ...userForm,
                                                        profile: {
                                                            ...userForm.profile,
                                                            contact_email: e.target.value,
                                                        },
                                                    })
                                                }
                                                placeholder="Defaults to login email if empty"
                                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div className="sm:col-span-2">
                                            <label className="block text-xs font-medium text-slate-700">
                                                Current Address
                                            </label>
                                            <input
                                                type="text"
                                                value={userForm.profile.current_address}
                                                onChange={(e) =>
                                                    setUserForm({
                                                        ...userForm,
                                                        profile: {
                                                            ...userForm.profile,
                                                            current_address: e.target.value,
                                                        },
                                                    })
                                                }
                                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div className="sm:col-span-2">
                                            <label className="block text-xs font-medium text-slate-700">
                                                Permanent Address
                                            </label>
                                            <input
                                                type="text"
                                                value={userForm.profile.permanent_address}
                                                onChange={(e) =>
                                                    setUserForm({
                                                        ...userForm,
                                                        profile: {
                                                            ...userForm.profile,
                                                            permanent_address: e.target.value,
                                                        },
                                                    })
                                                }
                                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-slate-700">
                                                Guardian Full Name
                                            </label>
                                            <input
                                                type="text"
                                                value={userForm.profile.guardian_full_name}
                                                onChange={(e) =>
                                                    setUserForm({
                                                        ...userForm,
                                                        profile: {
                                                            ...userForm.profile,
                                                            guardian_full_name: e.target.value,
                                                        },
                                                    })
                                                }
                                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-slate-700">
                                                Guardian Relation
                                            </label>
                                            <input
                                                type="text"
                                                value={userForm.profile.guardian_relation}
                                                onChange={(e) =>
                                                    setUserForm({
                                                        ...userForm,
                                                        profile: {
                                                            ...userForm.profile,
                                                            guardian_relation: e.target.value,
                                                        },
                                                    })
                                                }
                                                placeholder="Mother, Father, Legal Guardian"
                                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                            />
                                        </div>
                                    </div>

                                    {/* Requirements Status */}
                                    <div className="space-y-3 border-t border-slate-200 pt-4">
                                        <div className="flex items-center justify-between">
                                            <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                                                Requirements Submitted
                                            </h5>
                                            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={userForm.profile.is_transferee}
                                                    onChange={(e) =>
                                                        setUserForm({
                                                            ...userForm,
                                                            profile: {
                                                                ...userForm.profile,
                                                                is_transferee: e.target.checked,
                                                            },
                                                        })
                                                    }
                                                />
                                                Transferee (requires TOR)
                                            </label>
                                        </div>

                                        <div className="grid gap-3 sm:grid-cols-2">
                                            {REQUIREMENT_FIELDS.filter(
                                                (item) => !item.transfereeOnly || userForm.profile.is_transferee,
                                            ).map((item) => (
                                                <div
                                                    key={item.key}
                                                    className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2"
                                                >
                                                    <span className="text-xs font-medium text-slate-700">
                                                        {item.label}
                                                    </span>
                                                    <select
                                                        value={userForm.profile[item.key]}
                                                        onChange={(e) =>
                                                            setUserForm({
                                                                ...userForm,
                                                                profile: {
                                                                    ...userForm.profile,
                                                                    [item.key]: e.target.value,
                                                                },
                                                            })
                                                        }
                                                        className="rounded border border-slate-300 px-2 py-1 text-xs"
                                                    >
                                                        <option value="submitted">Submitted</option>
                                                        <option value="not_submitted">Not Submitted</option>
                                                    </select>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="flex justify-end gap-2 pt-4 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => setUserModalOpen(false)}
                                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingUser}
                                    className="rounded-lg px-4 py-2 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
                                    style={{ backgroundColor: primaryColor }}
                                >
                                    {savingUser ? 'Saving...' : 'Save Account'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Institution Branding & Privacy Modal */}
            {instModalOpen && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="w-full max-w-2xl rounded-2xl bg-white shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white">
                            <h3 className="text-base font-semibold text-slate-900">
                                {editingInstId ? 'Configure Institution' : 'Add Institution'}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setInstModalOpen(false)}
                                className="text-sm text-slate-500 hover:text-slate-900 cursor-pointer"
                            >
                                Close
                            </button>
                        </div>

                        <form onSubmit={handleSaveInstitution} className="p-6 space-y-5">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-medium text-slate-700">
                                        Institution Name *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={instForm.name}
                                        onChange={(e) => setInstForm({ ...instForm, name: e.target.value })}
                                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-700">
                                        Short Name / Acronym
                                    </label>
                                    <input
                                        type="text"
                                        value={instForm.short_name}
                                        onChange={(e) => setInstForm({ ...instForm, short_name: e.target.value })}
                                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-700">
                                        Email Domain * (e.g. mdci.edu.ph)
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        disabled={!isSuperAdmin && Boolean(editingInstId)}
                                        value={instForm.email_domain}
                                        onChange={(e) =>
                                            setInstForm({ ...instForm, email_domain: e.target.value })
                                        }
                                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-medium text-slate-700">Logo URL</label>
                                    <input
                                        type="url"
                                        value={instForm.logo_url}
                                        onChange={(e) => setInstForm({ ...instForm, logo_url: e.target.value })}
                                        placeholder="https://example.edu.ph/logo.png"
                                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-medium text-slate-700">Tagline</label>
                                    <input
                                        type="text"
                                        value={instForm.tagline}
                                        onChange={(e) => setInstForm({ ...instForm, tagline: e.target.value })}
                                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    />
                                </div>
                            </div>

                            {/* Theme Colors */}
                            <div className="grid gap-4 sm:grid-cols-3 border-t border-slate-200 pt-4">
                                {[
                                    ['primary_color', 'Primary Color'],
                                    ['secondary_color', 'Secondary Color'],
                                    ['accent_color', 'Accent Color'],
                                ].map(([key, label]) => (
                                    <div key={key}>
                                        <label className="block text-xs font-medium text-slate-700">{label}</label>
                                        <div className="mt-1 flex items-center gap-2">
                                            <input
                                                type="color"
                                                value={instForm[key]}
                                                onChange={(e) =>
                                                    setInstForm({ ...instForm, [key]: e.target.value })
                                                }
                                                className="h-9 w-12 rounded border border-slate-300 p-0.5 cursor-pointer"
                                            />
                                            <input
                                                type="text"
                                                value={instForm[key]}
                                                onChange={(e) =>
                                                    setInstForm({ ...instForm, [key]: e.target.value })
                                                }
                                                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Privacy Policy */}
                            <div className="space-y-3 border-t border-slate-200 pt-4">
                                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                                    Data Privacy Policy
                                </h4>
                                <input
                                    type="text"
                                    value={instForm.privacy_policy_title}
                                    onChange={(e) =>
                                        setInstForm({ ...instForm, privacy_policy_title: e.target.value })
                                    }
                                    placeholder="Privacy notice title"
                                    className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                                <textarea
                                    rows={3}
                                    value={instForm.privacy_policy_summary}
                                    onChange={(e) =>
                                        setInstForm({ ...instForm, privacy_policy_summary: e.target.value })
                                    }
                                    placeholder="Explain how the institution handles student data..."
                                    className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                            </div>

                            {/* Allowed Visible Fields */}
                            <div className="space-y-3 border-t border-slate-200 pt-4">
                                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                                    Information Allowed to Show to Students
                                </h4>
                                <div className="grid gap-2 sm:grid-cols-2">
                                    {VISIBLE_FIELD_OPTIONS.map((opt) => (
                                        <label
                                            key={opt.key}
                                            className="flex items-center gap-2.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 cursor-pointer"
                                        >
                                            <input
                                                type="checkbox"
                                                checked={Boolean(instForm.visible_fields[opt.key])}
                                                onChange={(e) =>
                                                    setInstForm({
                                                        ...instForm,
                                                        visible_fields: {
                                                            ...instForm.visible_fields,
                                                            [opt.key]: e.target.checked,
                                                        },
                                                    })
                                                }
                                            />
                                            {opt.label}
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-4 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => setInstModalOpen(false)}
                                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingInst}
                                    className="rounded-lg px-4 py-2 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
                                    style={{ backgroundColor: instForm.primary_color || primaryColor }}
                                >
                                    {savingInst ? 'Saving...' : 'Save Institution'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
