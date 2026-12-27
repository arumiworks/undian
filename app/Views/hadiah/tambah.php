<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'hadiah') ?>
<?php $this->setVar('breadcrumb', [
    ['label' => 'Beranda', 'url' => base_url('beranda')],
    ['label' => 'Hadiah', 'url' => base_url('hadiah')],
    ['label' => 'Tambah', 'url' => null],
]) ?>

<?= $this->section('content') ?>
<div class="page-header">
    <div>
        <h2 class="page-title">Tambah Hadiah Baru</h2>
        <p class="page-subtitle">Isi informasi hadiah untuk undian</p>
    </div>
    <div class="page-actions">
        <a href="<?= base_url('hadiah') ?>" class="btn btn-outline-secondary"><i class="fas fa-arrow-left"></i>Kembali</a>
    </div>
</div>

<form id="hadiahForm" action="<?= base_url('hadiah/simpan') ?>" method="post" enctype="multipart/form-data">
    <?= csrf_field() ?>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div class="space-y-5 lg:col-span-2">
            <!-- Informasi dasar -->
            <div class="box">
                <div class="box-header"><h3 class="section-title"><i class="fas fa-info-circle text-primary"></i>Informasi Dasar</h3></div>
                <div class="box-body space-y-5">
                    <div>
                        <label for="nama" class="form-label">Nama Hadiah <span class="text-danger">*</span></label>
                        <input type="text" name="nama" id="nama" value="<?= old('nama') ?>" required class="form-control" placeholder="Contoh: iPhone 15 Pro Max">
                    </div>
                    <div>
                        <label for="deskripsi" class="form-label">Deskripsi</label>
                        <textarea name="deskripsi" id="deskripsi" rows="3" class="form-control" placeholder="Deskripsi singkat hadiah (opsional)"><?= old('deskripsi') ?></textarea>
                        <p class="form-help">Maksimal 500 karakter</p>
                    </div>
                    <div class="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <div>
                            <label for="jumlah_default" class="form-label">Jumlah Pemenang <span class="text-danger">*</span></label>
                            <input type="number" name="jumlah_default" id="jumlah_default" value="<?= old('jumlah_default', 1) ?>" min="1" required class="form-control">
                            <p class="form-help">Kuota pemenang untuk hadiah ini</p>
                        </div>
                        <div>
                            <label for="urutan_display" class="form-label">Urutan Tampil <span class="text-danger">*</span></label>
                            <input type="number" name="urutan_display" id="urutan_display" value="<?= old('urutan_display', 1) ?>" min="1" required class="form-control">
                            <p class="form-help">Urutan prioritas hadiah</p>
                        </div>
                    </div>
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
                        <input type="checkbox" class="form-switch" name="bolehMenangLebihDariSatu" id="bolehMenangLebihDariSatu" value="1" <?= old('bolehMenangLebihDariSatu') ? 'checked' : '' ?>>
                    </label>
                    <label for="bolehMenangLagiSamaPrize" class="flex cursor-pointer items-center gap-4 rounded-md bg-slate-50 p-4">
                        <span class="flex-1">
                            <span class="block font-medium text-slate-700">Boleh Menang Lagi (hadiah sama)</span>
                            <span class="mt-0.5 block text-sm text-slate-500">Peserta bisa menang hadiah yang sama di ronde berbeda</span>
                        </span>
                        <input type="checkbox" class="form-switch" name="bolehMenangLagiSamaPrize" id="bolehMenangLagiSamaPrize" value="1" <?= old('bolehMenangLagiSamaPrize') ? 'checked' : '' ?>>
                    </label>
                </div>
            </div>

            <!-- Media -->
            <div class="box">
                <div class="box-header"><h3 class="section-title"><i class="fas fa-image text-primary"></i>Media</h3></div>
                <div class="box-body grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div>
                        <span class="form-label">Gambar Hadiah</span>
                        <input type="file" name="gambar" id="gambar" accept="image/jpeg,image/png" onchange="previewImage(this, 'gambarPreview')" class="hidden">
                        <label for="gambar" class="upload-zone">
                            <span id="gambarPreviewContainer" class="mb-3 hidden"><img id="gambarPreview" class="mx-auto max-h-40 rounded-md shadow-sm" alt="Pratinjau gambar"></span>
                            <i class="fas fa-cloud-upload-alt mb-2 text-3xl text-slate-400"></i>
                            <span class="block text-sm text-slate-600">Klik untuk mengunggah gambar hadiah</span>
                            <span class="form-help block">JPG, PNG maks. 20 MB · disarankan persegi 1:1, minimal 800×800 px (PNG latar transparan paling rapi)</span>
                        </label>
                    </div>
                    <div>
                        <span class="form-label">Latar Layar Undian (opsional)</span>
                        <input type="file" name="background" id="background" accept="image/jpeg,image/png" class="hidden">
                        <label for="background" class="upload-zone">
                            <span id="bgPreviewContainer" hidden class="mx-auto mb-3 block max-w-full overflow-hidden rounded-md bg-cover bg-center shadow-sm" style="aspect-ratio: <?= esc($latarSaran['rasio'][0] . ' / ' . $latarSaran['rasio'][1], 'attr') ?>; <?= $latarSaran['nilai'] >= 1 ? 'width:100%' : 'height:10rem' ?>"></span>
                            <i class="fas fa-panorama mb-2 text-3xl text-slate-400"></i>
                            <span class="block text-sm text-slate-600">Klik untuk mengunggah latar</span>
                            <span class="form-help block">Layar acara <?= esc($latarSaran['label']) ?>: disarankan <?= esc($latarSaran['disarankan'][0] . '×' . $latarSaran['disarankan'][1]) ?> px<?= $latarSaran['disarankan'] !== $latarSaran['minimal'] ? esc(' (minimal ' . $latarSaran['minimal'][0] . '×' . $latarSaran['minimal'][1] . ' px)') : '' ?>, JPG/PNG maks. 50 MB</span>
                        </label>
                        <p class="form-help">Menimpa latar acara saat hadiah ini diundi. Rasio harus sama dengan layar acara (toleransi 3%); area aman 4% di tepi jangan berisi teks penting.</p>
                        <div class="alert mb-0 mt-2" id="bgPesan" role="status" hidden></div>
                    </div>
                    <div class="md:col-span-2">
                        <span class="form-label">Gambar Judul di Layar (opsional)</span>
                        <input type="file" name="judul_gambar" id="judul_gambar" accept="image/jpeg,image/png" class="hidden">
                        <label for="judul_gambar" class="upload-zone">
                            <span id="judulPreviewContainer" class="mb-3 hidden"><img id="judulPreview" class="mx-auto max-h-24 rounded-md bg-slate-800 p-2" alt="Pratinjau gambar judul"></span>
                            <i class="fas fa-heading mb-2 text-3xl text-slate-400"></i>
                            <span class="block text-sm text-slate-600">Klik untuk mengunggah gambar judul</span>
                            <span class="form-help block">Menggantikan teks nama hadiah di layar undian. PNG transparan, mendatar: disarankan 2400×600 px (4:1), lebar minimal 1200 px, rasio 1,5:1 – 10:1, maks. 5 MB</span>
                        </label>
                        <div class="alert mb-0 mt-2" id="judulPesan" role="status" hidden></div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Sisi kanan -->
        <div class="space-y-5">
            <div class="box p-5">
                <label for="template_id" class="form-label">Templat Hadiah (opsional)</label>
                <select name="template_id" id="template_id" class="form-select">
                    <option value="">— Tidak memakai templat —</option>
                    <?php foreach ($templates as $template): ?>
                        <option value="<?= $template['id'] ?>" <?= old('template_id') == $template['id'] ? 'selected' : '' ?>
                            data-image="<?= esc(upload_url($template['image_url'] ?? null), 'attr') ?>"
                            data-bg-image="<?= esc(upload_url($template['bg_image_url'] ?? null), 'attr') ?>"
                            data-jumlah="<?= esc($template['jumlah_default'] ?? 1, 'attr') ?>">
                            <?= esc($template['name'] ?? $template['nama'] ?? 'Tanpa nama') ?>
                        </option>
                    <?php endforeach; ?>
                </select>
                <p class="form-help">Pilih templat untuk mengisi otomatis beberapa kolom</p>
            </div>

            <div class="box p-5">
                <label for="preset_id" class="form-label">Preset tampilan undian</label>
                <select name="preset_id" id="preset_id" class="form-select">
                    <option value="">— Ikut preset acara / default —</option>
                    <?php foreach ($presets as $p): ?>
                        <option value="<?= $p['id'] ?>" <?= (string) old('preset_id') === (string) $p['id'] ? 'selected' : '' ?>><?= esc($p['name']) ?><?= $p['is_default'] ? ' (default)' : '' ?></option>
                    <?php endforeach; ?>
                </select>
                <p class="form-help">Tema & tata letak layar saat hadiah ini diundi. Kelola di <a class="text-primary underline" href="<?= base_url('preset') ?>">Preset Tampilan</a>.</p>
            </div>

            <div class="box p-5">
                <h3 class="section-title mb-3">Pratinjau Kartu</h3>
                <div class="overflow-hidden rounded-md border border-slate-200">
                    <div class="flex h-28 items-center justify-center bg-linear-to-br from-theme-1 to-theme-2"><i class="fas fa-gift text-3xl text-white/40"></i></div>
                    <div class="p-3">
                        <h4 id="previewNama" class="font-medium text-slate-800">Nama Hadiah</h4>
                        <p id="previewDeskripsi" class="mt-0.5 text-xs text-slate-500">Deskripsi hadiah</p>
                        <div class="mt-2 flex items-center justify-between text-xs">
                            <span class="text-slate-500">Kuota</span>
                            <span id="previewKuota" class="font-medium text-slate-800">1</span>
                        </div>
                    </div>
                </div>
            </div>

            <div class="alert alert-primary mb-0">
                <i class="fas fa-lightbulb mt-0.5"></i>
                <ul class="list-inside list-disc space-y-1">
                    <li>Gunakan nama hadiah yang jelas dan menarik</li>
                    <li>Unggah gambar berkualitas agar tampil baik di layar</li>
                    <li>Latar tampil layar penuh saat undian</li>
                    <li>Urutan tampil menentukan prioritas hadiah</li>
                </ul>
            </div>

            <div class="sticky top-4 flex flex-col gap-2">
                <button type="submit" class="btn btn-primary btn-lg w-full"><i class="fas fa-save"></i>Simpan Hadiah</button>
                <a href="<?= base_url('hadiah') ?>" class="btn btn-outline-secondary w-full">Batal</a>
            </div>
        </div>
    </div>
