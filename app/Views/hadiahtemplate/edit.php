<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'hadiah') ?>
<?php $this->setVar('breadcrumb', [
    ['label' => 'Dashboard', 'url' => base_url('dashboard')],
    ['label' => 'Template Hadiah', 'url' => base_url('hadiahtemplate')],
    ['label' => 'Edit', 'url' => null],
]) ?>

<?= $this->section('content') ?>
<?php
// Jumlah hadiah yang memakai template ini
$usedCount = \Config\Database::connect()->table('hadiah')
    ->where('template_id', $template['id'])
    ->countAllResults();
?>
<div class="page-header">
    <div>
        <h2 class="page-title">Edit Template Hadiah</h2>
        <p class="page-subtitle">Mengubah: <?= esc($template['name']) ?></p>
    </div>
    <div class="page-actions">
        <a href="<?= base_url('hadiahtemplate') ?>" class="btn btn-outline-secondary"><i class="fas fa-arrow-left"></i>Kembali</a>
    </div>
</div>

<?php if ($usedCount > 0): ?>
    <div class="alert alert-warning">
        <i class="fas fa-triangle-exclamation mt-0.5"></i>
        <div>Template ini dipakai oleh <?= $usedCount ?> hadiah. Perubahan akan mempengaruhi semua hadiah yang memakai template ini.</div>
    </div>
<?php endif; ?>

