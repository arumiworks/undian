<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'hadiah') ?>
<?php $this->setVar('breadcrumb', [
    ['label' => 'Beranda', 'url' => base_url('beranda')],
    ['label' => 'Merek', 'url' => base_url('merek')],
    ['label' => 'Ubah', 'url' => null],
]) ?>

<?= $this->section('content') ?>
<div class="page-header">
    <div>
        <h2 class="page-title">Ubah Merek</h2>
        <p class="page-subtitle">Mengubah brand: <?= esc($brand['name']) ?></p>
    </div>
    <div class="page-actions">
        <a href="<?= base_url('merek') ?>" class="btn btn-outline-secondary"><i class="fas fa-arrow-left"></i>Kembali</a>
    </div>
</div>

<?= view('brand/_form', ['action' => base_url('merek/update/' . $brand['id']), 'brand' => $brand, 'submitLabel' => 'Simpan Perubahan']) ?>
<?= $this->endSection() ?>
