<?php
/**
 * Navigasi utama panel admin — gaya Midone "Enigma" (top bar + top menu).
 *
 * Variabel: $activePage (kunci menu aktif, mis. 'peserta').
 * Butuh layout/head_assets (admin.css + admin.js) di <head>.
 */
$current = $activePage ?? '';
$menu    = [
    'dashboard'    => ['label' => 'Dashboard', 'icon' => 'fa-gauge-high', 'url' => base_url('dashboard')],
    'acara'        => ['label' => 'Acara', 'icon' => 'fa-map-location-dot', 'url' => base_url('acara')],
    'peserta'      => ['label' => 'Peserta', 'icon' => 'fa-users', 'url' => base_url('peserta')],
    'hadiah'       => ['label' => 'Hadiah', 'icon' => 'fa-gift', 'url' => base_url('hadiah')],
    'ronde'        => ['label' => 'Ronde', 'icon' => 'fa-clock', 'url' => base_url('ronde')],
    'pra-pemenang' => ['label' => 'Pra-Pemenang', 'icon' => 'fa-star', 'url' => base_url('pra-pemenang')],
    'pemenang'     => ['label' => 'Pemenang', 'icon' => 'fa-trophy', 'url' => base_url('pemenang')],
];
$master   = [
    ['label' => 'Preset Tampilan', 'icon' => 'fa-palette', 'url' => base_url('preset')],
    ['label' => 'Template Hadiah', 'icon' => 'fa-clone', 'url' => base_url('hadiahtemplate')],
    ['label' => 'Brand', 'icon' => 'fa-tag', 'url' => base_url('brand')],
];
$cta      = ['key' => 'undian', 'label' => 'Mulai Undian', 'icon' => 'fa-play', 'url' => base_url('undian')];
$nama     = (string) (session()->get('nama') ?? 'Admin');
$username = (string) (session()->get('username') ?? '');
$inisial  = mb_strtoupper(mb_substr(trim($nama) !== '' ? trim($nama) : 'A', 0, 1));
?>
<!-- Menu mobile -->
<div class="md:hidden" data-mobile-menu>
    <div class="fixed inset-x-0 top-0 z-[60] flex h-16 items-center justify-between border-b border-white/10 bg-theme-1/95 px-4 backdrop-blur-sm">
        <a href="<?= base_url('dashboard') ?>" class="flex items-center gap-2 text-white">
            <img src="<?= base_url('assets/logo/logo.png') ?>" alt="" class="h-8 w-8 rounded-md bg-white/90 object-contain p-0.5">
            <span class="font-semibold">Sistem Undian</span>
        </a>
        <button type="button" class="rounded-lg p-2 text-white hover:bg-white/10" data-mobile-menu-toggle aria-expanded="false" aria-label="Buka menu">
            <i class="fas fa-bars text-xl"></i>
        </button>
    </div>
    <div class="h-16"></div>

    <div class="mobile-menu__overlay" data-mobile-menu-close></div>
    <nav class="mobile-menu__panel" aria-label="Menu utama">
        <div class="flex items-center justify-between border-b border-white/10 px-5 py-4 text-white">
            <span class="font-semibold">Menu</span>
            <button type="button" class="rounded-lg p-1.5 hover:bg-white/10" data-mobile-menu-close aria-label="Tutup menu">
                <i class="fas fa-xmark text-lg"></i>
            </button>
        </div>
        <ul class="py-2">
            <?php foreach ($menu as $key => $item): ?>
                <li>
                    <a href="<?= $item['url'] ?>" class="mobile-menu__link <?= $current === $key ? 'mobile-menu__link--active' : '' ?>">
                        <i class="fas <?= $item['icon'] ?> w-5 text-center"></i><?= esc($item['label']) ?>
                    </a>
                </li>
            <?php endforeach; ?>
            <li class="mt-2 border-t border-white/10 px-5 pb-1 pt-3 text-xs uppercase tracking-wide text-white/50">Data master</li>
            <?php foreach ($master as $item): ?>
                <li>
                    <a href="<?= $item['url'] ?>" class="mobile-menu__link">
                        <i class="fas <?= $item['icon'] ?> w-5 text-center"></i><?= esc($item['label']) ?>
                    </a>
                </li>
            <?php endforeach; ?>
            <li class="px-5 pt-3">
                <a href="<?= $cta['url'] ?>" class="flex items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 font-semibold text-theme-1">
                    <i class="fas <?= $cta['icon'] ?>"></i><?= esc($cta['label']) ?>
                </a>
            </li>
        </ul>
        <div class="mt-2 border-t border-white/10 px-5 py-4 text-sm text-white/80">
            <p class="font-medium text-white"><?= esc($nama) ?></p>
            <form id="formLogoutMobile" method="post" action="<?= base_url('logout') ?>">
                <?= csrf_field() ?>
                <button type="submit" class="mt-2 inline-flex items-center gap-2 text-red-200 hover:text-white">
                    <i class="fas fa-right-from-bracket"></i>Logout
                </button>
            </form>
        </div>
    </nav>
