<?php

namespace App\Enums;

enum UserRole: string
{
    case SuperAdmin = 'super_admin';
    case InstitutionAdmin = 'institution_admin';
    case Student = 'student';

    public function label(): string
    {
        return match ($this) {
            self::SuperAdmin => 'Super Admin',
            self::InstitutionAdmin => 'Institution Admin',
            self::Student => 'Student',
        };
    }
}
