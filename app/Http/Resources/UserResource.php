<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin User
 */
class UserResource extends JsonResource
{
    public function __construct(
        mixed $resource,
        private readonly bool $respectProfileVisibility = false,
    ) {
        parent::__construct($resource);
    }

    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'institution_id' => $this->institution_id,
            'name' => $this->name,
            'email' => $this->email,
            'role' => $this->role?->value ?? 'student',
            'role_label' => $this->role?->label() ?? 'Student',
            'is_active' => $this->is_active,
            'institution' => $this->whenLoaded(
                'institution',
                fn (): ?InstitutionResource => $this->institution ? new InstitutionResource($this->institution) : null,
            ),
            'student_profile' => $this->whenLoaded(
                'studentProfile',
                fn (): ?StudentProfileResource => $this->studentProfile
                    ? new StudentProfileResource($this->studentProfile, $this->respectProfileVisibility)
                    : null,
            ),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
