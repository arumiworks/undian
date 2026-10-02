<!-- location view/ronde/index.php -->


<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title><?= esc($title) ?> - Sistem Undian Rucika</title>

    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
    <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.4/gsap.min.js"></script>

    <style>
        body {
            font-family: 'Inter', sans-serif;
        }

        .status-draft {
            background-color: #6B7280;
            color: white;
        }

        .status-open {
            background-color: #10B981;
            color: white;
        }

        .status-closed {
            background-color: #EF4444;
            color: white;
        }

        /* simple focus style */
        .focus-ring:focus {
            outline: 3px solid rgba(99, 102, 241, 0.15);
            outline-offset: 2px;
        }
    </style>
</head>

<body class="bg-gray-50">
    <!-- Navbar -->
    <?= view('navbar/navbar', ['activePage' => $activePage ?? '']) ?>

    <main class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8" role="main">

        <?php
        $breadcrumb = [
            ['label' => 'Dashboard', 'url' => base_url('')],
            ['label' => 'Ronde', 'url' => base_url('ronde')],
        ];
        ?>
        <?= view('navbar/breadcrumb', ['items' => $breadcrumb ?? []]) ?>
        <div class="mb-8 flex justify-between items-center">
            <div>
                <h1 class="text-3xl font-bold text-gray-900">Manajemen Ronde</h1>
                <p class="mt-1 text-gray-600">Kelola ronde undian untuk acara</p>
            </div>

            <a href="<?= base_url('ronde/tambah') ?>" class="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-2 rounded-md font-medium hover:from-indigo-700 hover:to-purple-700 focus-ring">
                <i class="fas fa-plus mr-2"></i>Tambah Ronde
            </a>
        </div>

        <!-- Stats -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div class="bg-white rounded-xl shadow-md p-6">
                <div class="flex items-center">
                    <div class="p-3 rounded-lg bg-indigo-100 text-indigo-600 mr-4">
                        <i class="fas fa-sync text-xl" aria-hidden="true"></i>
                    </div>
                    <div>
                        <p class="text-sm text-gray-500">Total Ronde</p>
                        <p class="text-2xl font-bold text-gray-800"><?= esc(count($ronde)) ?></p>
                    </div>
                </div>
            </div>

            <div class="bg-white rounded-xl shadow-md p-6">
                <div class="flex items-center">
                    <div class="p-3 rounded-lg bg-green-100 text-green-600 mr-4">
                        <i class="fas fa-play-circle text-xl" aria-hidden="true"></i>
                    </div>
                    <div>
                        <p class="text-sm text-gray-500">Ronde Aktif</p>
                        <p class="text-2xl font-bold text-gray-800"><?= esc($activeCount) ?></p>
                    </div>
                </div>
            </div>

            <div class="bg-white rounded-xl shadow-md p-6">
                <div class="flex items-center">
                    <div class="p-3 rounded-lg bg-blue-100 text-blue-600 mr-4">
                        <i class="fas fa-trophy text-xl" aria-hidden="true"></i>
                    </div>
                    <div>
                        <p class="text-sm text-gray-500">Total Pemenang</p>
                        <p class="text-2xl font-bold text-gray-800"><?= esc(array_sum(array_column($ronde, 'total_pemenang'))) ?></p>
                    </div>
                </div>
            </div>
        </div>

        <!-- Table -->
        <div class="bg-white rounded-xl shadow-md overflow-hidden">
            <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <h2 class="text-lg font-semibold text-gray-800">Daftar Ronde</h2>
                <div class="flex space-x-2">
                    <button id="batchOpenBtn" class="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600 focus-ring" aria-label="Buka ronde terpilih">
                        <i class="fas fa-play-circle mr-1" aria-hidden="true"></i>Buka Terpilih
                    </button>
                    <button id="batchCloseBtn" class="bg-gray-500 text-white px-3 py-1 rounded text-sm hover:bg-gray-600 focus-ring" aria-label="Tutup ronde terpilih">
                        <i class="fas fa-stop-circle mr-1" aria-hidden="true"></i>Tutup Terpilih
                    </button>
                </div>
            </div>

            <div class="overflow-x-auto">
                <table class="w-full" role="table" aria-label="Daftar ronde">
                    <thead>
                        <tr class="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            <th scope="col" class="px-6 py-3">
                                <label class="sr-only" for="selectAll">Pilih semua ronde</label>
                                <input id="selectAll" type="checkbox" class="rounded text-indigo-600 focus-ring" aria-label="Pilih semua ronde" />
                            </th>
                            <th scope="col" class="px-6 py-3">Nama Ronde</th>
                            <th scope="col" class="px-6 py-3">Urutan</th>
                            <th scope="col" class="px-6 py-3">Status</th>
                            <th scope="col" class="px-6 py-3">Pemenang</th>
                            <th scope="col" class="px-6 py-3">Preselected</th>
                            <th scope="col" class="px-6 py-3">Dibuat</th>
                            <th scope="col" class="px-6 py-3 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-200">
                        <?php if (empty($ronde)): ?>
                            <tr>
                                <td colspan="8" class="px-6 py-8 text-center text-gray-500">
                                    <i class="fas fa-inbox text-4xl mb-3 text-gray-300" aria-hidden="true"></i>
                                    <p>Belum ada ronde yang dibuat</p>
                                    <a href="<?= base_url('ronde/tambah') ?>" class="text-indigo-600 hover:text-indigo-700 mt-2 inline-block">Tambah Ronde Pertama</a>
                                </td>
                            </tr>
                        <?php else: ?>
                            <?php foreach ($ronde as $r): ?>
                                <?php $rowId = 'ronde-' . (int)$r['id']; ?>
                                <tr id="<?= esc($rowId) ?>" class="hover:bg-gray-50">
                                    <td class="px-6 py-4">
                                        <input id="chk-<?= esc($r['id']) ?>" type="checkbox" name="ronde_ids[]" value="<?= esc($r['id']) ?>" class="ronde-checkbox rounded text-indigo-600 focus-ring" aria-label="Pilih <?= esc($r['nama']) ?>" />
                                    </td>

                                    <td class="px-6 py-4">
                                        <div class="font-medium text-gray-900"><?= esc($r['nama']) ?></div>
                                    </td>

                                    <td class="px-6 py-4">
                                        <span class="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs"><?= esc($r['urutan']) ?></span>
                                    </td>

                                    <td class="px-6 py-4">
                                        <?php
                                        $statusClass = '';
                                        $statusText = '';
                                        switch ($r['status']) {
                                            case 'draft':
                                                $statusClass = 'status-draft';
                                                $statusText = 'Draft';
                                                break;
                                            case 'open':
                                                $statusClass = 'status-open';
                                                $statusText = 'Dibuka';
                                                break;
                                            case 'closed':
                                                $statusClass = 'status-closed';
                                                $statusText = 'Ditutup';
                                                break;
                                        }
                                        ?>
                                        <span class="px-2 py-1 rounded-full text-xs font-medium <?= esc($statusClass) ?>" data-status="<?= esc($r['status']) ?>">
                                            <?= esc($statusText) ?>
                                        </span>
                                    </td>

                                    <td class="px-6 py-4">
                                        <span class="text-sm text-gray-600"><?= esc($r['total_pemenang']) ?> pemenang</span>
                                    </td>

                                    <td class="px-6 py-4">
                                        <span class="text-sm text-gray-600"><?= esc($r['total_preselected']) ?> orang</span>
                                    </td>

                                    <td class="px-6 py-4 text-sm text-gray-500">
                                        <?= $r['started_at'] ? esc(date('d/m/Y H:i', strtotime($r['started_at']))) : '-' ?>
                                    </td>

                                    <td class="px-6 py-4 text-right">
                                        <div class="flex justify-end space-x-2">
                                            <?php if ($r['status'] === 'draft'): ?>
                                                <button type="button" data-action="ubah-status" data-id="<?= esc($r['id']) ?>" data-status="open" class="text-green-600 hover:text-green-700 focus-ring" title="Buka Ronde" aria-label="Buka <?= esc($r['nama']) ?>">
                                                    <i class="fas fa-play-circle" aria-hidden="true"></i>
                                                </button>
                                            <?php elseif ($r['status'] === 'open'): ?>
                                                <button type="button" data-action="ubah-status" data-id="<?= esc($r['id']) ?>" data-status="closed" class="text-yellow-600 hover:text-yellow-700 focus-ring" title="Tutup Ronde" aria-label="Tutup <?= esc($r['nama']) ?>">
                                                    <i class="fas fa-stop-circle" aria-hidden="true"></i>
                                                </button>
                                            <?php endif; ?>

                                            <a href="<?= base_url('ronde/edit/' . $r['id']) ?>" class="text-blue-600 hover:text-blue-700 focus-ring" title="Edit <?= esc($r['nama']) ?>" aria-label="Edit <?= esc($r['nama']) ?>">
                                                <i class="fas fa-edit" aria-hidden="true"></i>
                                            </a>

                                            <button type="button" data-action="hapus-ronde" data-id="<?= esc($r['id']) ?>" data-nama="<?= esc($r['nama']) ?>" class="text-red-600 hover:text-red-700 focus-ring" title="Hapus <?= esc($r['nama']) ?>" aria-label="Hapus <?= esc($r['nama']) ?>">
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
    </main>

    <?= view('navbar/mobile', ['activePage' => $activePage ?? '']) ?>

    <!-- Confirm Modal -->
    <div id="confirmModal" class="hidden fixed inset-0 z-50 flex items-center justify-center bg-black/40" aria-hidden="true">
        <div class="bg-white rounded-lg shadow-lg w-11/12 max-w-md p-6">
            <h3 id="confirmTitle" class="text-lg font-semibold">Konfirmasi</h3>
            <p id="confirmMessage" class="mt-2 text-sm text-gray-600"></p>
            <div class="mt-4 flex justify-end space-x-2">
                <button id="confirmCancel" class="px-3 py-1 rounded border">Batal</button>
                <button id="confirmOk" class="px-3 py-1 rounded bg-red-600 text-white">Hapus</button>
            </div>
        </div>
    </div>

    <!-- Toast container is created dynamically by JS (see showToast) -->

    <script>
        /* ----------------------
   UI helpers: toast, loading, confirm
   ---------------------- */
        function showToast(message, isError = false) {
            let container = document.getElementById('app-toast');
            if (!container) {
                container = document.createElement('div');
                container.id = 'app-toast';
                container.style.position = 'fixed';
                container.style.right = '20px';
                container.style.bottom = '20px';
                container.style.zIndex = 9999;
                document.body.appendChild(container);
            }
            const el = document.createElement('div');
            el.textContent = message;
            el.style.marginTop = '8px';
            el.style.padding = '10px 14px';
            el.style.borderRadius = '8px';
            el.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
            el.style.background = isError ? '#ef4444' : '#10B981';
            el.style.color = '#fff';
            container.appendChild(el);
            setTimeout(() => {
                el.remove();
                if (!container.children.length) container.remove();
            }, 3500);
        }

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

</body>

</html>