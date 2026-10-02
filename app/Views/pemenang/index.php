<!-- location view/pemenang/index.php -->


<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= esc($title) ?> - Sistem Undian Rucika</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/flatpickr/dist/flatpickr.min.css">
    <script src="https://cdn.jsdelivr.net/npm/flatpickr"></script>
    <style>
        body {
            font-family: 'Inter', sans-serif;
        }

        .bulk-action-bar {
            background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
            color: white;
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            padding: 1rem 2rem;
            border-radius: 1rem;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            z-index: 50;
            display: none;
            animation: slideUp 0.3s ease;
        }

        .bulk-action-bar.active {
            display: flex;
        }

        @keyframes slideUp {
            from {
                transform: translate(-50%, 100px);
                opacity: 0;
            }

            to {
                transform: translate(-50%, 0);
                opacity: 1;
            }
        }

        .winner-row {
            transition: all 0.2s ease;
        }

        .winner-row.selected {
            background: linear-gradient(to right, rgba(239, 68, 68, 0.05), rgba(220, 38, 38, 0.05));
        }

        .checkbox-custom {
            width: 20px;
            height: 20px;
            cursor: pointer;
            transition: all 0.2s ease;
        }

        .checkbox-custom:checked {
            background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
            border-color: #dc2626;
        }

        .trophy-icon {
            background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }

        .preselected-badge {
            background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
            color: white;
            padding: 2px 8px;
            border-radius: 9999px;
            font-size: 0.75rem;
            font-weight: 600;
        }

        .filter-panel {
            transition: max-height 0.3s ease;
        }

        .stats-card {
            background: linear-gradient(135deg, var(--tw-gradient-from) 0%, var(--tw-gradient-to) 100%);
        }

        .export-menu {
            position: absolute;
            right: 0;
            top: 100%;
            margin-top: 0.5rem;
            background: white;
            border-radius: 0.5rem;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
            border: 1px solid #e5e7eb;
            overflow: hidden;
            z-index: 20;
            display: none;
        }

        .export-menu.active {
            display: block;
        }
    </style>
</head>

