<?php

namespace Database\Factories;

use App\Enums\RequirementStatus;
use App\Models\Institution;
use App\Models\StudentProfile;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<StudentProfile>
 */
class StudentProfileFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $isTransferee = fake()->boolean(25);

        return [
            'user_id' => User::factory(),
            'institution_id' => Institution::factory(),
            'student_number' => date('Y').'-'.fake()->numerify('#####'),
            'first_name' => fake()->firstName(),
            'middle_name' => fake()->lastName(),
            'last_name' => fake()->lastName(),
            'suffix' => fake()->optional(0.15)->randomElement(['Jr.', 'Sr.', 'II', 'III']),
            'current_address' => fake()->address(),
            'permanent_address' => fake()->address(),
            'guardian_full_name' => fake()->name(),
            'guardian_relation' => fake()->randomElement(['Mother', 'Father', 'Aunt', 'Uncle', 'Legal Guardian']),
            'is_transferee' => $isTransferee,
            'req_good_moral' => fake()->randomElement([RequirementStatus::Submitted, RequirementStatus::NotSubmitted]),
            'req_report_card' => fake()->randomElement([RequirementStatus::Submitted, RequirementStatus::NotSubmitted]),
            'req_form_137' => fake()->randomElement([RequirementStatus::Submitted, RequirementStatus::NotSubmitted]),
            'req_birth_cert' => fake()->randomElement([RequirementStatus::Submitted, RequirementStatus::NotSubmitted]),
            'req_admission_slip' => fake()->randomElement([RequirementStatus::Submitted, RequirementStatus::NotSubmitted]),
            'req_tor' => $isTransferee
                ? fake()->randomElement([RequirementStatus::Submitted, RequirementStatus::NotSubmitted])
                : RequirementStatus::NotSubmitted,
            'course' => fake()->randomElement([
                'BS Computer Science',
                'BS Information Technology',
                'BS Accountancy',
                'BS Nursing',
                'BS Business Administration',
            ]),
            'birthdate' => fake()->dateTimeBetween('-24 years', '-17 years')->format('Y-m-d'),
            'contact_email' => fake()->safeEmail(),
            'contact_phone' => '+63 9'.fake()->numerify('## ### ####'),
        ];
    }
}