<form id="templateForm" action="<?= base_url('hadiahtemplate/update/' . $template['id']) ?>" method="post">
    <?= csrf_field() ?>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div class="space-y-5 lg:col-span-2">
            <div class="box">
                <div class="box-header"><h3 class="section-title"><i class="fas fa-info-circle text-primary"></i>Informasi Dasar</h3></div>
                <div class="box-body space-y-5">
                    <div>
                        <label for="name" class="form-label">Nama Template <span class="text-danger">*</span></label>
                        <input type="text" name="name" id="name" value="<?= old('name', $template['name']) ?>" required class="form-control" placeholder="Contoh: Template Elektronik Premium">
                    </div>
                    <div>
                        <label for="slug" class="form-label">Slug</label>
                        <input type="text" name="slug" id="slug" value="<?= old('slug', $template['slug']) ?>" readonly class="form-control" placeholder="Terisi otomatis">
                        <p class="form-help">Identifier unik untuk template (otomatis dari nama)</p>
                    </div>
                    <div>
                        <label for="description" class="form-label">Deskripsi</label>
                        <textarea name="description" id="description" rows="3" class="form-control" placeholder="Deskripsi singkat template (opsional)"><?= old('description', $template['description']) ?></textarea>
                        <p class="form-help">Maksimal 500 karakter</p>
                    </div>
                    <div class="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <div>
                            <label for="jumlah_default" class="form-label">Jumlah Default <span class="text-danger">*</span></label>
                            <input type="number" name="jumlah_default" id="jumlah_default" value="<?= old('jumlah_default', $template['jumlah_default']) ?>" min="1" required class="form-control">
                            <p class="form-help">Jumlah pemenang default untuk template ini</p>
                        </div>
                        <div>
                            <label for="brand_id" class="form-label">Brand</label>
                            <select name="brand_id" id="brand_id" class="form-select">
                                <option value="">— Pilih Brand —</option>
                                <?php foreach ($brands as $brand): ?>
                                    <option value="<?= $brand['id'] ?>" <?= (old('brand_id', $template['brand_id']) == $brand['id']) ? 'selected' : '' ?>><?= esc($brand['name']) ?></option>
                                <?php endforeach; ?>
                            </select>
                            <p class="form-help">Brand yang terkait dengan template ini</p>
                        </div>
                    </div>
                </div>
            </div>

            <div class="box">
                <div class="box-header"><h3 class="section-title"><i class="fas fa-image text-primary"></i>Media Saat Ini</h3></div>
                <div class="box-body grid grid-cols-1 gap-5 md:grid-cols-2">
                    <?php foreach ([
                        ['Gambar Template', $template['image_url'] ?? '', 'uploadImage', 'fa-camera', 'Ganti Gambar', 'Upload Gambar', 'Belum ada gambar'],
                        ['Background Layar', $template['bg_image_url'] ?? '', 'uploadBackground', 'fa-image', 'Ganti Background', 'Upload Background', 'Belum ada background'],
                    ] as [$label, $url, $fn, $icon, $ganti, $upload, $kosong]): ?>
                        <div>
                            <span class="form-label"><?= $label ?></span>
                            <?php if (! empty($url)): ?>
                                <div class="image-container group relative overflow-hidden rounded-md border border-slate-200">
                                    <img src="<?= esc($url, 'attr') ?>" alt="<?= esc($label) ?>" class="h-44 w-full object-cover">
                                    <div class="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
                                        <button type="button" onclick="<?= $fn ?>(<?= $template['id'] ?>)" class="btn btn-light btn-sm"><i class="fas <?= $icon ?>"></i><?= $ganti ?></button>
                                    </div>
                                </div>
                            <?php else: ?>
                                <button type="button" onclick="<?= $fn ?>(<?= $template['id'] ?>)" class="upload-zone w-full">
                                    <i class="fas <?= $icon ?> mb-2 text-3xl text-slate-400"></i>
                                    <span class="block text-sm text-slate-500"><?= $kosong ?></span>
                                    <span class="mt-1 block text-sm font-medium text-primary"><?= $upload ?></span>
                                </button>
                            <?php endif; ?>
                        </div>
                    <?php endforeach; ?>
                </div>
            </div>
        </div>

        <div class="space-y-5">
            <div class="box p-5">
                <h3 class="section-title mb-3">Status Template</h3>
                <dl class="divide-y divide-slate-200/60 text-sm">
                    <div class="flex justify-between py-2"><dt class="text-slate-500">Dibuat</dt><dd class="font-medium"><?= $template['created_at'] ? date('d/m/Y', strtotime($template['created_at'])) : '-' ?></dd></div>
                    <?php if ($template['updated_at']): ?>
                        <div class="flex justify-between py-2"><dt class="text-slate-500">Terakhir diubah</dt><dd class="font-medium"><?= date('d/m/Y H:i', strtotime($template['updated_at'])) ?></dd></div>
                    <?php endif; ?>
                    <div class="flex items-center justify-between py-2"><dt class="text-slate-500">Dipakai oleh</dt><dd class="text-lg font-medium text-primary"><?= $usedCount ?> hadiah</dd></div>
                </dl>
            </div>

            <div class="box p-5">
                <h3 class="section-title mb-3">Aksi Cepat</h3>
                <div class="flex flex-col gap-2">
                    <a href="<?= base_url('hadiah/tambah?template=' . $template['id']) ?>" class="btn btn-outline-secondary w-full"><i class="fas fa-plus text-lime-700"></i>Buat Hadiah Baru</a>
                    <button type="button" onclick="if (confirm('Duplikasi template akan membuat salinan dengan nama berbeda. Lanjutkan?')) { duplicateTemplate(<?= $template['id'] ?>) }" class="btn btn-outline-secondary w-full"><i class="fas fa-copy text-primary"></i>Duplikasi Template</button>
                </div>
            </div>

            <div class="box p-5">
                <h3 class="section-title mb-3">Pratinjau Template</h3>
                <div class="overflow-hidden rounded-md border border-slate-200">
                    <div class="h-28 bg-gradient-to-br from-theme-1 to-theme-2">
                        <?php if (! empty($template['image_url'])): ?>
                            <img src="<?= esc($template['image_url'], 'attr') ?>" alt="Pratinjau" class="h-full w-full object-cover">
                        <?php else: ?>
                            <div class="flex h-full items-center justify-center"><i class="fas fa-clone text-3xl text-white/40"></i></div>
                        <?php endif; ?>
                    </div>
                    <div class="p-3">
                        <h4 id="previewName" class="font-medium text-slate-800"><?= esc($template['name']) ?></h4>
                        <p id="previewDescription" class="mt-0.5 line-clamp-2 text-xs text-slate-500"><?= esc($template['description'] ?? 'Deskripsi template') ?></p>
                        <div class="mt-2 flex items-center justify-between text-xs">
                            <span class="text-slate-500">Jumlah default</span>
                            <span id="previewJumlah" class="font-medium text-slate-800"><?= esc($template['jumlah_default']) ?></span>
                        </div>
                    </div>
                </div>
            </div>

            <div class="sticky top-4 flex flex-col gap-2">
                <button type="submit" class="btn btn-primary btn-lg w-full"><i class="fas fa-save"></i>Simpan Perubahan</button>
                <a href="<?= base_url('hadiahtemplate') ?>" class="btn btn-outline-secondary w-full">Batal</a>
                <?php if ($usedCount === 0): ?>
                    <button type="button" onclick="hapusTemplate(<?= $template['id'] ?>)" class="btn btn-outline-danger w-full"><i class="fas fa-trash"></i>Hapus Template</button>
                <?php endif; ?>
            </div>
        </div>
    </div>
