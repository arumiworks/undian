<!-- location view/peserta/index.php -->

<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= esc($title) ?> - ArumiForge</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.4/gsap.min.js"></script>

    <style>
        body {
            font-family: 'Inter', sans-serif;
        }

        .avatar-circle {
            width: 40px;
            height: 40px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            color: white;
            font-weight: 600;
        }

        .checkbox-bulk {
            transform: scale(1.2);
        }

        /* Pagination Styles */
        .pagination {
            display: flex;
            list-style: none;
            padding: 0;
            margin: 0;
        }

        .pagination li {
            margin: 0 2px;
        }

        .pagination li a,
        .pagination li span {
            display: block;
            padding: 8px 12px;
            border: 1px solid #d1d5db;
            border-radius: 6px;
            color: #374151;
            text-decoration: none;
            font-size: 14px;
        }

        .pagination li a:hover {
            background-color: #f3f4f6;
        }

        .pagination li.active span {
            background-color: #4f46e5;
            color: white;
            border-color: #4f46e5;
        }

        .pagination li.disabled span {
            color: #9ca3af;
            cursor: not-allowed;
        }
    </style>
</head>

<body class="bg-gray-50">
    <!-- Navbar -->
    <?= view('navbar/navbar', ['activePage' => $activePage ?? '']) ?>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <?php
        $breadcrumb = [
            ['label' => 'Dashboard', 'url' => base_url('dashboard')],
            ['label' => 'Peserta', 'url' => base_url('peserta')],
        ];
        ?>
        <?= view('navbar/breadcrumb', ['items' => $breadcrumb ?? []]) ?>
        <!-- Header Section -->
        <!-- Header & Statistik -->
        <div class="mb-6">

            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>

                    <h1 class="text-2xl sm:text-3xl font-bold text-gray-900">Data Peserta</h1>
                    <p class="mt-1 text-gray-600">Kelola data peserta undian</p>
                </div>
                <div class="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                    <div class="bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-200 w-full sm:w-auto flex justify-between">
                        <span class="text-sm text-gray-500">Total:</span>
                        <span class="ml-2 text-lg font-semibold text-gray-900"><?= number_format($total_all) ?></span>
                    </div>
                    <div class="bg-green-50 px-4 py-2 rounded-lg shadow-sm border border-green-200 w-full sm:w-auto flex justify-between">
                        <span class="text-sm text-green-600">Aktif:</span>
                        <span class="ml-2 text-lg font-semibold text-green-700"><?= number_format($aktif) ?></span>
                    </div>
                </div>
            </div>
        </div>

        <!-- Alert Messages -->
        <?php if (session()->getFlashdata('success')): ?>
            <div class="mb-4 bg-green-50 border-l-4 border-green-500 p-4 rounded-lg">
                <div class="flex">
                    <i class="fas fa-check-circle text-green-500 mt-0.5"></i>
                    <p class="ml-3 text-green-700"><?= session()->getFlashdata('success') ?></p>
                </div>
            </div>
        <?php endif; ?>

        <?php if (session()->getFlashdata('error')): ?>
            <div class="mb-4 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
                <div class="flex">
                    <i class="fas fa-exclamation-circle text-red-500 mt-0.5"></i>
                    <p class="ml-3 text-red-700"><?= session()->getFlashdata('error') ?></p>
                </div>
            </div>
        <?php endif; ?>

        <?php if (session()->getFlashdata('warning')): ?>
            <div class="mb-4 bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-lg">
                <div class="flex">
                    <i class="fas fa-exclamation-triangle text-yellow-500 mt-0.5"></i>
                    <p class="ml-3 text-yellow-700"><?= session()->getFlashdata('warning') ?></p>
                </div>
            </div>
        <?php endif; ?>

        <!-- Import Errors -->
        <?php if (session()->getFlashdata('import_errors')): ?>
            <div class="mb-4 bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-lg">
                <div class="flex">
                    <i class="fas fa-exclamation-triangle text-yellow-500 mt-0.5"></i>
                    <div class="ml-3">
                        <p class="text-yellow-700 font-medium">Beberapa data gagal diimport:</p>
                        <ul class="mt-2 text-yellow-600 text-sm list-disc list-inside">
                            <?php foreach (session()->getFlashdata('import_errors') as $error): ?>
                                <li><?= esc($error) ?></li>
                            <?php endforeach; ?>
                        </ul>
                    </div>
                </div>
            </div>
        <?php endif; ?>

        <!-- Bulk Action Bar -->
        <div id="bulkActionBar" class="hidden fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-white p-3 rounded shadow flex flex-col sm:flex-row items-center sm:space-x-3 space-y-2 sm:space-y-0 z-50">
            <span id="selectedCount" class="font-medium"></span>
            <button onclick="bulkHapus()" class="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 w-full sm:w-auto">Hapus</button>
            <button onclick="bulkToggleStatus(1)" class="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 w-full sm:w-auto">Aktifkan</button>
            <button onclick="bulkToggleStatus(0)" class="bg-gray-600 text-white px-3 py-1 rounded hover:bg-gray-700 w-full sm:w-auto">Nonaktifkan</button>
        </div>

        <!-- Action Bar dengan Tambahan Filter -->
        <div class="bg-white rounded-xl shadow-md p-4 mb-6">
            <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <!-- Search -->
                <form method="get" action="<?= base_url('peserta') ?>" class="flex-1 max-w-md">
                    <div class="relative">
                        <input
                            type="text"
                            name="search"
                            value="<?= esc($keyword) ?>"
                            placeholder="Cari nama, kontak, kode, atau kupon..."
                            class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
                        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <i class="fas fa-search text-gray-400"></i>
                        </div>
                        <?php if ($keyword): ?>
                            <a href="<?= base_url('peserta') ?>" class="absolute inset-y-0 right-0 pr-3 flex items-center">
                                <i class="fas fa-times text-gray-400 hover:text-gray-600"></i>
                            </a>
                        <?php endif; ?>
                    </div>
                </form>

                <!-- Action Buttons dengan Filter -->
                <!-- Filter & Actions -->
                <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
                    <div class="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full sm:w-auto">
                        <!-- Filter Jumlah Data -->
                        <form method="get" action="<?= base_url('peserta') ?>" class="flex w-full sm:w-auto">
                            <input type="hidden" name="search" value="<?= esc($keyword) ?>">
                            <select name="perPage" onchange="this.form.submit()" class="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent w-full sm:w-auto">
                                <option value="10" <?= $perPage == 10 ? 'selected' : '' ?>>10</option>
                                <option value="20" <?= $perPage == 20 ? 'selected' : '' ?>>20</option>
                                <option value="50" <?= $perPage == 50 ? 'selected' : '' ?>>50</option>
                                <option value="100" <?= $perPage == 100 ? 'selected' : '' ?>>100</option>
                            </select>
                        </form>
                    </div>

                    <div class="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full sm:w-auto">
                        <a href="<?= base_url('peserta/tambah') ?>" class="w-full sm:w-auto bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 text-center">
                            <i class="fas fa-plus mr-2"></i>Tambah Peserta
                        </a>

                        <button onclick="showImportModal()" class="w-full sm:w-auto bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 text-center">
                            <i class="fas fa-file-import mr-2"></i>Import
                        </button>

                        <a href="<?= base_url('peserta/export') ?>" class="w-full sm:w-auto bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 text-center">
                            <i class="fas fa-file-export mr-2"></i>Export
                        </a>

                        <a href="<?= base_url('peserta/export-template') ?>" class="w-full sm:w-auto bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 text-center">
                            <i class="fas fa-download mr-2"></i>Template
                        </a>
                    </div>
                </div>
            </div>
        </div>

        <!-- Table -->
        <div class="bg-white rounded-xl shadow-md overflow-hidden">
            <?php if (empty($peserta)): ?>
                <div class="text-center py-12">
                    <i class="fas fa-users text-gray-300 text-6xl mb-4"></i>
                    <p class="text-gray-500 text-lg">Belum ada data peserta</p>
                    <p class="text-gray-400 mt-2">Mulai dengan menambahkan peserta atau import dari CSV/Excel</p>
                    <a href="<?= base_url('peserta/tambah') ?>" class="mt-4 inline-block bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700">
                        <i class="fas fa-plus mr-2"></i>Tambah Peserta Pertama
                    </a>
                </div>
            <?php else: ?>
                <div class="overflow-x-auto">
                    <table class="min-w-full divide-y divide-gray-200">
                        <thead class="bg-gray-50">
                            <tr>
                                <th class="px-4 py-2 text-center">
                                    <input type="checkbox" onclick="toggleSelectAll(this)">
                                </th>
                                <th class="px-4 py-2 text-left">No</th>
                                <th class="px-4 py-2 text-left">Nama</th>
                                <th class="px-4 py-2 text-left">Kontak</th>
                                <th class="px-4 py-2 text-left">Kupon</th>
                                <th class="px-4 py-2 text-left">External Code</th>
                                <th class="px-4 py-2 text-left">Status</th>
                                <th class="px-4 py-2 text-left">Created</th>
                                <th class="px-4 py-2 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody class="bg-white divide-y divide-gray-200">
                            <?php $no = 1 + (($pager->getCurrentPage('peserta') - 1) * $pager->getPerPage('peserta')); ?>
                            <?php foreach ($peserta as $p): ?>
                                <tr id="row-<?= $p['id'] ?>" class="hover:bg-gray-50 transition-colors">
                                    <td class="px-4 py-2 text-center">
                                        <input type="checkbox" class="checkbox-bulk peserta-checkbox" value="<?= $p['id'] ?>" onchange="updateBulkActionBar()">
                                    </td>
                                    <td class="px-4 py-2"><?= $no++ ?></td>
                                    <td class="px-4 py-2">
                                        <div class="flex items-center space-x-2">
                                            <?php if ($p['avatar_url']): ?>
                                                <img src="<?= $p['avatar_url'] ?>" class="w-8 h-8 rounded-full object-cover">
                                            <?php else: ?>
                                                <div class="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-white font-bold"><?= strtoupper(substr($p['nama'], 0, 1)) ?></div>
                                            <?php endif; ?>
                                            <span><?= esc($p['nama']) ?></span>
                                        </div>
                                    </td>
                                    <td class="px-4 py-2"><?= esc($p['kontak'] ?? '-') ?></td>
                                    <td class="px-4 py-2"><?= esc($p['kupon_undian'] ?? '-') ?></td>
                                    <td class="px-4 py-2"><?= esc($p['external_code'] ?? 'AUTO') ?></td>
                                    <td class="px-4 py-2">
                                        <span class="<?= $p['aktif'] ? 'text-green-700' : 'text-gray-500' ?> font-medium"><?= $p['aktif'] ? 'Aktif' : 'Nonaktif' ?></span>
                                    </td>
                                    <td class="px-4 py-2"><?= date('d/m/Y', strtotime($p['created_at'])) ?></td>
                                    <td class="px-4 py-2 text-center">
                                        <a href="<?= base_url('peserta/edit/' . $p['id']) ?>" class="text-indigo-600 hover:text-indigo-900">Edit</a>
                                    </td>
                                </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>

                <div class="mt-3">
                    <?= $pager->links('peserta', 'default_full') ?>
                </div>


            <?php endif; ?>
        </div>
    </main>

    <!-- Import Modal -->
    <div id="importModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full hidden z-50">
        <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-lg bg-white">
            <div class="mt-3 text-center">
                <h3 class="text-lg leading-6 font-medium text-gray-900">Import Peserta</h3>
                <form action="<?= base_url('peserta/import') ?>" method="post" enctype="multipart/form-data" class="mt-4">
                    <?= csrf_field() ?>
                    <div class="mt-2">
                        <input type="file" name="import_file" accept=".csv,.xlsx,.xls" required
                            class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100">
                        <p class="mt-2 text-xs text-gray-500">Format: CSV atau Excel (Kolom: Nama, Kontak, Kupon Undian)</p>
                    </div>
                    <div class="items-center px-4 py-3 mt-4">
                        <button type="submit" class="px-4 py-2 bg-indigo-600 text-white text-base font-medium rounded-md w-full shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                            <i class="fas fa-upload mr-2"></i>Import
                        </button>
                        <button type="button" onclick="closeImportModal()" class="mt-2 px-4 py-2 bg-gray-200 text-gray-800 text-base font-medium rounded-md w-full shadow-sm hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-300">
                            Batal
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <!-- Mobile Navbar -->
    <?= view('navbar/mobile', ['activePage' => $activePage ?? '']) ?>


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
                    div.className = 'fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center text-white text-lg';
                    div.innerHTML = 'Processing...';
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
</body>

</html>