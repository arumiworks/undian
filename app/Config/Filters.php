<?php

namespace Config;

use App\Filters\AuthFilter;
use App\Filters\CsrfAplikasi;
use CodeIgniter\Config\BaseConfig;
use CodeIgniter\Filters\DebugToolbar;
use CodeIgniter\Filters\Honeypot;
use CodeIgniter\Filters\InvalidChars;
use CodeIgniter\Filters\SecureHeaders;

class Filters extends BaseConfig
{
    /**
     * Configures aliases for Filter classes to
     * make reading things nicer and simpler.
     *
     * @var         array<string, string>
     * @phpstan-var array<string, class-string>
     */
    public array $aliases = [
        'csrf'          => CsrfAplikasi::class, // CSRF bawaan + JSON 401/403 untuk AJAX
        'toolbar'       => DebugToolbar::class,
        'honeypot'      => Honeypot::class,
        'invalidchars'  => InvalidChars::class,
        'secureheaders' => SecureHeaders::class,
        'auth'          => AuthFilter::class,
    ];

    /**
     * List of filter aliases that are always
     * applied before and after every request.
     *
     * @var         array<string, array<string, array<string, string>>>|array<string, array<string>>
     * @phpstan-var array<string, array<string, array<string, string>>>|array<string, list<string>>
     */
    public array $globals = [
        'before' => [
            // 'honeypot',
            // S-01: semua POST/PUT/PATCH/DELETE wajib token (form: csrf_field(), AJAX: assets/js/csrf.js).
            // Kecuali layar publik `tayang/*` (GET saja, tanpa sesi — filter csrf mode sesi akan membuat sesi tiap polling).
            'csrf' => ['except' => ['tayang/*']],
            // 'invalidchars',
        ],
        'after' => [
            'toolbar',
            // 'honeypot',
            'secureheaders',
        ],
    ];

    /**
     * List of filter aliases that works on a
     * particular HTTP method (GET, POST, etc.).
     *
     * Example:
     * 'post' => ['foo', 'bar']
     *
     * If you use this, you should disable auto-routing because auto-routing
     * permits any HTTP method to access a controller. Accessing the controller
     * with a method you don't expect could bypass the filter.
     *
     * @var array<string, list<string>>
     */
    public array $methods = [];

    /**
     * List of filter aliases that should run on any
     * before or after URI patterns.
     *
     * Example:
     * 'isLoggedIn' => ['before' => ['account/*', 'profiles/*']]
     *
     * @var array<string, array<string, list<string>>>
     */
    public array $filters = [
        'auth' => [
            'before' => [
                'dashboard',
                'dashboard/*',
                'peserta',
                'peserta/*',
                'hadiah',
                'hadiah/*',
                'ronde',
                'ronde/*',
                'pra-pemenang',
                'pra-pemenang/*',
                'undian',
                'undian/*',
                'pemenang',
                'pemenang/*',
                'audit',
                'audit/*',
                'api/*',
            ],
        ],
    ];
}
