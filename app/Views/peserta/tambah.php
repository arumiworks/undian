<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'peserta') ?>
<?php $this->setVar('breadcrumb', [
    ['label' => 'Dashboard', 'url' => base_url('dashboard')],
    ['label' => 'Peserta', 'url' => base_url('peserta')],
    ['label' => 'Tambah', 'url' => null],
]) ?>

<?= $this->section('content') ?>
<div class="page-header">
    <div>
        <h2 class="page-title">Tambah Peserta</h2>
        <p class="page-subtitle">Tambahkan peserta baru ke dalam sistem</p>
    </div>
    <div class="page-actions">
        <a href="<?= base_url('peserta') ?>" class="btn btn-outline-secondary"><i class="fas fa-arrow-left"></i>Kembali</a>
    </div>
</div>

<div class="box max-w-3xl p-5">
    <form action="<?= base_url('peserta/simpan') ?>" method="post" enctype="multipart/form-data" class="space-y-5">
        <div class="flex flex-col items-center gap-3 sm:flex-row sm:gap-5">
            <div class="image-fit h-24 w-24 shrink-0 overflow-hidden rounded-full border-4 border-slate-100 shadow-sm">
                <img id="avatar-preview" src="<?= base_url('assets/img/default-avatar.png') ?>" alt="Pratinjau foto">
            </div>
            <div class="text-center sm:text-left">
                <label class="btn btn-outline-primary">
                    <i class="fas fa-upload"></i>Pilih Foto
                    <input type="file" name="avatar" id="avatar" class="hidden" accept="image/jpeg,image/png" onchange="previewImage(this)">
                </label>
                <p class="form-help">Format: JPG, JPEG, PNG (maks. 2 MB)</p>
            </div>
        </div>

        <div>
            <label for="nama" class="form-label">Nama Peserta <span class="text-danger">*</span></label>
            <input type="text" id="nama" name="nama" value="<?= old('nama') ?>" class="form-control" placeholder="Masukkan nama lengkap" required>
        </div>

        <div>
            <label for="kontak" class="form-label">Kontak</label>
            <input type="text" id="kontak" name="kontak" value="<?= old('kontak') ?>" class="form-control" placeholder="Email atau nomor telepon">
        </div>

        <div>
            <label for="kupon_undian" class="form-label">Kupon Undian</label>
            <input type="text" id="kupon_undian" name="kupon_undian" value="<?= old('kupon_undian') ?>" class="form-control" maxlength="20" placeholder="Kosongkan untuk generate otomatis">
            <p class="form-help">Kosongkan untuk dibuat otomatis (RCK-XXXXX). Isi manual: huruf, angka, tanda - atau _, maks. 20 karakter.</p>
        </div>

        <div class="form-actions">
            <a href="<?= base_url('peserta') ?>" class="btn btn-outline-secondary">Batal</a>
            <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i>Simpan</button>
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
