<?php

namespace Tests\Feature;

use App\Enums\RequirementStatus;
use App\Enums\UserRole;
use App\Models\Institution;
use App\Models\StudentProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class StudentProfileApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_resolves_institution_branding_and_privacy_from_email_domain(): void
    {
        $institution = Institution::factory()->create([
            'name' => 'Mater Dei College, Inc.',
            'email_domain' => 'mdci.edu.ph',
            'primary_color' => '#1e3a8a',
            'visible_fields' => [
                'permanent_address' => false,
                'guardian' => true,
            ],
        ]);

        $response = $this->getJson('/api/v1/institutions/resolve?email=student@mdci.edu.ph');

        $response->assertOk()
            ->assertJsonPath('matched', true)
            ->assertJsonPath('domain', 'mdci.edu.ph')
            ->assertJsonPath('institution.id', $institution->id)
            ->assertJsonPath('institution.theme.primary_color', '#1e3a8a')
            ->assertJsonPath('institution.visible_fields.permanent_address', false)
            ->assertJsonPath('institution.visible_fields.guardian', true);

        $unmatched = $this->getJson('/api/v1/institutions/resolve?email=nobody@unknown.edu.ph');
        $unmatched->assertOk()
            ->assertJsonPath('matched', false)
            ->assertJsonPath('institution', null);
    }

    public function test_student_can_login_and_view_profile_filtered_by_institution_privacy_rules(): void
    {
        $institution = Institution::factory()->create([
            'email_domain' => 'stjude.edu.ph',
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
        ]);

        $student = User::factory()->student($institution)->create([
            'email' => 'marco@stjude.edu.ph',
            'password' => 'secret123',
        ]);

        StudentProfile::factory()->create([
            'user_id' => $student->id,
            'institution_id' => $institution->id,
            'first_name' => 'Marco',
            'middle_name' => 'Lim',
            'last_name' => 'Villanueva',
            'suffix' => 'Jr.',
            'current_address' => 'Banilad, Cebu City',
            'permanent_address' => 'Hidden Permanent Home',
            'guardian_full_name' => 'Hidden Guardian Name',
            'guardian_relation' => 'Mother',
            'is_transferee' => true,
            'req_good_moral' => RequirementStatus::Submitted,
            'req_tor' => RequirementStatus::NotSubmitted,
            'course' => 'BS Accountancy',
        ]);

        $login = $this->postJson('/api/v1/auth/login', [
            'email' => 'marco@stjude.edu.ph',
            'password' => 'secret123',
            'device_name' => 'android-app',
        ]);

        $login->assertOk()
            ->assertJsonStructure(['token', 'token_type', 'user'])
            ->assertJsonPath('user.role', UserRole::Student->value);

        $token = $login->json('token');

        $profile = $this->withToken($token)->getJson('/api/v1/profile');

        $profile->assertOk()
            ->assertJsonPath('profile.first_name', 'Marco')
            ->assertJsonPath('profile.current_address', 'Banilad, Cebu City')
            ->assertJsonPath('profile.is_transferee', true)
            ->assertJsonPath('profile.requirements_summary.total', 6)
            ->assertJsonMissingPath('profile.permanent_address')
            ->assertJsonMissingPath('profile.guardian_full_name');
    }

    public function test_super_admin_can_create_institution_and_student_with_requirements(): void
    {
        $superAdmin = User::factory()->superAdmin()->create();
        Sanctum::actingAs($superAdmin);

        $instResponse = $this->postJson('/api/v1/institutions', [
            'name' => 'Bohol Island State University',
            'short_name' => 'BISU',
            'email_domain' => 'bisu.edu.ph',
            'primary_color' => '#0f766e',
            'secondary_color' => '#134e4a',
            'accent_color' => '#f59e0b',
            'privacy_policy_summary' => 'BISU student privacy guidelines.',
            'visible_fields' => [
                'permanent_address' => true,
                'guardian' => true,
            ],
        ]);

        $instResponse->assertCreated()
            ->assertJsonPath('data.email_domain', 'bisu.edu.ph');

        $institutionId = $instResponse->json('data.id');

        $userResponse = $this->postJson('/api/v1/users', [
            'role' => 'student',
            'institution_id' => $institutionId,
            'email' => 'ana.santos@bisu.edu.ph',
            'password' => 'password123',
            'profile' => [
                'student_number' => '2026-1001',
                'first_name' => 'Ana',
                'middle_name' => 'Cruz',
                'last_name' => 'Santos',
                'suffix' => null,
                'current_address' => 'Tagbilaran City',
                'permanent_address' => 'Tubigon, Bohol',
                'guardian_full_name' => 'Liza Santos',
                'guardian_relation' => 'Mother',
                'is_transferee' => false,
                'req_good_moral' => 'submitted',
                'req_report_card' => 'submitted',
                'req_form_137' => 'not_submitted',
                'req_birth_cert' => 'submitted',
                'req_admission_slip' => 'not_submitted',
                'course' => 'BS Computer Science',
                'birthdate' => '2005-04-12',
                'contact_phone' => '+63 917 000 1111',
            ],
        ]);

        $userResponse->assertCreated()
            ->assertJsonPath('data.student_profile.full_name', 'Ana Cruz Santos')
            ->assertJsonPath('data.student_profile.requirements_summary.submitted', 3)
            ->assertJsonPath('data.student_profile.requirements_summary.total', 5);
    }

    public function test_institution_admin_is_scoped_to_own_institution_and_students_cannot_manage_users(): void
    {
        $schoolA = Institution::factory()->create(['email_domain' => 'schoola.edu.ph']);
        $schoolB = Institution::factory()->create(['email_domain' => 'schoolb.edu.ph']);

        $adminA = User::factory()->institutionAdmin($schoolA)->create();
        $studentB = User::factory()->student($schoolB)->create();

        Sanctum::actingAs($adminA);

        $this->getJson("/api/v1/users/{$studentB->id}")->assertForbidden();
        $this->patchJson("/api/v1/institutions/{$schoolB->id}", ['name' => 'Hijacked'])->assertForbidden();
        $this->deleteJson("/api/v1/institutions/{$schoolA->id}")->assertForbidden();

        $this->patchJson("/api/v1/institutions/{$schoolA->id}", [
            'tagline' => 'Updated by School A Admin',
            'visible_fields' => ['guardian' => false],
        ])->assertOk()
            ->assertJsonPath('data.tagline', 'Updated by School A Admin')
            ->assertJsonPath('data.visible_fields.guardian', false);

        Sanctum::actingAs($studentB);
        $this->getJson('/api/v1/users')->assertForbidden();
        $this->getJson('/api/v1/institutions')->assertForbidden();
    }

    public function test_qr_landing_page_renders_for_active_institution(): void
    {
        $institution = Institution::factory()->create([
            'name' => 'Mater Dei College, Inc.',
            'slug' => 'mdci',
            'email_domain' => 'mdci.edu.ph',
        ]);

        $this->get("/qr/{$institution->slug}")
            ->assertOk()
            ->assertSee('Mater Dei College, Inc.')
            ->assertSee('@mdci.edu.ph');
    }
}
