<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'hadiah') ?>
<?php $this->setVar('breadcrumb', [
    ['label' => 'Dashboard', 'url' => base_url('dashboard')],
    ['label' => 'Brand', 'url' => base_url('brand')],
    ['label' => 'Tambah', 'url' => null],
]) ?>

<?= $this->section('content') ?>
<div class="page-header">
    <div>
        <h2 class="page-title">Tambah Brand Baru</h2>
        <p class="page-subtitle">Isi informasi brand/merk</p>
    </div>
    <div class="page-actions">
        <a href="<?= base_url('brand') ?>" class="btn btn-outline-secondary"><i class="fas fa-arrow-left"></i>Kembali</a>
    </div>
</div>

<?= view('brand/_form', ['action' => base_url('brand/simpan'), 'brand' => null, 'submitLabel' => 'Simpan Brand']) ?>
<?= $this->endSection() ?>
