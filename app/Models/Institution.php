<?php

namespace App\Models;

use Database\Factories\InstitutionFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Institution extends Model
{
    /** @use HasFactory<InstitutionFactory> */
    use HasFactory;

    /**
     * Default profile visibility rules controlling which fields an institution displays to students.
     *
     * @var array<string, bool>
     */
    public const array DEFAULT_VISIBLE_FIELDS = [
        'middle_name' => true,
        'suffix' => true,
        'current_address' => true,
        'permanent_address' => true,
        'guardian' => true,
        'requirements' => true,
        'course' => true,
        'birthdate' => true,
        'contact_info' => true,
    ];

    /** @var list<string> */
    protected $fillable = [
        'name',
        'short_name',
        'slug',
        'email_domain',
        'logo_url',
        'primary_color',
        'secondary_color',
        'accent_color',
        'tagline',
        'privacy_policy_title',
        'privacy_policy_summary',
        'privacy_policy_url',
        'visible_fields',
        'play_store_url',
        'deep_link_scheme',
        'is_active',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'visible_fields' => 'array',
            'is_active' => 'boolean',
        ];
    }

    protected static function booted(): void
    {
        static::saving(function (self $institution): void {
            $institution->email_domain = strtolower(trim($institution->email_domain));

            if (empty($institution->slug)) {
                $institution->slug = Str::slug($institution->short_name ?: $institution->name);
            }
        });
    }

    /**
     * @return HasMany<User, $this>
     */
    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    /**
     * @return HasMany<StudentProfile, $this>
     */
    public function studentProfiles(): HasMany
    {
        return $this->hasMany(StudentProfile::class);
    }

    /**
     * Return visibility settings merged with defaults so every key is guaranteed boolean.
     *
     * @return array<string, bool>
     */
    public function resolvedVisibleFields(): array
    {
        $configured = is_array($this->visible_fields) ? $this->visible_fields : [];
        $resolved = self::DEFAULT_VISIBLE_FIELDS;

        foreach ($resolved as $key => $default) {
            if (array_key_exists($key, $configured)) {
                $resolved[$key] = (bool) $configured[$key];
            }
        }

        return $resolved;
    }

    public static function extractDomainFromEmail(string $email): ?string
    {
        $normalized = strtolower(trim($email));

        if (! str_contains($normalized, '@')) {
            return null;
        }

        $parts = explode('@', $normalized);
        $domain = trim((string) end($parts));

        return $domain !== '' ? $domain : null;
    }

    public static function findActiveByEmail(string $email): ?self
    {
        $domain = self::extractDomainFromEmail($email);

        if ($domain === null) {
            return null;
        }

        return self::query()
            ->where('email_domain', $domain)
            ->where('is_active', true)
            ->first();
    }
}
