<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'pra-pemenang') ?>
<?php $this->setVar('libs', ['jquery', 'select2', 'sweetalert2']) ?>
<?php $this->setVar('breadcrumb', [
    ['label' => 'Dashboard', 'url' => base_url('dashboard')],
    ['label' => 'Pra-Pemenang', 'url' => base_url('pra-pemenang')],
    ['label' => 'Tambah', 'url' => null],
]) ?>

<?= $this->section('styles') ?>
<style>
    /* Select2 bergaya form Midone */
    .select2-container--default .select2-selection--single,
    .select2-container--default .select2-selection--multiple {
        border: 1px solid rgb(226 232 240) !important;
        border-radius: 0.375rem !important;
        box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05);
        min-height: 38px !important;
    }
    .select2-container--default .select2-selection--single { height: 38px !important; padding: 4px 6px !important; }
    .select2-container--default.select2-container--focus .select2-selection--multiple,
    .select2-container--default.select2-container--open .select2-selection--single {
        border-color: rgb(var(--color-primary) / 0.4) !important;
        box-shadow: 0 0 0 4px rgb(var(--color-primary) / 0.2) !important;
    }
    .select2-container--default .select2-results__option--highlighted[aria-selected] { background-color: rgb(var(--color-primary)) !important; }
    .select2-dropdown { border-color: rgb(226 232 240) !important; border-radius: 0.375rem !important; font-size: 0.875rem; }

    .peserta-card { cursor: pointer; user-select: none; transition: all 0.2s ease; }
    .peserta-card.selected { border-color: rgb(var(--color-primary)); background-color: rgb(var(--color-primary) / 0.05); }
    .peserta-card.selected .checkbox-icon { background-color: rgb(var(--color-primary)); color: #fff; }
    .bulk-select-bar { display: none; }
    .bulk-select-bar.active { display: block; }
    .filter-chip.active { background-color: rgb(var(--color-primary)); border-color: rgb(var(--color-primary)); color: #fff; }
</style>
<?= $this->endSection() ?>

<?= $this->section('content') ?>
<div class="page-header">
    <div>
        <h2 class="page-title">Tambah Pra-Pemenang</h2>
        <p class="page-subtitle">Tentukan peserta yang akan menjadi pemenang (rahasia)</p>
    </div>
    <div class="page-actions">
        <a href="<?= base_url('pra-pemenang') ?>" class="btn btn-outline-secondary"><i class="fas fa-arrow-left"></i>Kembali</a>
    </div>
</div>

<div class="alert alert-warning">
    <i class="fas fa-user-secret mt-0.5 text-lg"></i>
    <div>
        <p class="font-medium">Informasi rahasia</p>
        <p class="mt-1">Data pra-pemenang tidak ditampilkan di layar undian. Peserta tetap muncul dalam animasi acak untuk menjaga kerahasiaan.</p>
    </div>
</div>

<div class="box mb-5">
    <div class="box-header">
        <h3 class="section-title mr-auto">Mode Pemilihan</h3>
        <button onclick="setMode('single')" id="mode-single" class="mode-btn btn btn-primary"><i class="fas fa-user"></i>Satu Peserta</button>
        <button onclick="setMode('multi')" id="mode-multi" class="mode-btn btn btn-outline-secondary"><i class="fas fa-users"></i>Banyak Peserta</button>
    </div>

    <!-- Mode satu peserta -->
    <div id="single-form" class="box-body">
        <form action="<?= base_url('pra-pemenang/simpan') ?>" method="post">
            <div class="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                    <label for="hadiah_id" class="form-label">Hadiah <span class="text-danger">*</span></label>
                    <select name="hadiah_id" id="hadiah_id" required class="form-select select2-single">
                        <option value="">— Pilih Hadiah —</option>
                        <?php foreach ($hadiah as $h): ?>
                            <option value="<?= $h['id'] ?>" data-kuota="<?= $h['jumlah_default'] ?>"><?= esc($h['nama']) ?> (Kuota: <?= $h['jumlah_default'] ?>)</option>
                        <?php endforeach; ?>
                    </select>
                </div>
                <div>
                    <label for="ronde_id" class="form-label">Ronde <span class="text-danger">*</span></label>
                    <select name="ronde_id" id="ronde_id" required class="form-select select2-single">
                        <option value="">— Pilih Ronde —</option>
                        <?php foreach ($ronde as $r): ?>
                            <?php $statusText = ['open' => ' (Aktif)', 'closed' => ' (Ditutup)'][$r['status'] ?? ''] ?? ' (Draft)'; ?>
                            <option value="<?= $r['id'] ?>" <?= ($r['status'] ?? '') == 'closed' ? 'disabled' : '' ?>><?= esc($r['nama']) . $statusText ?></option>
                        <?php endforeach; ?>
                    </select>
                </div>
                <div class="md:col-span-2">
                    <label for="peserta_id" class="form-label">Peserta <span class="text-danger">*</span></label>
                    <select name="peserta_id" id="peserta_id" required class="form-select select2-single">
                        <option value="">— Pilih Peserta —</option>
                        <?php foreach ($peserta as $p): ?>
                            <option value="<?= $p['id'] ?>"><?= esc($p['nama']) ?> <?= $p['kontak'] ? '(' . esc($p['kontak']) . ')' : '' ?></option>
                        <?php endforeach; ?>
                    </select>
                </div>
                <div class="md:col-span-2">
                    <label for="catatan" class="form-label">Catatan (opsional)</label>
                    <textarea name="catatan" id="catatan" rows="3" class="form-control" placeholder="Catatan internal (tidak ditampilkan)..."></textarea>
                </div>
            </div>
            <div class="form-actions">
                <a href="<?= base_url('pra-pemenang') ?>" class="btn btn-outline-secondary">Batal</a>
                <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i>Simpan</button>
            </div>
            <?= csrf_field() ?>
        </form>
    </div>
</div>

<!-- Mode banyak peserta -->
<div id="multi-form" class="hidden space-y-5">
    <div id="bulk-select-bar" class="bulk-select-bar box p-4">
        <div class="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div class="flex flex-wrap items-center gap-2">
                <span class="mr-2 font-medium text-slate-800"><span id="selected-count">0</span> peserta dipilih</span>
                <button onclick="selectAll()" class="btn btn-outline-secondary btn-sm"><i class="fas fa-check-double"></i>Pilih Semua</button>
                <button onclick="deselectAll()" class="btn btn-outline-secondary btn-sm"><i class="fas fa-times"></i>Batal Pilih</button>
            </div>
            <div class="flex flex-wrap items-center gap-2 lg:ml-auto">
                <select id="bulk-hadiah" class="form-select w-auto" aria-label="Hadiah">
                    <option value="">— Pilih Hadiah —</option>
                    <?php foreach ($hadiah as $h): ?>
                        <option value="<?= $h['id'] ?>"><?= esc($h['nama']) ?></option>
                    <?php endforeach; ?>
                </select>
                <select id="bulk-ronde" class="form-select w-auto" aria-label="Ronde">
                    <option value="">— Pilih Ronde —</option>
                    <?php foreach ($ronde as $r): ?>
                        <?php if ($r['status'] != 'closed'): ?>
                            <option value="<?= $r['id'] ?>"><?= esc($r['nama']) ?></option>
                        <?php endif; ?>
                    <?php endforeach; ?>
                </select>
                <button onclick="saveBulkSelection()" class="btn btn-primary"><i class="fas fa-save"></i>Simpan Semua</button>
            </div>
        </div>
    </div>

    <div class="box">
        <div class="box-header">
            <div class="relative w-full sm:w-72">
                <i class="fas fa-search pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
                <input type="text" id="search-peserta" placeholder="Cari nama peserta..." onkeyup="searchPeserta()" class="form-control pl-9">
            </div>
            <div class="flex flex-wrap gap-2 sm:ml-auto">
                <button onclick="filterActive('all', event)" class="filter-chip active btn btn-outline-secondary btn-sm">Semua (<?= count($peserta) ?>)</button>
                <button onclick="filterActive('active', event)" class="filter-chip btn btn-outline-secondary btn-sm">Aktif Saja</button>
                <button onclick="filterActive('nowin', event)" class="filter-chip btn btn-outline-secondary btn-sm">Belum Menang</button>
            </div>
        </div>
        <div class="box-body">
            <div class="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3" id="peserta-grid">
                <?php foreach ($peserta as $p): ?>
                    <div class="peserta-card rounded-md border border-slate-200 p-3 hover:border-primary/40"
                        data-id="<?= $p['id'] ?>"
                        data-nama="<?= esc(mb_strtolower($p['nama'])) ?>"
                        data-aktif="<?= $p['aktif'] ?>"
                        onclick="togglePeserta(<?= $p['id'] ?>)">
                        <div class="flex items-center gap-3">
                            <div class="checkbox-icon flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                                <i class="fas fa-check hidden"></i>
                            </div>
                            <div class="min-w-0 flex-1">
                                <div class="truncate font-medium text-slate-800"><?= esc($p['nama']) ?></div>
                                <div class="truncate text-xs text-slate-500"><?= esc($p['kontak'] ?? 'Tidak ada kontak') ?></div>
                            </div>
                            <span class="badge <?= $p['aktif'] ? 'badge-success' : 'badge-secondary' ?>"><?= $p['aktif'] ? 'Aktif' : 'Nonaktif' ?></span>
                        </div>
                    </div>
                <?php endforeach; ?>
            </div>
            <?php if (empty($peserta)): ?>
                <div class="empty-state">
                    <i class="fas fa-users"></i>
                    <p class="empty-state__title">Tidak ada peserta tersedia</p>
                </div>
            <?php endif; ?>
        </div>
    </div>
</div>

<!-- Modal sukses -->
<div id="successModal" class="modal-backdrop hidden">
    <div class="modal-box max-w-sm">
        <div class="modal-body text-center">
            <div class="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-success/20"><i class="fas fa-check text-xl text-lime-700"></i></div>
            <h3 class="text-lg font-medium text-slate-800">Berhasil!</h3>
            <p class="mt-1 text-sm text-slate-500" id="success-message">Pra-pemenang berhasil ditambahkan</p>
            <button onclick="closeSuccessModal()" class="btn btn-primary mt-5 w-full">OK</button>
        </div>
    </div>
</div>
<?= $this->endSection() ?>

<?= $this->section('scripts') ?>
<script>
// CSRF vars (di-render oleh server)
const csrfName = '<?= csrf_token() ?>';
const csrfHash = '<?= csrf_hash() ?>';

// Initialize Select2
$(document).ready(function() {
    $('.select2-single').select2({
        placeholder: "Pilih...",
        allowClear: true,
        width: '100%'
    });
});

let selectedMode = 'single';
let selectedPeserta = new Set();

function setMode(mode) {
    selectedMode = mode;

    // Update button styles (guard jika elemen belum ada)
    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.classList.remove('btn-primary');
        btn.classList.add('btn-outline-secondary');
    });

    const activeBtn = document.getElementById(`mode-${mode}`);
    if (activeBtn) {
        activeBtn.classList.remove('btn-outline-secondary');
        activeBtn.classList.add('btn-primary');
    }

    // Show/hide forms
    const singleForm = document.getElementById('single-form');
    const multiForm = document.getElementById('multi-form');

    if (mode === 'single') {
        if (singleForm) singleForm.classList.remove('hidden');
        if (multiForm) multiForm.classList.add('hidden');
        selectedPeserta.clear();
        updateSelectedCount();
    } else {
        if (singleForm) singleForm.classList.add('hidden');
        if (multiForm) multiForm.classList.remove('hidden');
    }
}

