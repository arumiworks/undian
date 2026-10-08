<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'ronde') ?>
<?php $this->setVar('breadcrumb', [
    ['label' => 'Dashboard', 'url' => base_url('dashboard')],
    ['label' => 'Ronde', 'url' => base_url('ronde')],
    ['label' => 'Edit', 'url' => null],
]) ?>

<?= $this->section('content') ?>
<?php
[$statusClass, $statusText] = [
    'draft'  => ['badge-secondary', 'Draft'],
    'open'   => ['badge-success', 'Dibuka'],
    'closed' => ['badge-danger', 'Ditutup'],
][$ronde['status']] ?? ['badge-secondary', $ronde['status']];
?>
<div class="page-header">
    <div>
        <h2 class="page-title">Edit Ronde</h2>
        <p class="page-subtitle">Edit informasi ronde undian</p>
    </div>
    <div class="page-actions">
        <a href="<?= base_url('ronde') ?>" class="btn btn-outline-secondary"><i class="fas fa-arrow-left"></i>Kembali</a>
    </div>
</div>

<div class="box max-w-3xl p-5">
    <form action="<?= base_url('ronde/update/' . $ronde['id']) ?>" method="POST" class="space-y-5">
        <div>
            <label for="nama" class="form-label">Nama Ronde</label>
            <input type="text" id="nama" name="nama" class="form-control" value="<?= old('nama', $ronde['nama']) ?>" placeholder="Contoh: Ronde 1 - Doorprize" required>
            <?php if (isset($validation) && $validation->hasError('nama')): ?>
                <p class="form-error"><?= esc($validation->getError('nama')) ?></p>
            <?php endif; ?>
        </div>

        <div>
            <label for="urutan" class="form-label">Urutan</label>
            <input type="number" id="urutan" name="urutan" min="1" class="form-control" value="<?= old('urutan', $ronde['urutan']) ?>" required>
            <?php if (isset($validation) && $validation->hasError('urutan')): ?>
                <p class="form-error"><?= esc($validation->getError('urutan')) ?></p>
            <?php endif; ?>
            <p class="form-help">Urutan untuk menampilkan ronde (angka lebih kecil ditampilkan lebih awal)</p>
        </div>

        <div>
            <span class="form-label">Status Saat Ini</span>
            <div><span class="badge <?= $statusClass ?> px-3 py-1 text-sm"><?= esc($statusText) ?></span></div>
            <p class="form-help">Status dapat diubah melalui tombol aksi di halaman daftar ronde</p>
        </div>

        <div class="form-actions">
            <a href="<?= base_url('ronde') ?>" class="btn btn-outline-secondary">Batal</a>
            <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i>Perbarui Ronde</button>
        </div>
        <?= csrf_field() ?>
    </form>
</div>
<?= $this->endSection() ?>
