<?php

namespace App\Http\Requests\Api\V1;

use App\Enums\RequirementStatus;
use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        $actor = $this->user();
        /** @var User|null $target */
        $target = $this->route('user');

        if ($actor === null || $target === null) {
            return false;
        }

        if ($actor->isSuperAdmin()) {
            return true;
        }

        return $actor->isInstitutionAdmin()
            && $target->isStudent()
            && $target->institution_id === $actor->institution_id;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        /** @var User $target */
        $target = $this->route('user');
        $actor = $this->user();
        $reqRule = ['sometimes', Rule::enum(RequirementStatus::class)];

        return [
            'role' => [
                'sometimes',
                'string',
                Rule::in($actor?->isSuperAdmin()
                    ? [UserRole::SuperAdmin->value, UserRole::InstitutionAdmin->value, UserRole::Student->value]
                    : [UserRole::Student->value]),
            ],
            'institution_id' => ['sometimes', 'nullable', 'integer', 'exists:institutions,id'],
            'name' => ['sometimes', 'string', 'max:180'],
            'email' => ['sometimes', 'string', 'email', 'max:180', Rule::unique('users', 'email')->ignore($target->id)],
            'password' => ['nullable', 'string', 'min:8', 'max:100'],
            'is_active' => ['sometimes', 'boolean'],
            'profile' => ['sometimes', 'array'],
            'profile.student_number' => ['nullable', 'string', 'max:64'],
            'profile.first_name' => ['sometimes', 'string', 'max:100'],
            'profile.middle_name' => ['nullable', 'string', 'max:100'],
            'profile.last_name' => ['sometimes', 'string', 'max:100'],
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