<body class="bg-gray-50">
    <!-- Navbar -->
    <?= view('navbar/navbar', ['activePage' => $activePage ?? '']) ?>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <!-- Header -->
        <div class="mb-6">
            <div class="flex items-center justify-between">
                <div>
                    <h1 class="text-3xl font-bold text-gray-900">Daftar Pemenang</h1>
                    <p class="mt-1 text-gray-600">Kelola dan verifikasi data pemenang undian</p>
                </div>

                <!-- Stats -->
                <div class="flex space-x-3">
                    <div class="stats-card px-4 py-2 rounded-lg text-white" style="--tw-gradient-from: #10b981; --tw-gradient-to: #059669;">
                        <div class="text-sm opacity-90">Total Pemenang</div>
                        <div class="text-2xl font-bold"><?= number_format($totalPemenang) ?></div>
                    </div>
                    <div class="stats-card px-4 py-2 rounded-lg text-white" style="--tw-gradient-from: #ef4444; --tw-gradient-to: #dc2626;">
                        <div class="text-sm opacity-90">Dibatalkan</div>
                        <div class="text-2xl font-bold"><?= number_format($totalDibatalkan) ?></div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Filter Panel -->
        <div class="bg-white rounded-xl shadow-md p-6 mb-6">
            <div class="flex items-center justify-between mb-4">
                <h3 class="text-lg font-semibold text-gray-800">
                    <i class="fas fa-filter mr-2 text-indigo-500"></i>Filter & Pencarian
                </h3>
                <button onclick="toggleFilter()" class="text-gray-500 hover:text-gray-700">
                    <i class="fas fa-chevron-down" id="filter-toggle-icon"></i>
                </button>
            </div>

            <div id="filter-panel" class="filter-panel">
                <form method="get" action="<?= base_url('pemenang') ?>">
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                        <!-- Search -->
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Cari</label>
                            <div class="relative">
                                <input
                                    type="text"
                                    name="search"
                                    value="<?= esc($filter['search'] ?? '') ?>"
                                    placeholder="Nama, kontak, token..."
                                    class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500">
                                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <i class="fas fa-search text-gray-400"></i>
                                </div>
                            </div>
                        </div>

                        <!-- Hadiah Filter -->
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Hadiah</label>
                            <select name="hadiah" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500">
                                <option value="">Semua Hadiah</option>
                                <?php foreach ($hadiah as $h): ?>
                                    <option value="<?= $h['id'] ?>" <?= ($filter['hadiah_id'] ?? '') == $h['id'] ? 'selected' : '' ?>>
                                        <?= esc($h['nama']) ?>
                                    </option>
                                <?php endforeach; ?>
                            </select>
                        </div>

                        <!-- Ronde Filter -->
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Ronde</label>
                            <select name="ronde" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500">
                                <option value="">Semua Ronde</option>
                                <?php foreach ($ronde as $r): ?>
                                    <option value="<?= $r['id'] ?>" <?= ($filter['ronde_id'] ?? '') == $r['id'] ? 'selected' : '' ?>>
                                        <?= esc($r['nama']) ?>
                                    </option>
                                <?php endforeach; ?>
                            </select>
                        </div>

                        <!-- Date Range -->
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Dari Tanggal</label>
                            <input
                                type="text"
                                name="date_from"
                                id="date_from"
                                value="<?= esc($filter['date_from'] ?? '') ?>"
                                placeholder="Pilih tanggal"
                                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500">
                        </div>

                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Sampai Tanggal</label>
                            <input
                                type="text"
                                name="date_to"
                                id="date_to"
                                value="<?= esc($filter['date_to'] ?? '') ?>"
                                placeholder="Pilih tanggal"
                                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500">
                        </div>

                        <!-- Action Buttons -->
                        <div class="flex items-end space-x-2">
                            <button type="submit" class="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                                <i class="fas fa-search mr-2"></i>Filter
                            </button>
                            <a href="<?= base_url('pemenang') ?>" class="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300">
                                <i class="fas fa-redo"></i>
                            </a>
                        </div>
                    </div>
                </form>
            </div>
        </div>

        <!-- Action Bar -->
        <div class="bg-white rounded-xl shadow-md p-4 mb-6">
            <div class="flex items-center justify-between">
                <div class="flex items-center space-x-3">
                    <input
                        type="checkbox"
                        id="select-all"
                        onchange="toggleSelectAll()"
                        class="checkbox-custom">
                    <label for="select-all" class="text-sm text-gray-600 cursor-pointer">
                        Pilih Semua
                    </label>
                    <span class="text-gray-400">|</span>
                    <span class="text-sm text-gray-600">
                        <span id="selected-count">0</span> dipilih
                    </span>
                </div>

                <div class="flex items-center space-x-2">
                    <!-- Export Button Group -->
                    <div class="relative">
                        <button onclick="toggleExportMenu()" class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center">
                            <i class="fas fa-download mr-2"></i>
                            Export
                            <i class="fas fa-caret-down ml-2"></i>
                        </button>
                        <div id="export-menu" class="export-menu">
                            <a href="#" onclick="exportSelected('excel')" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                                <i class="fas fa-file-excel mr-2 text-green-600"></i>Export ke Excel
                            </a>
                            <a href="#" onclick="exportSelected('csv')" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                                <i class="fas fa-file-csv mr-2 text-blue-600"></i>Export ke CSV
                            </a>
                            <a href="#" onclick="exportSelected('pdf')" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                                <i class="fas fa-file-pdf mr-2 text-red-600"></i>Export ke PDF
                            </a>
                        </div>
                    </div>

                    <!-- Verify Button -->
                    <button onclick="verifySelected()" class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                        <i class="fas fa-check-double mr-2"></i>Verifikasi
                    </button>
                </div>
            </div>
        </div>

        <!-- Table -->
        <div class="bg-white rounded-xl shadow-md overflow-hidden">
            <?php if (empty($pemenang)): ?>
                <div class="text-center py-12">
                    <i class="fas fa-trophy trophy-icon text-6xl mb-4"></i>
                    <p class="text-gray-500 text-lg">Belum ada data pemenang</p>
                    <p class="text-gray-400 mt-2">Mulai undian untuk menentukan pemenang</p>
                    <a href="<?= base_url('undian') ?>" class="mt-4 inline-block bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-2 rounded-lg hover:from-green-600 hover:to-emerald-700">
                        <i class="fas fa-play mr-2"></i>Mulai Undian
                    </a>
                </div>
            <?php else: ?>
                <div class="overflow-x-auto">
                    <table class="w-full">
                        <thead class="bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-200">
                            <tr>
                                <th class="px-4 py-3 text-left">
                                    <input
                                        type="checkbox"
                                        id="table-select-all"
                                        onchange="toggleSelectAll()"
                                        class="checkbox-custom">
                                </th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">No</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Peserta</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hadiah</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ronde</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Token</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Waktu</th>
                                <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                            </tr>
                        </thead>
                        <tbody class="bg-white divide-y divide-gray-200">
                            <?php
                            $no = 1 + (($pager->getCurrentPage('pemenang') - 1) * $pager->getPerPage('pemenang'));
                            foreach ($pemenang as $p):
                            ?>
                                <tr class="winner-row hover:bg-gray-50" data-id="<?= $p['id'] ?>">
                                    <td class="px-4 py-4">
                                        <input
                                            type="checkbox"
                                            class="winner-checkbox checkbox-custom"
                                            value="<?= $p['id'] ?>"
                                            onchange="updateSelectedCount()">
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                        <?= $no++ ?>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap">
                                        <div class="flex items-center">
                                            <div>
                                                <div class="text-sm font-medium text-gray-900">
                                                    <?= esc($p['peserta_nama']) ?>
                                                </div>
                                                <div class="text-xs text-gray-500">
                                                    <?= esc($p['kontak'] ?? 'Tidak ada kontak') ?>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap">
                                        <span class="px-2 py-1 text-xs font-medium bg-indigo-100 text-indigo-700 rounded-full">
                                            <?= esc($p['hadiah_nama']) ?>
                                        </span>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                        <?= esc($p['ronde_nama'] ?? '-') ?>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap">
                                        <span class="font-mono text-sm bg-gray-100 px-2 py-1 rounded">
                                            <?= esc($p['display_token']) ?>
                                        </span>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap">
                                        <?php if ($p['dibatalkan']): ?>
                                            <span class="px-2 py-1 text-xs font-medium bg-red-100 text-red-700 rounded-full">
                                                <i class="fas fa-times-circle mr-1"></i>Dibatalkan
                                            </span>
                                        <?php else: ?>
                                            <?php if ($p['is_preselected']): ?>
                                                <span class="preselected-badge" title="Preselected (Rahasia)">
                                                    <i class="fas fa-star mr-1"></i>Pre
                                                </span>
                                            <?php endif; ?>
                                            <span class="px-2 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full">
                                                <i class="fas fa-check-circle mr-1"></i>Valid
                                            </span>
                                        <?php endif; ?>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        <?= date('d/m/Y H:i', strtotime($p['created_at'])) ?>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap text-center">
                                        <div class="flex items-center justify-center space-x-2">
                                            <button
                                                onclick="verifikasiPemenang(<?= $p['id'] ?>)"
                                                class="text-blue-600 hover:text-blue-900"
                                                title="Verifikasi">
                                                <i class="fas fa-search"></i>
                                            </button>
                                            <?php if (!$p['dibatalkan']): ?>
                                                <button
                                                    onclick="batalkanPemenang(<?= $p['id'] ?>, '<?= esc($p['peserta_nama']) ?>')"
                                                    class="text-red-600 hover:text-red-900"
                                                    title="Batalkan">
                                                    <i class="fas fa-ban"></i>
                                                </button>
                                            <?php endif; ?>
                                        </div>
                                    </td>
                                </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>

                <!-- Pagination -->
                <?php if ($pager->getPageCount() > 1): ?>
                    <div class="bg-gray-50 px-6 py-3 border-t border-gray-200">
                        <div class="flex items-center justify-between">
                            <div class="text-sm text-gray-700">
                                Menampilkan
                                <span class="font-medium"><?= ($pager->getCurrentPage('pemenang') - 1) * $pager->getPerPage('pemenang') + 1 ?></span>
                                sampai
                                <span class="font-medium">
                                    <?= min($pager->getCurrentPage('pemenang') * $pager->getPerPage('pemenang'), $totalPemenang) ?>
                                </span>
                                dari
                                <span class="font-medium"><?= $totalPemenang ?></span>
                                pemenang
                            </div>
                            <div class="flex space-x-2">
                                <?= $pager->links('pemenang', 'default_full') ?>
                            </div>
                        </div>
                    </div>
                <?php endif; ?>
            <?php endif; ?>
        </div>
    </main>

    <!-- Bulk Action Bar -->
    <div id="bulk-action-bar" class="bulk-action-bar">
        <div class="flex items-center space-x-6">
            <span class="font-semibold">
                <span id="bulk-selected-count">0</span> pemenang dipilih
            </span>
            <div class="flex space-x-3">
                <button onclick="bulkCancel()" class="px-4 py-2 bg-white/20 rounded-lg hover:bg-white/30 flex items-center">
                    <i class="fas fa-ban mr-2"></i>Batalkan Semua
                </button>
                <button onclick="bulkVerify()" class="px-4 py-2 bg-white/20 rounded-lg hover:bg-white/30 flex items-center">
                    <i class="fas fa-check-double mr-2"></i>Verifikasi
                </button>
                <button onclick="bulkExportExcel()" class="px-4 py-2 bg-white text-red-600 rounded-lg hover:bg-gray-100 font-medium flex items-center">
                    <i class="fas fa-file-excel mr-2"></i>Export Excel
                </button>
                <button onclick="deselectAll()" class="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-800">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        </div>
    </div>

    <!-- Verification Modal -->
    <div id="verificationModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full hidden z-50">
        <div class="relative top-20 mx-auto p-5 border w-[600px] shadow-lg rounded-lg bg-white">
            <div class="mt-3">
                <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">
                    <i class="fas fa-search mr-2 text-blue-600"></i>Verifikasi Pemenang
                </h3>
                <div id="verification-content" class="space-y-4">
                    <!-- Content will be loaded here -->
                </div>
                <div class="mt-6 flex justify-end">
                    <button onclick="closeVerificationModal()" class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">
                        Tutup
                    </button>
                </div>
            </div>
        </div>
    </div>
    <?= view('navbar/mobile', ['activePage' => $activePage ?? '']) ?>

    <!-- JavaScript Functions untuk View Pemenang index.php -->
    <!-- Letakkan ini di bagian bawah file index.php sebelum closing </body> tag -->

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
            } else if (format === 'pdf') {
                url = '<?= base_url('pemenang/export-pdf') ?>';
            }

            // Add current filters
            const params = new URLSearchParams(window.location.search);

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
                alert('Pilih minimal satu pemenang untuk export');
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
                alert('Pilih minimal satu pemenang untuk dibatalkan');
                return;
            }

            if (!confirm(`Batalkan ${selectedWinners.size} pemenang yang dipilih?`)) {
                return;
            }

            const formData = new FormData();
            formData.append(getCsrfName(), getCsrfToken());
            formData.append('action', 'batalkan');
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
                    alert(data.message);
                    location.reload();
                } else {
                    alert(data.message || 'Terjadi kesalahan');
                }
            } catch (error) {
                console.error('Error:', error);
                alert('Terjadi kesalahan jaringan');
            }
        }

        // Bulk verify winners
        async function bulkVerify() {
            if (selectedWinners.size === 0) {
                alert('Pilih minimal satu pemenang untuk diverifikasi');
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
                    alert(data.message);
                    location.reload();
                } else {
                    alert(data.message || 'Terjadi kesalahan');
                }
            } catch (error) {
                console.error('Error:', error);
                alert('Terjadi kesalahan jaringan');
            }
        }

        // Verify selected winners (alias for bulkVerify)
        function verifySelected() {
            bulkVerify();
        }

        // Cancel single winner
        async function batalkanPemenang(id, nama) {
            const alasan = prompt(`Alasan pembatalan untuk "${nama}":`);

            if (alasan === null) {
                return; // User cancelled
            }

            if (!alasan.trim()) {
                alert('Alasan pembatalan harus diisi');
                return;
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
                    alert('Pemenang berhasil dibatalkan');
                    location.reload();
                } else {
                    alert(data.message || 'Gagal membatalkan pemenang');
                }
            } catch (error) {
                console.error('Error:', error);
                alert('Terjadi kesalahan jaringan');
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
                    alert(data.message || 'Gagal memverifikasi');
                }
            } catch (error) {
                console.error('Error:', error);
                alert('Terjadi kesalahan jaringan');
            }
        }

        // Show verification details modal
        function showVerificationDetails(data, verifikasi, auditTrail) {
            const content = document.getElementById('verification-content');

            let preselectedStatus = '';
            if (verifikasi.is_preselected_db) {
                preselectedStatus = '<span class="px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium"><i class="fas fa-star mr-1"></i>Preselected</span>';
            }

            let statusBadge = verifikasi.dibatalkan ?
                '<span class="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">Dibatalkan</span>' :
                '<span class="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">Valid</span>';

            let auditHtml = '';
            if (auditTrail && auditTrail.length > 0) {
                auditHtml = `
            <div class="bg-yellow-50 rounded-lg p-4 mt-4">
                <h4 class="font-semibold text-gray-800 mb-2">Audit Trail</h4>
                <div class="space-y-1 text-xs text-gray-600 max-h-32 overflow-y-auto">
        `;
                auditTrail.forEach(audit => {
                    const detail = JSON.parse(audit.detail);
                    auditHtml += `
                <div class="border-l-2 border-yellow-400 pl-2">
                    <div class="font-medium">${audit.aksi}</div>
                    <div class="text-gray-500">${new Date(audit.created_at).toLocaleString('id-ID')}</div>
                </div>
            `;
                });
                auditHtml += '</div></div>';
            }

            content.innerHTML = `
        <div class="bg-gray-50 rounded-lg p-4">
            <h4 class="font-semibold text-gray-800 mb-2">Informasi Pemenang</h4>
            <div class="space-y-2 text-sm">
                <div class="flex justify-between">
                    <span class="text-gray-600">Nama:</span>
                    <span class="font-medium">${data.peserta_nama}</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-gray-600">Hadiah:</span>
                    <span class="font-medium">${data.hadiah_nama}</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-gray-600">Ronde:</span>
                    <span class="font-medium">${data.ronde_nama || '-'}</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-gray-600">Token:</span>
                    <span class="font-mono bg-gray-200 px-2 py-1 rounded">${data.display_token}</span>
                </div>
                <div class="flex justify-between items-center">
                    <span class="text-gray-600">Status:</span>
                    <div>${statusBadge} ${preselectedStatus}</div>
                </div>
            </div>
        </div>
        
        <div class="bg-blue-50 rounded-lg p-4">
            <h4 class="font-semibold text-gray-800 mb-2">Hasil Verifikasi</h4>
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
</body>

</html>