import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { VISIBLE_FIELD_OPTIONS } from '../lib/theme';
import { InstitutionLogo } from './InstitutionLogo';

function DetailRow({ label, value }) {
    return (
        <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
            <dt className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</dt>
            <dd className="mt-1 text-sm text-slate-900 sm:col-span-2 sm:mt-0">
                {value || <span className="text-slate-400">Not provided</span>}
            </dd>
        </div>
    );
}

export function StudentProfileView({ user, onLogout }) {
    const [profile, setProfile] = useState(user?.student_profile || null);
    const [institution, setInstitution] = useState(user?.institution || null);
    const [loading, setLoading] = useState(!user?.student_profile);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;
        api.getStudentProfile()
            .then((data) => {
                if (!active) {
                    return;
                }
                setProfile(data.profile);
                if (data.institution) {
                    setInstitution(data.institution);
                }
            })
            .catch((err) => {
                if (active) {
                    setError(err.message || 'Unable to load student profile.');
                }
            })
            .finally(() => {
                if (active) {
                    setLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, []);

    const primaryColor = institution?.theme?.primary_color || '#1e3a8a';
    const secondaryColor = institution?.theme?.secondary_color || '#0f172a';
    const visible = profile?.visible_fields || institution?.visible_fields || {};

    const hiddenSections = VISIBLE_FIELD_OPTIONS.filter((item) => visible[item.key] === false).map(
        (item) => item.label,
    );

    const submittedCount = profile?.requirements_summary?.submitted ?? 0;
    const totalReqCount = profile?.requirements_summary?.total ?? 0;
    const progressPercent = totalReqCount > 0 ? Math.round((submittedCount / totalReqCount) * 100) : 0;

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Institution Branded Top Bar */}
            <header
                className="text-white transition-colors"
                style={{ backgroundColor: secondaryColor }}
            >
                <div className="mx-auto max-w-4xl px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                        <InstitutionLogo institution={institution} size="sm" />
                        <div className="min-w-0">
                            <p className="text-sm font-semibold truncate">
                                {institution?.name || 'Student Profile'}
                            </p>
                            <p className="text-xs text-slate-300 truncate">{user?.email}</p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onLogout}
                        className="rounded-lg border border-white/20 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                    >
                        Sign out
                    </button>
                </div>
            </header>

            <main className="mx-auto max-w-4xl px-4 sm:px-6 py-8 space-y-8">
                {loading && (
                    <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                        Loading student profile...
                    </div>
                )}

                {error && !loading && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {profile && !loading && (
                    <>
                        {/* Student Identity Banner */}
                        <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                            <div
                                className="px-6 py-6 text-white"
                                style={{ backgroundColor: primaryColor }}
                            >
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div>
                                        <h1 className="text-2xl font-semibold tracking-tight">
                                            {profile.full_name}
                                        </h1>
                                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/90">
                                            {profile.student_number && (
                                                <span className="font-mono">ID: {profile.student_number}</span>
                                            )}
                                            {visible.course && profile.course && <span>{profile.course}</span>}
                                        </div>
                                    </div>
                                    <span className="inline-flex items-center rounded-md bg-white/15 px-2.5 py-1 text-xs font-medium text-white">
                                        {profile.is_transferee ? 'Transferee Student' : 'Regular Student'}
                                    </span>
                                </div>
                            </div>

                            <div className="px-6 py-2 divide-y divide-slate-100">
                                <DetailRow label="First Name" value={profile.first_name} />
                                {visible.middle_name && (
                                    <DetailRow label="Middle Name" value={profile.middle_name} />
                                )}
                                <DetailRow label="Last Name" value={profile.last_name} />
                                {visible.suffix && <DetailRow label="Suffix" value={profile.suffix} />}
                                {visible.course && <DetailRow label="Course" value={profile.course} />}
                                {visible.birthdate && (
                                    <DetailRow label="Birthdate" value={profile.birthdate} />
                                )}
                            </div>
                        </section>

                        {/* Contact, Address & Guardian Grid */}
                        <div className="grid gap-8 md:grid-cols-2">
                            {visible.contact_info && (
                                <section className="space-y-3">
                                    <h2 className="text-sm font-semibold text-slate-900">
                                        Contact Information
                                    </h2>
                                    <div className="rounded-xl border border-slate-200 bg-white px-5 py-2 divide-y divide-slate-100">
                                        <DetailRow label="Email" value={profile.contact_email || user?.email} />
                                        <DetailRow label="Phone Number" value={profile.contact_phone} />
                                    </div>
                                </section>
                            )}

                            {visible.guardian && (
                                <section className="space-y-3">
                                    <h2 className="text-sm font-semibold text-slate-900">
                                        Guardian Details
                                    </h2>
                                    <div className="rounded-xl border border-slate-200 bg-white px-5 py-2 divide-y divide-slate-100">
                                        <DetailRow label="Full Name" value={profile.guardian_full_name} />
                                        <DetailRow label="Relation" value={profile.guardian_relation} />
                                    </div>
                                </section>
                            )}

                            {(visible.current_address || visible.permanent_address) && (
                                <section className="space-y-3 md:col-span-2">
                                    <h2 className="text-sm font-semibold text-slate-900">Addresses</h2>
                                    <div className="rounded-xl border border-slate-200 bg-white px-5 py-2 divide-y divide-slate-100">
                                        {visible.current_address && (
                                            <DetailRow
                                                label="Current Address"
                                                value={profile.current_address}
                                            />
                                        )}
                                        {visible.permanent_address && (
                                            <DetailRow
                                                label="Permanent Address"
                                                value={profile.permanent_address}
                                            />
                                        )}
                                    </div>
                                </section>
                            )}
                        </div>

                        {/* Requirements Checklist */}
                        {visible.requirements && Array.isArray(profile.requirements) && (
                            <section className="space-y-4">
                                <div className="flex flex-wrap items-end justify-between gap-2">
                                    <div>
                                        <h2 className="text-sm font-semibold text-slate-900">
                                            Requirements Submitted
                                        </h2>
                                        <p className="text-xs text-slate-500">
                                            {submittedCount} of {totalReqCount} required documents verified as submitted
                                        </p>
                                    </div>
                                    <span className="text-xs font-semibold text-slate-700">
                                        {progressPercent}% complete
                                    </span>
                                </div>

                                <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                                    <div
                                        className="h-full rounded-full transition-all duration-300"
                                        style={{
                                            width: `${progressPercent}%`,
                                            backgroundColor: primaryColor,
                                        }}
                                    />
                                </div>

                                <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
                                    {profile.requirements.map((item) => {
                                        const isSubmitted = item.status === 'submitted';
                                        return (
                                            <div
                                                key={item.key}
                                                className="px-5 py-3.5 flex items-center justify-between gap-4"
                                            >
                                                <div>
                                                    <p className="text-sm font-medium text-slate-900">
                                                        {item.label}
                                                    </p>
                                                    {item.transferee_only && (
                                                        <p className="text-xs text-slate-500">
                                                            Required for transferee students
                                                        </p>
                                                    )}
                                                </div>
                                                <span
                                                    className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold ${
                                                        isSubmitted
                                                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                                                    }`}
                                                >
                                                    {isSubmitted ? 'Submitted' : 'Not Submitted'}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>
                        )}

                        {/* Institutional Data Privacy Notice */}
                        {institution && (
                            <section className="rounded-xl border border-slate-200 bg-slate-100/80 p-5 space-y-2">
                                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                                    {institution.privacy?.title || 'Data Privacy Notice'}
                                </h2>
                                <p className="text-xs leading-relaxed text-slate-600">
                                    {institution.privacy?.summary}
                                </p>
                                {hiddenSections.length > 0 && (
                                    <p className="text-xs text-slate-500">
                                        Fields restricted from student view by {institution.short_name || institution.name}:{' '}
                                        {hiddenSections.join(', ')}.
                                    </p>
                                )}
                            </section>
                        )}
                    </>
                )}
            </main>
        </div>
    );
}
