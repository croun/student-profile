<?php

namespace App\Http\Requests\Api\V1;

use App\Enums\RequirementStatus;
use App\Enums\UserRole;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();

        if ($user === null) {
            return false;
        }

        return $user->isSuperAdmin() || $user->isInstitutionAdmin();
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $actor = $this->user();
        $allowedRoles = $actor?->isSuperAdmin()
            ? [UserRole::SuperAdmin->value, UserRole::InstitutionAdmin->value, UserRole::Student->value]
            : [UserRole::Student->value];

        $role = $this->input('role', UserRole::Student->value);
        $isStudent = $role === UserRole::Student->value;
        $reqRule = ['sometimes', Rule::enum(RequirementStatus::class)];

        return [
            'role' => ['required', 'string', Rule::in($allowedRoles)],
            'institution_id' => [
                Rule::requiredIf(fn (): bool => $role !== UserRole::SuperAdmin->value && ($actor?->isSuperAdmin() ?? false)),
                'nullable',
                'integer',
                'exists:institutions,id',
            ],
            'name' => [Rule::requiredIf(! $isStudent), 'nullable', 'string', 'max:180'],
            'email' => ['required', 'string', 'email', 'max:180', Rule::unique('users', 'email')],
            'password' => ['required', 'string', 'min:8', 'max:100'],
            'is_active' => ['sometimes', 'boolean'],
            'profile' => [Rule::requiredIf($isStudent), 'nullable', 'array'],
            'profile.student_number' => ['nullable', 'string', 'max:64'],
            'profile.first_name' => [Rule::requiredIf($isStudent), 'nullable', 'string', 'max:100'],
            'profile.middle_name' => ['nullable', 'string', 'max:100'],
            'profile.last_name' => [Rule::requiredIf($isStudent), 'nullable', 'string', 'max:100'],
            'profile.suffix' => ['nullable', 'string', 'max:24'],
            'profile.current_address' => ['nullable', 'string', 'max:500'],
            'profile.permanent_address' => ['nullable', 'string', 'max:500'],
            'profile.guardian_full_name' => ['nullable', 'string', 'max:180'],
            'profile.guardian_relation' => ['nullable', 'string', 'max:64'],
            'profile.is_transferee' => ['sometimes', 'boolean'],
            'profile.req_good_moral' => $reqRule,
            'profile.req_report_card' => $reqRule,
            'profile.req_form_137' => $reqRule,
            'profile.req_birth_cert' => $reqRule,
            'profile.req_admission_slip' => $reqRule,
            'profile.req_tor' => $reqRule,
            'profile.course' => ['nullable', 'string', 'max:160'],
            'profile.birthdate' => ['nullable', 'date', 'before:today'],
            'profile.contact_email' => ['nullable', 'email', 'max:180'],
            'profile.contact_phone' => ['nullable', 'string', 'max:40'],
        ];
    }
}
