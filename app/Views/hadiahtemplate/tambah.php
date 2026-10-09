<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'hadiah') ?>
<?php $this->setVar('breadcrumb', [
    ['label' => 'Dashboard', 'url' => base_url('dashboard')],
    ['label' => 'Template Hadiah', 'url' => base_url('hadiahtemplate')],
    ['label' => 'Tambah', 'url' => null],
]) ?>

<?= $this->section('content') ?>
<div class="page-header">
    <div>
        <h2 class="page-title">Tambah Template Hadiah</h2>
        <p class="page-subtitle">Isi informasi template untuk dipakai saat membuat hadiah</p>
    </div>
    <div class="page-actions">
        <a href="<?= base_url('hadiahtemplate') ?>" class="btn btn-outline-secondary"><i class="fas fa-arrow-left"></i>Kembali</a>
    </div>
</div>

<form id="templateForm" action="<?= base_url('hadiahtemplate/simpan') ?>" method="post" enctype="multipart/form-data">
    <?= csrf_field() ?>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div class="space-y-5 lg:col-span-2">
            <div class="box">
                <div class="box-header"><h3 class="section-title"><i class="fas fa-info-circle text-primary"></i>Informasi Dasar</h3></div>
                <div class="box-body space-y-5">
                    <div>
                        <label for="name" class="form-label">Nama Template <span class="text-danger">*</span></label>
                        <input type="text" name="name" id="name" value="<?= old('name') ?>" required class="form-control" placeholder="Contoh: Template Elektronik Premium">
                    </div>
                    <div>
                        <label for="slug" class="form-label">Slug</label>
                        <input type="text" name="slug" id="slug" value="<?= old('slug') ?>" readonly class="form-control" placeholder="Terisi otomatis">
                        <p class="form-help">Identifier unik untuk template (otomatis dari nama)</p>
                    </div>
                    <div>
                        <label for="description" class="form-label">Deskripsi</label>
                        <textarea name="description" id="description" rows="3" class="form-control" placeholder="Deskripsi singkat template (opsional)"><?= old('description') ?></textarea>
                        <p class="form-help">Maksimal 500 karakter</p>
                    </div>
                    <div class="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <div>
                            <label for="jumlah_default" class="form-label">Jumlah Default <span class="text-danger">*</span></label>
                            <input type="number" name="jumlah_default" id="jumlah_default" value="<?= old('jumlah_default', 1) ?>" min="1" required class="form-control">
                            <p class="form-help">Jumlah pemenang default untuk template ini</p>
                        </div>
                        <div>
                            <label for="brand_id" class="form-label">Brand</label>
                            <select name="brand_id" id="brand_id" class="form-select">
                                <option value="">— Pilih Brand —</option>
                                <?php foreach ($brands as $brand): ?>
                                    <option value="<?= $brand['id'] ?>" <?= old('brand_id') == $brand['id'] ? 'selected' : '' ?>><?= esc($brand['name']) ?></option>
                                <?php endforeach; ?>
                            </select>
                            <p class="form-help">Brand yang terkait dengan template ini</p>
                        </div>
                    </div>
                </div>
            </div>

            <div class="box">
                <div class="box-header"><h3 class="section-title"><i class="fas fa-image text-primary"></i>Media</h3></div>
                <div class="box-body grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div>
                        <span class="form-label">Gambar Template</span>
                        <input type="file" name="image" id="image" accept="image/jpeg,image/png" onchange="previewImage(this, 'imagePreview')" class="hidden">
                        <label for="image" class="upload-zone">
                            <span id="imagePreviewContainer" class="mb-3 hidden"><img id="imagePreview" class="mx-auto max-h-40 rounded-md shadow-sm" alt="Pratinjau gambar"></span>
                            <i class="fas fa-cloud-upload-alt mb-2 text-3xl text-slate-400"></i>
                            <span class="block text-sm text-slate-600">Klik untuk upload gambar template</span>
                            <span class="form-help block">JPG, PNG maks. 20 MB</span>
                        </label>
                    </div>
                    <div>
                        <span class="form-label">Background Layar</span>
                        <input type="file" name="background" id="background" accept="image/jpeg,image/png" onchange="previewImage(this, 'bgPreview')" class="hidden">
                        <label for="background" class="upload-zone">
                            <span id="bgPreviewContainer" class="mb-3 hidden"><img id="bgPreview" class="mx-auto max-h-40 rounded-md shadow-sm" alt="Pratinjau background"></span>
                            <i class="fas fa-panorama mb-2 text-3xl text-slate-400"></i>
                            <span class="block text-sm text-slate-600">Klik untuk upload background</span>
                            <span class="form-help block">Rekomendasi 1920×1080, maks. 50 MB</span>
                        </label>
                    </div>
                </div>
            </div>
        </div>

        <div class="space-y-5">
            <div class="box p-5">
                <h3 class="section-title mb-3">Pratinjau Template</h3>
                <div class="overflow-hidden rounded-md border border-slate-200">
                    <div class="flex h-28 items-center justify-center bg-linear-to-br from-theme-1 to-theme-2"><i class="fas fa-clone text-3xl text-white/40"></i></div>
                    <div class="p-3">
                        <h4 id="previewName" class="font-medium text-slate-800">Nama Template</h4>
                        <p id="previewDescription" class="mt-0.5 text-xs text-slate-500">Deskripsi template</p>
                        <div class="mt-2 flex items-center justify-between text-xs">
                            <span class="text-slate-500">Jumlah default</span>
                            <span id="previewJumlah" class="font-medium text-slate-800">1</span>
                        </div>
                    </div>
                </div>
            </div>

            <div class="alert alert-primary mb-0">
                <i class="fas fa-lightbulb mt-0.5"></i>
                <ul class="list-inside list-disc space-y-1">
                    <li>Gunakan nama template yang jelas dan deskriptif</li>
                    <li>Gunakan gambar berkualitas tinggi</li>
                    <li>Background dipakai saat menampilkan undian</li>
                    <li>Template bisa dipakai berulang untuk membuat hadiah</li>
                </ul>
            </div>

            <div class="sticky top-4 flex flex-col gap-2">
                <button type="submit" class="btn btn-primary btn-lg w-full"><i class="fas fa-save"></i>Simpan Template</button>
                <a href="<?= base_url('hadiahtemplate') ?>" class="btn btn-outline-secondary w-full">Batal</a>
            </div>
        </div>
    </div>
