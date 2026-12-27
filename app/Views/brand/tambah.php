<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'hadiah') ?>
<?php $this->setVar('breadcrumb', [
    ['label' => 'Beranda', 'url' => base_url('beranda')],
    ['label' => 'Merek', 'url' => base_url('merek')],
    ['label' => 'Tambah', 'url' => null],
]) ?>

<?= $this->section('content') ?>
<div class="page-header">
    <div>
        <h2 class="page-title">Tambah Merek Baru</h2>
        <p class="page-subtitle">Isi informasi brand/merk</p>
    </div>
    <div class="page-actions">
        <a href="<?= base_url('merek') ?>" class="btn btn-outline-secondary"><i class="fas fa-arrow-left"></i>Kembali</a>
    </div>
</div>

<?= view('brand/_form', ['action' => base_url('merek/simpan'), 'brand' => null, 'submitLabel' => 'Simpan Merek']) ?>
<?= $this->endSection() ?>
