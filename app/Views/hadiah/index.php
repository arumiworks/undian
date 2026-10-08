<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'hadiah') ?>
<?php $this->setVar('libs', ['sweetalert2']) ?>
<?php $this->setVar('breadcrumb', [
    ['label' => 'Dashboard', 'url' => base_url('dashboard')],
    ['label' => 'Hadiah', 'url' => null],
]) ?>

<?= $this->section('styles') ?>
<style>
    .bulk-delete-bar { display: none; }
    .bulk-delete-bar.active { display: flex; }
</style>
<?= $this->endSection() ?>

<?= $this->section('content') ?>
<div class="page-header">
    <div>
        <h2 class="page-title">Data Hadiah</h2>
        <p class="page-subtitle">Kelola hadiah undian dan pengaturannya</p>
    </div>
    <div class="page-actions">
        <?php if (! empty($hadiah)): ?>
            <label class="btn btn-outline-secondary">
                <input id="hadiah-select-all" type="checkbox" class="form-check" onchange="toggleSelectAllHadiah()" />
                Pilih Semua
            </label>
        <?php endif; ?>
        <a href="<?= base_url('hadiah/tambah') ?>" class="btn btn-primary"><i class="fas fa-plus"></i>Tambah Hadiah</a>
    </div>
</div>

<?php if (empty($hadiah)): ?>
    <div class="box">
        <div class="empty-state">
            <i class="fas fa-gift"></i>
            <p class="empty-state__title">Belum Ada Hadiah</p>
            <p class="empty-state__text">Mulai dengan menambahkan hadiah untuk undian</p>
            <a href="<?= base_url('hadiah/tambah') ?>" class="btn btn-primary mt-4"><i class="fas fa-plus"></i>Tambah Hadiah Pertama</a>
        </div>
    </div>
