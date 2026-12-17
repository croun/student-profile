<?php

namespace Database\Seeders;

use App\Enums\RequirementStatus;
use App\Enums\UserRole;
use App\Models\Institution;
use App\Models\StudentProfile;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database with realistic multi-institution demo data.
     */
    public function run(): void
    {
        $mdci = Institution::query()->updateOrCreate(
            ['email_domain' => 'mdci.edu.ph'],
            [
                'name' => 'Mater Dei College, Inc.',
                'short_name' => 'MDCI',
                'slug' => 'mdci',
                'logo_url' => null,
                'primary_color' => '#1e3a8a',
                'secondary_color' => '#0f172a',
                'accent_color' => '#ca8a04',
                'tagline' => 'Academic Excellence and Christian Formation',
                'privacy_policy_title' => 'MDCI Student Data Privacy Notice',
                'privacy_policy_summary' => 'Mater Dei College, Inc. processes student profile and enrollment records strictly under RA 10173 (Data Privacy Act of 2012) for academic verification and registrar services.',
                'privacy_policy_url' => 'https://mdci.edu.ph/privacy',
                'visible_fields' => [
                    'middle_name' => true,
                    'suffix' => true,
                    'current_address' => true,
                    'permanent_address' => true,
                    'guardian' => true,
                    'requirements' => true,
                    'course' => true,
                    'birthdate' => true,
                    'contact_info' => true,
                ],
                'play_store_url' => 'https://play.google.com/store/apps/details?id=ph.edu.mdci.studentprofile',
                'deep_link_scheme' => 'studentprofile://institution/mdci',
                'is_active' => true,
            ]
        );

        $sjci = Institution::query()->updateOrCreate(
            ['email_domain' => 'stjude.edu.ph'],
            [
                'name' => 'St. Jude Technological College',
                'short_name' => 'SJTC',
                'slug' => 'st-jude',
                'logo_url' => null,
                'primary_color' => '#065f46',
                'secondary_color' => '#064e3b',
                'accent_color' => '#0d9488',
                'tagline' => 'Innovation, Integrity, and Service',
                'privacy_policy_title' => 'SJTC Restricted Profile Disclosure Policy',
                'privacy_policy_summary' => 'In accordance with SJTC privacy rules, permanent home addresses and guardian details are masked from mobile student profile views and remain registrar-only.',
                'privacy_policy_url' => 'https://stjude.edu.ph/data-privacy',
                'visible_fields' => [
                    'middle_name' => true,
                    'suffix' => true,
                    'current_address' => true,
                    'permanent_address' => false,
                    'guardian' => false,
                    'requirements' => true,
                    'course' => true,
                    'birthdate' => true,
                    'contact_info' => true,
                ],
                'play_store_url' => 'https://play.google.com/store/apps/details?id=ph.edu.stjude.studentprofile',
                'deep_link_scheme' => 'studentprofile://institution/st-jude',
                'is_active' => true,
            ]
        );

        User::query()->updateOrCreate(
            ['email' => 'superadmin@studentprofile.app'],
            [
                'name' => 'Platform Super Admin',
                'password' => 'password123',
                'role' => UserRole::SuperAdmin,
                'institution_id' => null,
                'is_active' => true,
                'email_verified_at' => now(),
            ]
        );

        User::query()->updateOrCreate(
            ['email' => 'registrar@mdci.edu.ph'],
            [
                'name' => 'MDCI Registrar Admin',
                'password' => 'password123',
                'role' => UserRole::InstitutionAdmin,
                'institution_id' => $mdci->id,
                'is_active' => true,
                'email_verified_at' => now(),
            ]
        );

        User::query()->updateOrCreate(
            ['email' => 'registrar@stjude.edu.ph'],
            [
                'name' => 'SJTC Registrar Admin',
                'password' => 'password123',
                'role' => UserRole::InstitutionAdmin,
                'institution_id' => $sjci->id,
                'is_active' => true,
                'email_verified_at' => now(),
            ]
        );

        $mdciStudent = User::query()->updateOrCreate(
            ['email' => 'juan.delacruz@mdci.edu.ph'],
            [
                'name' => 'Juan Santos Dela Cruz Jr.',
                'password' => 'password123',
                'role' => UserRole::Student,
                'institution_id' => $mdci->id,
                'is_active' => true,
                'email_verified_at' => now(),
            ]
        );

        StudentProfile::query()->updateOrCreate(
            ['user_id' => $mdciStudent->id],
            [
                'institution_id' => $mdci->id,
                'student_number' => '2026-00142',
                'first_name' => 'Juan',
                'middle_name' => 'Santos',
                'last_name' => 'Dela Cruz',
                'suffix' => 'Jr.',
                'current_address' => 'Purok 3, Cabulijan, Tubigon, Bohol',
                'permanent_address' => 'Brgy. Centro, Tubigon, Bohol',
                'guardian_full_name' => 'Maria Santos Dela Cruz',
                'guardian_relation' => 'Mother',
                'is_transferee' => false,
                'req_good_moral' => RequirementStatus::Submitted,
                'req_report_card' => RequirementStatus::Submitted,
                'req_form_137' => RequirementStatus::NotSubmitted,
                'req_birth_cert' => RequirementStatus::Submitted,
                'req_admission_slip' => RequirementStatus::Submitted,
                'req_tor' => RequirementStatus::NotSubmitted,
                'course' => 'BS Information Technology',
                'birthdate' => '2005-06-14',
                'contact_email' => 'juan.delacruz@mdci.edu.ph',
                'contact_phone' => '+63 917 442 8891',
            ]
        );

        $mdciTransferee = User::query()->updateOrCreate(
            ['email' => 'elena.reyes@mdci.edu.ph'],
            [
                'name' => 'Elena Bautista Reyes',
                'password' => 'password123',
                'role' => UserRole::Student,
                'institution_id' => $mdci->id,
                'is_active' => true,
                'email_verified_at' => now(),
            ]
        );

        StudentProfile::query()->updateOrCreate(
            ['user_id' => $mdciTransferee->id],
            [
                'institution_id' => $mdci->id,
                'student_number' => '2026-00219',
                'first_name' => 'Elena',
                'middle_name' => 'Bautista',
                'last_name' => 'Reyes',
                'suffix' => null,
                'current_address' => 'Pooc Occidental, Tubigon, Bohol',
                'permanent_address' => 'Tagbilaran City, Bohol',
                'guardian_full_name' => 'Roberto Reyes',
                'guardian_relation' => 'Father',
                'is_transferee' => true,
                'req_good_moral' => RequirementStatus::Submitted,
                'req_report_card' => RequirementStatus::Submitted,
                'req_form_137' => RequirementStatus::Submitted,
                'req_birth_cert' => RequirementStatus::Submitted,
                'req_admission_slip' => RequirementStatus::Submitted,
                'req_tor' => RequirementStatus::NotSubmitted,
                'course' => 'BS Computer Science',
                'birthdate' => '2004-02-28',
                'contact_email' => 'elena.reyes@mdci.edu.ph',
                'contact_phone' => '+63 928 519 0421',
            ]
        );

        $sjciStudent = User::query()->updateOrCreate(
            ['email' => 'marco.villanueva@stjude.edu.ph'],
            [
                'name' => 'Marco Lim Villanueva',
                'password' => 'password123',
                'role' => UserRole::Student,
                'institution_id' => $sjci->id,
                'is_active' => true,
                'email_verified_at' => now(),
            ]
        );

        StudentProfile::query()->updateOrCreate(
            ['user_id' => $sjciStudent->id],
            [
                'institution_id' => $sjci->id,
                'student_number' => 'SJ-2026-0891',
                'first_name' => 'Marco',
                'middle_name' => 'Lim',
                'last_name' => 'Villanueva',
                'suffix' => null,
                'current_address' => 'Banilad, Cebu City',
                'permanent_address' => 'Lapu-Lapu City, Cebu',
                'guardian_full_name' => 'Clarissa Lim Villanueva',
                'guardian_relation' => 'Mother',
                'is_transferee' => true,
                'req_good_moral' => RequirementStatus::Submitted,
                'req_report_card' => RequirementStatus::Submitted,
                'req_form_137' => RequirementStatus::NotSubmitted,
                'req_birth_cert' => RequirementStatus::Submitted,
                'req_admission_slip' => RequirementStatus::NotSubmitted,
                'req_tor' => RequirementStatus::Submitted,
                'course' => 'BS Accountancy',
                'birthdate' => '2004-11-03',
                'contact_email' => 'marco.villanueva@stjude.edu.ph',
                'contact_phone' => '+63 995 731 2019',
            ]
        );
    }
}
