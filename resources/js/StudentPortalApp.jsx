import React, { useEffect, useState } from 'react';
import { api, getStoredToken, setStoredToken } from './lib/api';
import { applyInstitutionTheme } from './lib/theme';
import { AdminDashboard } from './components/AdminDashboard';
import { LoginView } from './components/LoginView';
import { StudentProfileView } from './components/StudentProfileView';

export function StudentPortalApp() {
    const [user, setUser] = useState(null);
    const [bootstrapping, setBootstrapping] = useState(true);

    async function fetchCurrentUser() {
        const token = getStoredToken();
        if (!token) {
            setUser(null);
            applyInstitutionTheme(null);
            setBootstrapping(false);
            return;
        }

        try {
            const payload = await api.me();
            setUser(payload.user);
            applyInstitutionTheme(payload.user?.institution || null);
        } catch {
            setStoredToken(null);
            setUser(null);
            applyInstitutionTheme(null);
        } finally {
            setBootstrapping(false);
        }
    }

    useEffect(() => {
        fetchCurrentUser();
    }, []);

    function handleAuthenticated(token, authenticatedUser) {
        setStoredToken(token);
        setUser(authenticatedUser);
        applyInstitutionTheme(authenticatedUser?.institution || null);
    }

    async function handleLogout() {
        try {
            await api.logout();
        } catch {
            // Token may already be invalidated; clear local session regardless.
        }
        setStoredToken(null);
        setUser(null);
        applyInstitutionTheme(null);
    }

    if (bootstrapping) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
                Loading Student Profile Portal...
            </div>
        );
    }

    if (!user) {
        return <LoginView onAuthenticated={handleAuthenticated} />;
    }

    if (user.role === 'student') {
        return <StudentProfileView user={user} onLogout={handleLogout} />;
    }

    return (
        <AdminDashboard
            user={user}
            onLogout={handleLogout}
            onRefreshUser={fetchCurrentUser}
        />
    );
}
