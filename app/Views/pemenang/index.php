<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'pemenang') ?>
<?php $this->setVar('libs', ['flatpickr', 'sweetalert2']) ?>
<?php $this->setVar('breadcrumb', [
    ['label' => 'Dashboard', 'url' => base_url('dashboard')],
    ['label' => 'Pemenang', 'url' => null],
]) ?>

<?= $this->section('styles') ?>
<style>
    .bulk-action-bar { display: none; }
    .bulk-action-bar.active { display: flex; }
    .winner-row.selected td { background-color: rgb(var(--color-primary) / 0.05); }
    .filter-panel { overflow: hidden; transition: max-height 0.3s ease; }
    .export-menu { display: none; }
    .export-menu.active { display: block; }
</style>
<?= $this->endSection() ?>

<?= $this->section('content') ?>
<div class="page-header">
    <div>
        <h2 class="page-title">Daftar Pemenang</h2>
        <p class="page-subtitle">Kelola dan verifikasi data pemenang undian; pemenang yang dibatalkan bisa dihapus permanen</p>
    </div>
    <div class="page-actions">
        <span class="badge badge-success px-3 py-1.5 text-sm">Total <b class="ml-1"><?= number_format($totalPemenang) ?></b></span>
        <span class="badge badge-danger px-3 py-1.5 text-sm">Dibatalkan <b class="ml-1"><?= number_format($totalDibatalkan) ?></b></span>
    </div>
</div>

<!-- Filter -->
<div class="box mb-5">
    <div class="box-header">
        <h3 class="section-title mr-auto"><i class="fas fa-filter text-primary"></i>Filter & Pencarian</h3>
        <button type="button" onclick="toggleFilter()" class="action-link" aria-label="Buka/tutup filter">
            <i class="fas fa-chevron-down" id="filter-toggle-icon"></i>
        </button>
    </div>
    <div id="filter-panel" class="filter-panel">
        <form method="get" action="<?= base_url('pemenang') ?>" class="box-body grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div>
                <label for="f-search" class="form-label">Cari</label>
                <div class="relative">
                    <i class="fas fa-search pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
                    <input type="text" id="f-search" name="search" value="<?= esc($filter['search'] ?? '') ?>" placeholder="Nama, kontak, token..." class="form-control pl-9">
                </div>
            </div>
            <div>
                <label for="f-hadiah" class="form-label">Hadiah</label>
                <select id="f-hadiah" name="hadiah" class="form-select">
                    <option value="">Semua Hadiah</option>
                    <?php foreach ($hadiah as $h): ?>
                        <option value="<?= $h['id'] ?>" <?= ($filter['hadiah_id'] ?? '') == $h['id'] ? 'selected' : '' ?>><?= esc($h['nama']) ?></option>
                    <?php endforeach; ?>
                </select>
            </div>
            <div>
                <label for="f-ronde" class="form-label">Ronde</label>
                <select id="f-ronde" name="ronde" class="form-select">
                    <option value="">Semua Ronde</option>
                    <?php foreach ($ronde as $r): ?>
                        <option value="<?= $r['id'] ?>" <?= ($filter['ronde_id'] ?? '') == $r['id'] ? 'selected' : '' ?>><?= esc($r['nama']) ?></option>
                    <?php endforeach; ?>
                </select>
            </div>
            <div>
                <label for="date_from" class="form-label">Dari Tanggal</label>
                <input type="text" name="date_from" id="date_from" value="<?= esc($filter['date_from'] ?? '') ?>" placeholder="Pilih tanggal" class="form-control">
            </div>
            <div>
                <label for="date_to" class="form-label">Sampai Tanggal</label>
                <input type="text" name="date_to" id="date_to" value="<?= esc($filter['date_to'] ?? '') ?>" placeholder="Pilih tanggal" class="form-control">
            </div>
            <div class="flex items-end gap-2">
                <button type="submit" class="btn btn-primary flex-1"><i class="fas fa-search"></i>Filter</button>
                <a href="<?= base_url('pemenang') ?>" class="btn btn-outline-secondary" title="Reset filter"><i class="fas fa-redo"></i></a>
            </div>
        </form>
    </div>
