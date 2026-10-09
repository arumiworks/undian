<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'pra-pemenang') ?>
<?php $this->setVar('libs', ['sweetalert2']) ?>
<?php $this->setVar('breadcrumb', [
    ['label' => 'Dashboard', 'url' => base_url('dashboard')],
    ['label' => 'Pra-Pemenang', 'url' => null],
]) ?>

<?= $this->section('styles') ?>
<style>
    .bulk-delete-bar { display: none; }
    .bulk-delete-bar.active { display: flex; }
    .preselected-row.selected td { background-color: rgb(var(--color-primary) / 0.05); }
</style>
<?= $this->endSection() ?>

<?= $this->section('content') ?>
<?php
// Statistik ringkas
$byHadiah = [];
$byRonde  = [];
foreach ($praPemenang as $pp) {
    $had = trim($pp['hadiah_nama'] ?? '') ?: 'Tidak Diketahui';
    $byHadiah[$had] = ($byHadiah[$had] ?? 0) + 1;

    $rondeNama = trim($pp['ronde_nama'] ?? '') ?: 'Belum Ditentukan';
    $byRonde[$rondeNama] = ($byRonde[$rondeNama] ?? 0) + 1;
}
$uniquePeserta = array_unique(array_column($praPemenang, 'peserta_nama'));
?>
<div class="page-header">
    <div>
        <h2 class="page-title">Pra-Pemenang</h2>
        <p class="page-subtitle">Kelola pemenang yang ditentukan sebelumnya (preselected)</p>
    </div>
    <div class="page-actions">
        <a href="<?= base_url('pra-pemenang/tambah') ?>" class="btn btn-primary"><i class="fas fa-plus"></i>Tambah Pra-Pemenang</a>
    </div>
</div>

<div class="alert alert-warning">
    <i class="fas fa-user-secret mt-0.5 text-lg"></i>
    <div>
        <p class="font-medium">Informasi rahasia</p>
        <p class="mt-1">Data pra-pemenang hanya untuk admin. Informasi ini <b>tidak</b> ditampilkan di layar undian; peserta tetap muncul dalam animasi acak untuk menjaga kerahasiaan.</p>
    </div>
</div>

<div class="mb-5 grid grid-cols-2 gap-5 lg:grid-cols-4">
    <div class="report-box">
        <div class="report-box__icon bg-primary/10 text-primary"><i class="fas fa-list"></i></div>
        <div class="report-box__value"><?= count($praPemenang) ?></div>
        <div class="report-box__label">Total Entri</div>
    </div>
    <div class="report-box">
        <div class="report-box__icon bg-pending/15 text-orange-700"><i class="fas fa-gift"></i></div>
        <div class="report-box__value"><?= count($byHadiah) ?></div>
        <div class="report-box__label">Hadiah Terlibat</div>
    </div>
    <div class="report-box">
        <div class="report-box__icon bg-info/10 text-cyan-700"><i class="fas fa-sync"></i></div>
        <div class="report-box__value"><?= count($byRonde) ?></div>
        <div class="report-box__label">Ronde Terlibat</div>
    </div>
    <div class="report-box">
        <div class="report-box__icon bg-success/20 text-lime-700"><i class="fas fa-users"></i></div>
        <div class="report-box__value"><?= count($uniquePeserta) ?></div>
        <div class="report-box__label">Peserta Unik</div>
    </div>
</div>

