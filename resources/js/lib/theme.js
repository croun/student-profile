export const DEFAULT_THEME = {
    primary_color: '#1e3a8a',
    secondary_color: '#0f172a',
    accent_color: '#2563eb',
};

export const VISIBLE_FIELD_OPTIONS = [
    { key: 'middle_name', label: 'Middle Name' },
    { key: 'suffix', label: 'Suffix' },
    { key: 'course', label: 'Course / Program' },
    { key: 'birthdate', label: 'Birthdate' },
    { key: 'contact_info', label: 'Contact Info (Email & Phone)' },
    { key: 'current_address', label: 'Current Address' },
    { key: 'permanent_address', label: 'Permanent Address' },
    { key: 'guardian', label: 'Guardian Name & Relation' },
    { key: 'requirements', label: 'Submitted Requirements' },
];

export const DEFAULT_VISIBLE_FIELDS = VISIBLE_FIELD_OPTIONS.reduce((acc, item) => {
    acc[item.key] = true;
    return acc;
}, {});

export function applyInstitutionTheme(institution) {
    const theme = institution?.theme || DEFAULT_THEME;
    const root = document.documentElement;
    root.style.setProperty('--brand-primary', theme.primary_color || DEFAULT_THEME.primary_color);
    root.style.setProperty('--brand-secondary', theme.secondary_color || DEFAULT_THEME.secondary_color);
    root.style.setProperty('--brand-accent', theme.accent_color || DEFAULT_THEME.accent_color);
}