<?php else: ?>
    <?php
    $totalKuota   = array_sum(array_column($hadiah, 'jumlah_default'));
    $totalTerpilih = array_sum(array_column($hadiah, 'total_pemenang'));
    ?>
    <div class="mb-5 grid grid-cols-2 gap-5 lg:grid-cols-4">
        <div class="report-box">
            <div class="report-box__icon bg-primary/10 text-primary"><i class="fas fa-gift"></i></div>
            <div class="report-box__value"><?= count($hadiah) ?></div>
            <div class="report-box__label">Total Hadiah</div>
        </div>
        <div class="report-box">
            <div class="report-box__icon bg-info/10 text-cyan-700"><i class="fas fa-layer-group"></i></div>
            <div class="report-box__value"><?= $totalKuota ?></div>
            <div class="report-box__label">Total Kuota</div>
        </div>
        <div class="report-box">
            <div class="report-box__icon bg-success/20 text-lime-700"><i class="fas fa-trophy"></i></div>
            <div class="report-box__value"><?= $totalTerpilih ?></div>
            <div class="report-box__label">Sudah Terpilih</div>
        </div>
        <div class="report-box">
            <div class="report-box__icon bg-warning/25 text-yellow-700"><i class="fas fa-hourglass-half"></i></div>
            <div class="report-box__value"><?= $totalKuota - $totalTerpilih ?></div>
            <div class="report-box__label">Sisa Kuota</div>
        </div>
    </div>

    <div class="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3" id="hadiah-grid">
        <?php foreach ($hadiah as $h): ?>
            <?php
            $terpilih   = (int) ($h['total_pemenang'] ?? 0);
            $percentage = $h['jumlah_default'] > 0 ? ($terpilih / $h['jumlah_default']) * 100 : 0;
            $isComplete = $percentage >= 100;
            ?>
            <div class="prize-card box overflow-hidden" data-id="<?= $h['id'] ?>">
                <div class="group relative h-44 bg-linear-to-br from-theme-1 to-theme-2">
                    <?php if (! empty($h['gambar_url'])): ?>
                        <div class="image-fit h-full"><img src="<?= esc(upload_url($h['gambar_url']), 'attr') ?>" alt="<?= esc($h['nama']) ?>"></div>
                    <?php else: ?>
                        <div class="flex h-full items-center justify-center"><i class="fas fa-gift text-6xl text-white/40"></i></div>
                    <?php endif; ?>

                    <label class="absolute left-3 top-3 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-md bg-white/90 shadow-sm">
                        <input type="checkbox" class="hadiah-row-checkbox form-check" value="<?= $h['id'] ?>" onchange="updateHadiahSelectedCount()" aria-label="Pilih <?= esc($h['nama']) ?>" />
                    </label>
                    <span class="badge absolute right-3 top-3 z-10 bg-slate-900/80 text-white">#<?= esc($h['urutan_display']) ?></span>
                    <?php if (! empty($h['bg_image_url'])): ?>
                        <span class="badge absolute bottom-3 left-3 z-10 bg-white/90 text-slate-700"><i class="fas fa-image"></i>BG siap</span>
                    <?php endif; ?>

                    <div class="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity duration-300 group-hover:opacity-100 focus-within:opacity-100">
                        <button onclick="uploadGambar(<?= $h['id'] ?>)" class="btn btn-light btn-sm"><i class="fas fa-camera"></i>Gambar</button>
                        <button onclick="uploadBackground(<?= $h['id'] ?>)" class="btn btn-light btn-sm"><i class="fas fa-image"></i>Background</button>
                    </div>
                </div>

                <div class="p-5">
                    <h3 class="truncate text-base font-medium text-slate-800"><?= esc($h['nama']) ?></h3>
                    <?php if (! empty($h['deskripsi'])): ?>
                        <p class="mt-1 line-clamp-2 text-sm text-slate-500"><?= esc($h['deskripsi']) ?></p>
                    <?php endif; ?>

                    <div class="mt-4 space-y-3 text-sm">
                        <div class="flex items-center justify-between">
                            <span class="text-slate-500">Kuota pemenang</span>
                            <span class="font-medium text-slate-800"><?= $h['jumlah_default'] ?></span>
                        </div>
                        <div>
                            <div class="mb-1 flex items-center justify-between">
                                <span class="text-slate-500">Terpilih</span>
                                <span class="font-medium <?= $isComplete ? 'text-lime-700' : 'text-slate-700' ?>"><?= $terpilih ?> / <?= $h['jumlah_default'] ?></span>
                            </div>
                            <div class="h-1.5 w-full rounded-full bg-slate-100">
                                <div class="h-1.5 rounded-full transition-all duration-500 <?= $isComplete ? 'bg-success' : 'bg-primary' ?>" style="width: <?= min($percentage, 100) ?>%"></div>
                            </div>
                        </div>
                    </div>

                    <div class="mt-4 flex flex-wrap gap-1.5">
                        <?php if (! empty($h['template_name'])): ?>
                            <span class="badge badge-secondary"><i class="fas fa-clone"></i><?= esc($h['template_name']) ?></span>
                        <?php endif; ?>
                        <?php if (! empty($h['bolehMenangLebihDariSatu'])): ?>
                            <span class="badge badge-primary"><i class="fas fa-trophy"></i>Multi Win</span>
                        <?php endif; ?>
                        <?php if (! empty($h['bolehMenangLagiSamaPrize'])): ?>
                            <span class="badge badge-pending"><i class="fas fa-redo"></i>Re-Win</span>
                        <?php endif; ?>
                        <?php if ($isComplete): ?>
                            <span class="badge badge-success"><i class="fas fa-check"></i>Lengkap</span>
                        <?php endif; ?>
                    </div>
                </div>

                <div class="flex items-center border-t border-slate-200/60 px-5 py-3">
                    <a href="<?= base_url('hadiah/edit/' . $h['id']) ?>" class="action-link text-primary" title="Edit"><i class="fas fa-edit"></i>Edit</a>
                    <button onclick="hapusHadiah(<?= $h['id'] ?>, '<?= esc(addslashes($h['nama'])) ?>')" class="action-link text-danger" title="Hapus"><i class="fas fa-trash"></i>Hapus</button>
                    <?php if ($terpilih > 0): ?>
                        <a href="<?= base_url('pemenang/by-hadiah/' . $h['id']) ?>" class="action-link ml-auto text-primary">Lihat Pemenang <i class="fas fa-arrow-right"></i></a>
                    <?php else: ?>
                        <a href="<?= base_url('undian?hadiah=' . $h['id']) ?>" class="action-link ml-auto text-lime-700">Mulai Undian <i class="fas fa-play"></i></a>
                    <?php endif; ?>
                </div>
            </div>
        <?php endforeach; ?>
    </div>
<?php endif; ?>

<!-- Bar hapus massal -->
<div id="hadiah-bulk-bar" class="bulk-delete-bar box fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 items-center gap-4 px-4 py-3 shadow-xl" role="region" aria-live="polite">
    <div class="flex items-center gap-3 text-sm">
        <i class="fas fa-triangle-exclamation text-lg text-danger"></i>
        <div>
            <div class="font-medium text-slate-800"><span id="hadiah-bulk-count">0</span> hadiah dipilih</div>
            <div class="text-xs text-slate-500">Tindakan: hapus permanen</div>
        </div>
    </div>
    <button id="hadiah-bulk-delete-btn" onclick="confirmBulkDeleteHadiah()" class="btn btn-danger btn-sm"><i class="fas fa-trash"></i>Hapus Terpilih</button>
    <button onclick="deselectAllHadiah()" class="btn btn-outline-secondary btn-sm">Batal</button>
