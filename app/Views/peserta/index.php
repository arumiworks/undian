<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'peserta') ?>
<?php $this->setVar('libs', ['sweetalert2']) ?>
<?php $this->setVar('breadcrumb', [
    ['label' => 'Dashboard', 'url' => base_url('dashboard')],
    ['label' => 'Peserta', 'url' => null],
]) ?>

<?= $this->section('content') ?>
<div class="page-header">
    <div>
        <h2 class="page-title">Data Peserta</h2>
        <p class="page-subtitle">Kelola data peserta undian</p>
    </div>
    <div class="page-actions">
        <span class="badge badge-secondary px-3 py-1.5 text-sm">Total <b class="ml-1 text-slate-800"><?= number_format($total_all) ?></b></span>
        <span class="badge badge-success px-3 py-1.5 text-sm">Aktif <b class="ml-1"><?= number_format($aktif) ?></b></span>
    </div>
</div>

<?php if (session()->getFlashdata('import_errors')): ?>
    <div class="alert alert-warning">
        <i class="fas fa-triangle-exclamation mt-0.5"></i>
        <div>
            <p class="font-medium">Beberapa data gagal diimport:</p>
            <ul class="mt-2 list-inside list-disc">
                <?php foreach (session()->getFlashdata('import_errors') as $error): ?>
                    <li><?= esc($error) ?></li>
                <?php endforeach; ?>
            </ul>
        </div>
    </div>
<?php endif; ?>

<!-- Bar aksi massal -->
<div id="bulkActionBar" class="box fixed bottom-4 left-1/2 z-50 hidden -translate-x-1/2 flex flex-col items-center gap-2 px-4 py-3 shadow-xl sm:flex-row sm:gap-3">
    <span id="selectedCount" class="text-sm font-medium text-slate-700"></span>
    <button onclick="bulkHapus()" class="btn btn-danger btn-sm w-full sm:w-auto"><i class="fas fa-trash"></i>Hapus</button>
    <button onclick="bulkToggleStatus(1)" class="btn btn-success btn-sm w-full sm:w-auto"><i class="fas fa-check"></i>Aktifkan</button>
    <button onclick="bulkToggleStatus(0)" class="btn btn-secondary btn-sm w-full sm:w-auto"><i class="fas fa-ban"></i>Nonaktifkan</button>
</div>

<div class="box">
    <div class="box-header">
        <form method="get" action="<?= base_url('peserta') ?>" class="relative w-full sm:w-72">
            <i class="fas fa-search pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
            <input type="text" name="search" value="<?= esc($keyword) ?>" placeholder="Cari nama, kontak, kode, atau kupon..." class="form-control pl-9 pr-8">
            <?php if ($keyword): ?>
                <a href="<?= base_url('peserta') ?>" class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" aria-label="Hapus pencarian"><i class="fas fa-times"></i></a>
            <?php endif; ?>
            <input type="hidden" name="perPage" value="<?= esc($perPage) ?>">
        </form>
        <form method="get" action="<?= base_url('peserta') ?>">
            <input type="hidden" name="search" value="<?= esc($keyword) ?>">
            <select name="perPage" onchange="this.form.submit()" class="form-select w-24" aria-label="Jumlah baris per halaman">
                <?php foreach ([10, 20, 50, 100] as $n): ?>
                    <option value="<?= $n ?>" <?= $perPage == $n ? 'selected' : '' ?>><?= $n ?></option>
                <?php endforeach; ?>
            </select>
        </form>
        <div class="flex flex-wrap gap-2 sm:ml-auto">
            <a href="<?= base_url('peserta/tambah') ?>" class="btn btn-primary"><i class="fas fa-plus"></i>Tambah Peserta</a>
            <button onclick="showImportModal()" class="btn btn-outline-secondary"><i class="fas fa-file-import"></i>Import</button>
            <a href="<?= base_url('peserta/export') ?>" class="btn btn-outline-secondary"><i class="fas fa-file-export"></i>Export</a>
            <a href="<?= base_url('peserta/export-template') ?>" class="btn btn-outline-secondary"><i class="fas fa-download"></i>Template</a>
        </div>
    </div>

    <?php if (empty($peserta)): ?>
        <div class="empty-state">
            <i class="fas fa-users"></i>
            <p class="empty-state__title">Belum ada data peserta</p>
            <p class="empty-state__text">Mulai dengan menambahkan peserta atau import dari CSV/Excel</p>
            <a href="<?= base_url('peserta/tambah') ?>" class="btn btn-primary mt-4"><i class="fas fa-plus"></i>Tambah Peserta Pertama</a>
        </div>
    <?php else: ?>
        <div class="table-wrap">
            <table class="table table-hover">
                <thead>
                    <tr>
                        <th class="w-10 text-center"><input type="checkbox" id="selectAll" class="form-check" onclick="toggleSelectAll(this)" aria-label="Pilih semua"></th>
                        <th>No</th>
                        <th>Nama</th>
                        <th>Kontak</th>
                        <th>Kupon</th>
                        <th>External Code</th>
                        <th>Status</th>
                        <th>Dibuat</th>
                        <th class="text-center">Aksi</th>
                    </tr>
                </thead>
                <tbody>
                    <?php $no = 1 + (($pager->getCurrentPage('peserta') - 1) * $pager->getPerPage('peserta')); ?>
                    <?php foreach ($peserta as $p): ?>
                        <tr id="row-<?= $p['id'] ?>">
                            <td class="text-center">
                                <input type="checkbox" class="peserta-checkbox form-check" value="<?= $p['id'] ?>" onchange="updateBulkActionBar()" aria-label="Pilih <?= esc($p['nama']) ?>">
                            </td>
                            <td class="text-slate-500"><?= $no++ ?></td>
                            <td>
                                <div class="flex items-center gap-3">
                                    <?php if ($p['avatar_url']): ?>
                                        <div class="image-fit h-8 w-8 shrink-0 overflow-hidden rounded-full"><img src="<?= esc(upload_url($p['avatar_url']), 'attr') ?>" alt=""></div>
                                    <?php else: ?>
                                        <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary"><?= esc(mb_strtoupper(mb_substr($p['nama'], 0, 1))) ?></div>
                                    <?php endif; ?>
                                    <span class="font-medium text-slate-800"><?= esc($p['nama']) ?></span>
                                </div>
                            </td>
                            <td><?= esc($p['kontak'] ?? '-') ?></td>
                            <td class="font-mono text-xs"><?= esc($p['kupon_undian'] ?? '-') ?></td>
                            <td class="font-mono text-xs"><?= esc($p['external_code'] ?? 'AUTO') ?></td>
                            <td>
                                <span class="badge <?= $p['aktif'] ? 'badge-success' : 'badge-secondary' ?>"><?= $p['aktif'] ? 'Aktif' : 'Nonaktif' ?></span>
                            </td>
                            <td class="text-slate-500"><?= date('d/m/Y', strtotime($p['created_at'])) ?></td>
                            <td class="text-center">
                                <a href="<?= base_url('peserta/edit/' . $p['id']) ?>" class="action-link text-primary"><i class="fas fa-edit"></i>Edit</a>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        </div>

        <div class="border-t border-slate-200/60 px-5 py-3">
            <?= $pager->links('peserta', 'default_full') ?>
        </div>
    <?php endif; ?>