</div>

<!-- Top bar + top menu (desktop) -->
<header class="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
    <div class="top-bar flex h-[65px] items-center gap-3 px-4 text-white sm:px-6">
        <a href="<?= base_url('dashboard') ?>" class="hidden items-center gap-3 md:flex">
            <img src="<?= base_url('assets/logo/logo.png') ?>" alt="Logo Sistem Undian" class="h-9 w-9 rounded-lg bg-white/90 object-contain p-0.5">
            <span class="hidden text-lg font-semibold lg:inline">Sistem Undian</span>
        </a>
        <span class="mx-2 hidden h-8 w-px bg-white/20 md:block"></span>

        <div class="flex min-w-0 flex-1 items-center">
            <?= view('navbar/acara_switcher') ?>
        </div>

        <details class="top-dropdown">
            <summary class="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 hover:bg-white/10" aria-label="Menu akun">
                <span class="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 font-semibold"><?= esc($inisial) ?></span>
                <span class="hidden max-w-[10rem] truncate text-sm font-medium xl:inline"><?= esc($nama) ?></span>
                <i class="fas fa-chevron-down text-xs text-white/70"></i>
            </summary>
            <div class="top-dropdown__content w-56 p-2 text-slate-700">
                <div class="border-b border-slate-100 px-3 py-2">
                    <p class="truncate font-medium text-slate-800"><?= esc($nama) ?></p>
                    <?php if ($username !== ''): ?>
                        <p class="truncate text-xs text-slate-500">@<?= esc($username) ?></p>
                    <?php endif; ?>
                </div>
                <a href="<?= base_url('acara') ?>" class="mt-1 flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-slate-100">
                    <i class="fas fa-gear w-4 text-slate-400"></i>Kelola acara &amp; layar
                </a>
                <p class="mt-1 border-t border-slate-100 px-3 pb-1 pt-2 text-xs uppercase tracking-wide text-slate-400">Data master</p>
                <?php foreach ($master as $item): ?>
                    <a href="<?= $item['url'] ?>" class="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-slate-100">
                        <i class="fas <?= $item['icon'] ?> w-4 text-slate-400"></i><?= esc($item['label']) ?>
                    </a>
                <?php endforeach; ?>
                <div class="my-1 border-t border-slate-100"></div>
                <form id="formLogout" method="post" action="<?= base_url('logout') ?>">
                    <?= csrf_field() ?>
                    <button type="submit" class="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50">
                        <i class="fas fa-right-from-bracket w-4"></i>Logout
                    </button>
                </form>
            </div>
        </details>
    </div>

    <nav class="top-nav mt-5 hidden md:block" aria-label="Menu utama">
        <ul>
            <?php foreach ($menu as $key => $item): ?>
                <li>
                    <a href="<?= $item['url'] ?>" class="top-menu <?= $current === $key ? 'top-menu--active' : '' ?>" <?= $current === $key ? 'aria-current="page"' : '' ?>>
                        <i class="fas <?= $item['icon'] ?> top-menu__icon"></i>
                        <span class="top-menu__title"><?= esc($item['label']) ?></span>
                    </a>
                </li>
            <?php endforeach; ?>
            <li class="ml-auto">
                <a href="<?= $cta['url'] ?>" class="top-menu top-menu--cta <?= $current === $cta['key'] ? 'top-menu--active' : '' ?>">
                    <i class="fas <?= $cta['icon'] ?> top-menu__icon"></i>
                    <span class="top-menu__title"><?= esc($cta['label']) ?></span>
                </a>
            </li>
        </ul>
    </nav>
</header>