</div>

<!-- Rekaman hasil per hadiah -->
<?php if (! empty($hadiahHasil)): ?>
    <?php
    $parameterRonde = ! empty($filter['ronde_id']) ? '?ronde=' . (int) $filter['ronde_id'] : '';
    ?>
    <div class="box mb-5">
        <div class="box-header">
            <h3 class="section-title mr-auto"><i class="fas fa-image text-primary"></i>Rekaman Hasil per Hadiah</h3>
            <label for="kartu-rasio" class="text-sm text-slate-500">Format PNG</label>
            <select id="kartu-rasio" class="form-select w-auto py-1.5 text-sm">
                <option value="16:9">16:9 (layar)</option>
                <option value="1:1">1:1 (media sosial)</option>
            </select>
        </div>
        <div class="box-body">
            <p class="form-help mb-3">Kartu PNG berisi nama acara, hadiah, ronde, dan pemenang aktif (tanpa kontak)<?= $parameterRonde !== '' ? ' — mengikuti filter ronde' : '' ?>. PDF memakai kontak yang disamarkan.</p>
            <div class="grid grid-cols-1 gap-3 md:grid-cols-2 2xl:grid-cols-3">
                <?php foreach ($hadiahHasil as $h): ?>
                    <div class="flex items-center gap-3 rounded-md border border-slate-200/60 p-3">
                        <div class="image-fit h-10 w-10 shrink-0 overflow-hidden rounded-md bg-slate-100">
                            <?php if (! empty($h['gambar_url'])): ?>
                                <img src="<?= esc(upload_url($h['gambar_url']), 'attr') ?>" alt="">
                            <?php else: ?>
                                <div class="flex h-full items-center justify-center"><i class="fas fa-gift text-slate-400"></i></div>
                            <?php endif; ?>
                        </div>
                        <div class="min-w-0 flex-1">
                            <a href="<?= base_url('pemenang/by-hadiah/' . $h['id']) ?>" class="block truncate font-medium text-slate-800 hover:text-primary"><?= esc($h['nama']) ?></a>
                            <div class="text-xs text-slate-500"><?= (int) $h['total_pemenang'] ?> pemenang</div>
                        </div>
                        <button type="button" class="btn btn-outline-primary btn-sm" data-kartu-hasil="<?= esc(base_url('pemenang/hasil/' . $h['id']) . $parameterRonde, 'attr') ?>" title="Unduh kartu hasil PNG" aria-label="Unduh PNG <?= esc($h['nama'], 'attr') ?>"><i class="fas fa-image"></i><span class="hidden sm:inline">PNG</span></button>
                        <a href="<?= esc(base_url('pemenang/export-pdf?hadiah=' . $h['id']) . ($parameterRonde !== '' ? '&ronde=' . (int) $filter['ronde_id'] : ''), 'attr') ?>" class="btn btn-outline-secondary btn-sm" title="Unduh PDF pemenang hadiah ini" aria-label="Unduh PDF <?= esc($h['nama'], 'attr') ?>"><i class="fas fa-file-pdf"></i><span class="hidden sm:inline">PDF</span></a>
                    </div>
                <?php endforeach; ?>
            </div>
        </div>
    </div>
<?php endif; ?>