</form>
<?= $this->endSection() ?>

<?= $this->section('scripts') ?>
<script>
    const MB = 1024 * 1024;

    document.getElementById('name').addEventListener('input', function () {
        const name = this.value.trim();
        document.getElementById('slug').value = name.toLowerCase()
            .replace(/[^a-z0-9 -]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-');
        document.getElementById('previewName').textContent = name || 'Nama Template';
    });

    function previewImage(input, previewId) {
        if (!input.files || !input.files[0]) return;
        const reader = new FileReader();
        reader.onload = e => {
            document.getElementById(previewId).src = e.target.result;
            document.getElementById(previewId + 'Container').classList.remove('hidden');
        };
        reader.readAsDataURL(input.files[0]);
    }

    document.getElementById('description').addEventListener('input', function () {
        document.getElementById('previewDescription').textContent = this.value || 'Deskripsi template';
    });
    document.getElementById('jumlah_default').addEventListener('input', function () {
        document.getElementById('previewJumlah').textContent = this.value || '1';
    });

    document.getElementById('templateForm').addEventListener('submit', function (e) {
        const name = document.getElementById('name').value.trim();
        const jumlah = document.getElementById('jumlah_default').value;
        const image = document.getElementById('image').files[0];
        const background = document.getElementById('background').files[0];
        let pesan = '';

        if (name.length < 3) pesan = 'Nama template minimal 3 karakter';
        else if (jumlah < 1) pesan = 'Jumlah default minimal 1';
        else if (image && image.size > 20 * MB) pesan = 'Ukuran gambar maksimal 20 MB';
        else if (background && background.size > 50 * MB) pesan = 'Ukuran background maksimal 50 MB';

        if (pesan) {
            e.preventDefault();
            showToast(pesan, 'error');
        }
    });
</script>
<?= $this->endSection() ?>
