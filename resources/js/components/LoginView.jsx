import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { applyInstitutionTheme, VISIBLE_FIELD_OPTIONS } from '../lib/theme';
import { InstitutionLogo } from './InstitutionLogo';

const DEMO_ACCOUNTS = [
    {
        label: 'MDCI Student (Regular)',
        email: 'juan.delacruz@mdci.edu.ph',
        password: 'password123',
        note: 'Full profile visibility',
    },
    {
        label: 'MDCI Student (Transferee)',
        email: 'elena.reyes@mdci.edu.ph',
        password: 'password123',
        note: 'Includes TOR requirement',
    },
    {
        label: 'SJTC Student (Restricted Privacy)',
        email: 'marco.villanueva@stjude.edu.ph',
        password: 'password123',
        note: 'Permanent address & guardian hidden',
    },
    {
        label: 'MDCI Registrar Admin',
        email: 'registrar@mdci.edu.ph',
        password: 'password123',
        note: 'Manage MDCI students & theme',
    },
    {
        label: 'Platform Super Admin',
        email: 'superadmin@studentprofile.app',
        password: 'password123',
        note: 'Manage all schools & users',
    },
];

export function LoginView({ onAuthenticated }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [resolved, setResolved] = useState(null);
    const [resolving, setResolving] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [showDemo, setShowDemo] = useState(false);

    // Preload institution branding when arriving from a QR code link (/?domain=mdci.edu.ph)
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const domainParam = params.get('domain');
        if (!domainParam) {
            applyInstitutionTheme(null);
            return;
        }

        let active = true;
        setResolving(true);
        api.resolveInstitution({ domain: domainParam })
            .then((result) => {
                if (!active) {
                    return;
                }
                setResolved(result);
                applyInstitutionTheme(result.institution);
            })
            .catch(() => {})
            .finally(() => {
                if (active) {
                    setResolving(false);
                }
            });

        return () => {
            active = false;
        };
    }, []);

    // Debounced email-domain resolution as the user types
    useEffect(() => {
        const trimmed = email.trim();
        if (!trimmed.includes('@')) {
            return undefined;
        }

        const domainPart = trimmed.split('@')[1] || '';
        if (!domainPart.includes('.')) {
            return undefined;
        }

        const timer = setTimeout(() => {
            setResolving(true);
            api.resolveInstitution({ email: trimmed })
                .then((result) => {
                    setResolved(result);
                    applyInstitutionTheme(result.institution);
                })
                .catch(() => {
                    setResolved(null);
                    applyInstitutionTheme(null);
                })
                .finally(() => setResolving(false));
        }, 280);

        return () => clearTimeout(timer);
    }, [email]);

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            const payload = await api.login(email.trim(), password);
            onAuthenticated(payload.token, payload.user);
        } catch (err) {
            setError(err.message || 'Unable to sign in.');
        } finally {
            setSubmitting(false);
        }
    }

    function fillDemo(account) {
        setEmail(account.email);
        setPassword(account.password);
        setError('');
    }

    const institution = resolved?.institution || null;
    const primaryColor = institution?.theme?.primary_color || '#1e3a8a';
    const secondaryColor = institution?.theme?.secondary_color || '#0f172a';
    const allowedFieldLabels = institution
        ? VISIBLE_FIELD_OPTIONS.filter((opt) => institution.visible_fields?.[opt.key])
        : [];
    const restrictedFieldLabels = institution
        ? VISIBLE_FIELD_OPTIONS.filter((opt) => !institution.visible_fields?.[opt.key])
        : [];

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
            {/* Institution Branding & Data Privacy Context Panel */}
            <aside
                className="lg:w-5/12 xl:w-1/2 p-8 sm:p-12 text-white flex flex-col justify-between transition-colors duration-300"
                style={{ backgroundColor: secondaryColor }}
            >
                <div className="max-w-lg">
                    <div className="flex items-center gap-4">
                        <InstitutionLogo institution={institution} size="lg" />
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                                {institution ? institution.name : 'Student Profile Portal'}
                            </h1>
                            <p className="mt-1 text-sm text-slate-300">
                                {institution
                                    ? institution.tagline || `Official portal for @${institution.email_domain}`
                                    : 'Enter your institutional email to load your school identity and privacy policy.'}
                            </p>
                        </div>
                    </div>

                    {institution ? (
                        <div className="mt-10 space-y-6">
                            <div className="rounded-xl bg-white/10 p-5 border border-white/15">
                                <h2 className="text-sm font-semibold text-white">
                                    {institution.privacy?.title || 'Data Privacy Notice'}
                                </h2>
                                <p className="mt-2 text-sm leading-relaxed text-slate-200">
                                    {institution.privacy?.summary ||
                                        'Your student records are handled under your institution data privacy policy.'}
                                </p>
                                {institution.privacy?.url && (
                                    <a
                                        href={institution.privacy.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-3 inline-block text-xs font-medium underline text-white/90 hover:text-white"
                                    >
                                        Read full institutional privacy policy
                                    </a>
                                )}
                            </div>

                            <div>
                                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                                    Information permitted for student display
                                </h3>
                                <div className="mt-3 flex flex-wrap gap-2">
                                    {allowedFieldLabels.map((item) => (
                                        <span
                                            key={item.key}
                                            className="inline-flex items-center rounded-md bg-white/10 px-2.5 py-1 text-xs font-medium text-white"
                                        >
                                            {item.label}
                                        </span>
                                    ))}
                                </div>
                                {restrictedFieldLabels.length > 0 && (
                                    <p className="mt-3 text-xs text-slate-300">
                                        Hidden by school policy:{' '}
                                        {restrictedFieldLabels.map((item) => item.label).join(', ')}.
                                    </p>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="mt-10 space-y-4 text-sm text-slate-300 leading-relaxed">
                            <p>
                                This platform adapts automatically to your school. Typing your email domain
                                (such as <span className="font-mono text-white">@mdci.edu.ph</span> or{' '}
                                <span className="font-mono text-white">@stjude.edu.ph</span>) loads the
                                institution theme, emblem, privacy policy, and approved student fields.
                            </p>
                            {resolved && !resolved.matched && resolved.domain && (
                                <div className="rounded-lg bg-amber-500/15 border border-amber-400/30 px-4 py-3 text-amber-100 text-xs">
                                    {resolved.message}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="mt-10 pt-6 border-t border-white/10 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2">
                    <span>Multi-Institution Student Profile System</span>
                    {institution?.app_links?.qr_url && (
                        <a
                            href={institution.app_links.qr_url}
                            className="text-slate-200 underline hover:text-white"
                        >
                            Mobile QR Link
                        </a>
                    )}
                </div>
            </aside>

            {/* Sign-In Form Panel */}
            <main className="flex-1 flex items-center justify-center p-6 sm:p-12">
                <div className="w-full max-w-md">
                    <div className="mb-8">
                        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                            Sign in to your account
                        </h2>
                        <p className="mt-2 text-sm text-slate-600">
                            Use the email address issued by your institution or administrator.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                                Institutional Email
                            </label>
                            <input
                                id="email"
                                type="email"
                                required
                                autoComplete="email"
                                placeholder="name@mdci.edu.ph"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-offset-1"
                                style={{ '--tw-ring-color': primaryColor }}
                            />
                            <div className="mt-1.5 min-h-5 text-xs text-slate-500">
                                {resolving
                                    ? 'Checking institutional email domain...'
                                    : institution
                                      ? `Matched institution: ${institution.name}`
                                      : 'School branding updates automatically once a registered domain is entered.'}
                            </div>
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                                Password
                            </label>
                            <input
                                id="password"
                                type="password"
                                required
                                autoComplete="current-password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-offset-1"
                                style={{ '--tw-ring-color': primaryColor }}
                            />
                        </div>

                        {error && (
                            <div
                                role="alert"
                                className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
                            >
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-opacity disabled:opacity-60 cursor-pointer"
                            style={{ backgroundColor: primaryColor }}
                        >
                            {submitting ? 'Signing in...' : 'Sign in'}
                        </button>
                    </form>

                    {/* Progressive Disclosure: Demo Accounts */}
                    <div className="mt-8 border-t border-slate-200 pt-6">
                        <button
                            type="button"
                            onClick={() => setShowDemo((prev) => !prev)}
                            className="text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                        >
                            {showDemo ? 'Hide demo credentials' : 'Use seeded demo accounts for testing'}
                        </button>

                        {showDemo && (
                            <div className="mt-3 space-y-2">
                                {DEMO_ACCOUNTS.map((acc) => (
                                    <button
                                        key={acc.email}
                                        type="button"
                                        onClick={() => fillDemo(acc)}
                                        className="w-full text-left rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 hover:border-slate-300 hover:bg-slate-50 transition-colors cursor-pointer"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-semibold text-slate-800">{acc.label}</span>
                                            <span className="text-[11px] text-slate-500">{acc.note}</span>
                                        </div>
                                        <div className="mt-0.5 font-mono text-xs text-slate-600">{acc.email}</div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