</form>

<!-- Modal upload gambar -->
<div id="uploadImageModal" class="modal-backdrop hidden">
    <div class="modal-box max-w-md">
        <form id="uploadImageForm" enctype="multipart/form-data">
            <div class="modal-header">
                <h3 class="section-title">Upload Gambar Template</h3>
                <button type="button" onclick="closeUploadModal('uploadImageModal')" class="text-slate-400 hover:text-slate-600" aria-label="Tutup"><i class="fas fa-xmark"></i></button>
            </div>
            <div class="modal-body">
                <input type="hidden" id="template_id_image" name="template_id">
                <input type="file" name="image" accept="image/jpeg,image/png" required class="block w-full text-sm text-slate-500 file:mr-4 file:rounded-md file:border-0 file:bg-primary/10 file:px-4 file:py-2 file:text-sm file:font-medium file:text-primary hover:file:bg-primary/20">
                <p class="form-help">Maks. 20 MB. Format: JPG, PNG</p>
            </div>
            <div class="modal-footer">
                <button type="button" onclick="closeUploadModal('uploadImageModal')" class="btn btn-outline-secondary">Batal</button>
                <button type="submit" class="btn btn-primary"><i class="fas fa-upload"></i>Upload</button>
            </div>
            <?= csrf_field() ?>
        </form>
    </div>
</div>

<!-- Modal upload background -->
<div id="uploadBgModal" class="modal-backdrop hidden">
    <div class="modal-box max-w-md">
        <form id="uploadBgForm" enctype="multipart/form-data">
            <div class="modal-header">
                <h3 class="section-title">Upload Background Template</h3>
                <button type="button" onclick="closeUploadModal('uploadBgModal')" class="text-slate-400 hover:text-slate-600" aria-label="Tutup"><i class="fas fa-xmark"></i></button>
            </div>
            <div class="modal-body">
                <input type="hidden" id="template_id_bg" name="template_id">
                <input type="file" name="background" accept="image/jpeg,image/png" required class="block w-full text-sm text-slate-500 file:mr-4 file:rounded-md file:border-0 file:bg-primary/10 file:px-4 file:py-2 file:text-sm file:font-medium file:text-primary hover:file:bg-primary/20">
                <p class="form-help">Maks. 50 MB. Resolusi rekomendasi: 1920×1080</p>
            </div>
            <div class="modal-footer">
                <button type="button" onclick="closeUploadModal('uploadBgModal')" class="btn btn-outline-secondary">Batal</button>
                <button type="submit" class="btn btn-primary"><i class="fas fa-upload"></i>Upload</button>
            </div>
            <?= csrf_field() ?>
        </form>
    </div>
