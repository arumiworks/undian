<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'ronde') ?>
<?php $this->setVar('breadcrumb', [
    ['label' => 'Dashboard', 'url' => base_url('dashboard')],
    ['label' => 'Ronde', 'url' => base_url('ronde')],
    ['label' => 'Tambah', 'url' => null],
]) ?>

<?= $this->section('content') ?>
<div class="page-header">
    <div>
        <h2 class="page-title">Tambah Ronde</h2>
        <p class="page-subtitle">Buat ronde undian baru untuk acara</p>
    </div>
    <div class="page-actions">
        <a href="<?= base_url('ronde') ?>" class="btn btn-outline-secondary"><i class="fas fa-arrow-left"></i>Kembali</a>
    </div>
</div>

<div class="box max-w-3xl p-5">
    <form action="<?= base_url('ronde/simpan') ?>" method="POST" class="space-y-5">
        <div>
            <label for="nama" class="form-label">Nama Ronde</label>
            <input type="text" id="nama" name="nama" class="form-control" value="<?= old('nama') ?>" placeholder="Contoh: Ronde 1 - Doorprize" required>
            <?php if (isset($validation) && $validation->hasError('nama')): ?>
                <p class="form-error"><?= esc($validation->getError('nama')) ?></p>
            <?php endif; ?>
        </div>

        <div>
            <label for="urutan" class="form-label">Urutan</label>
            <input type="number" id="urutan" name="urutan" min="1" class="form-control" value="<?= old('urutan', $lastUrutan) ?>" required>
            <?php if (isset($validation) && $validation->hasError('urutan')): ?>
                <p class="form-error"><?= esc($validation->getError('urutan')) ?></p>
            <?php endif; ?>
            <p class="form-help">Urutan untuk menampilkan ronde (angka lebih kecil ditampilkan lebih awal)</p>
        </div>

        <div>
            <label for="status" class="form-label">Status</label>
            <select id="status" name="status" class="form-select" required>
                <option value="draft" <?= old('status') == 'draft' ? 'selected' : '' ?>>Draft</option>
                <option value="open" <?= old('status') == 'open' ? 'selected' : '' ?>>Dibuka</option>
                <option value="closed" <?= old('status') == 'closed' ? 'selected' : '' ?>>Ditutup</option>
            </select>
            <?php if (isset($validation) && $validation->hasError('status')): ?>
                <p class="form-error"><?= esc($validation->getError('status')) ?></p>
            <?php endif; ?>
        </div>

        <div class="form-actions">
            <a href="<?= base_url('ronde') ?>" class="btn btn-outline-secondary">Batal</a>
            <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i>Simpan Ronde</button>
        </div>
        <?= csrf_field() ?>
    </form>
</div>
<?= $this->endSection() ?>
