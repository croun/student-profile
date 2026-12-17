<?php

namespace App\Http\Requests\Api\V1;

use App\Models\Institution;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateInstitutionRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        /** @var Institution|null $institution */
        $institution = $this->route('institution');

        if ($user === null || $institution === null) {
            return false;
        }

        if ($user->isSuperAdmin()) {
            return true;
        }

        return $user->isInstitutionAdmin() && $user->institution_id === $institution->id;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('email_domain') && is_string($this->input('email_domain'))) {
            $this->merge([
                'email_domain' => strtolower(trim($this->input('email_domain'))),
            ]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        /** @var Institution $institution */
        $institution = $this->route('institution');

        $visibleFieldRules = [
            'visible_fields' => ['sometimes', 'array'],
        ];

        foreach (array_keys(Institution::DEFAULT_VISIBLE_FIELDS) as $field) {
            $visibleFieldRules["visible_fields.{$field}"] = ['sometimes', 'boolean'];
        }

        return array_merge([
            'name' => ['sometimes', 'string', 'max:180'],
            'short_name' => ['nullable', 'string', 'max:32'],
            'slug' => [
                'sometimes',
                'string',
                'max:100',
                'alpha_dash',
                Rule::unique('institutions', 'slug')->ignore($institution->id),
            ],
            'email_domain' => [
                'sometimes',
                'string',
                'max:120',
                'regex:/^[a-z0-9.-]+\.[a-z]{2,}$/i',
                Rule::unique('institutions', 'email_domain')->ignore($institution->id),
            ],
            'logo_url' => ['nullable', 'url', 'max:500'],
            'primary_color' => ['sometimes', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'secondary_color' => ['sometimes', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'accent_color' => ['sometimes', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'tagline' => ['nullable', 'string', 'max:200'],
            'privacy_policy_title' => ['nullable', 'string', 'max:160'],
            'privacy_policy_summary' => ['nullable', 'string', 'max:2000'],
            'privacy_policy_url' => ['nullable', 'url', 'max:500'],
            'play_store_url' => ['nullable', 'url', 'max:500'],
            'deep_link_scheme' => ['nullable', 'string', 'max:255'],
            'is_active' => ['sometimes', 'boolean'],
        ], $visibleFieldRules);
    }
}
