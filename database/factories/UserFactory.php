<?php

namespace Database\Factories;

use App\Enums\UserRole;
use App\Models\Institution;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'institution_id' => null,
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'role' => UserRole::Student,
            'is_active' => true,
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'remember_token' => Str::random(10),
        ];
    }

    public function superAdmin(): static
    {
        return $this->state(fn (array $attributes): array => [
            'institution_id' => null,
            'role' => UserRole::SuperAdmin,
        ]);
    }

    public function institutionAdmin(?Institution $institution = null): static
    {
        return $this->state(fn (array $attributes): array => [
            'institution_id' => $institution?->id ?? Institution::factory(),
            'role' => UserRole::InstitutionAdmin,
        ]);
    }

    public function student(?Institution $institution = null): static
    {
        return $this->state(fn (array $attributes): array => [
            'institution_id' => $institution?->id ?? Institution::factory(),
            'role' => UserRole::Student,
        ]);
    }

    /**
     * Indicate that the model's email address should be unverified.
     */
    public function unverified(): static
    {
        return $this->state(fn (array $attributes): array => [
            'email_verified_at' => null,
        ]);
    }
}