</div>

<!-- Modal import -->
<div id="importModal" class="modal-backdrop hidden">
    <div class="modal-box max-w-md">
        <form action="<?= base_url('peserta/import') ?>" method="post" enctype="multipart/form-data">
            <div class="modal-header">
                <h3 class="section-title">Import Peserta</h3>
                <button type="button" onclick="closeImportModal()" class="text-slate-400 hover:text-slate-600" aria-label="Tutup"><i class="fas fa-xmark"></i></button>
            </div>
            <div class="modal-body">
                <input type="file" name="import_file" accept=".csv,.xlsx,.xls" required
                    class="block w-full text-sm text-slate-500 file:mr-4 file:rounded-md file:border-0 file:bg-primary/10 file:px-4 file:py-2 file:text-sm file:font-medium file:text-primary hover:file:bg-primary/20">
                <p class="form-help">Format: XLSX, XLS, atau CSV. Baris 1 = judul kolom; kolom: Nama, Kontak, Kupon Undian (pakai template).</p>
            </div>
            <div class="modal-footer">
                <button type="button" onclick="closeImportModal()" class="btn btn-outline-secondary">Batal</button>
                <button type="submit" class="btn btn-primary"><i class="fas fa-upload"></i>Import</button>
            </div>
            <?= csrf_field() ?>
        </form>
    </div>
</div>
<?= $this->endSection() ?>

