<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'hadiah') ?>
<?php $this->setVar('libs', ['sweetalert2']) ?>
<?php $this->setVar('breadcrumb', [
    ['label' => 'Dashboard', 'url' => base_url('dashboard')],
    ['label' => 'Hadiah', 'url' => base_url('hadiah')],
    ['label' => 'Edit', 'url' => null],
]) ?>

<?= $this->section('content') ?>
<?php
$hasWinners = $winnerCount > 0;
$teksSaran  = $latarSaran['disarankan'][0] . '×' . $latarSaran['disarankan'][1] . ' px'
    . ($latarSaran['disarankan'] !== $latarSaran['minimal'] ? ' (minimal ' . $latarSaran['minimal'][0] . '×' . $latarSaran['minimal'][1] . ' px)' : '');
?>
<div class="page-header">
    <div>
        <h2 class="page-title">Edit Hadiah <span class="ml-1 text-slate-400">#<?= str_pad((string) $hadiah['id'], 4, '0', STR_PAD_LEFT) ?></span></h2>
        <p class="page-subtitle">Mengubah: <?= esc($hadiah['nama']) ?></p>
    </div>
    <div class="page-actions">
        <a href="<?= base_url('hadiah') ?>" class="btn btn-outline-secondary"><i class="fas fa-arrow-left"></i>Kembali</a>
    </div>
</div>

<?php if ($hasWinners): ?>
    <div class="alert alert-warning">
        <i class="fas fa-triangle-exclamation mt-0.5"></i>
        <div>
            <p class="font-medium">Hadiah sudah memiliki pemenang</p>
            <p class="mt-1">Hadiah ini sudah memiliki <?= $winnerCount ?> pemenang. Perubahan jumlah pemenang atau pengaturan undian mungkin mempengaruhi undian yang sedang berjalan.</p>
        </div>
    </div>
<?php endif; ?>

