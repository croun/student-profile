<?php

namespace Database\Factories;

use App\Models\Institution;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Institution>
 */
class InstitutionFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->unique()->company().' Institute';
        $short = strtoupper(Str::substr(preg_replace('/[^A-Za-z]/', '', $name), 0, 4));

        return [
            'name' => $name,
            'short_name' => $short,
            'slug' => Str::slug($name).'-'.fake()->unique()->numberBetween(10, 999),
            'email_domain' => strtolower($short).fake()->unique()->numberBetween(1, 99).'.edu.ph',
            'logo_url' => null,
            'primary_color' => '#1e3a8a',
            'secondary_color' => '#0f172a',
            'accent_color' => '#2563eb',
            'tagline' => 'Student Records and Verification Portal',
            'privacy_policy_title' => 'Institutional Data Privacy Notice',
            'privacy_policy_summary' => 'Student records displayed in this portal are governed by the Data Privacy Act of 2012 (RA 10173) and institutional confidentiality policies.',
            'privacy_policy_url' => null,
            'visible_fields' => Institution::DEFAULT_VISIBLE_FIELDS,
            'play_store_url' => 'https://play.google.com/store/apps/details?id=com.studentprofile.app',
            'deep_link_scheme' => 'studentprofile://open',
            'is_active' => true,
        ];
    }
}