<div class="box">
    <div class="box-body grid grid-cols-1 gap-4 border-b border-slate-200/60 md:grid-cols-3">
        <div>
            <label for="filter-hadiah" class="form-label">Filter Hadiah</label>
            <select id="filter-hadiah" onchange="applyFilter()" class="form-select">
                <option value="">Semua Hadiah</option>
                <?php foreach ($byHadiah as $hadiah => $count): ?>
                    <option value="<?= esc($hadiah) ?>"><?= esc($hadiah) ?> (<?= $count ?>)</option>
                <?php endforeach; ?>
            </select>
        </div>
        <div>
            <label for="filter-ronde" class="form-label">Filter Ronde</label>
            <select id="filter-ronde" onchange="applyFilter()" class="form-select">
                <option value="">Semua Ronde</option>
                <?php foreach ($byRonde as $ronde => $count): ?>
                    <option value="<?= $ronde === 'Belum Ditentukan' ? '__belum__' : esc($ronde) ?>"><?= esc($ronde) ?> (<?= $count ?>)</option>
                <?php endforeach; ?>
            </select>
        </div>
        <div>
            <label for="search-input" class="form-label">Cari Peserta</label>
            <div class="relative">
                <i class="fas fa-search pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
                <input type="text" id="search-input" onkeyup="applyFilter()" placeholder="Nama peserta..." class="form-control pl-9">
            </div>
        </div>
    </div>

    <div class="box-header border-b-0">
        <label for="select-all" class="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" id="select-all" onchange="toggleSelectAll()" class="form-check">
            Pilih semua
        </label>
        <span class="text-sm text-slate-500"><span id="selected-count">0</span> dipilih</span>
        <div class="flex flex-wrap gap-2 sm:ml-auto">
            <button onclick="exportToExcel()" class="btn btn-outline-secondary"><i class="fas fa-file-excel text-lime-700"></i>Export Excel</button>
            <button onclick="showStatistics()" class="btn btn-outline-secondary"><i class="fas fa-chart-bar text-primary"></i>Statistik</button>
        </div>
    </div>

    <?php if (empty($praPemenang)): ?>
        <div class="empty-state border-t border-slate-200/60">
            <i class="fas fa-user-secret"></i>
            <p class="empty-state__title">Belum ada pra-pemenang yang ditetapkan</p>
            <p class="empty-state__text">Tambahkan peserta yang akan menjadi pemenang terseleksi</p>
            <a href="<?= base_url('pra-pemenang/tambah') ?>" class="btn btn-primary mt-4"><i class="fas fa-plus"></i>Tambah Pra-Pemenang</a>
        </div>
    <?php else: ?>
        <div class="table-wrap">
            <table class="table" id="preselected-table">
                <thead>
                    <tr>
                        <th class="w-10"><input type="checkbox" id="table-select-all" onchange="toggleSelectAll()" class="form-check" aria-label="Pilih semua"></th>
                        <th>No</th>
                        <th>Peserta</th>
                        <th>Hadiah</th>
                        <th>Ronde</th>
                        <th>Catatan</th>
                        <th>Status</th>
                        <th>Dibuat</th>
                        <th class="text-center">Aksi</th>
                    </tr>
                </thead>
                <tbody>
                    <?php $no = 1; ?>
                    <?php foreach ($praPemenang as $pp): ?>
                        <tr class="preselected-row"
                            data-id="<?= $pp['id'] ?>"
                            data-hadiah="<?= esc($pp['hadiah_nama']) ?>"
                            data-ronde="<?= esc($pp['ronde_nama'] ?? '') ?>"
                            data-peserta="<?= esc(mb_strtolower($pp['peserta_nama'])) ?>">
                            <td><input type="checkbox" class="row-checkbox form-check" value="<?= $pp['id'] ?>" onchange="updateSelectedCount()" aria-label="Pilih <?= esc($pp['peserta_nama']) ?>"></td>
                            <td class="text-slate-500"><?= $no++ ?></td>
                            <td>
                                <div class="flex items-center gap-3">
                                    <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary"><?= esc(mb_strtoupper(mb_substr($pp['peserta_nama'], 0, 1))) ?></div>
                                    <div>
                                        <div class="font-medium text-slate-800"><?= esc($pp['peserta_nama']) ?></div>
                                        <div class="text-xs text-slate-500">ID: <?= str_pad((string) $pp['peserta_id'], 6, '0', STR_PAD_LEFT) ?></div>
                                    </div>
                                </div>
                            </td>
                            <td><span class="badge badge-primary"><i class="fas fa-gift"></i><?= esc($pp['hadiah_nama']) ?></span></td>
                            <td>
                                <?php if (! empty($pp['ronde_nama'])): ?>
                                    <span class="badge badge-secondary"><?= esc($pp['ronde_nama']) ?></span>
                                <?php else: ?>
                                    <span class="text-slate-400">Belum Ditentukan</span>
                                <?php endif; ?>
                            </td>
                            <td><div class="max-w-xs truncate text-slate-600" title="<?= esc($pp['catatan'] ?? '') ?>"><?= esc($pp['catatan'] ?? '-') ?></div></td>
                            <td><span class="badge badge-warning"><i class="fas fa-lock"></i>Rahasia</span></td>
                            <td class="whitespace-nowrap text-slate-500"><?= date('d/m/Y H:i', strtotime($pp['created_at'])) ?></td>
                            <td class="text-center">
                                <button onclick="hapusPreselected(<?= $pp['id'] ?>, '<?= esc(str_replace("'", "\'", $pp['peserta_nama'])) ?>')" class="action-link text-danger" title="Hapus"><i class="fas fa-trash"></i></button>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/60 px-5 py-3 text-sm text-slate-500">
            <span>Menampilkan <b class="text-slate-700"><?= count($praPemenang) ?></b> pra-pemenang</span>
            <span class="flex gap-4">
                <span><i class="fas fa-gift mr-1"></i><?= count($byHadiah) ?> hadiah</span>
                <span><i class="fas fa-sync mr-1"></i><?= count($byRonde) ?> ronde</span>
                <span><i class="fas fa-users mr-1"></i><?= count($uniquePeserta) ?> peserta</span>
            </span>
        </div>
    <?php endif; ?>
