<?php

use App\Models\Institution;
use Illuminate\Support\Facades\Route;

Route::get('/qr/{slug}', function (string $slug) {
    $institution = Institution::query()
        ->where('slug', $slug)
        ->where('is_active', true)
        ->firstOrFail();

    return view('qr', ['institution' => $institution]);
})->name('institutions.qr');

Route::view('/{any?}', 'app')
    ->where('any', '^(?!api|qr|up).*$')
    ->name('spa');
