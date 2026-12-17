<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\InstitutionResource;
use App\Http\Resources\StudentProfileResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StudentProfileController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $user->load(['institution', 'studentProfile.institution']);

        if ($user->studentProfile === null) {
            return response()->json([
                'message' => 'No student profile is linked to this account.',
            ], 404);
        }

        return response()->json([
            'institution' => $user->institution ? new InstitutionResource($user->institution) : null,
            'profile' => new StudentProfileResource($user->studentProfile, respectVisibility: true),
        ]);
    }
}
