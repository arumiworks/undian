<?php

use App\Http\Controllers\Settings\ProfileController;
use App\Http\Controllers\Settings\SecurityController;
use Illuminate\Auth\Middleware\RequirePassword;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth'])->group(function () {
    Route::redirect('pengaturan', '/pengaturan/profil');
    Route::redirect('settings', '/pengaturan/profil');
    Route::redirect('settings/profile', '/pengaturan/profil');
    Route::redirect('settings/security', '/pengaturan/keamanan');
    Route::redirect('settings/appearance', '/pengaturan/tampilan');

    Route::get('pengaturan/profil', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('pengaturan/profil', [ProfileController::class, 'update'])->name('profile.update');
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::delete('pengaturan/profil', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::get('pengaturan/keamanan', [SecurityController::class, 'edit'])
        ->middleware(RequirePassword::class)
        ->name('security.edit');

    Route::put('pengaturan/kata-sandi', [SecurityController::class, 'update'])
        ->middleware('throttle:6,1')
        ->name('user-password.update');

    Route::inertia('pengaturan/tampilan', 'settings/appearance')->name('appearance.edit');
});

Route::get('.well-known/passkey-endpoints', function () {
    return response()->json([
        'enroll' => route('security.edit'),
        'manage' => route('security.edit'),
    ]);
})->name('well-known.passkeys');