function togglePeserta(id) {
    if (typeof id === 'undefined' || id === null) return;

    const card = document.querySelector(`.peserta-card[data-id="${id}"]`);
    if (!card) return;

    const checkIcon = card.querySelector('.fa-check');

    if (selectedPeserta.has(id)) {
        selectedPeserta.delete(id);
        card.classList.remove('selected');
        if (checkIcon) checkIcon.classList.add('hidden');
    } else {
        selectedPeserta.add(id);
        card.classList.add('selected');
        if (checkIcon) checkIcon.classList.remove('hidden');
    }

    updateSelectedCount();
}

function updateSelectedCount() {
    const el = document.getElementById('selected-count');
    if (el) el.textContent = selectedPeserta.size;

    const bulkBar = document.getElementById('bulk-select-bar');
    if (bulkBar) {
        if (selectedPeserta.size > 0) {
            bulkBar.classList.add('active');
        } else {
            bulkBar.classList.remove('active');
        }
    }
}

function selectAll() {
    document.querySelectorAll('.peserta-card:not(.hidden)').forEach(card => {
        const idRaw = card.dataset.id;
        const id = idRaw ? parseInt(idRaw) : NaN;
        if (isNaN(id)) return;

        if (!selectedPeserta.has(id)) {
            selectedPeserta.add(id);
            card.classList.add('selected');
            const checkIcon = card.querySelector('.fa-check');
            if (checkIcon) checkIcon.classList.remove('hidden');
        }
    });
    updateSelectedCount();
}

