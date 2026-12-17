<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\InstitutionController;
use App\Http\Controllers\Api\V1\InstitutionResolverController;
use App\Http\Controllers\Api\V1\StudentProfileController;
use App\Http\Controllers\Api\V1\UserController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->name('api.v1.')->group(function (): void {
    // Public domain resolver & auth endpoints (used by both React web portal and mobile apps)
    Route::get('/institutions/resolve', [InstitutionResolverController::class, 'resolve'])
        ->name('institutions.resolve');
    Route::get('/institutions/public', [InstitutionResolverController::class, 'publicIndex'])
        ->name('institutions.public');

    Route::post('/auth/login', [AuthController::class, 'login'])->name('auth.login');

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::get('/auth/me', [AuthController::class, 'me'])->name('auth.me');
        Route::post('/auth/logout', [AuthController::class, 'logout'])->name('auth.logout');

        // Student self-profile endpoint (strictly respects institution visible_fields privacy policy)
        Route::get('/profile', [StudentProfileController::class, 'show'])->name('profile.show');

        // Institution management (Super Admin full CRUD; Institution Admin view/update own school)
        Route::apiResource('institutions', InstitutionController::class);

        // User & student profile management (Super Admin all; Institution Admin own school students)
        Route::apiResource('users', UserController::class);
    });
});
