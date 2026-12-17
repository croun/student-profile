<?php

namespace App\Enums;

enum RequirementStatus: string
{
    case Submitted = 'submitted';
    case NotSubmitted = 'not_submitted';

    public function label(): string
    {
        return match ($this) {
            self::Submitted => 'Submitted',
            self::NotSubmitted => 'Not Submitted',
        };
    }
}
