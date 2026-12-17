<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\RequirementStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreUserRequest;
use App\Http\Requests\Api\V1\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\StudentProfile;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        if ($actor->isStudent()) {
            abort(403, 'Students cannot list users.');
        }

        $query = User::query()
            ->with(['institution', 'studentProfile.institution'])
            ->latest('id');

        if ($actor->isInstitutionAdmin()) {
            $query->where('institution_id', $actor->institution_id)
                ->where('role', UserRole::Student->value);
        } else {
            if ($request->filled('institution_id')) {
                $query->where('institution_id', $request->integer('institution_id'));
            }

            if ($request->filled('role')) {
                $query->where('role', $request->string('role')->toString());
            }
        }

        if ($request->filled('search')) {
            $term = trim($request->string('search')->toString());
            $query->where(function ($sub) use ($term): void {
                $sub->where('name', 'like', "%{$term}%")
                    ->orWhere('email', 'like', "%{$term}%")
                    ->orWhereHas('studentProfile', function ($profileQuery) use ($term): void {
                        $profileQuery->where('student_number', 'like', "%{$term}%")
                            ->orWhere('course', 'like', "%{$term}%")
                            ->orWhere('first_name', 'like', "%{$term}%")
                            ->orWhere('last_name', 'like', "%{$term}%");
                    });
            });
        }

        $users = $query->get();

        return response()->json([
            'data' => UserResource::collection($users),
        ]);
    }

    public function store(StoreUserRequest $request): JsonResponse
    {
        /** @var User $actor */
        $actor = $request->user();
        $validated = $request->validated();

        $role = UserRole::from($validated['role']);
        $institutionId = $actor->isInstitutionAdmin()
            ? $actor->institution_id
            : ($role === UserRole::SuperAdmin ? null : ($validated['institution_id'] ?? null));

        $profileData = $validated['profile'] ?? null;
        $displayName = $validated['name'] ?? null;

        if ($role === UserRole::Student && is_array($profileData) && blank($displayName)) {
            $displayName = trim(implode(' ', array_filter([
                $profileData['first_name'] ?? null,
                $profileData['middle_name'] ?? null,
                $profileData['last_name'] ?? null,
                $profileData['suffix'] ?? null,
            ])));
        }

        $user = DB::transaction(function () use ($validated, $role, $institutionId, $displayName, $profileData): User {
            $createdUser = User::query()->create([
                'institution_id' => $institutionId,
                'name' => $displayName ?: $validated['email'],
                'email' => strtolower(trim($validated['email'])),
                'password' => $validated['password'],
                'role' => $role,
                'is_active' => $validated['is_active'] ?? true,
                'email_verified_at' => now(),
            ]);

            if ($role === UserRole::Student && is_array($profileData) && $institutionId !== null) {
                StudentProfile::query()->create([
                    'user_id' => $createdUser->id,
                    'institution_id' => $institutionId,
                    'student_number' => $profileData['student_number'] ?? null,
                    'first_name' => $profileData['first_name'],
                    'middle_name' => $profileData['middle_name'] ?? null,
                    'last_name' => $profileData['last_name'],
                    'suffix' => $profileData['suffix'] ?? null,
                    'current_address' => $profileData['current_address'] ?? null,
                    'permanent_address' => $profileData['permanent_address'] ?? null,
                    'guardian_full_name' => $profileData['guardian_full_name'] ?? null,
                    'guardian_relation' => $profileData['guardian_relation'] ?? null,
                    'is_transferee' => (bool) ($profileData['is_transferee'] ?? false),
                    'req_good_moral' => $profileData['req_good_moral'] ?? RequirementStatus::NotSubmitted->value,
                    'req_report_card' => $profileData['req_report_card'] ?? RequirementStatus::NotSubmitted->value,
                    'req_form_137' => $profileData['req_form_137'] ?? RequirementStatus::NotSubmitted->value,
                    'req_birth_cert' => $profileData['req_birth_cert'] ?? RequirementStatus::NotSubmitted->value,
                    'req_admission_slip' => $profileData['req_admission_slip'] ?? RequirementStatus::NotSubmitted->value,
                    'req_tor' => $profileData['req_tor'] ?? RequirementStatus::NotSubmitted->value,
                    'course' => $profileData['course'] ?? null,
                    'birthdate' => $profileData['birthdate'] ?? null,
                    'contact_email' => $profileData['contact_email'] ?? $createdUser->email,
                    'contact_phone' => $profileData['contact_phone'] ?? null,
                ]);
            }

            return $createdUser;
        });

        $user->load(['institution', 'studentProfile.institution']);

        return response()->json([
            'data' => new UserResource($user),
        ], 201);
    }

    public function show(Request $request, User $user): JsonResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        if (! $actor->isSuperAdmin() && ! ($actor->isInstitutionAdmin() && $user->institution_id === $actor->institution_id && $user->isStudent())) {
            abort(403, 'You are not authorized to view this user.');
        }

        $user->load(['institution', 'studentProfile.institution']);

        return response()->json([
            'data' => new UserResource($user),
        ]);
    }

    public function update(UpdateUserRequest $request, User $user): JsonResponse
    {
        /** @var User $actor */
        $actor = $request->user();
        $validated = $request->validated();

        DB::transaction(function () use ($actor, $user, $validated): void {
            $userUpdates = [];

            foreach (['name', 'email', 'is_active'] as $field) {
                if (array_key_exists($field, $validated)) {
                    $userUpdates[$field] = $field === 'email'
                        ? strtolower(trim((string) $validated[$field]))
                        : $validated[$field];
                }
            }

            if (filled($validated['password'] ?? null)) {
                $userUpdates['password'] = $validated['password'];
            }

            if ($actor->isSuperAdmin()) {
                if (array_key_exists('role', $validated)) {
                    $userUpdates['role'] = UserRole::from($validated['role']);
                }

                if (array_key_exists('institution_id', $validated)) {
                    $userUpdates['institution_id'] = $validated['institution_id'];
                }
            }

            if ($userUpdates !== []) {
                $user->update($userUpdates);
            }

            if (isset($validated['profile']) && is_array($validated['profile']) && $user->isStudent()) {
                $profilePayload = $validated['profile'];
                $profilePayload['institution_id'] = $user->institution_id;

                $profile = $user->studentProfile()->updateOrCreate(
                    ['user_id' => $user->id],
                    $profilePayload,
                );

                if (! array_key_exists('name', $validated) && filled($profile->first_name) && filled($profile->last_name)) {
                    $user->update([
                        'name' => $profile->fullName(),
                    ]);
                }
            }
        });

        $user->refresh()->load(['institution', 'studentProfile.institution']);

        return response()->json([
            'data' => new UserResource($user),
        ]);
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        if ($actor->id === $user->id) {
            return response()->json([
                'message' => 'You cannot delete your own account.',
            ], 422);
        }

        if (! $actor->isSuperAdmin() && ! ($actor->isInstitutionAdmin() && $user->institution_id === $actor->institution_id && $user->isStudent())) {
            abort(403, 'You are not authorized to delete this user.');
        }

        $user->tokens()->delete();
        $user->delete();

        return response()->json([
            'message' => 'User deleted.',
        ]);
    }
}