<!-- Daftar -->
<div class="box">
    <div class="box-header">
        <label for="select-all" class="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" id="select-all" onchange="toggleSelectAll()" class="form-check">
            Pilih semua
        </label>
        <span class="text-sm text-slate-500"><span id="selected-count">0</span> dipilih</span>
        <div class="flex flex-wrap gap-2 sm:ml-auto">
            <div class="relative">
                <button onclick="toggleExportMenu()" class="btn btn-outline-secondary"><i class="fas fa-download"></i>Export<i class="fas fa-caret-down"></i></button>
                <div id="export-menu" class="export-menu box absolute right-0 top-full z-20 mt-2 w-56 overflow-hidden p-1 shadow-lg">
                    <a href="#" onclick="exportSelected('excel')" class="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"><i class="fas fa-file-excel w-4 text-lime-700"></i>Export ke Excel</a>
                    <a href="#" onclick="exportSelected('csv')" class="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"><i class="fas fa-file-csv w-4 text-primary"></i>Export ke CSV</a>
                    <a href="#" onclick="exportSelected('pdf')" class="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"><i class="fas fa-file-pdf w-4 text-danger"></i>Export ke PDF</a>
                    <a href="#" onclick="exportSelected('pdf-kontak')" class="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-100" title="Untuk arsip panitia — jangan ditempel di tempat umum"><i class="fas fa-file-shield w-4 text-danger"></i>PDF + kontak lengkap</a>
                </div>
            </div>
            <button onclick="verifySelected()" class="btn btn-primary"><i class="fas fa-check-double"></i>Verifikasi</button>
            <?php if ($batalTerfilter > 0): ?>
                <button type="button" id="btn-hapus-dibatalkan" onclick="hapusSemuaDibatalkan()" class="btn btn-outline-danger"
                    data-jumlah="<?= (int) $batalTerfilter ?>" data-hadiah="<?= esc((string) ($filter['hadiah_id'] ?? ''), 'attr') ?>" data-ronde="<?= esc((string) ($filter['ronde_id'] ?? ''), 'attr') ?>"
                    title="Hapus permanen pemenang berstatus Dibatalkan<?= ! empty($filter['hadiah_id']) || ! empty($filter['ronde_id']) ? ' (sesuai filter hadiah/ronde)' : '' ?>">
                    <i class="fas fa-trash"></i>Hapus yang dibatalkan (<?= number_format($batalTerfilter) ?>)
                </button>
            <?php endif; ?>
        </div>
    </div>

    <?php if (empty($pemenang)): ?>
        <div class="empty-state">
            <i class="fas fa-trophy"></i>
            <p class="empty-state__title">Belum ada data pemenang</p>
            <p class="empty-state__text">Mulai undian untuk menentukan pemenang</p>
            <a href="<?= base_url('undian') ?>" class="btn btn-primary mt-4"><i class="fas fa-play"></i>Mulai Undian</a>
        </div>
    <?php else: ?>
        <div class="table-wrap">
            <table class="table">
                <thead>
                    <tr>
                        <th class="w-10"><input type="checkbox" id="table-select-all" onchange="toggleSelectAll()" class="form-check" aria-label="Pilih semua"></th>
                        <th>No</th>
                        <th>Peserta</th>
                        <th>Hadiah</th>
                        <th>Ronde</th>
                        <th>Token</th>
                        <th>Status</th>
                        <th>Waktu</th>
                        <th class="text-center">Aksi</th>
                    </tr>
                </thead>
                <tbody>
                    <?php $no = 1 + (($pager->getCurrentPage('pemenang') - 1) * $pager->getPerPage('pemenang')); ?>
                    <?php foreach ($pemenang as $p): ?>
                        <tr class="winner-row" data-id="<?= $p['id'] ?>">
                            <td><input type="checkbox" class="winner-checkbox form-check" value="<?= $p['id'] ?>" onchange="updateSelectedCount()" aria-label="Pilih <?= esc($p['peserta_nama']) ?>"></td>
                            <td class="text-slate-500"><?= $no++ ?></td>
                            <td>
                                <div class="font-medium text-slate-800"><?= esc($p['peserta_nama']) ?></div>
                                <div class="text-xs text-slate-500"><?= esc($p['kontak'] ?? 'Tidak ada kontak') ?></div>
                            </td>
                            <td><span class="badge badge-primary"><?= esc($p['hadiah_nama']) ?></span></td>
                            <td class="text-slate-600"><?= esc($p['ronde_nama'] ?? '-') ?></td>
                            <td><span class="rounded-sm bg-slate-100 px-2 py-1 font-mono text-xs"><?= esc($p['display_token']) ?></span></td>
                            <td class="whitespace-nowrap">
                                <?php if ($p['dibatalkan']): ?>
                                    <span class="badge badge-danger"><i class="fas fa-times-circle"></i>Dibatalkan</span>
                                <?php else: ?>
                                    <?php if ($p['is_preselected']): ?>
                                        <span class="badge badge-warning" title="Preselected (rahasia)"><i class="fas fa-star"></i>Pre</span>
                                    <?php endif; ?>
                                    <span class="badge badge-success"><i class="fas fa-check-circle"></i>Valid</span>
                                <?php endif; ?>
                            </td>
                            <td class="whitespace-nowrap text-slate-500"><?= date('d/m/Y H:i', strtotime($p['created_at'])) ?></td>
                            <td class="text-center">
                                <div class="flex justify-center gap-1">
                                    <button onclick="verifikasiPemenang(<?= $p['id'] ?>)" class="action-link text-primary" title="Verifikasi"><i class="fas fa-search"></i></button>
                                    <?php if (! $p['dibatalkan']): ?>
                                        <button onclick="batalkanPemenang(<?= $p['id'] ?>, '<?= esc($p['peserta_nama'], 'js') ?>')" class="action-link text-danger" title="Batalkan"><i class="fas fa-ban"></i></button>
                                    <?php else: ?>
                                        <button onclick="hapusPemenang(<?= $p['id'] ?>, '<?= esc($p['peserta_nama'], 'js') ?>')" class="action-link text-danger" title="Hapus permanen" aria-label="Hapus <?= esc($p['peserta_nama'], 'attr') ?>"><i class="fas fa-trash"></i></button>
                                    <?php endif; ?>
                                </div>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        </div>

        <?php if ($pager->getPageCount() > 1): ?>
            <div class="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/60 px-5 py-3 text-sm text-slate-500">
                <span>
                    Menampilkan <b class="text-slate-700"><?= ($pager->getCurrentPage('pemenang') - 1) * $pager->getPerPage('pemenang') + 1 ?></b>
                    – <b class="text-slate-700"><?= min($pager->getCurrentPage('pemenang') * $pager->getPerPage('pemenang'), $totalFiltered) ?></b>
                    dari <b class="text-slate-700"><?= $totalFiltered ?></b> baris
                </span>
                <?= $pager->links('pemenang', 'default_full') ?>
            </div>
        <?php endif; ?>
    <?php endif; ?>