function deselectAll() {
    selectedPeserta.clear();
    document.querySelectorAll('.peserta-card').forEach(card => {
        card.classList.remove('selected');
        const checkIcon = card.querySelector('.fa-check');
        if (checkIcon) checkIcon.classList.add('hidden');
    });
    updateSelectedCount();
}

function searchPeserta() {
    const input = document.getElementById('search-peserta');
    const searchTerm = input ? input.value.trim().toLowerCase() : '';

    document.querySelectorAll('.peserta-card').forEach(card => {
        const nama = (card.dataset.nama || '').toLowerCase();
        if (nama.includes(searchTerm)) {
            card.classList.remove('hidden');
        } else {
            card.classList.add('hidden');
        }
    });
}

/**
 * filterActive
 * - 'type' = 'all' | 'active' | 'nowin'
 * - 'ev' optional: event object (if not provided will try window.event)
 */
function filterActive(type, ev) {
    // determine event target robustly
    const eventObj = ev || (typeof window !== 'undefined' ? window.event : null);
    const eventTarget = eventObj && eventObj.target ? eventObj.target : null;

    // Update filter buttons
    document.querySelectorAll('.filter-chip').forEach(chip => {
        chip.classList.remove('active');
    });
    if (eventTarget) {
        // if user clicked an inner element, find nearest .filter-chip
        const chipEl = eventTarget.closest ? eventTarget.closest('.filter-chip') : null;
        (chipEl || eventTarget).classList.add('active');
    }

    // Filter cards
    document.querySelectorAll('.peserta-card').forEach(card => {
        const isAktif = (card.dataset.aktif === '1' || card.dataset.aktif === 'true');

        if (type === 'all') {
            card.classList.remove('hidden');
        } else if (type === 'active') {
            if (!isAktif) card.classList.add('hidden');
            else card.classList.remove('hidden');
        } else if (type === 'nowin') {
            // NOTE: needs backend info. For now just show all.
            card.classList.remove('hidden');
        } else {
            card.classList.remove('hidden');
        }
    });
}

