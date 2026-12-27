<?php

use App\Http\Controllers\HealthController;
use Illuminate\Support\Facades\Route;

Route::get('/health', HealthController::class)->name('health');

Route::redirect('/', '/masuk')->name('home');

Route::redirect('/login', '/masuk');
Route::redirect('/dashboard', '/beranda');
Route::redirect('/logout', '/keluar');
Route::redirect('/forgot-password', '/lupa-kata-sandi');
Route::redirect('/reset-password/{token}', '/atur-ulang-kata-sandi/{token}');
Route::redirect('/user/confirm-password', '/konfirmasi-kata-sandi');
Route::redirect('/two-factor-challenge', '/verifikasi-dua-langkah');

Route::middleware(['auth'])->group(function () {
    Route::inertia('beranda', 'dashboard')->name('dashboard');
});

require __DIR__.'/settings.php';
