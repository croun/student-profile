<?php

namespace App\Http\Resources;

use App\Models\Institution;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Institution
 */
class InstitutionResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'short_name' => $this->short_name,
            'slug' => $this->slug,
            'email_domain' => $this->email_domain,
            'logo_url' => $this->logo_url,
            'theme' => [
                'primary_color' => $this->primary_color,
                'secondary_color' => $this->secondary_color,
                'accent_color' => $this->accent_color,
            ],
            'tagline' => $this->tagline,
            'privacy' => [
                'title' => $this->privacy_policy_title,
                'summary' => $this->privacy_policy_summary,
                'url' => $this->privacy_policy_url,
            ],
            'visible_fields' => $this->resolvedVisibleFields(),
            'app_links' => [
                'play_store_url' => $this->play_store_url,
                'deep_link_scheme' => $this->deep_link_scheme,
                'qr_url' => url('/qr/'.$this->slug),
            ],
            'is_active' => $this->is_active,
            'students_count' => $this->whenCounted('studentProfiles'),
            'users_count' => $this->whenCounted('users'),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
