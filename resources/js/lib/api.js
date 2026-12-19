const TOKEN_STORAGE_KEY = 'student_profile_token';
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/+$/, '');

export function getApiBaseUrl() {
    return API_BASE_URL;
}

export function getStoredToken() {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token) {
    if (token) {
        window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
        window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
}

async function request(path, options = {}) {
    const token = getStoredToken();
    const headers = {
        Accept: 'application/json',
        ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
    };

    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        const firstValidationError = data?.errors
            ? Object.values(data.errors).flat()[0]
            : null;
        const error = new Error(firstValidationError || data?.message || 'Request failed.');
        error.status = response.status;
        error.errors = data?.errors || {};
        throw error;
    }

    return data;
}

export const api = {
    resolveInstitution({ email = '', domain = '' }) {
        const params = new URLSearchParams();
        if (email) {
            params.set('email', email);
        } else if (domain) {
            params.set('domain', domain);
        }
        return request(`/institutions/resolve?${params.toString()}`);
    },

    getPublicInstitutions() {
        return request('/institutions/public');
    },

    login(email, password, deviceName = 'web-portal') {
        return request('/auth/login', {
            method: 'POST',
            body: { email, password, device_name: deviceName },
        });
    },

    me() {
        return request('/auth/me');
    },

    logout() {
        return request('/auth/logout', { method: 'POST' });
    },

    getStudentProfile() {
        return request('/profile');
    },

    getInstitutions() {
        return request('/institutions');
    },

    createInstitution(payload) {
        return request('/institutions', {
            method: 'POST',
            body: payload,
        });
    },

    updateInstitution(id, payload) {
        return request(`/institutions/${id}`, {
            method: 'PATCH',
            body: payload,
        });
    },

    deleteInstitution(id) {
        return request(`/institutions/${id}`, {
            method: 'DELETE',
        });
    },

    getUsers(filters = {}) {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                params.set(key, String(value));
            }
        });
        const suffix = params.toString() ? `?${params.toString()}` : '';
        return request(`/users${suffix}`);
    },

    createUser(payload) {
        return request('/users', {
            method: 'POST',
            body: payload,
        });
    },

    updateUser(id, payload) {
        return request(`/users/${id}`, {
            method: 'PATCH',
            body: payload,
        });
    },

    deleteUser(id) {
        return request(`/users/${id}`, {
            method: 'DELETE',
        });
    },
};