</div>
<?= $this->endSection() ?>

<?= $this->section('scripts') ?>
<script>
    const baseUrl = '<?= rtrim(base_url(), "/") ?>';

    function uploadImage(id) {
        document.getElementById('template_id_image').value = id;
        document.getElementById('uploadImageModal').classList.remove('hidden');
    }
    
    function uploadBackground(id) {
        document.getElementById('template_id_bg').value = id;
        document.getElementById('uploadBgModal').classList.remove('hidden');
    }
    
    function closeUploadModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
    }

    // Generate slug from name
    document.getElementById('name').addEventListener('input', function() {
        const name = this.value.trim();
        const slug = name.toLowerCase()
            .replace(/[^a-z0-9 -]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-');
        
        document.getElementById('slug').value = slug;
        document.getElementById('previewName').textContent = name || 'Nama Template';
    });

    // Live preview update
    document.getElementById('description').addEventListener('input', function() {
        document.getElementById('previewDescription').textContent = this.value || 'Deskripsi template';
    });
    
    document.getElementById('jumlah_default').addEventListener('input', function() {
        document.getElementById('previewJumlah').textContent = this.value || '1';
    });

    // Form validation
    document.getElementById('templateForm').addEventListener('submit', function(e) {
        const name = document.getElementById('name').value.trim();
        const jumlah = document.getElementById('jumlah_default').value;
        
        if (name.length < 3) {
            e.preventDefault();
            alert('Nama template minimal 3 karakter');
            return false;
        }
        
        if (jumlah < 1) {
            e.preventDefault();
            alert('Jumlah default minimal 1');
            return false;
        }
    });
    
    // Delete template
    function hapusTemplate(id) {
        if (!confirm('Apakah Anda yakin ingin menghapus template ini?\n\nPeringatan: Tindakan ini tidak dapat dibatalkan!')) {
            return;
        }
        
        fetch(`${baseUrl}/hadiahtemplate/hapus/${id}`, {
            method: 'DELETE',
            headers: {
                'X-Requested-With': 'XMLHttpRequest',
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: '<?= csrf_token() ?>=<?= csrf_hash() ?>'
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                window.location.href = '<?= base_url('hadiahtemplate') ?>';
            } else {
                alert(data.message || 'Gagal menghapus template');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Terjadi kesalahan saat menghapus');
        });
    }
    
    // Duplicate template
    function duplicateTemplate(id) {
        // This would need a new endpoint in controller
        alert('Fitur duplikasi akan segera tersedia');
    }
    
    // Upload forms handlers
    document.getElementById('uploadImageForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const templateId = formData.get('template_id');
        try {
            const response = await fetch(`${baseUrl}/hadiahtemplate/upload-gambar/${templateId}`, {
                method: 'POST',
                headers: { 'X-Requested-With': 'XMLHttpRequest' },
                body: formData
            });
            const result = await response.json();
            if (result.success) location.reload();
            else alert(result.message || 'Gagal upload gambar');
        } catch (err) {
            console.error(err); alert('Terjadi kesalahan saat upload');
        }
    });

    document.getElementById('uploadBgForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const templateId = formData.get('template_id');
        try {
            const response = await fetch(`${baseUrl}/hadiahtemplate/upload-background/${templateId}`, {
                method: 'POST',
                headers: { 'X-Requested-With': 'XMLHttpRequest' },
                body: formData
            });
            const result = await response.json();
            if (result.success) location.reload();
            else alert(result.message || 'Gagal upload background');
        } catch (err) {
            console.error(err); alert('Terjadi kesalahan saat upload');
        }
    });

    // Close modals when clicking outside
    window.onclick = function(event) {
        const modals = ['uploadImageModal', 'uploadBgModal'];
        modals.forEach(modalId => {
            const modal = document.getElementById(modalId);
            if (event.target == modal) {
                closeUploadModal(modalId);
            }
        });
    }
</script>
<?= $this->endSection() ?>