</div>

<!-- Bar aksi massal -->
<div id="bulk-action-bar" class="bulk-action-bar box fixed bottom-6 left-1/2 z-[60] w-[calc(100%-2rem)] -translate-x-1/2 flex-wrap items-center justify-center gap-3 px-4 py-3 shadow-xl sm:w-auto">
    <span class="text-sm font-medium text-slate-700"><span id="bulk-selected-count">0</span> pemenang dipilih</span>
    <button onclick="bulkCancel()" class="btn btn-outline-danger btn-sm"><i class="fas fa-ban"></i>Batalkan Semua</button>
    <button onclick="bulkHapus()" class="btn btn-danger btn-sm" title="Hapus permanen yang berstatus Dibatalkan"><i class="fas fa-trash"></i>Hapus</button>
    <button onclick="bulkVerify()" class="btn btn-outline-secondary btn-sm"><i class="fas fa-check-double"></i>Verifikasi</button>
    <button onclick="bulkExportExcel()" class="btn btn-primary btn-sm"><i class="fas fa-file-excel"></i>Export Excel</button>
    <button onclick="deselectAll()" class="btn btn-secondary btn-sm" aria-label="Batal pilih"><i class="fas fa-times"></i></button>
</div>

<!-- Modal verifikasi -->
<div id="verificationModal" class="modal-backdrop hidden">
    <div class="modal-box max-w-xl">
        <div class="modal-header">
            <h3 class="section-title"><i class="fas fa-search text-primary"></i>Verifikasi Pemenang</h3>
            <button type="button" onclick="closeVerificationModal()" class="text-slate-400 hover:text-slate-600" aria-label="Tutup"><i class="fas fa-xmark"></i></button>
        </div>
        <div class="modal-body">
            <div id="verification-content" class="space-y-4"></div>
        </div>
        <div class="modal-footer">
            <button onclick="closeVerificationModal()" class="btn btn-outline-secondary">Tutup</button>
        </div>
    </div>
