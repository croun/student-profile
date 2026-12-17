<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\LoginRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(LoginRequest $request): JsonResponse
    {
        $email = strtolower(trim($request->string('email')->toString()));

        /** @var User|null $user */
        $user = User::query()
            ->with(['institution', 'studentProfile.institution'])
            ->where('email', $email)
            ->first();

        if ($user === null || ! Hash::check($request->string('password')->toString(), $user->password)) {
            return response()->json([
                'message' => 'Invalid email address or password.',
            ], 422);
        }

        if (! $user->is_active) {
            return response()->json([
                'message' => 'This account has been deactivated. Contact your institution administrator.',
            ], 403);
        }

        if (! $user->isSuperAdmin() && $user->institution !== null && ! $user->institution->is_active) {
            return response()->json([
                'message' => 'Your institution portal is currently inactive.',
            ], 403);
        }

        $deviceName = $request->string('device_name')->toString() ?: 'web-client';
        $token = $user->createToken($deviceName)->plainTextToken;

        return response()->json([
            'token' => $token,
            'token_type' => 'Bearer',
            'user' => new UserResource($user, respectProfileVisibility: $user->isStudent()),
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $user->load(['institution', 'studentProfile.institution']);

        return response()->json([
            'user' => new UserResource($user, respectProfileVisibility: $user->isStudent()),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $user->currentAccessToken()?->delete();

        return response()->json([
            'message' => 'Signed out successfully.',
        ]);
    }
}
