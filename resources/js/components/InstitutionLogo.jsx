import React from 'react';

export function InstitutionLogo({ institution, size = 'md' }) {
    const dimensions = {
        sm: 'h-9 w-9 text-xs rounded-lg',
        md: 'h-12 w-12 text-sm rounded-xl',
        lg: 'h-16 w-16 text-lg rounded-2xl',
    }[size];

    const primaryColor = institution?.theme?.primary_color || '#1e3a8a';
    const initials = (
        institution?.short_name ||
        institution?.name?.slice(0, 2) ||
        'SP'
    ).toUpperCase();

    if (institution?.logo_url) {
        return (
            <div
                className={`${dimensions} shrink-0 overflow-hidden border border-slate-200 bg-white flex items-center justify-center`}
            >
                <img
                    src={institution.logo_url}
                    alt={`${institution.name} logo`}
                    className="h-full w-full object-contain p-1"
                />
            </div>
        );
    }

    return (
        <div
            className={`${dimensions} shrink-0 font-bold tracking-tight text-white flex items-center justify-center select-none`}
            style={{ backgroundColor: primaryColor }}
            aria-hidden="true"
        >
            {initials}
        </div>
    );
}