<?= $this->section('scripts') ?>
<script>
    // Toggle semua checkbox
    function toggleSelectAll(master) {
        document.querySelectorAll('.peserta-checkbox').forEach(cb => cb.checked = master.checked);
        updateBulkActionBar();
    }

    // Update Bulk Action Bar
    function updateBulkActionBar() {
        const count = getSelectedIds().length;
        const bar = document.getElementById('bulkActionBar');
        if (count > 0) {
            bar.classList.remove('hidden');
            document.getElementById('selectedCount').textContent = `${count} peserta terpilih`;
        } else {
            bar.classList.add('hidden');
        }
    }


    // Loading overlay
    function showLoading(show = true) {
        if (show) {
            if (!document.getElementById('loadingOverlay')) {
                const div = document.createElement('div');
                div.id = 'loadingOverlay';
                div.className = 'fixed inset-0 z-[95] flex items-center justify-center bg-black/40';
                div.innerHTML = '<div class="box flex items-center gap-3 px-5 py-4 text-sm"><i class="fas fa-spinner fa-spin text-primary"></i>Memproses…</div>';
                document.body.appendChild(div);
            }
        } else {
            const div = document.getElementById('loadingOverlay');
            if (div) div.remove();
        }
    }



    function hideBulkActions() {
        document.getElementById('bulkActionBar').classList.add('hidden');
        document.getElementById('selectAll').checked = false;
        const checkboxes = document.querySelectorAll('.peserta-checkbox');
        checkboxes.forEach(cb => {
            cb.checked = false;
        });
    }

    // Ambil ID checkbox yang dicentang
    function getSelectedIds() {
        return Array.from(document.querySelectorAll('.peserta-checkbox:checked'))
            .map(cb => cb.value);
    }

    function bulkAktifkan() {
        const ids = getSelectedIds();
        if (ids.length === 0) return;

        if (!confirm(`Aktifkan ${ids.length} peserta terpilih?`)) {
            return;
        }

        fetch(`<?= base_url('peserta/bulk-toggle-status') ?>`, {
                method: 'POST',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: `ids=${JSON.stringify(ids)}&status=1&<?= csrf_token() ?>=<?= csrf_hash() ?>`
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    location.reload();
                } else {
                    alert(data.message || 'Gagal mengaktifkan peserta');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                alert('Terjadi kesalahan');
            });
    }

    function bulkNonaktifkan() {
        const ids = getSelectedIds();
        if (ids.length === 0) return;

        if (!confirm(`Nonaktifkan ${ids.length} peserta terpilih?`)) {
            return;
        }

        fetch(`<?= base_url('peserta/bulk-toggle-status') ?>`, {
                method: 'POST',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: `ids=${JSON.stringify(ids)}&status=0&<?= csrf_token() ?>=<?= csrf_hash() ?>`
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    location.reload();
                } else {
                    alert(data.message || 'Gagal menonaktifkan peserta');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                alert('Terjadi kesalahan');
            });
    }

    // Bulk Delete dengan SweetAlert2
    function bulkHapus() {
        const ids = getSelectedIds();
        if (ids.length === 0) return Swal.fire('Info', 'Tidak ada peserta terpilih', 'info');

        Swal.fire({
            title: `Hapus ${ids.length} peserta?`,
            text: "Tindakan ini tidak dapat dibatalkan",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            confirmButtonText: 'Ya, hapus',
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                showLoading(true);
                fetch('<?= base_url('peserta/bulk-delete') ?>', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-CSRF-TOKEN': '<?= csrf_hash() ?>'
                        },
                        body: JSON.stringify({
                            ids
                        })
                    })
                    .then(res => res.json())
                    .then(data => {
                        showLoading(false);
                        Swal.fire({
                            icon: data.success ? 'success' : 'error',
                            text: data.message
                        }).then(() => {
                            if (data.success) location.reload();
                        });
                    })
                    .catch(err => {
                        showLoading(false);
                        Swal.fire('Error', 'Terjadi kesalahan', 'error');
                        console.error(err);
                    });
            }
        });
    }

    // Single Actions
    function showImportModal() {
        document.getElementById('importModal').classList.remove('hidden');
    }

    function closeImportModal() {
        document.getElementById('importModal').classList.add('hidden');
    }

    function toggleStatus(id, currentStatus) {
        fetch(`<?= base_url('peserta/toggle-aktif') ?>/${id}`, {
                method: 'POST',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: '<?= csrf_token() ?>=<?= csrf_hash() ?>'
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    location.reload();
                } else {
                    alert(data.message || 'Gagal mengubah status');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                alert('Terjadi kesalahan');
            });
    }



    // Bulk Toggle Status dengan SweetAlert2
    function bulkToggleStatus(status) {
        const ids = getSelectedIds();
        if (ids.length === 0) return Swal.fire('Info', 'Tidak ada peserta terpilih', 'info');

        const actionText = status ? 'Aktifkan' : 'Nonaktifkan';

        Swal.fire({
            title: `${actionText} ${ids.length} peserta?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: `Ya, ${actionText.toLowerCase()}`,
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                showLoading(true);
                fetch('<?= base_url('peserta/bulk-toggle-status') ?>', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-CSRF-TOKEN': '<?= csrf_hash() ?>'
                        },
                        body: JSON.stringify({
                            ids,
                            status
                        })
                    })
                    .then(res => res.json())
                    .then(data => {
                        showLoading(false);
                        Swal.fire({
                            icon: data.success ? 'success' : 'error',
                            text: data.message
                        }).then(() => {
                            if (data.success) location.reload();
                        });
                    })
                    .catch(err => {
                        showLoading(false);
                        Swal.fire('Error', 'Terjadi kesalahan', 'error');
                        console.error(err);
                    });
            }
        });
    }

    function hapusPeserta(id, nama) {
        if (!confirm(`Apakah Anda yakin ingin menghapus peserta "${nama}"?`)) {
            return;
        }

        fetch(`<?= base_url('peserta/hapus') ?>/${id}`, {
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
                    location.reload();
                } else {
                    alert(data.message || 'Gagal menghapus peserta');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                alert('Terjadi kesalahan');
            });
    }

    // Close modal when clicking outside
    window.onclick = function(event) {
        const modal = document.getElementById('importModal');
        if (event.target == modal) {
            closeImportModal();
        }
    }
</script>
<?= $this->endSection() ?>
