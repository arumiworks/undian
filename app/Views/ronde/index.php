<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'ronde') ?>
<?php $this->setVar('breadcrumb', [
    ['label' => 'Dashboard', 'url' => base_url('dashboard')],
    ['label' => 'Ronde', 'url' => null],
]) ?>

<?= $this->section('content') ?>
<div class="page-header">
    <div>
        <h2 class="page-title">Manajemen Ronde</h2>
        <p class="page-subtitle">Kelola ronde undian untuk acara</p>
    </div>
    <div class="page-actions">
        <a href="<?= base_url('ronde/tambah') ?>" class="btn btn-primary"><i class="fas fa-plus"></i>Tambah Ronde</a>
    </div>
</div>

<div class="mb-5 grid grid-cols-1 gap-5 md:grid-cols-3">
    <div class="report-box">
        <div class="report-box__icon bg-primary/10 text-primary"><i class="fas fa-sync" aria-hidden="true"></i></div>
        <div class="report-box__value"><?= esc(count($ronde)) ?></div>
        <div class="report-box__label">Total Ronde</div>
    </div>
    <div class="report-box">
        <div class="report-box__icon bg-success/20 text-lime-700"><i class="fas fa-play-circle" aria-hidden="true"></i></div>
        <div class="report-box__value"><?= esc($activeCount) ?></div>
        <div class="report-box__label">Ronde Aktif</div>
    </div>
    <div class="report-box">
        <div class="report-box__icon bg-warning/25 text-yellow-700"><i class="fas fa-trophy" aria-hidden="true"></i></div>
        <div class="report-box__value"><?= esc(array_sum(array_column($ronde, 'total_pemenang'))) ?></div>
        <div class="report-box__label">Total Pemenang</div>
    </div>
</div>

<div class="box">
    <div class="box-header">
        <h3 class="section-title mr-auto">Daftar Ronde</h3>
        <button id="batchOpenBtn" class="btn btn-success btn-sm" aria-label="Buka ronde terpilih">
            <i class="fas fa-play-circle" aria-hidden="true"></i>Buka Terpilih
        </button>
        <button id="batchCloseBtn" class="btn btn-secondary btn-sm" aria-label="Tutup ronde terpilih">
            <i class="fas fa-stop-circle" aria-hidden="true"></i>Tutup Terpilih
        </button>
    </div>

    <div class="table-wrap">
        <table class="table table-hover" aria-label="Daftar ronde">
            <thead>
                <tr>
                    <th scope="col" class="w-10">
                        <label class="sr-only" for="selectAll">Pilih semua ronde</label>
                        <input id="selectAll" type="checkbox" class="form-check" aria-label="Pilih semua ronde" />
                    </th>
                    <th scope="col">Nama Ronde</th>
                    <th scope="col">Urutan</th>
                    <th scope="col">Status</th>
                    <th scope="col">Pemenang</th>
                    <th scope="col">Preselected</th>
                    <th scope="col">Dibuat</th>
                    <th scope="col" class="text-right">Aksi</th>
                </tr>
            </thead>
            <tbody>
                <?php if (empty($ronde)): ?>
                    <tr>
                        <td colspan="8">
                            <div class="empty-state">
                                <i class="fas fa-inbox" aria-hidden="true"></i>
                                <p class="empty-state__title">Belum ada ronde yang dibuat</p>
                                <a href="<?= base_url('ronde/tambah') ?>" class="btn btn-primary mt-4"><i class="fas fa-plus"></i>Tambah Ronde Pertama</a>
                            </div>
                        </td>
                    </tr>
                <?php else: ?>
                    <?php foreach ($ronde as $r): ?>
                        <?php
                        [$statusClass, $statusText] = [
                            'draft'  => ['badge-secondary', 'Draft'],
                            'open'   => ['badge-success', 'Dibuka'],
                            'closed' => ['badge-danger', 'Ditutup'],
                        ][$r['status']] ?? ['badge-secondary', $r['status']];
                        ?>
                        <tr id="<?= esc('ronde-' . (int) $r['id']) ?>">
                            <td>
                                <input id="chk-<?= esc($r['id']) ?>" type="checkbox" name="ronde_ids[]" value="<?= esc($r['id']) ?>" class="ronde-checkbox form-check" aria-label="Pilih <?= esc($r['nama']) ?>" />
                            </td>
                            <td class="font-medium text-slate-800"><?= esc($r['nama']) ?></td>
                            <td><span class="badge badge-secondary"><?= esc($r['urutan']) ?></span></td>
                            <td>
                                <span class="badge <?= $statusClass ?>" data-status="<?= esc($r['status']) ?>"><?= esc($statusText) ?></span>
                            </td>
                            <td class="text-slate-600"><?= esc($r['total_pemenang']) ?> pemenang</td>
                            <td class="text-slate-600"><?= esc($r['total_preselected']) ?> orang</td>
                            <td class="text-slate-500">
                                <?= $r['started_at'] ? esc(date('d/m/Y H:i', strtotime($r['started_at']))) : '-' ?>
                            </td>
                            <td class="text-right">
                                <div class="flex justify-end gap-1">
                                    <?php if ($r['status'] === 'draft'): ?>
                                        <button type="button" data-action="ubah-status" data-id="<?= esc($r['id']) ?>" data-status="open" class="action-link text-lime-700" title="Buka Ronde" aria-label="Buka <?= esc($r['nama']) ?>">
                                            <i class="fas fa-play-circle" aria-hidden="true"></i>
                                        </button>
                                    <?php elseif ($r['status'] === 'open'): ?>
                                        <button type="button" data-action="ubah-status" data-id="<?= esc($r['id']) ?>" data-status="closed" class="action-link text-pending" title="Tutup Ronde" aria-label="Tutup <?= esc($r['nama']) ?>">
                                            <i class="fas fa-stop-circle" aria-hidden="true"></i>
                                        </button>
                                    <?php endif; ?>
                                    <a href="<?= base_url('ronde/edit/' . $r['id']) ?>" class="action-link text-primary" title="Edit <?= esc($r['nama']) ?>" aria-label="Edit <?= esc($r['nama']) ?>">
                                        <i class="fas fa-edit" aria-hidden="true"></i>
                                    </a>
                                    <button type="button" data-action="hapus-ronde" data-id="<?= esc($r['id']) ?>" data-nama="<?= esc($r['nama']) ?>" class="action-link text-danger" title="Hapus <?= esc($r['nama']) ?>" aria-label="Hapus <?= esc($r['nama']) ?>">
                                        <i class="fas fa-trash" aria-hidden="true"></i>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