<form action="<?= base_url('hadiah/update/' . $hadiah['id']) ?>" method="post" id="hadiahForm">
    <?= csrf_field() ?>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div class="space-y-5 lg:col-span-2">
            <!-- Informasi dasar -->
            <div class="box">
                <div class="box-header"><h3 class="section-title"><i class="fas fa-info-circle text-primary"></i>Informasi Dasar</h3></div>
                <div class="box-body space-y-5">
                    <div>
                        <label for="nama" class="form-label">Nama Hadiah <span class="text-danger">*</span></label>
                        <input type="text" name="nama" id="nama" value="<?= old('nama', $hadiah['nama']) ?>" required class="form-control" placeholder="Contoh: iPhone 15 Pro Max">
                    </div>
                    <div>
                        <label for="deskripsi" class="form-label">Deskripsi</label>
                        <textarea name="deskripsi" id="deskripsi" rows="3" class="form-control" placeholder="Deskripsi singkat hadiah (opsional)"><?= old('deskripsi', $hadiah['deskripsi']) ?></textarea>
                        <p class="form-help">Maksimal 500 karakter</p>
                    </div>
                    <div class="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <div>
                            <label for="jumlah_default" class="form-label">Jumlah Pemenang <span class="text-danger">*</span></label>
                            <input type="number" name="jumlah_default" id="jumlah_default" value="<?= old('jumlah_default', $hadiah['jumlah_default']) ?>" min="1" required class="form-control">
                            <p class="form-help">Kuota pemenang untuk hadiah ini</p>
                        </div>
                        <div>
                            <label for="urutan_display" class="form-label">Urutan Tampil <span class="text-danger">*</span></label>
                            <input type="number" name="urutan_display" id="urutan_display" value="<?= old('urutan_display', $hadiah['urutan_display']) ?>" min="1" required class="form-control">
                            <p class="form-help">Urutan prioritas hadiah</p>
                        </div>
                    </div>
                </div>
            </div>

            <?php if (! empty($templates)): ?>
                <!-- Template -->
                <div class="box">
                    <div class="box-header"><h3 class="section-title"><i class="fas fa-palette text-primary"></i>Template Hadiah</h3></div>
                    <div class="box-body">
                        <label for="template_id" class="form-label">Template Hadiah (opsional)</label>
                        <select name="template_id" id="template_id" class="form-select">
                            <option value="">— Tidak memakai template —</option>
                            <?php foreach ($templates as $template): ?>
                                <option value="<?= $template['id'] ?>" <?= (isset($hadiah['template_id']) && $hadiah['template_id'] == $template['id']) ? 'selected' : '' ?>
                                    data-image="<?= esc(upload_url($template['image_url'] ?? null), 'attr') ?>"
                                    data-bg-image="<?= esc(upload_url($template['bg_image_url'] ?? null), 'attr') ?>"
                                    data-jumlah="<?= esc($template['jumlah_default'] ?? 1, 'attr') ?>">
                                    <?= esc($template['name']) ?>
                                </option>
                            <?php endforeach; ?>
                        </select>
                        <p class="form-help">Pilih template untuk mengisi otomatis beberapa field</p>

                        <div id="templatePreview" class="mt-4 hidden rounded-md bg-slate-50 p-4">
                            <h4 class="mb-2 text-sm font-medium text-slate-700">Pratinjau Template</h4>
                            <div class="grid grid-cols-2 gap-4 text-sm text-slate-500">
                                <div>Gambar hadiah<img id="templateImagePreview" class="mt-2 h-32 w-full rounded-sm border border-slate-200 bg-white object-contain" alt=""></div>
                                <div>Background<img id="templateBgPreview" class="mt-2 h-32 w-full rounded-sm border border-slate-200 bg-white object-contain" alt=""></div>
                            </div>
                            <p class="mt-3 text-sm">Jumlah default: <span id="templateJumlahPreview" class="font-medium text-slate-800"></span></p>
                        </div>
                    </div>
                </div>
            <?php endif; ?>

            <!-- Preset tampilan -->
            <div class="box">
                <div class="box-header"><h3 class="section-title"><i class="fas fa-display text-primary"></i>Tampilan Layar</h3></div>
                <div class="box-body">
                    <label for="preset_id" class="form-label">Preset tampilan undian</label>
                    <select name="preset_id" id="preset_id" class="form-select">
                        <option value="">— Ikut preset acara / default —</option>
                        <?php foreach ($presets as $p): ?>
                            <option value="<?= $p['id'] ?>" <?= (string) old('preset_id', $hadiah['preset_id'] ?? '') === (string) $p['id'] ? 'selected' : '' ?>><?= esc($p['name']) ?><?= $p['is_default'] ? ' (default)' : '' ?></option>
                        <?php endforeach; ?>
                    </select>
                    <p class="form-help">Tema & tata letak layar saat hadiah ini diundi. Kelola di <a class="text-primary underline" href="<?= base_url('preset') ?>">Preset Tampilan</a>.</p>
                </div>
            </div>

            <!-- Pengaturan undian -->
            <div class="box">
                <div class="box-header"><h3 class="section-title"><i class="fas fa-cog text-primary"></i>Pengaturan Undian</h3></div>
                <div class="box-body space-y-3">
                    <label for="bolehMenangLebihDariSatu" class="flex cursor-pointer items-center gap-4 rounded-md bg-slate-50 p-4">
                        <span class="flex-1">
                            <span class="block font-medium text-slate-700">Boleh Menang Hadiah Lain</span>
                            <span class="mt-0.5 block text-sm text-slate-500">Peserta yang sudah menang hadiah ini masih bisa menang hadiah lain</span>
                        </span>
                        <input type="checkbox" class="form-switch" name="bolehMenangLebihDariSatu" id="bolehMenangLebihDariSatu" value="1" <?= old('bolehMenangLebihDariSatu', $hadiah['bolehMenangLebihDariSatu']) ? 'checked' : '' ?>>
                    </label>
                    <label for="bolehMenangLagiSamaPrize" class="flex cursor-pointer items-center gap-4 rounded-md bg-slate-50 p-4">
                        <span class="flex-1">
                            <span class="block font-medium text-slate-700">Boleh Menang Lagi (hadiah sama)</span>
                            <span class="mt-0.5 block text-sm text-slate-500">Peserta bisa menang hadiah yang sama di ronde berbeda</span>
                        </span>
                        <input type="checkbox" class="form-switch" name="bolehMenangLagiSamaPrize" id="bolehMenangLagiSamaPrize" value="1" <?= old('bolehMenangLagiSamaPrize', $hadiah['bolehMenangLagiSamaPrize']) ? 'checked' : '' ?>>
                    </label>
                </div>
            </div>
        </div>

        <!-- Sisi kanan -->
        <div class="space-y-5">
            <!-- Media -->
            <div class="box">
                <div class="box-header"><h3 class="section-title"><i class="fas fa-image text-primary"></i>Media</h3></div>
                <div class="box-body space-y-5">
                    <?php foreach ([
                        'gambar'     => ['Gambar Hadiah', upload_url($hadiah['gambar_url']), 'fa-camera', 'Ganti Gambar', 'Upload Gambar', 'Belum ada gambar', 'maks. 20 MB · disarankan persegi 1:1, minimal 800×800 px'],
                        'background' => ['Latar Layar Undian', upload_url($hadiah['bg_image_url']), 'fa-image', 'Ganti Latar', 'Upload Latar', 'Belum ada latar — memakai latar acara', 'maks. 50 MB · layar ' . $latarSaran['label'] . ': disarankan ' . $teksSaran],
                        'judul'      => ['Gambar Judul di Layar', upload_url($hadiah['judul_gambar_url'] ?? null), 'fa-heading', 'Ganti Gambar Judul', 'Upload Gambar Judul', 'Belum ada — layar menampilkan teks nama hadiah', 'maks. 5 MB · PNG transparan mendatar, disarankan 2400×600 px (4:1), lebar min. 1200 px, rasio 1,5:1 – 10:1'],
                    ] as $tipe => [$label, $url, $icon, $ganti, $upload, $kosong, $batas]): ?>
                        <div>
                            <span class="form-label"><?= $label ?></span>
                            <?php if ($url): ?>
                                <div class="image-container group relative overflow-hidden rounded-md border border-slate-200 bg-white">
                                    <img src="<?= esc($url, 'attr') ?>?t=<?= time() ?>" alt="<?= esc($label) ?>" class="h-44 w-full object-contain<?= $tipe === 'judul' ? ' bg-slate-800 p-3' : '' ?>">
                                    <div class="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
                                        <button type="button" onclick="showUploadModal('<?= $tipe ?>')" class="btn btn-light btn-sm"><i class="fas <?= $icon ?>"></i><?= $ganti ?></button>
                                    </div>
                                </div>
                            <?php else: ?>
                                <button type="button" onclick="showUploadModal('<?= $tipe ?>')" class="upload-zone w-full">
                                    <i class="fas <?= $icon ?> mb-2 text-3xl text-slate-400"></i>
                                    <span class="block text-sm text-slate-500"><?= $kosong ?></span>
                                    <span class="mt-1 block text-sm font-medium text-primary"><?= $upload ?></span>
                                </button>
                            <?php endif; ?>
                            <p class="form-help">Format: JPG, PNG (<?= esc($batas) ?>)</p>
                            <?php if ($tipe === 'judul' && $url): ?>
                                <button type="button" onclick="hapusJudul()" class="btn btn-outline-danger btn-sm mt-2"><i class="fas fa-trash"></i>Lepas gambar judul</button>
                            <?php endif; ?>
                            <?php if ($tipe === 'background' && ($latarCek['status'] ?? null) === 'rasio'): ?>
                                <div class="alert alert-warning mb-0 mt-2"><i class="fas fa-triangle-exclamation mt-0.5"></i><div><p class="font-medium">Latar tidak cocok dengan layar acara</p><p class="mt-1"><?= esc($latarCek['pesan']) ?></p></div></div>
                            <?php endif; ?>
                        </div>
                    <?php endforeach; ?>
                </div>
            </div>

            <!-- Status -->
            <div class="box p-5">
                <h3 class="section-title mb-3">Status Hadiah</h3>
                <dl class="divide-y divide-slate-200/60 text-sm">
                    <div class="flex justify-between py-2"><dt class="text-slate-500">Dibuat</dt><dd class="font-medium"><?= $hadiah['created_at'] ? date('d/m/Y', strtotime($hadiah['created_at'])) : '-' ?></dd></div>
                    <?php if ($hadiah['updated_at'] && $hadiah['updated_at'] != $hadiah['created_at']): ?>
                        <div class="flex justify-between py-2"><dt class="text-slate-500">Terakhir diubah</dt><dd class="font-medium"><?= date('d/m/Y H:i', strtotime($hadiah['updated_at'])) ?></dd></div>
                    <?php endif; ?>
                    <div class="flex items-center justify-between py-2"><dt class="text-slate-500">Total pemenang</dt><dd class="text-lg font-medium text-primary"><?= $winnerCount ?></dd></div>
                </dl>
            </div>

            <!-- Pratinjau -->
            <div class="box p-5">
                <h3 class="section-title mb-3">Pratinjau Kartu</h3>
                <div class="overflow-hidden rounded-md border border-slate-200">
                    <div class="h-28 bg-linear-to-br from-theme-1 to-theme-2">
                        <?php if ($hadiah['gambar_url']): ?>
                            <img src="<?= esc(upload_url($hadiah['gambar_url']), 'attr') ?>?t=<?= time() ?>" alt="Pratinjau" id="cardPreviewImage" class="h-full w-full bg-white object-contain">
                        <?php else: ?>
                            <div class="flex h-full items-center justify-center"><i class="fas fa-gift text-3xl text-white/40"></i></div>
                        <?php endif; ?>
                    </div>
                    <div class="p-3">
                        <h4 id="previewNama" class="font-medium text-slate-800"><?= esc($hadiah['nama']) ?></h4>
                        <p id="previewDeskripsi" class="mt-0.5 line-clamp-2 text-xs text-slate-500"><?= esc($hadiah['deskripsi'] ?? 'Deskripsi hadiah') ?></p>
                        <div class="mt-2 flex items-center justify-between text-xs">
                            <span class="text-slate-500">Kuota</span>
                            <span id="previewKuota" class="font-medium text-slate-800"><?= $hadiah['jumlah_default'] ?></span>
                        </div>
                        <div class="mt-2 flex flex-wrap gap-1" id="badgesContainer">
                            <?php if ($hadiah['bolehMenangLebihDariSatu']): ?>
                                <span class="badge badge-primary" id="badgeMulti">Multi Win</span>
                            <?php endif; ?>
                            <?php if ($hadiah['bolehMenangLagiSamaPrize']): ?>
                                <span class="badge badge-pending" id="badgeRewin">Re-Win</span>
                            <?php endif; ?>
                        </div>
                    </div>
                </div>
            </div>

            <div class="sticky top-4 flex flex-col gap-2">
                <button type="submit" class="btn btn-primary btn-lg w-full"><i class="fas fa-save"></i>Simpan Perubahan</button>
                <a href="<?= base_url('hadiah') ?>" class="btn btn-outline-secondary w-full">Batal</a>
                <?php if (! $hasWinners): ?>
                    <button type="button" onclick="hapusHadiah(<?= $hadiah['id'] ?>)" class="btn btn-outline-danger w-full"><i class="fas fa-trash"></i>Hapus Hadiah</button>
                <?php endif; ?>
            </div>
        </div>
    </div>