</div>

<!-- Bar aksi massal -->
<div id="bulk-delete-bar" class="bulk-delete-bar box fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 items-center gap-3 px-4 py-3 shadow-xl">
    <span class="text-sm font-medium text-slate-700"><i class="fas fa-triangle-exclamation mr-1 text-danger"></i><span id="bulk-selected-count">0</span> item dipilih</span>
    <button onclick="confirmBulkDelete()" class="btn btn-danger btn-sm"><i class="fas fa-trash"></i>Hapus Terpilih</button>
    <button onclick="exportSelected()" class="btn btn-outline-secondary btn-sm"><i class="fas fa-file-excel"></i>Export Terpilih</button>
    <button onclick="deselectAll()" class="btn btn-secondary btn-sm" aria-label="Batal pilih"><i class="fas fa-times"></i></button>
</div>

<!-- Modal statistik -->
<div id="statsModal" class="modal-backdrop hidden">
    <div class="modal-box max-w-xl">
        <div class="modal-header">
            <h3 class="section-title"><i class="fas fa-chart-bar text-primary"></i>Statistik Pra-Pemenang</h3>
            <button type="button" onclick="closeStatsModal()" class="text-slate-400 hover:text-slate-600" aria-label="Tutup"><i class="fas fa-xmark"></i></button>
        </div>
        <div class="modal-body">
            <div id="stats-content" class="space-y-4"></div>
        </div>
        <div class="modal-footer">
            <button onclick="closeStatsModal()" class="btn btn-outline-secondary">Tutup</button>
        </div>
    </div>
</div>
<?= $this->endSection() ?>