</form>
<?= $this->endSection() ?>

<?= $this->section('scripts') ?>
<script src="<?= base_url('assets/js/latar-layar.js') ?>"></script>
<script src="<?= base_url('assets/js/judul-hadiah.js') ?>"></script>
<script>
    const MB = 1024 * 1024;

    // Gambar judul: rasio/ukuran dicek sebelum diunggah (UploadService::periksaJudul)
    document.getElementById('judul_gambar').addEventListener('change', async function () {
        const pesan = document.getElementById('judulPesan');
        const file = this.files && this.files[0];
        pesan.hidden = true;
        document.getElementById('judulPreviewContainer').classList.add('hidden');
        if (!file) return;
        const hasil = await JudulHadiah.periksa(file);
        if (hasil.pesan) {
            pesan.hidden = false;
            pesan.textContent = hasil.pesan;
            pesan.className = 'alert mb-0 mt-2 ' + (hasil.status === 'rasio' ? 'alert-danger' : 'alert-warning');
        }
        if (hasil.status === 'rasio') { this.value = ''; return; }
        previewImage(this, 'judulPreview');
    });

    // Latar per hadiah: dicek terhadap layar acara aktif sebelum diunggah (R-21)
    LatarLayar.pasang(document.getElementById('background'), {
        saran: <?= json_encode($latarSaran, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>,
        maksMb: 50,
        pesan: document.getElementById('bgPesan'),
        pratinjau: url => {
            const box = document.getElementById('bgPreviewContainer');
            box.hidden = !url;
            box.style.backgroundImage = url ? `url("${url}")` : '';
        },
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

    document.getElementById('template_id').addEventListener('change', function () {
        const opt = this.options[this.selectedIndex];
        if (opt.value && opt.dataset.jumlah) {
            document.getElementById('jumlah_default').value = opt.dataset.jumlah;
            document.getElementById('previewKuota').textContent = opt.dataset.jumlah;
        }
    });

    document.getElementById('nama').addEventListener('input', function () {
        document.getElementById('previewNama').textContent = this.value || 'Nama Hadiah';
    });
    document.getElementById('deskripsi').addEventListener('input', function () {
        document.getElementById('previewDeskripsi').textContent = this.value || 'Deskripsi hadiah';
    });
    document.getElementById('jumlah_default').addEventListener('input', function () {
        document.getElementById('previewKuota').textContent = this.value || '1';
    });

    document.getElementById('hadiahForm').addEventListener('submit', function (e) {
        const nama = document.getElementById('nama').value.trim();
        const jumlah = document.getElementById('jumlah_default').value;
        const gambar = document.getElementById('gambar').files[0];
        const background = document.getElementById('background').files[0];
        let pesan = '';

        if (nama.length < 3) pesan = 'Nama hadiah minimal 3 karakter';
        else if (jumlah < 1) pesan = 'Jumlah pemenang minimal 1';
        else if (gambar && gambar.size > 20 * MB) pesan = 'Ukuran gambar maksimal 20 MB';
        else if (background && background.size > 50 * MB) pesan = 'Ukuran background maksimal 50 MB';

        if (pesan) {
            e.preventDefault();
            showToast(pesan, 'error');
        }
    });
</script>
<?= $this->endSection() ?>
