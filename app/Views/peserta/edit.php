<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'peserta') ?>
<?php $this->setVar('breadcrumb', [
    ['label' => 'Dashboard', 'url' => base_url('dashboard')],
    ['label' => 'Peserta', 'url' => base_url('peserta')],
    ['label' => 'Edit', 'url' => null],
]) ?>

<?= $this->section('content') ?>
<div class="page-header">
    <div>
        <h2 class="page-title">Edit Peserta</h2>
        <p class="page-subtitle">Edit data peserta <?= esc($peserta['nama']) ?></p>
    </div>
    <div class="page-actions">
        <a href="<?= base_url('peserta') ?>" class="btn btn-outline-secondary"><i class="fas fa-arrow-left"></i>Kembali</a>
    </div>
</div>

<div class="box max-w-3xl p-5">
    <form action="<?= base_url('peserta/update/' . $peserta['id']) ?>" method="post" enctype="multipart/form-data" class="space-y-5">
        <div class="flex flex-col items-center gap-3 sm:flex-row sm:gap-5">
            <div class="image-fit h-24 w-24 shrink-0 overflow-hidden rounded-full border-4 border-slate-100 shadow-sm">
                <img id="avatar-preview" src="<?= esc(upload_url($peserta['avatar_url']) ?: base_url('assets/img/default-avatar.png'), 'attr') ?>" alt="Foto <?= esc($peserta['nama']) ?>">
            </div>
            <div class="text-center sm:text-left">
                <label class="btn btn-outline-primary">
                    <i class="fas fa-upload"></i>Ubah Foto
                    <input type="file" name="avatar" id="avatar" class="hidden" accept="image/jpeg,image/png" onchange="previewImage(this)">
                </label>
                <p class="form-help">Format: JPG, JPEG, PNG (maks. 2 MB)</p>
            </div>
        </div>

        <div>
            <label for="nama" class="form-label">Nama Peserta <span class="text-danger">*</span></label>
            <input type="text" id="nama" name="nama" value="<?= old('nama', $peserta['nama']) ?>" class="form-control" placeholder="Masukkan nama lengkap" required>
        </div>

        <div>
            <label for="kontak" class="form-label">Kontak</label>
            <input type="text" id="kontak" name="kontak" value="<?= old('kontak', $peserta['kontak']) ?>" class="form-control" placeholder="Email atau nomor telepon">
        </div>

        <div>
            <label for="kupon_undian" class="form-label">Kupon Undian</label>
            <input type="text" id="kupon_undian" name="kupon_undian" value="<?= old('kupon_undian', $peserta['kupon_undian']) ?>" class="form-control" placeholder="Kosongkan untuk generate otomatis">
            <p class="form-help">Format: RCK-XXXXX (5 karakter alfanumerik)</p>
        </div>

        <div>
            <span class="form-label">Status</span>
            <div class="flex items-center gap-5 text-sm">
                <label class="inline-flex items-center gap-2">
                    <input type="radio" name="aktif" value="1" class="form-radio h-4 w-4 border-slate-300 text-primary focus:ring-primary/20" <?= $peserta['aktif'] == 1 ? 'checked' : '' ?>>
                    Aktif
                </label>
                <label class="inline-flex items-center gap-2">
                    <input type="radio" name="aktif" value="0" class="form-radio h-4 w-4 border-slate-300 text-primary focus:ring-primary/20" <?= $peserta['aktif'] == 0 ? 'checked' : '' ?>>
                    Nonaktif
                </label>
            </div>
        </div>

        <div class="rounded-md bg-slate-50 p-4">
            <h3 class="mb-2 text-sm font-medium text-slate-700">Informasi Tambahan</h3>
            <dl class="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div><dt class="inline text-slate-500">ID Peserta:</dt> <dd class="ml-1 inline font-mono"><?= str_pad((string) $peserta['id'], 6, '0', STR_PAD_LEFT) ?></dd></div>
                <div><dt class="inline text-slate-500">External Code:</dt> <dd class="ml-1 inline font-mono"><?= esc($peserta['external_code']) ?></dd></div>
                <div><dt class="inline text-slate-500">Dibuat pada:</dt> <dd class="ml-1 inline"><?= $peserta['created_at'] ? date('d/m/Y H:i', strtotime($peserta['created_at'])) : '-' ?></dd></div>
                <div><dt class="inline text-slate-500">Diupdate pada:</dt> <dd class="ml-1 inline"><?= $peserta['updated_at'] ? date('d/m/Y H:i', strtotime($peserta['updated_at'])) : '-' ?></dd></div>
            </dl>
        </div>

        <div class="form-actions">
            <a href="<?= base_url('peserta') ?>" class="btn btn-outline-secondary">Batal</a>
            <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i>Simpan Perubahan</button>
        </div>
        <?= csrf_field() ?>
    </form>
</div>
<?= $this->endSection() ?>

<?= $this->section('scripts') ?>
<script>
    function previewImage(input) {
        const file = input.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = e => document.getElementById('avatar-preview').src = e.target.result;
        reader.readAsDataURL(file);
    }
</script>
<?= $this->endSection() ?>
