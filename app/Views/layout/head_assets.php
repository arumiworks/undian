<?php
/**
 * Aset bersama panel admin (semuanya lokal — tanpa CDN):
 * font Inter, Font Awesome, CSS Tailwind hasil build (tema Midone Enigma),
 * token CSRF + csrf.js (header X-CSRF-TOKEN otomatis di fetch()) dan
 * admin.js (menu mobile & dropdown).
 *
 * Pakai tepat sebelum </head> agar urutan cascade sama seperti saat
 * memakai Tailwind CDN (utilitas Tailwind dimuat setelah <style> halaman).
 *
 * Opsional: $libs = ['jquery', 'select2', 'sweetalert2', 'flatpickr', 'alpine', 'gsap']
 * Build ulang CSS: lihat resources/midone/README.md
 */
$asset = static function (string $path): string {
    $file = FCPATH . $path;

    return base_url($path) . (is_file($file) ? '?v=' . filemtime($file) : '');
};
$libs ??= [];
?>
    <link rel="icon" type="image/svg+xml" href="<?= $asset('assets/logo/logo.svg') ?>">
    <link rel="icon" sizes="any" href="<?= $asset('favicon.ico') ?>">
    <meta name="csrf-name" content="<?= esc(csrf_token(), 'attr') ?>">
    <meta name="csrf-hash" content="<?= esc(csrf_hash(), 'attr') ?>">
    <meta name="csrf-header" content="<?= esc(csrf_header(), 'attr') ?>">
    <script src="<?= $asset('assets/js/csrf.js') ?>"></script>
    <link rel="stylesheet" href="<?= $asset('assets/fonts/fonts.css') ?>">
    <link rel="stylesheet" href="<?= $asset('assets/vendor/fontawesome/css/all.min.css') ?>">
<?php if (in_array('select2', $libs, true)): ?>
    <link rel="stylesheet" href="<?= $asset('assets/vendor/select2/select2.min.css') ?>">
<?php endif; ?>
<?php if (in_array('flatpickr', $libs, true)): ?>
    <link rel="stylesheet" href="<?= $asset('assets/vendor/flatpickr/flatpickr.min.css') ?>">
<?php endif; ?>
    <link rel="stylesheet" href="<?= $asset('assets/css/admin.css') ?>">
<?php if (in_array('jquery', $libs, true) || in_array('select2', $libs, true)): ?>
    <script src="<?= $asset('assets/vendor/jquery/jquery.min.js') ?>"></script>
<?php endif; ?>
<?php if (in_array('select2', $libs, true)): ?>
    <script src="<?= $asset('assets/vendor/select2/select2.min.js') ?>"></script>
<?php endif; ?>
<?php if (in_array('sweetalert2', $libs, true)): ?>
    <script src="<?= $asset('assets/vendor/sweetalert2/sweetalert2.all.min.js') ?>"></script>
<?php endif; ?>
<?php if (in_array('flatpickr', $libs, true)): ?>
    <script src="<?= $asset('assets/vendor/flatpickr/flatpickr.min.js') ?>"></script>
<?php endif; ?>
<?php if (in_array('gsap', $libs, true)): ?>
    <script src="<?= $asset('assets/vendor/gsap/gsap.min.js') ?>"></script>
<?php endif; ?>
<?php if (in_array('alpine', $libs, true)): ?>
    <script defer src="<?= $asset('assets/vendor/alpinejs/alpine.min.js') ?>"></script>
<?php endif; ?>
    <script defer src="<?= $asset('assets/js/admin.js') ?>"></script>