<!-- Modal konfirmasi -->
<div id="confirmModal" class="modal-backdrop hidden" aria-hidden="true">
    <div class="modal-box max-w-md">
        <div class="modal-header">
            <h3 id="confirmTitle" class="section-title">Konfirmasi</h3>
        </div>
        <div class="modal-body">
            <p id="confirmMessage" class="text-sm text-slate-600"></p>
        </div>
        <div class="modal-footer">
            <button id="confirmCancel" class="btn btn-outline-secondary">Batal</button>
            <button id="confirmOk" class="btn btn-danger">Hapus</button>
        </div>
    </div>
</div>
<?= $this->endSection() ?>

<?= $this->section('scripts') ?>
<script>
    /* ----------------------
   UI helpers: toast, loading, confirm
   ---------------------- */
    // showToast(pesan, isError) memakai versi global dari admin.js

    function setLoading(on = true) {
        document.body.style.cursor = on ? 'wait' : 'default';
    }

    function confirmDialog({
        title = 'Konfirmasi',
        message = 'Yakin?',
        okLabel = 'OK'
    } = {}) {
        return new Promise((resolve) => {
            const modal = document.getElementById('confirmModal');
            document.getElementById('confirmTitle').textContent = title;
            document.getElementById('confirmMessage').textContent = message;
            const okBtn = document.getElementById('confirmOk');
            const cancelBtn = document.getElementById('confirmCancel');

            function cleanup() {
                okBtn.removeEventListener('click', onOk);
                cancelBtn.removeEventListener('click', onCancel);
                modal.classList.add('hidden');
                modal.setAttribute('aria-hidden', 'true');
            }

            function onOk() {
                cleanup();
                resolve(true);
            }

            function onCancel() {
                cleanup();
                resolve(false);
            }

            okBtn.textContent = okLabel;
            okBtn.addEventListener('click', onOk);
            cancelBtn.addEventListener('click', onCancel);

            modal.classList.remove('hidden');
            modal.setAttribute('aria-hidden', 'false');
        });
    }

    /* ----------------------
       Checkbox helpers
       ---------------------- */
    const selectAllEl = document.getElementById('selectAll');
    if (selectAllEl) {
        selectAllEl.addEventListener('change', function(e) {
            const checkboxes = document.querySelectorAll('.ronde-checkbox');
            checkboxes.forEach(cb => cb.checked = e.target.checked);
        });
    }

    function getSelectedRondeIds() {
        const checkboxes = document.querySelectorAll('.ronde-checkbox:checked');
        return Array.from(checkboxes).map(cb => cb.value);
    }

    /* ----------------------
       minimal headers builder (NO CSRF)
       - Keep X-Requested-With so isAJAX() passes
       ---------------------- */
    function buildHeadersNoCsrf() {
        return {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
        };
    }

    /* ----------------------
       AJAX functions (no CSRF token sent)
       ---------------------- */
    async function batchUbahStatus(ids, status) {
        if (!Array.isArray(ids) || ids.length === 0) {
            showToast('Pilih minimal satu ronde', true);
            return;
        }

        try {
            setLoading(true);
            const payload = {
                ronde_ids: ids,
                status: status
            };

            const res = await fetch('<?= base_url('ronde/batch') ?>', {
                method: 'POST',
                credentials: 'same-origin',
                headers: buildHeadersNoCsrf(),
                body: JSON.stringify(payload)
            });

            let data = null;
            try {
                data = await res.json();
            } catch (e) {
                /* ignore */ }

            if (!res.ok) {
                const msg = data && data.message ? data.message : (res.statusText || 'Terjadi kesalahan server');
                showToast('Error: ' + msg, true);
                return;
            }

            if (!data) {
                showToast('Response kosong dari server', true);
                return;
            }

            if (data.success) {
                showToast(data.message || 'Berhasil memperbarui ronde');
                setTimeout(() => location.reload(), 700);
            } else {
                const extra = data.errors && data.errors.length ? (' — ' + data.errors.slice(0, 3).join('; ')) : '';
                showToast('Error: ' + (data.message || 'Gagal') + extra, true);
            }

        } catch (err) {
            console.error('batchUbahStatus error:', err);
            showToast('Terjadi kesalahan saat memproses permintaan', true);
        } finally {
            setLoading(false);
        }
    }

    async function ubahStatus(rondeId, newStatus) {
        if (!rondeId) {
            showToast('ID ronde tidak valid', true);
            return;
        }

        try {
            setLoading(true);
            const payload = {
                status: newStatus
            };

            const res = await fetch('<?= base_url('ronde/ubah-status') ?>/' + encodeURIComponent(rondeId), {
                method: 'POST',
                credentials: 'same-origin',
                headers: buildHeadersNoCsrf(),
                body: JSON.stringify(payload)
            });

            let data = null;
            try {
                data = await res.json();
            } catch (e) {
                /* ignore */ }

            if (!res.ok) {
                const msg = data && data.message ? data.message : (res.statusText || 'Terjadi kesalahan server');
                showToast('Error: ' + msg, true);
                return;
            }

            if (!data) {
                showToast('Response kosong dari server', true);
                return;
            }

            if (data.success) {
                showToast(data.message || 'Status berhasil diubah');
                setTimeout(() => location.reload(), 700);
            } else {
                showToast('Error: ' + (data.message || 'Gagal mengubah status'), true);
            }
        } catch (err) {
            console.error('ubahStatus error:', err);
            showToast('Terjadi kesalahan saat mengubah status', true);
        } finally {
            setLoading(false);
        }
    }

    async function hapusRondeById(rondeId) {
        const ok = await confirmDialog({
            title: 'Hapus Ronde',
            message: 'Apakah Anda yakin ingin menghapus ronde ini? Aksi ini tidak dapat dibatalkan.',
            okLabel: 'Hapus'
        });
        if (!ok) return;

        try {
            setLoading(true);
            // send empty JSON body; controller uses AJAX + method DELETE
            const res = await fetch('<?= base_url('ronde/hapus') ?>/' + encodeURIComponent(rondeId), {
                method: 'DELETE',
                credentials: 'same-origin',
                headers: buildHeadersNoCsrf(),
                body: JSON.stringify({})
            });

            let data = null;
            try {
                data = await res.json();
            } catch (e) {
                /* ignore */ }

            if (!res.ok) {
                const msg = data && data.message ? data.message : (res.statusText || 'Terjadi kesalahan server');
                showToast('Error: ' + msg, true);
                return;
            }

            if (!data) {
                showToast('Response kosong dari server', true);
                return;
            }

            if (data.success) {
                showToast(data.message || 'Ronde berhasil dihapus');
                setTimeout(() => location.reload(), 700);
            } else {
                showToast('Error: ' + (data.message || 'Gagal menghapus ronde'), true);
            }

        } catch (err) {
            console.error('hapusRonde error:', err);
            showToast('Terjadi kesalahan saat menghapus ronde', true);
        } finally {
            setLoading(false);
        }
    }

    /* ----------------------
       Event delegation for action buttons
       ---------------------- */
    document.addEventListener('click', function(e) {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;

        const action = btn.dataset.action;
        const id = btn.dataset.id;

        if (action === 'ubah-status') {
            const status = btn.dataset.status;
            ubahStatus(id, status);
        } else if (action === 'hapus-ronde') {
            hapusRondeById(id);
        }
    });

    /* ----------------------
       Batch buttons
       ---------------------- */
    document.getElementById('batchOpenBtn').addEventListener('click', function() {
        const ids = getSelectedRondeIds();
        if (!ids.length) {
            showToast('Pilih minimal satu ronde', true);
            return;
        }
        batchUbahStatus(ids, 'open');
    });

    document.getElementById('batchCloseBtn').addEventListener('click', function() {
        const ids = getSelectedRondeIds();
        if (!ids.length) {
            showToast('Pilih minimal satu ronde', true);
            return;
        }
        batchUbahStatus(ids, 'closed');
    });
</script>
<?= $this->endSection() ?>