</div>

<!-- Modal upload gambar -->
<div id="uploadGambarModal" class="modal-backdrop hidden">
    <div class="modal-box max-w-md">
        <form id="uploadGambarForm" enctype="multipart/form-data">
            <div class="modal-header">
                <h3 class="section-title">Upload Gambar Hadiah</h3>
                <button type="button" onclick="closeUploadModal('uploadGambarModal')" class="text-slate-400 hover:text-slate-600" aria-label="Tutup"><i class="fas fa-xmark"></i></button>
            </div>
            <div class="modal-body">
                <input type="hidden" id="hadiah_id_gambar" name="hadiah_id">
                <input type="file" name="gambar" accept="image/jpeg,image/png" required
                    class="block w-full text-sm text-slate-500 file:mr-4 file:rounded-md file:border-0 file:bg-primary/10 file:px-4 file:py-2 file:text-sm file:font-medium file:text-primary hover:file:bg-primary/20">
                <p class="form-help">Maks. 20 MB. Format: JPG, PNG</p>
            </div>
            <div class="modal-footer">
                <button type="button" onclick="closeUploadModal('uploadGambarModal')" class="btn btn-outline-secondary">Batal</button>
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
                <h3 class="section-title">Upload Background Undian</h3>
                <button type="button" onclick="closeUploadModal('uploadBgModal')" class="text-slate-400 hover:text-slate-600" aria-label="Tutup"><i class="fas fa-xmark"></i></button>
            </div>
            <div class="modal-body">
                <input type="hidden" id="hadiah_id_bg" name="hadiah_id">
                <input type="file" name="background" accept="image/jpeg,image/png" required
                    class="block w-full text-sm text-slate-500 file:mr-4 file:rounded-md file:border-0 file:bg-primary/10 file:px-4 file:py-2 file:text-sm file:font-medium file:text-primary hover:file:bg-primary/20">
                <p class="form-help">Maks. 50 MB, JPG/PNG. Resolusi rekomendasi: 1920×1080</p>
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

    function uploadGambar(id) {
        document.getElementById('hadiah_id_gambar').value = id;
        document.getElementById('uploadGambarModal').classList.remove('hidden');
    }

    function uploadBackground(id) {
        document.getElementById('hadiah_id_bg').value = id;
        document.getElementById('uploadBgModal').classList.remove('hidden');
    }

    function closeUploadModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
    }

    // HANDLE SINGLE DELETE (existing)
    async function hapusHadiah(id, nama) {
        if (!(await konfirmasi('Hadiah yang sudah memiliki pemenang tidak dapat dihapus.', { judul: `Hapus hadiah "${nama}"?`, tombol: 'Hapus', bahaya: true }))) {
            return;
        }

        fetch(`${baseUrl}/hadiah/hapus/${id}`, {
                method: 'DELETE',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: `${document.querySelector('meta[name="csrf-name"]')?.getAttribute('content') || ''}=${document.querySelector('meta[name="csrf-hash"]')?.getAttribute('content') || ''}`
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    // remove card
                    const el = document.querySelector('.prize-card[data-id="' + id + '"]');
                    if (el) el.remove();
                    showToast('Hadiah dihapus', 'success');
                } else {
                    showToast(data.message || 'Gagal menghapus hadiah', 'error');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showToast('Terjadi kesalahan', 'error');
            });
    }

    // Upload forms handlers (keep existing logic - reload on success)
    document.getElementById('uploadGambarForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const hadiahId = formData.get('hadiah_id');
        try {
            const response = await fetch(`${baseUrl}/hadiah/upload-gambar/${hadiahId}`, {
                method: 'POST',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body: formData
            });
            const result = await response.json();
            if (result.success) location.reload();
            else showToast(result.message || 'Gagal upload gambar', 'error');
        } catch (err) {
            console.error(err);
            showToast('Terjadi kesalahan saat upload', 'error');
        }
    });

    document.getElementById('uploadBgForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const hadiahId = formData.get('hadiah_id');
        try {
            const response = await fetch(`${baseUrl}/hadiah/upload-bg/${hadiahId}`, {
                method: 'POST',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body: formData
            });
            const result = await response.json();
            if (result.success) location.reload();
            else showToast(result.message || 'Gagal upload background', 'error');
        } catch (err) {
            console.error(err);
            showToast('Terjadi kesalahan saat upload', 'error');
        }
    });

    /* ----------------------------
        BULK DELETE - JS Functions
       ---------------------------- */
    function qs(sel, root = document) {
        return (root || document).querySelector(sel);
    }

    function qsa(sel, root = document) {
        return Array.from((root || document).querySelectorAll(sel));
    }

    function updateHadiahSelectedCount() {
        const checked = qsa('.hadiah-row-checkbox').filter(cb => cb.checked);
        const count = checked.length;
        const bulkBar = qs('#hadiah-bulk-bar');
        const countEl = qs('#hadiah-bulk-count');
        if (countEl) countEl.textContent = count;
        if (bulkBar) {
            if (count > 0) bulkBar.classList.add('active');
            else bulkBar.classList.remove('active');
        }

        // update master checkbox (only considering visible cards)
        const visibleCards = qsa('#hadiah-grid .prize-card').filter(card => card.style.display !== 'none');
        const visibleCbs = visibleCards.map(c => c.querySelector('.hadiah-row-checkbox')).filter(Boolean);
        const master = qs('#hadiah-select-all');
        if (visibleCbs.length === 0) {
            if (master) master.checked = false;
        } else {
            const allChecked = visibleCbs.every(cb => cb.checked);
            if (master) master.checked = allChecked;
        }
    }

    function toggleSelectAllHadiah() {
        const master = qs('#hadiah-select-all');
        if (!master) return;
        const check = master.checked;
        const cards = qsa('#hadiah-grid .prize-card');
        cards.forEach(card => {
            if (card.style.display === 'none') return;
            const cb = card.querySelector('.hadiah-row-checkbox');
            if (cb) cb.checked = check;
        });
        updateHadiahSelectedCount();
    }

    function deselectAllHadiah() {
        qsa('.hadiah-row-checkbox').forEach(cb => cb.checked = false);
        updateHadiahSelectedCount();
    }

    async function confirmBulkDeleteHadiah() {
        const checked = qsa('.hadiah-row-checkbox').filter(cb => cb.checked);
        if (!checked.length) return showToast('Tidak ada hadiah yang dipilih', 'warning');
        if (!(await konfirmasi('Tindakan ini permanen. Hadiah yang sudah memiliki pemenang akan dilewati.', { judul: 'Hapus ' + checked.length + ' hadiah terpilih?', tombol: 'Hapus', bahaya: true }))) return;

        const form = new FormData();
        checked.forEach(cb => form.append('ids[]', cb.value));

        // append CSRF if meta present
        const csrfName = qs('meta[name="csrf-name"]')?.getAttribute('content');
        const csrfHash = qs('meta[name="csrf-hash"]')?.getAttribute('content');
        if (csrfName && csrfHash) form.append(csrfName, csrfHash);

        try {
            const res = await fetch(`${baseUrl}/hadiah/bulk-delete`, {
                method: 'POST',
                body: form,
                headers: {
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });
            const j = await res.json();
            if (j && j.success) {
                // Hapus kartu yang benar-benar terhapus (hadiah berpemenang dilewati server)
                const terhapus = new Set((j.deleted_ids || checked.map(cb => cb.value)).map(String));
                checked.forEach(cb => {
                    const card = cb.closest('.prize-card');
                    if (terhapus.has(String(cb.value))) {
                        if (card) card.remove();
                    } else {
                        cb.checked = false;
                    }
                });
                updateHadiahSelectedCount();
                showToast(j.message || 'Berhasil menghapus hadiah terpilih', terhapus.size < checked.length ? 'warning' : 'success');
            } else {
                // If server returns list of failed / partial information, show it
                if (j && j.failed && Array.isArray(j.failed) && j.failed.length) {
                    const names = j.failed.map(f => f.nama || f.id).join(', ');
                    showToast((j.message || 'Beberapa hadiah gagal dihapus: ') + names, 'error');
                    // remove successful ones if server returned that info
                    if (j.deleted_ids && Array.isArray(j.deleted_ids)) {
                        j.deleted_ids.forEach(id => {
                            const el = qs('.prize-card[data-id="' + id + '"]');
                            if (el) el.remove();
                        });
                    }
                    updateHadiahSelectedCount();
                } else {
                    showToast(j.message || 'Gagal menghapus hadiah', 'error');
                }
            }
        } catch (err) {
            console.error(err);
            showToast('Terjadi kesalahan saat menghapus hadiah', 'error');
        }
    }

    // Close modals when clicking outside
    window.onclick = function(event) {
        const modals = ['uploadGambarModal', 'uploadBgModal'];
        modals.forEach(modalId => {
            const modal = document.getElementById(modalId);
            if (event.target == modal) {
                closeUploadModal(modalId);
            }
        });
    }

    // init: make sure counts correct if any boxes pre-checked
    document.addEventListener('DOMContentLoaded', function() {
        updateHadiahSelectedCount();
    });
</script>
<?= $this->endSection() ?>
