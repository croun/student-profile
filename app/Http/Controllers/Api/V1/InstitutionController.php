<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreInstitutionRequest;
use App\Http\Requests\Api\V1\UpdateInstitutionRequest;
use App\Http\Resources\InstitutionResource;
use App\Models\Institution;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class InstitutionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        if ($actor->isStudent()) {
            abort(403, 'Students cannot list institutions.');
        }

        $query = Institution::query()
            ->withCount(['users', 'studentProfiles'])
            ->orderBy('name');

        if ($actor->isInstitutionAdmin()) {
            $query->whereKey($actor->institution_id);
        }

        return response()->json([
            'data' => InstitutionResource::collection($query->get()),
        ]);
    }

    public function store(StoreInstitutionRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $validated['visible_fields'] = array_merge(
            Institution::DEFAULT_VISIBLE_FIELDS,
            $validated['visible_fields'] ?? [],
        );

        $institution = Institution::query()->create($validated);
        $institution->loadCount(['users', 'studentProfiles']);

        return response()->json([
            'data' => new InstitutionResource($institution),
        ], 201);
    }

    public function show(Request $request, Institution $institution): JsonResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        if (! $actor->isSuperAdmin() && $actor->institution_id !== $institution->id) {
            abort(403, 'You are not authorized to view this institution.');
        }

        $institution->loadCount(['users', 'studentProfiles']);

        return response()->json([
            'data' => new InstitutionResource($institution),
        ]);
    }

    public function update(UpdateInstitutionRequest $request, Institution $institution): JsonResponse
    {
        /** @var User $actor */
        $actor = $request->user();
        $validated = $request->validated();

        if (! $actor->isSuperAdmin()) {
            unset($validated['email_domain'], $validated['slug'], $validated['is_active']);
        }

        if (isset($validated['visible_fields']) && is_array($validated['visible_fields'])) {
            $validated['visible_fields'] = array_merge(
                $institution->resolvedVisibleFields(),
                $validated['visible_fields'],
            );
        }

        $institution->update($validated);
        $institution->loadCount(['users', 'studentProfiles']);

        return response()->json([
            'data' => new InstitutionResource($institution),
        ]);
    }

    public function destroy(Request $request, Institution $institution): JsonResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        if (! $actor->isSuperAdmin()) {
            abort(403, 'Only a Super Admin can delete institutions.');
        }

        $institution->delete();

        return response()->json([
            'message' => 'Institution deleted.',
        ]);
    }
}
