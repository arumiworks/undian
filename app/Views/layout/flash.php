<?php
/**
 * Pesan flash standar (success / error / errors / warning / info).
 * Dipanggil otomatis oleh layout/admin.
 */
$flash = [
    'success' => ['alert-success', 'fa-circle-check'],
    'error'   => ['alert-danger', 'fa-circle-exclamation'],
    'warning' => ['alert-warning', 'fa-triangle-exclamation'],
    'info'    => ['alert-info', 'fa-circle-info'],
];
?>
<?php foreach ($flash as $key => [$class, $icon]): ?>
    <?php if ($msg = session()->getFlashdata($key)): ?>
        <div class="alert <?= $class ?>" role="<?= $key === 'error' ? 'alert' : 'status' ?>">
            <i class="fas <?= $icon ?> mt-0.5"></i>
            <div class="flex-1"><?= esc($msg) ?></div>
            <button type="button" class="opacity-60 hover:opacity-100" onclick="this.parentElement.remove()" aria-label="Tutup"><i class="fas fa-xmark"></i></button>
        </div>
    <?php endif; ?>
<?php endforeach; ?>
<?php if ($errors = session()->getFlashdata('errors')): ?>
    <div class="alert alert-danger" role="alert">
        <i class="fas fa-circle-exclamation mt-0.5"></i>
        <ul class="flex-1 list-inside list-disc space-y-0.5">
            <?php foreach ((array) $errors as $e): ?>
                <li><?= esc($e) ?></li>
            <?php endforeach; ?>
        </ul>
    </div>
<?php endif; ?>
