<?php
/**
 * Layout panel admin (Midone "Enigma").
 *
 * Halaman memakai:
 *   <?= $this->extend('layout/admin') ?>
 *   <?php $this->setVar('libs', ['sweetalert2']) ?>   // opsional, lihat layout/head_assets
 *   <?= $this->section('styles') ?> <style>…</style> <?= $this->endSection() ?>   // opsional
 *   <?= $this->section('content') ?> … <?= $this->endSection() ?>
 *   <?= $this->section('scripts') ?> <script>…</script> <?= $this->endSection() ?> // opsional
 *
 * Variabel dari controller: $title, $activePage, $breadcrumb (opsional).
 */
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= esc($title ?? 'Panel Admin') ?> - Sistem Undian</title>
    <?= $this->renderSection('styles') ?>
    <?= view('layout/head_assets', ['libs' => $libs ?? []]) ?>
</head>
<body class="min-h-screen bg-slate-100 text-slate-700">
    <?= view('navbar/navbar', ['activePage' => $activePage ?? '']) ?>

    <main class="w-full px-4 pb-6 pt-6 sm:px-6 lg:px-8"><?php // panel admin selebar layar (full width) ?>
        <?php if (! empty($breadcrumb)): ?>
            <?= view('navbar/breadcrumb', ['items' => $breadcrumb]) ?>
        <?php endif; ?>
        <?= view('layout/flash') ?>
        <?= $this->renderSection('content') ?>
    </main>

    <?= view('navbar/mobile') ?>
    <?= $this->renderSection('scripts') ?>
    <?php if ($toast = session()->getFlashdata('toast')): ?>
        <script>
            document.addEventListener('DOMContentLoaded', function () {
                showToast(<?= json_encode((string) ($toast['message'] ?? ''), JSON_HEX_TAG | JSON_HEX_AMP) ?>, <?= json_encode((string) ($toast['type'] ?? 'success')) ?>);
            });
        </script>
    <?php endif; ?>
</body>
</html>