function saveBulkSelection() {
    if (selectedPeserta.size === 0) {
        Swal.fire({ icon: 'warning', title: 'Pilih minimal satu peserta' });
        return;
    }

    const hadiahEl = document.getElementById('bulk-hadiah');
    const rondeEl = document.getElementById('bulk-ronde');
    const hadiahId = hadiahEl ? hadiahEl.value : '';
    const rondeId = rondeEl ? rondeEl.value : '';

    if (!hadiahId || !rondeId) {
        Swal.fire({ icon: 'warning', title: 'Pilih hadiah dan ronde terlebih dahulu' });
        return;
    }

    Swal.fire({
        title: `Tambahkan ${selectedPeserta.size} peserta sebagai pra-pemenang?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Ya, tambahkan',
        cancelButtonText: 'Batal'
    }).then(result => {
        if (!result.isConfirmed) return;

        const formData = new FormData();
        // append CSRF dynamically
        if (csrfName && csrfHash) formData.append(csrfName, csrfHash);
        formData.append('hadiah_id', hadiahId);
        formData.append('ronde_id', rondeId);

        selectedPeserta.forEach(id => {
            formData.append('peserta_ids[]', id);
        });

        // Show loading
        Swal.fire({
            title: 'Menyimpan...',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        fetch('<?= base_url('pra-pemenang/batch-add') ?>', {
            method: 'POST',
            headers: {
                'X-Requested-With': 'XMLHttpRequest'
            },
            body: formData
        })
        .then(response => {
            // try parse JSON safely
            return response.json().catch(() => ({ success: false, message: 'Response bukan JSON' }));
        })
        .then(data => {
            Swal.close();
            if (data.success) {
                document.getElementById('success-message').textContent = data.message || 'Berhasil';
                const modal = document.getElementById('successModal');
                if (modal) modal.classList.remove('hidden');

                // Clear selection + reset UI
                deselectAll();
                if (hadiahEl) hadiahEl.value = '';
                if (rondeEl) rondeEl.value = '';

                // short redirect to list
                setTimeout(() => {
                    window.location.href = '<?= base_url('pra-pemenang') ?>';
                }, 1200);
            } else {
                Swal.fire({ icon: 'error', title: 'Gagal', text: data.message || 'Gagal menambahkan pra-pemenang' });
            }
        })
        .catch(error => {
            console.error('Error:', error);
            Swal.close();
            Swal.fire({ icon: 'error', title: 'Terjadi kesalahan', text: error.message || 'Cek console' });
        });
    });
}

function closeSuccessModal() {
    const modal = document.getElementById('successModal');
    if (modal) modal.classList.add('hidden');
}

// Keyboard shortcuts (respect input focus)
document.addEventListener('keydown', function(e) {
    // ignore if focus is on input/textarea/select or contenteditable
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    const editable = document.activeElement && (document.activeElement.isContentEditable || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT');
    if (editable) return;

    if (selectedMode === 'multi') {
        // Ctrl/Cmd + A -> select all
        const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
        const modKey = isMac ? e.metaKey : e.ctrlKey;
        if (modKey && e.key.toLowerCase() === 'a') {
            e.preventDefault();
            selectAll();
        } else if (e.key === 'Escape') {
            deselectAll();
        }
    }
});

// Optional: expose some functions to global scope for inline onclick in templates
window.setMode = setMode;
window.togglePeserta = togglePeserta;
window.selectAll = selectAll;
window.deselectAll = deselectAll;
window.searchPeserta = searchPeserta;
window.filterActive = filterActive;
window.saveBulkSelection = saveBulkSelection;
window.closeSuccessModal = closeSuccessModal;
</script>
<?= $this->endSection() ?>