</form>

<!-- Modal upload -->
<div id="uploadModal" class="modal-backdrop hidden">
    <div class="modal-box max-w-md">
        <form id="uploadForm" enctype="multipart/form-data">
            <div class="modal-header">
                <h3 class="section-title" id="modalTitle">Upload Gambar</h3>
                <button type="button" onclick="hideUploadModal()" class="text-slate-400 hover:text-slate-600" aria-label="Tutup"><i class="fas fa-xmark"></i></button>
            </div>
            <div class="modal-body">
                <input type="file" id="fileInput" class="hidden" accept="image/jpeg,image/png">
                <div class="upload-zone" id="dropZone" onclick="document.getElementById('fileInput').click()">
                    <i class="fas fa-cloud-upload-alt mb-2 text-3xl text-slate-400"></i>
                    <p class="text-sm text-slate-600">Klik atau seret berkas ke sini</p>
                    <p class="form-help" id="fileTypeDesc">Format: JPG, PNG (maks. 20 MB)</p>
                </div>
                <div class="alert mb-0 mt-4" id="latarPesan" role="status" hidden></div>
                <div class="mt-4 hidden" id="previewContainer">
                    <p class="form-label">Pratinjau</p>
                    <img id="uploadPreview" class="h-40 w-full rounded-md border border-slate-200 object-contain" alt="">
                </div>
                <div class="mt-4 hidden h-1 overflow-hidden rounded-full bg-slate-100" id="progressContainer">
                    <div class="h-full w-0 bg-success transition-all" id="progressBar"></div>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" onclick="hideUploadModal()" class="btn btn-outline-secondary">Batal</button>
                <button type="button" id="uploadButton" onclick="uploadFile()" class="btn btn-primary" disabled><i class="fas fa-upload"></i>Upload</button>
            </div>
        </form>
    </div>