<?= $this->section('scripts') ?>
<script>
    const baseUrl = '<?= rtrim(base_url(), "\/") ?>';

    function qs(selector, root = document) {
        return root.querySelector(selector);
    }

    function qsa(selector, root = document) {
        return Array.from(root.querySelectorAll(selector));
    }

    function applyFilter() {
        const hadiahRaw = (qs('#filter-hadiah').value || '').trim().toLowerCase();
        const rondeVal = (qs('#filter-ronde').value || '').trim(); // may be '__belum__' or ''
        const search = (qs('#search-input').value || '').trim().toLowerCase();

        const rows = qsa('#preselected-table tbody tr');
        rows.forEach(row => {
            const rHadiah = (row.dataset.hadiah || '').trim().toLowerCase();
            const rRonde = (row.dataset.ronde || '').trim().toLowerCase(); // empty string if no ronde
            const rPeserta = (row.dataset.peserta || '').trim().toLowerCase();

            // hadiah match
            const matchHadiah = !hadiahRaw || rHadiah.indexOf(hadiahRaw) !== -1;

            // ronde match - special handling for '__belum__'
            let matchRonde = false;
            if (!rondeVal) {
                matchRonde = true;
            } else if (rondeVal === '__belum__') {
                matchRonde = rRonde === '';
            } else {
                matchRonde = rRonde.indexOf(rondeVal.toLowerCase()) !== -1;
            }

            // search match (search peserta by name or id)
            const matchSearch = !search || rPeserta.indexOf(search) !== -1 || (row.querySelector('.text-xs') && row.querySelector('.text-xs').textContent.indexOf(search) !== -1);

            if (matchHadiah && matchRonde && matchSearch) {
                row.style.display = '';
            } else {
                // hide and unselect
                row.style.display = 'none';
                const cb = row.querySelector('.row-checkbox');
                if (cb) {
                    cb.checked = false;
                }
                row.classList.remove('selected');
            }
        });

        // after filtering, uncheck master to avoid accidental full select
        const master1 = qs('#select-all');
        const master2 = qs('#table-select-all');
        if (master1) master1.checked = false;
        if (master2) master2.checked = false;

        updateSelectedCount();
    }

    function toggleSelectAll() {
        const master = qs('#select-all') || qs('#table-select-all');
        if (!master) return;
        const check = master.checked;

        // sync both master checkboxes
        const master2 = qs('#table-select-all');
        if (master2) master2.checked = check;
        const master1 = qs('#select-all');
        if (master1) master1.checked = check;

        const rows = qsa('#preselected-table tbody tr');
        rows.forEach(row => {
            // only affect visible rows
            if (row.style.display === 'none') return;
            const cb = row.querySelector('.row-checkbox');
            if (cb) {
                cb.checked = check;
                if (check) row.classList.add('selected');
                else row.classList.remove('selected');
            }
        });
        updateSelectedCount();
    }

    function updateSelectedCount() {
        // count only checked checkboxes (hidden rows should already be unchecked)
        const allRowCbs = qsa('.row-checkbox');
        const checked = allRowCbs.filter(c => c.checked);
        const count = checked.length;
        const selCountEl = qs('#selected-count');
        const bulkCountEl = qs('#bulk-selected-count');
        if (selCountEl) selCountEl.textContent = count;
        if (bulkCountEl) bulkCountEl.textContent = count;

        const bar = qs('#bulk-delete-bar');
        if (bar) {
            if (count > 0) bar.classList.add('active');
            else bar.classList.remove('active');
        }

        // highlight rows
        qsa('#preselected-table tbody tr').forEach(row => {
            const cb = row.querySelector('.row-checkbox');
            if (cb && cb.checked) row.classList.add('selected');
            else row.classList.remove('selected');
        });

        // update master checkboxes to reflect visible rows state
        const visibleCbs = qsa('#preselected-table tbody tr')
            .filter(r => r.style.display !== 'none')
            .map(r => r.querySelector('.row-checkbox'))
            .filter(Boolean);

        const master1 = qs('#select-all');
        const master2 = qs('#table-select-all');
        if (visibleCbs.length === 0) {
            if (master1) master1.checked = false;
            if (master2) master2.checked = false;
        } else {
            const allChecked = visibleCbs.every(cb => cb.checked);
            if (master1) master1.checked = allChecked;
            if (master2) master2.checked = allChecked;
        }
    }

    async function hapusPreselected(id, nama) {
        if (!(await konfirmasi('Hapus pra-pemenang "' + nama + '"?', { judul: 'Hapus pra-pemenang', tombol: 'Hapus', bahaya: true }))) return;

        try {
            const headers = {
                'X-Requested-With': 'XMLHttpRequest',
                'Content-Type': 'application/json'
            };

            // Ambil token CSRF
            const csrfName = document.querySelector('meta[name="csrf-name"]')?.content;
            const csrfHash = document.querySelector('meta[name="csrf-hash"]')?.content;

            if (csrfName && csrfHash) {
                headers['X-CSRF-TOKEN'] = csrfHash;
            }

            const res = await fetch(baseUrl + '/pra-pemenang/hapus/' + id, {
                method: 'DELETE',
                headers: headers
            });

            const j = await res.json();

            if (j.success) {
                const row = qs('#preselected-table tbody tr[data-id="' + id + '"]');
                if (row) row.remove();
                updateSelectedCount();
                showToast('Pra-pemenang dihapus', 'success');
            } else {
                showToast(j.message || 'Gagal menghapus', 'error');
            }
        } catch (err) {
            console.error(err);
            showToast('Terjadi kesalahan saat menghapus', 'error');
        }
    }

    async function confirmBulkDelete() {
        const checked = qsa('.row-checkbox').filter(c => c.checked);
        if (!checked.length) return showToast('Tidak ada item terpilih', 'warning');
        if (!(await konfirmasi('Hapus ' + checked.length + ' pra-pemenang terpilih?', { judul: 'Hapus massal', tombol: 'Hapus', bahaya: true }))) return;

        const form = new FormData();
        checked.forEach(c => form.append('ids[]', c.value));

        // include CSRF if meta exists
        const metaName = document.querySelector('meta[name="csrf-name"]');
        const metaHash = document.querySelector('meta[name="csrf-hash"]');
        if (metaName && metaHash) {
            form.append(metaName.getAttribute('content'), metaHash.getAttribute('content'));
        }

        try {
            const res = await fetch(baseUrl + '/pra-pemenang/bulk-delete', {
                method: 'POST',
                body: form,
                headers: {
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });
            const j = await res.json();
            if (j.success) {
                checked.forEach(c => {
                    const row = c.closest('tr');
                    if (row) row.remove();
                });
                updateSelectedCount();
                showToast(checked.length + ' pra-pemenang dihapus', 'success');
            } else {
                showToast(j.message || 'Gagal menghapus beberapa item', 'error');
            }
        } catch (err) {
            console.error(err);
            showToast('Terjadi kesalahan saat penghapusan massal', 'error');
        }
    }

    function deselectAll() {
        qsa('.row-checkbox').forEach(cb => cb.checked = false);
        updateSelectedCount();
    }

    function exportToExcel() {
        const hadiah = encodeURIComponent(qs('#filter-hadiah').value || '');
        const ronde = encodeURIComponent(qs('#filter-ronde').value || '');
        const search = encodeURIComponent(qs('#search-input').value || '');
        const url = baseUrl + '/pra-pemenang/export-excel?hadiah=' + hadiah + '&ronde=' + ronde + '&search=' + search;
        window.open(url, '_blank');
    }

    function exportSelected() {
        const checked = qsa('.row-checkbox').filter(c => c.checked).map(c => c.value);
        if (!checked.length) return showToast('Tidak ada item terpilih', 'warning');
        const params = checked.map(id => 'ids[]=' + encodeURIComponent(id)).join('&');
        const url = baseUrl + '/pra-pemenang/export-excel?' + params;
        window.open(url, '_blank');
    }

    async function showStatistics() {
        try {
            const res = await fetch(baseUrl + '/pra-pemenang/statistik', {
                headers: {
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });
            if (!res.ok) throw new Error('HTTP ' + res.status);
            const j = await res.json();

            if (!j || !j.success) {
                // jika server mengembalikan success = false
                showToast((j && j.message) ? j.message : 'Gagal memuat statistik', 'error');
                return;
            }

            const stats = j.data || {};
            const content = qs('#stats-content');
            content.innerHTML = '';

            // ----- TOTAL -----
            const total = stats.total ?? 0;
            const totalDiv = document.createElement('div');
            totalDiv.innerHTML = '<div class="text-sm text-slate-600">Total Preselected</div>' +
                '<div class="text-2xl font-bold">' + total + '</div>';
            content.appendChild(totalDiv);

            // ----- BY HADIAH (sorted desc) -----
            const bh = stats.byHadiah || {};
            const bhEntries = Object.entries(bh).sort((a, b) => b[1] - a[1]); // [ [nama, jumlah], ... ]
            const byHadiahDiv = document.createElement('div');
            byHadiahDiv.innerHTML = '<h4 class="font-semibold">Per Hadiah</h4>';
            const ulH = document.createElement('ul');
            ulH.className = 'list-disc list-inside text-sm text-slate-700 space-y-1';
            if (bhEntries.length === 0) {
                const li = document.createElement('li');
                li.textContent = 'Tidak ada data hadiah';
                ulH.appendChild(li);
            } else {
                bhEntries.slice(0, 10).forEach(([nama, jumlah]) => {
                    const li = document.createElement('li');
                    li.textContent = nama + ' — ' + jumlah;
                    ulH.appendChild(li);
                });
            }
            byHadiahDiv.appendChild(ulH);
            content.appendChild(byHadiahDiv);

            // ----- BY RONDE (sorted desc) -----
            const br = stats.byRonde || {};
            const brEntries = Object.entries(br).sort((a, b) => b[1] - a[1]);
            const byRondeDiv = document.createElement('div');
            byRondeDiv.innerHTML = '<h4 class="font-semibold">Per Ronde</h4>';
            const ulR = document.createElement('ul');
            ulR.className = 'list-disc list-inside text-sm text-slate-700 space-y-1';
            if (brEntries.length === 0) {
                const li = document.createElement('li');
                li.textContent = 'Tidak ada data ronde';
                ulR.appendChild(li);
            } else {
                brEntries.slice(0, 10).forEach(([nama, jumlah]) => {
                    const li = document.createElement('li');
                    li.textContent = nama + ' — ' + jumlah;
                    ulR.appendChild(li);
                });
            }
            byRondeDiv.appendChild(ulR);
            content.appendChild(byRondeDiv);

            // ----- RECENT ENTRIES -----
            const recent = stats.recentEntries || [];
            const recDiv = document.createElement('div');
            recDiv.innerHTML = '<h4 class="font-semibold">Entri Terbaru</h4>';
            const ulRecent = document.createElement('ul');
            ulRecent.className = 'text-sm text-slate-700 space-y-2';

            if (!recent.length) {
                const li = document.createElement('li');
                li.textContent = 'Tidak ada entri terbaru';
                ulRecent.appendChild(li);
            } else {
                recent.slice(0, 7).forEach(it => {
                    const peserta = it.peserta_nama || it.nama_peserta || (it.peserta || '');
                    const hadiah = it.hadiah_nama || it.nama_hadiah || (it.hadiah || '');
                    let created = it.created_at || it.tanggal || it.created || '';
                    // coba format tanggal bila memungkinkan
                    try {
                        if (created) {
                            const d = new Date(created);
                            if (!isNaN(d.getTime())) {
                                created = d.toLocaleString();
                            }
                        }
                    } catch (e) {
                        // biarkan created apa adanya
                    }
                    const li = document.createElement('li');
                    li.innerHTML = '<strong>' + escHtml(peserta) + '</strong> — ' + escHtml(hadiah) +
                        ' <span class="text-xs text-slate-400">(' + escHtml(created || '-') + ')</span>';
                    ulRecent.appendChild(li);
                });
            }
            recDiv.appendChild(ulRecent);
            content.appendChild(recDiv);

            // tampilkan modal
            qs('#statsModal').classList.remove('hidden');

        } catch (err) {
            console.error(err);
            showToast('Gagal memuat statistik', 'error');
        }
    }


    function closeStatsModal() {
        qs('#statsModal').classList.add('hidden');
    }

    // Initialize selected count on load (in case of persisted checks)
    document.addEventListener('DOMContentLoaded', function() {
        updateSelectedCount();
    });
</script>
<?= $this->endSection() ?>