</div>
<?= $this->endSection() ?>

<?= $this->section('scripts') ?>
<script src="<?= base_url('assets/js/kartu-hasil.js') . '?v=' . @filemtime(FCPATH . 'assets/js/kartu-hasil.js') ?>"></script>
<script>
    // Initialize date pickers
    flatpickr("#date_from", {
        dateFormat: "Y-m-d",
        maxDate: "today"
    });

    flatpickr("#date_to", {
        dateFormat: "Y-m-d",
        maxDate: "today"
    });

    // Selected winners tracking
    let selectedWinners = new Set();

    // CSRF token helper
    function getCsrfToken() {
        return '<?= csrf_hash() ?>';
    }

    function getCsrfName() {
        return '<?= csrf_token() ?>';
    }

    // Toggle select all checkboxes
    function toggleSelectAll() {
        const selectAll = document.getElementById('select-all') || document.getElementById('table-select-all');
        const checkboxes = document.querySelectorAll('.winner-checkbox');

        checkboxes.forEach(checkbox => {
            checkbox.checked = selectAll.checked;
            const row = checkbox.closest('tr');
            if (selectAll.checked) {
                selectedWinners.add(parseInt(checkbox.value));
                row.classList.add('selected');
            } else {
                selectedWinners.delete(parseInt(checkbox.value));
                row.classList.remove('selected');
            }
        });

        // Sync both select-all checkboxes if both exist
        if (document.getElementById('select-all')) {
            document.getElementById('select-all').checked = selectAll.checked;
        }
        if (document.getElementById('table-select-all')) {
            document.getElementById('table-select-all').checked = selectAll.checked;
        }

        updateSelectedCount();
    }

    // Update selected count display
    function updateSelectedCount() {
        selectedWinners.clear();
        document.querySelectorAll('.winner-checkbox:checked').forEach(checkbox => {
            selectedWinners.add(parseInt(checkbox.value));
            checkbox.closest('tr').classList.add('selected');
        });

        document.querySelectorAll('.winner-checkbox:not(:checked)').forEach(checkbox => {
            checkbox.closest('tr').classList.remove('selected');
        });

        const count = selectedWinners.size;
        document.getElementById('selected-count').textContent = count;
        document.getElementById('bulk-selected-count').textContent = count;

        // Show/hide bulk action bar
        const bulkBar = document.getElementById('bulk-action-bar');
        if (count > 0) {
            bulkBar.classList.add('active');
        } else {
            bulkBar.classList.remove('active');
        }
    }

    // Deselect all checkboxes
    function deselectAll() {
        document.querySelectorAll('.winner-checkbox').forEach(checkbox => {
            checkbox.checked = false;
            checkbox.closest('tr').classList.remove('selected');
        });
        document.getElementById('select-all').checked = false;
        if (document.getElementById('table-select-all')) {
            document.getElementById('table-select-all').checked = false;
        }
        selectedWinners.clear();
        updateSelectedCount();
    }

    // Toggle filter panel
    function toggleFilter() {
        const panel = document.getElementById('filter-panel');
        const icon = document.getElementById('filter-toggle-icon');

        if (panel.style.maxHeight) {
            panel.style.maxHeight = null;
            icon.classList.remove('fa-chevron-up');
            icon.classList.add('fa-chevron-down');
        } else {
            panel.style.maxHeight = panel.scrollHeight + "px";
            icon.classList.remove('fa-chevron-down');
            icon.classList.add('fa-chevron-up');
        }
    }

    // Toggle export menu
    function toggleExportMenu() {
        const menu = document.getElementById('export-menu');
        menu.classList.toggle('active');
    }

    // Close export menu when clicking outside
    document.addEventListener('click', function(e) {
        const menu = document.getElementById('export-menu');
        const button = e.target.closest('button');

        if (!button || !button.onclick || !button.onclick.toString().includes('toggleExportMenu')) {
            if (!menu.contains(e.target)) {
                menu.classList.remove('active');
            }
        }
    });

    // Export selected data
    function exportSelected(format) {
        let url = '<?= base_url('pemenang/export-') ?>';

        if (format === 'excel') {
            url = '<?= base_url('pemenang/export-excel') ?>';
        } else if (format === 'csv') {
            url = '<?= base_url('pemenang/export-csv') ?>';
        } else if (format === 'pdf' || format === 'pdf-kontak') {
            url = '<?= base_url('pemenang/export-pdf') ?>';
        }

        // Add current filters
        const params = new URLSearchParams(window.location.search);
        if (format === 'pdf-kontak') {
            params.set('kontak', '1');
        }

        if (selectedWinners.size > 0) {
            selectedWinners.forEach(id => {
                params.append('ids[]', id);
            });
        }

        window.location.href = url + '?' + params.toString();

        // Close menu
        document.getElementById('export-menu').classList.remove('active');
    }

    // Bulk export to Excel
    function bulkExportExcel() {
        if (selectedWinners.size === 0) {
            showToast('Pilih minimal satu pemenang untuk export', 'warning');
            return;
        }

        const params = new URLSearchParams();
        selectedWinners.forEach(id => {
            params.append('ids[]', id);
        });

        window.location.href = '<?= base_url('pemenang/export-excel') ?>?' + params.toString();
    }

    // Bulk cancel winners
    async function bulkCancel() {
        if (selectedWinners.size === 0) {
            showToast('Pilih minimal satu pemenang untuk dibatalkan', 'warning');
            return;
        }

        const alasan = await mintaTeks(`Batalkan ${selectedWinners.size} pemenang yang dipilih?`, {
            pesan: 'Alasan pembatalan (opsional):',
            placeholder: 'Pembatalan massal',
            tombol: 'Batalkan pemenang',
            bahaya: true,
        });
        if (alasan === null) {
            return;
        }

        const formData = new FormData();
        formData.append(getCsrfName(), getCsrfToken());
        formData.append('action', 'batalkan');
        formData.append('alasan', alasan);
        selectedWinners.forEach(id => {
            formData.append('ids[]', id);
        });

        try {
            const response = await fetch('<?= base_url('pemenang/bulk-action') ?>', {
                method: 'POST',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                showToast(data.message, 'success');
                setTimeout(() => location.reload(), 800);
            } else {
                showToast(data.message || 'Terjadi kesalahan', 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showToast('Terjadi kesalahan jaringan', 'error');
        }
    }

    // Bulk verify winners
    async function bulkVerify() {
        if (selectedWinners.size === 0) {
            showToast('Pilih minimal satu pemenang untuk diverifikasi', 'warning');
            return;
        }

        const formData = new FormData();
        formData.append(getCsrfName(), getCsrfToken());
        formData.append('action', 'verifikasi');
        selectedWinners.forEach(id => {
            formData.append('ids[]', id);
        });

        try {
            const response = await fetch('<?= base_url('pemenang/bulk-action') ?>', {
                method: 'POST',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                showToast(data.message, 'success');
                setTimeout(() => location.reload(), 800);
            } else {
                showToast(data.message || 'Terjadi kesalahan', 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showToast('Terjadi kesalahan jaringan', 'error');
        }
    }

    // Kirim POST aksi pemenang (token CSRF ditambahkan csrf.js) lalu muat ulang bila berhasil
    async function kirimAksiPemenang(url, data) {
        const formData = new FormData();
        Object.entries(data).forEach(([kunci, nilai]) => {
            (Array.isArray(nilai) ? nilai : [nilai]).forEach(v => formData.append(kunci, v));
        });

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'X-Requested-With': 'XMLHttpRequest' },
                body: formData,
            });
            const hasil = await response.json();

            if (hasil.success) {
                showToast(hasil.message, 'success');
                setTimeout(() => location.reload(), 800);
            } else {
                showToast(hasil.message || 'Terjadi kesalahan', 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showToast('Terjadi kesalahan jaringan', 'error');
        }
    }

    // Hapus permanen satu pemenang yang dibatalkan (R-01)
    async function hapusPemenang(id, nama) {
        const ya = await konfirmasi(`Data pemenang "${nama}" yang sudah dibatalkan akan dihapus permanen. Salinannya tetap tercatat di log audit.`, {
            judul: 'Hapus pemenang?',
            tombol: 'Hapus permanen',
            bahaya: true,
        });
        if (ya) {
            kirimAksiPemenang(`<?= base_url('pemenang/hapus') ?>/${id}`, {});
        }
    }

    // Hapus permanen pemenang terpilih — yang masih aktif dilewati server
    async function bulkHapus() {
        if (selectedWinners.size === 0) {
            showToast('Pilih minimal satu pemenang untuk dihapus', 'warning');
            return;
        }

        const ya = await konfirmasi(`Hapus permanen ${selectedWinners.size} pemenang terpilih? Hanya yang berstatus Dibatalkan yang dihapus; pemenang aktif dilewati.`, {
            judul: 'Hapus pemenang?',
            tombol: 'Hapus permanen',
            bahaya: true,
        });
        if (ya) {
            kirimAksiPemenang('<?= base_url('pemenang/bulk-action') ?>', { action: 'hapus', 'ids[]': [...selectedWinners] });
        }
    }

    // Hapus permanen semua pemenang dibatalkan (acara aktif, sesuai filter hadiah/ronde)
    async function hapusSemuaDibatalkan() {
        const tombol = document.getElementById('btn-hapus-dibatalkan');
        const terfilter = tombol.dataset.hadiah || tombol.dataset.ronde;
        const ya = await konfirmasi(`${tombol.dataset.jumlah} pemenang berstatus Dibatalkan${terfilter ? ' (sesuai filter hadiah/ronde)' : ' di acara ini'} akan dihapus permanen. Salinannya tetap tercatat di log audit.`, {
            judul: 'Hapus semua yang dibatalkan?',
            tombol: 'Hapus permanen',
            bahaya: true,
        });
        if (ya) {
            kirimAksiPemenang('<?= base_url('pemenang/hapus-dibatalkan') ?>', { hadiah: tombol.dataset.hadiah, ronde: tombol.dataset.ronde });
        }
    }

    // Verify selected winners (alias for bulkVerify)
    function verifySelected() {
        bulkVerify();
    }

    // Cancel single winner
    async function batalkanPemenang(id, nama) {
        const alasan = await mintaTeks(`Batalkan kemenangan "${nama}"?`, {
            pesan: 'Alasan pembatalan:',
            tombol: 'Batalkan pemenang',
            bahaya: true,
            wajib: 'Alasan pembatalan harus diisi',
        });

        if (alasan === null) {
            return; // dibatalkan pengguna
        }

        const formData = new FormData();
        formData.append(getCsrfName(), getCsrfToken());
        formData.append('alasan', alasan);

        try {
            const response = await fetch(`<?= base_url('pemenang/batalkan') ?>/${id}`, {
                method: 'POST',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                showToast('Pemenang berhasil dibatalkan', 'success');
                setTimeout(() => location.reload(), 800);
            } else {
                showToast(data.message || 'Gagal membatalkan pemenang', 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showToast('Terjadi kesalahan jaringan', 'error');
        }
    }

    // Verify single winner
    async function verifikasiPemenang(id) {
        try {
            const response = await fetch(`<?= base_url('pemenang/verifikasi') ?>/${id}`, {
                method: 'GET',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });

            const data = await response.json();

            if (data.success) {
                showVerificationDetails(data.data, data.verifikasi, data.audit_trail);
            } else {
                showToast(data.message || 'Gagal memverifikasi', 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showToast('Terjadi kesalahan jaringan', 'error');
        }
    }

    // Show verification details modal
    function showVerificationDetails(data, verifikasi, auditTrail) {
        const content = document.getElementById('verification-content');

        let preselectedStatus = '';
        if (verifikasi.is_preselected_db) {
            preselectedStatus = '<span class="badge badge-warning"><i class="fas fa-star"></i>Preselected</span>';
        }

        let statusBadge = verifikasi.dibatalkan ?
            '<span class="badge badge-danger">Dibatalkan</span>' :
            '<span class="badge badge-success">Valid</span>';

        let auditHtml = '';
        if (auditTrail && auditTrail.length > 0) {
            auditHtml = `
        <div class="bg-yellow-50 rounded-lg p-4 mt-4">
            <h4 class="font-semibold text-slate-800 mb-2">Audit Trail</h4>
            <div class="space-y-1 text-xs text-slate-600 max-h-32 overflow-y-auto">
    `;
            auditTrail.forEach(audit => {
                const detail = JSON.parse(audit.detail);
                auditHtml += `
            <div class="border-l-2 border-yellow-400 pl-2">
                <div class="font-medium">${audit.aksi}</div>
                <div class="text-slate-500">${new Date(audit.created_at).toLocaleString('id-ID')}</div>
            </div>
        `;
            });
            auditHtml += '</div></div>';
        }

        content.innerHTML = `
    <div class="bg-slate-50 rounded-lg p-4">
        <h4 class="font-semibold text-slate-800 mb-2">Informasi Pemenang</h4>
        <div class="space-y-2 text-sm">
            <div class="flex justify-between">
                <span class="text-slate-600">Nama:</span>
                <span class="font-medium">${data.peserta_nama}</span>
            </div>
            <div class="flex justify-between">
                <span class="text-slate-600">Hadiah:</span>
                <span class="font-medium">${data.hadiah_nama}</span>
            </div>
            <div class="flex justify-between">
                <span class="text-slate-600">Ronde:</span>
                <span class="font-medium">${data.ronde_nama || '-'}</span>
            </div>
            <div class="flex justify-between">
                <span class="text-slate-600">Token:</span>
                <span class="font-mono bg-slate-200 px-2 py-1 rounded-sm">${data.display_token}</span>
            </div>
            <div class="flex justify-between items-center">
                <span class="text-slate-600">Status:</span>
                <div>${statusBadge} ${preselectedStatus}</div>
            </div>
        </div>
    </div>
    
    <div class="bg-blue-50 rounded-lg p-4">
        <h4 class="font-semibold text-slate-800 mb-2">Hasil Verifikasi</h4>
        <div class="space-y-2 text-sm">
            <div class="flex items-center ${verifikasi.peserta_aktif ? 'text-green-600' : 'text-red-600'}">
                <i class="fas ${verifikasi.peserta_aktif ? 'fa-check-circle' : 'fa-times-circle'} mr-2"></i>
                Peserta ${verifikasi.peserta_aktif ? 'aktif' : 'tidak aktif'}
            </div>
            <div class="flex items-center ${verifikasi.is_preselected_db === verifikasi.was_in_preselected_table ? 'text-green-600' : 'text-yellow-600'}">
                <i class="fas ${verifikasi.is_preselected_db === verifikasi.was_in_preselected_table ? 'fa-check-circle' : 'fa-exclamation-triangle'} mr-2"></i>
                Status preselected ${verifikasi.is_preselected_db === verifikasi.was_in_preselected_table ? 'konsisten' : 'tidak konsisten'}
            </div>
            <div class="flex items-center ${!verifikasi.dibatalkan ? 'text-green-600' : 'text-red-600'}">
                <i class="fas ${!verifikasi.dibatalkan ? 'fa-check-circle' : 'fa-ban'} mr-2"></i>
                ${!verifikasi.dibatalkan ? 'Tidak dibatalkan' : 'Sudah dibatalkan'}
            </div>
        </div>
    </div>
    ${auditHtml}
`;

        document.getElementById('verificationModal').classList.remove('hidden');
    }

    // Close verification modal
    function closeVerificationModal() {
        document.getElementById('verificationModal').classList.add('hidden');
    }

    // Initialize on page load
    document.addEventListener('DOMContentLoaded', function() {
        // Initialize filter panel (start expanded)
        const filterPanel = document.getElementById('filter-panel');
        if (filterPanel) {
            filterPanel.style.maxHeight = filterPanel.scrollHeight + "px";
        }

        // Add event listeners to individual checkboxes
        document.querySelectorAll('.winner-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', updateSelectedCount);
        });

        // Close modals on Escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                closeVerificationModal();
                document.getElementById('export-menu').classList.remove('active');
            }
        });
    });
</script>
<?= $this->endSection() ?>