</div>
<?= $this->endSection() ?>

<?= $this->section('scripts') ?>
<script src="<?= base_url('assets/js/latar-layar.js') ?>"></script>
<script src="<?= base_url('assets/js/judul-hadiah.js') ?>"></script>
<script>
    // Saran ukuran latar untuk layar acara aktif (AcaraModel::ukuranLatarDisarankan)
    const LATAR_SARAN = <?= json_encode($latarSaran, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>;
    const LATAR_TEKS = <?= json_encode('Layar ' . $latarSaran['label'] . ': disarankan ' . $teksSaran . '. JPG/PNG maks. 50 MB; rasio harus sama dengan layar (toleransi 3%), area aman 4% di tepi jangan berisi teks penting.', JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE) ?>;

    // Global variables
    let currentUploadType = '';
    let formChanged = false;
    let selectedFile = null;

    // Template selection functionality
    document.addEventListener('DOMContentLoaded', function() {
        // Initialize template selection
        const templateSelect = document.getElementById('template_id');
        if (templateSelect) {
            templateSelect.addEventListener('change', handleTemplateChange);

            // Trigger change on load if a template is selected
            if (templateSelect.value) {
                handleTemplateChange.call(templateSelect);
            }
        }

        // Live preview update
        document.getElementById('nama').addEventListener('input', function() {
            document.getElementById('previewNama').textContent = this.value || 'Nama Hadiah';
            formChanged = true;
        });

        document.getElementById('deskripsi').addEventListener('input', function() {
            document.getElementById('previewDeskripsi').textContent = this.value || 'Deskripsi hadiah';
            formChanged = true;
        });

        document.getElementById('jumlah_default').addEventListener('input', function() {
            document.getElementById('previewKuota').textContent = this.value || '1';
            formChanged = true;
        });

        // Toggle badge preview
        document.getElementById('bolehMenangLebihDariSatu').addEventListener('change', function() {
            updateBadge('badgeMulti', 'Multi Win', 'badge-primary', this.checked);
            formChanged = true;
        });

        document.getElementById('bolehMenangLagiSamaPrize').addEventListener('change', function() {
            updateBadge('badgeRewin', 'Re-Win', 'badge-pending', this.checked);
            formChanged = true;
        });

        // File upload handling
        setupFileUpload();
    });

    // Template change handler
    function handleTemplateChange() {
        const selectedOption = this.options[this.selectedIndex];
        const previewContainer = document.getElementById('templatePreview');

        if (selectedOption.value) {
            previewContainer.classList.remove('hidden');

            // Update preview images
            const imageUrl = selectedOption.getAttribute('data-image');
            const bgUrl = selectedOption.getAttribute('data-bg-image');
            const jumlah = selectedOption.getAttribute('data-jumlah');

            document.getElementById('templateImagePreview').src = imageUrl || '';
            document.getElementById('templateBgPreview').src = bgUrl || '';
            document.getElementById('templateJumlahPreview').textContent = jumlah || '1';

            // Auto-fill jumlah if empty
            const isiJumlah = document.getElementById('jumlah_default');
            const pakaiJumlah = () => {
                isiJumlah.value = jumlah;
                document.getElementById('previewKuota').textContent = jumlah;
            };
            if (jumlah && !isiJumlah.value) {
                pakaiJumlah();
            } else if (jumlah && isiJumlah.value !== jumlah) {
                konfirmasi(`Ganti jumlah pemenang (${isiJumlah.value}) dengan nilai dari template (${jumlah})?`, { judul: 'Pakai jumlah template?', tombol: 'Ganti' })
                    .then(ok => { if (ok) pakaiJumlah(); });
            }

            formChanged = true;
        } else {
            previewContainer.classList.add('hidden');
        }
    }

    // Update badge display
    function updateBadge(id, text, badgeClass, show) {
        let badge = document.getElementById(id);
        const container = document.getElementById('badgesContainer');

        if (show && !badge) {
            badge = document.createElement('span');
            badge.id = id;
            badge.className = 'badge ' + badgeClass;
            badge.textContent = text;
            container.appendChild(badge);
        } else if (!show && badge) {
            badge.remove();
        }
    }

    // Setup file upload functionality
    function setupFileUpload() {
        const fileInput = document.getElementById('fileInput');
        const dropZone = document.getElementById('dropZone');

        // File input change
        fileInput.addEventListener('change', function(e) {
            if (this.files && this.files[0]) {
                handleFileSelection(this.files[0]);
            }
        });

        // Drag and drop
        dropZone.addEventListener('dragover', function(e) {
            e.preventDefault();
            this.classList.add('border-primary/50', 'bg-primary/5');
        });

        dropZone.addEventListener('dragleave', function(e) {
            e.preventDefault();
            this.classList.remove('border-primary/50', 'bg-primary/5');
        });

        dropZone.addEventListener('drop', function(e) {
            e.preventDefault();
            this.classList.remove('border-primary/50', 'bg-primary/5');

            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                handleFileSelection(e.dataTransfer.files[0]);
            }
        });
    }

    // Handle file selection
    async function handleFileSelection(file) {
        // Validate file type
        const validTypes = ['image/jpeg', 'image/png', 'image/jpg'];
        if (!validTypes.includes(file.type)) {
            showToast('Format file tidak didukung. Harap pilih file JPG atau PNG.', 'warning');
            return;
        }

        // Validate file size based on type
        const maxSize = { background: 50, judul: 5 }[currentUploadType] || 20; // in MB
        if (file.size > maxSize * 1024 * 1024) {
            showToast(`Ukuran file terlalu besar. Maksimal ${maxSize}MB.`, 'warning');
            return;
        }

        // Latar: rasio harus cocok dengan layar acara aktif (R-21), dicek sebelum unggah
        const pesan = document.getElementById('latarPesan');
        pesan.hidden = true;
        if (currentUploadType === 'judul') {
            const hasil = await JudulHadiah.periksa(file);
            if (hasil.pesan) {
                pesan.hidden = false;
                pesan.textContent = hasil.pesan;
                pesan.className = 'alert mb-0 mt-4 ' + (hasil.status === 'rasio' ? 'alert-danger' : 'alert-warning');
            }
            if (hasil.status === 'rasio') {
                selectedFile = null;
                document.getElementById('fileInput').value = '';
                document.getElementById('previewContainer').classList.add('hidden');
                document.getElementById('uploadButton').disabled = true;
                return;
            }
        }
        if (currentUploadType === 'background') {
            let hasil;
            try {
                const u = await LatarLayar.ukurBerkas(file);
                URL.revokeObjectURL(u.url);
                hasil = LatarLayar.periksa(u.w, u.h, LATAR_SARAN);
            } catch (e) {
                hasil = { status: 'rasio', pesan: e.message };
            }
            if (hasil.pesan) {
                pesan.hidden = false;
                pesan.textContent = hasil.pesan;
                pesan.className = 'alert mb-0 mt-4 ' + (hasil.status === 'rasio' ? 'alert-danger' : 'alert-warning');
            }
            if (hasil.status === 'rasio') {
                selectedFile = null;
                document.getElementById('fileInput').value = '';
                document.getElementById('previewContainer').classList.add('hidden');
                document.getElementById('uploadButton').disabled = true;
                return;
            }
        }

        selectedFile = file;

        // Show preview
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('uploadPreview').src = e.target.result;
            document.getElementById('previewContainer').classList.remove('hidden');
            document.getElementById('uploadButton').disabled = false;
        };
        reader.readAsDataURL(file);
    }

    // Show upload modal
    function showUploadModal(type) {
        currentUploadType = type;
        const modal = document.getElementById('uploadModal');
        const title = document.getElementById('modalTitle');
        const fileDesc = document.getElementById('fileTypeDesc');

        // Reset form
        document.getElementById('fileInput').value = '';
        document.getElementById('previewContainer').classList.add('hidden');
        document.getElementById('progressContainer').classList.add('hidden');
        document.getElementById('uploadButton').disabled = true;
        document.getElementById('latarPesan').hidden = true;
        selectedFile = null;

        // Update modal based on type
        if (type === 'background') {
            title.textContent = 'Upload Latar Layar';
            fileDesc.textContent = LATAR_TEKS;
        } else if (type === 'judul') {
            title.textContent = 'Upload Gambar Judul';
            fileDesc.textContent = 'Menggantikan teks nama hadiah di layar. JPG/PNG maks. 5 MB; ' + JudulHadiah.SARAN + ' Lebar minimal 1200 px, rasio 1,5:1 – 10:1.';
        } else {
            title.textContent = 'Upload Gambar Hadiah';
            fileDesc.textContent = 'Format: JPG, PNG (Maks. 20MB)';
        }

        modal.classList.remove('hidden');
    }

    // Hide upload modal
    function hideUploadModal() {
        document.getElementById('uploadModal').classList.add('hidden');
    }

    // Upload file
    function uploadFile() {
        if (!selectedFile) return;

        const formData = new FormData();
        formData.append(currentUploadType === 'judul' ? 'judul_gambar' : currentUploadType, selectedFile);
        formData.append('<?= csrf_token() ?>', '<?= csrf_hash() ?>');

        const progressBar = document.getElementById('progressBar');
        const progressContainer = document.getElementById('progressContainer');
        const uploadButton = document.getElementById('uploadButton');

        // Show progress bar
        progressContainer.classList.remove('hidden');
        uploadButton.disabled = true;

        // Determine endpoint
        const endpoint = {
            background: '<?= base_url('hadiah/upload-bg/' . $hadiah['id']) ?>',
            judul: '<?= base_url('hadiah/upload-judul/' . $hadiah['id']) ?>',
        }[currentUploadType] || '<?= base_url('hadiah/upload-gambar/' . $hadiah['id']) ?>';

        // Send AJAX request
        const xhr = new XMLHttpRequest();

        xhr.upload.addEventListener('progress', function(e) {
            if (e.lengthComputable) {
                const percentComplete = (e.loaded / e.total) * 100;
                progressBar.style.width = percentComplete + '%';
            }
        });

        xhr.addEventListener('load', function() {
            if (xhr.status === 200) {
                const response = JSON.parse(xhr.responseText);
                if (response.success) {
                    // Success (latar di bawah ukuran minimal tetap diterima dengan peringatan)
                    showToast(response.peringatan || 'Upload berhasil', response.peringatan ? 'warning' : 'success');
                    hideUploadModal();
                    setTimeout(() => location.reload(), response.peringatan ? 3500 : 800); // muat ulang untuk menampilkan gambar baru
                } else {
                    // Error
                    showToast(response.message || 'Terjadi kesalahan saat upload', 'error');
                    hideUploadModal();
                }
            } else {
                showToast('Terjadi kesalahan saat upload', 'error');
                hideUploadModal();
            }
        });

        xhr.addEventListener('error', function() {
            showToast('Terjadi kesalahan saat upload', 'error');
            hideUploadModal();
        });

        xhr.open('POST', endpoint, true);
        xhr.send(formData);
    }

    // Lepas gambar judul → layar kembali memakai teks nama hadiah
    async function hapusJudul() {
        if (!(await konfirmasi('Lepas gambar judul? Layar undian akan menampilkan teks nama hadiah.', { judul: 'Lepas gambar judul', tombol: 'Lepas', bahaya: true }))) return;
        try {
            const res = await fetch('<?= base_url('hadiah/hapus-judul/' . $hadiah['id']) ?>', { method: 'POST' }).then(r => r.json());
            showToast(res.message || (res.success ? 'Gambar judul dilepas' : 'Gagal melepas gambar judul'), res.success ? 'success' : 'error');
            if (res.success) setTimeout(() => location.reload(), 800);
        } catch (e) {
            showToast('Gagal melepas gambar judul', 'error');
        }
    }

    // Form validation
    document.getElementById('hadiahForm').addEventListener('submit', function(e) {
        const nama = document.getElementById('nama').value.trim();
        const jumlah = document.getElementById('jumlah_default').value;
        const urutan = document.getElementById('urutan_display').value;

        if (nama.length < 3) {
            e.preventDefault();
            showToast('Nama hadiah minimal 3 karakter', 'warning');
            return false;
        }

        if (jumlah < 1) {
            e.preventDefault();
            showToast('Jumlah pemenang minimal 1', 'warning');
            return false;
        }

        if (urutan < 1) {
            e.preventDefault();
            showToast('Urutan tampil minimal 1', 'warning');
            return false;
        }

        // Show loading state
        const submitBtn = e.target.querySelector('button[type="submit"]');
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>Menyimpan...';
        submitBtn.disabled = true;

        formChanged = false;
    });

    // Delete hadiah
    async function hapusHadiah(id) {
        if (!(await konfirmasi('Hadiah ini akan dihapus permanen.', { judul: 'Hapus hadiah?', tombol: 'Hapus', bahaya: true }))) {
            return;
        }

        fetch(`<?= base_url('hadiah/hapus') ?>/${id}`, {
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
                    window.location.href = '<?= base_url('hadiah') ?>';
                } else {
                    showToast(data.message || 'Gagal menghapus hadiah', 'error');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showToast('Terjadi kesalahan saat menghapus', 'error');
            });
    }

    // Show unsaved changes warning
    window.addEventListener('beforeunload', function(e) {
        if (formChanged) {
            e.preventDefault();
            e.returnValue = 'Ada perubahan yang belum disimpan. Yakin ingin meninggalkan halaman?';
        }
    });

    // Image zoom on click
    document.querySelectorAll('.image-container img').forEach(img => {
        img.style.cursor = 'pointer';
        img.addEventListener('click', function() {
            // Create modal for image preview
            const modal = document.createElement('div');
            modal.className = 'fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4';
            modal.onclick = function() {
                modal.remove();
            };

            const modalImg = document.createElement('img');
            modalImg.src = this.src;
            modalImg.className = 'max-w-full max-h-full object-contain';

            modal.appendChild(modalImg);
            document.body.appendChild(modal);
        });
    });
</script>
<?= $this->endSection() ?>
