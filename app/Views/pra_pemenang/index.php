<!-- location view/pra-pemenang/index.php -->


<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= esc($title) ?> - Sistem Undian Rucika</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
    <?php if (function_exists('csrf_token')): ?>
        <meta name="csrf-name" content="<?= csrf_token() ?>">
        <meta name="csrf-hash" content="<?= csrf_hash() ?>">
    <?php endif; ?>
    <style>
        body {
            font-family: 'Inter', sans-serif;
        }

        .secret-badge {
            background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
            color: white;
            position: relative;
            overflow: hidden;
        }

        .secret-badge::after {
            content: '';
            position: absolute;
            top: -50%;
            right: -50%;
            width: 200%;
            height: 200%;
            background: linear-gradient(45deg, transparent, rgba(255, 255, 255, 0.1), transparent);
            transform: rotate(45deg);
            animation: shimmer 3s infinite;
        }

        @keyframes shimmer {
            0% {
                transform: translateX(-100%) translateY(-100%) rotate(45deg);
            }

            100% {
                transform: translateX(100%) translateY(100%) rotate(45deg);
            }
        }

        .bulk-delete-bar {
            background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
            color: white;
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            padding: 1rem 2rem;
            border-radius: 1rem;
            box-shadow: 0 10px 30px rgba(239, 68, 68, 0.3);
            z-index: 50;
            display: none;
            animation: slideUp 0.3s ease;
        }

        .bulk-delete-bar.active {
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

        .preselected-row {
            background: linear-gradient(to right, rgba(139, 92, 246, 0.03), rgba(124, 58, 237, 0.03));
            position: relative;
        }

        .preselected-row.selected {
            background: linear-gradient(to right, rgba(239, 68, 68, 0.1), rgba(220, 38, 38, 0.1));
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

        .filter-chip {
            transition: all 0.2s ease;
            cursor: pointer;
        }

        .filter-chip:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .filter-chip.active {
            background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
            color: white;
        }

        .stats-card {
            background: linear-gradient(135deg, var(--tw-gradient-from) 0%, var(--tw-gradient-to) 100%);
            transition: all 0.3s ease;
        }

        .stats-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
        }

        .warning-zone {
            background: repeating-linear-gradient(45deg,
                    #fef3c7,
                    #fef3c7 10px,
                    #fde68a 10px,
                    #fde68a 20px);
            border: 2px solid #f59e0b;
        }

        .table-hover-row {
            transition: all 0.2s ease;
        }

        .table-hover-row:hover {
            background: linear-gradient(to right, rgba(99, 102, 241, 0.05), rgba(139, 92, 246, 0.05));
            transform: translateX(2px);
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
            ['label' => 'Dashboard', 'url' => base_url('')],
            ['label' => 'Pra-Pemenang', 'url' => base_url('pra-pemenang')]
        ];
        ?>
        <?= view('navbar/breadcrumb', ['items' => $breadcrumb ?? []]) ?>

        <!-- Header Section -->
        <div class="mb-6">
            <div class="flex items-center justify-between">
                <div>
                    <h1 class="text-3xl font-bold text-gray-900">
                        <i class="fas fa-star text-purple-500 mr-2"></i>Pra-Pemenang (Preselected)
                    </h1>
                    <p class="mt-1 text-gray-600">Kelola data pemenang yang telah ditentukan sebelumnya</p>
                </div>
                <div class="text-right">
                    <div class="text-xs text-gray-500 mb-1">Total Preselected</div>
                    <div class="text-3xl font-bold text-purple-600"><?= $totalPreselected ?></div>
                </div>
            </div>
        </div>

        <!-- Security Warning -->
        <div class="warning-zone rounded-lg p-4 mb-6 flex items-center">
            <div class="mr-4">
                <i class="fas fa-exclamation-triangle text-amber-600 text-2xl"></i>
            </div>
            <div class="flex-1">
                <h3 class="font-bold text-amber-800">PERINGATAN: Informasi Sangat Rahasia!</h3>
                <p class="text-amber-700 text-sm mt-1">
                    Data pra-pemenang hanya boleh diakses oleh admin terotorisasi. Informasi ini TIDAK akan ditampilkan
                    di layar undian dan peserta akan tetap muncul dalam animasi acak untuk menjaga kerahasiaan.
                </p>
            </div>
        </div>

        <!-- Statistics Cards -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <?php
            // Calculate statistics (robust)
            $byHadiah = [];
            $byRonde = [];

            foreach ($praPemenang as $pp) {
                $had = trim($pp['hadiah_nama'] ?? 'Tidak Diketahui');
                if ($had === '') $had = 'Tidak Diketahui';
                $byHadiah[$had] = ($byHadiah[$had] ?? 0) + 1;

                $rondeNama = trim($pp['ronde_nama'] ?? '');
                if ($rondeNama === '') $rondeNama = 'Belum Ditentukan';
                $byRonde[$rondeNama] = ($byRonde[$rondeNama] ?? 0) + 1;
            }
            ?>

            <div class="stats-card p-4 rounded-xl text-white" style="--tw-gradient-from: #8b5cf6; --tw-gradient-to: #7c3aed;">
                <div class="flex items-center justify-between">
                    <div>
                        <p class="text-white/80 text-sm">Total Entry</p>
                        <p class="text-2xl font-bold"><?= count($praPemenang) ?></p>
                    </div>
                    <i class="fas fa-list text-white/50 text-2xl"></i>
                </div>
            </div>

            <div class="stats-card p-4 rounded-xl text-white" style="--tw-gradient-from: #6366f1; --tw-gradient-to: #4f46e5;">
                <div class="flex items-center justify-between">
                    <div>
                        <p class="text-white/80 text-sm">Hadiah Terlibat</p>
                        <p class="text-2xl font-bold"><?= count($byHadiah) ?></p>
                    </div>
                    <i class="fas fa-gift text-white/50 text-2xl"></i>
                </div>
            </div>

            <div class="stats-card p-4 rounded-xl text-white" style="--tw-gradient-from: #ec4899; --tw-gradient-to: #db2777;">
                <div class="flex items-center justify-between">
                    <div>
                        <p class="text-white/80 text-sm">Ronde Terlibat</p>
                        <p class="text-2xl font-bold"><?= count($byRonde) ?></p>
                    </div>
                    <i class="fas fa-sync text-white/50 text-2xl"></i>
                </div>
            </div>

            <div class="stats-card p-4 rounded-xl text-white" style="--tw-gradient-from: #10b981; --tw-gradient-to: #059669;">
                <div class="flex items-center justify-between">
                    <div>
                        <p class="text-white/80 text-sm">Peserta Unik</p>
                        <p class="text-2xl font-bold">
                            <?php
                            $uniquePeserta = array_unique(array_column($praPemenang, 'peserta_nama'));
                            echo count($uniquePeserta);
                            ?>
                        </p>
                    </div>
                    <i class="fas fa-users text-white/50 text-2xl"></i>
                </div>
            </div>
        </div>

        <!-- Alerts -->
        <?php if (session()->getFlashdata('success')): ?>
            <div class="mb-4 bg-green-50 border-l-4 border-green-500 p-4 rounded-lg">
                <div class="flex">
                    <i class="fas fa-check-circle text-green-500 mt-0.5"></i>
                    <p class="ml-3 text-green-700"><?= session()->getFlashdata('success') ?></p>
                </div>
            </div>
        <?php endif; ?>

        <!-- Filter & Actions Bar -->
        <div class="bg-white rounded-xl shadow-md p-6 mb-6">
            <div class="flex items-center justify-between mb-4">
                <h3 class="text-lg font-semibold text-gray-800">
                    <i class="fas fa-filter mr-2 text-indigo-500"></i>Filter & Aksi
                </h3>
                <a href="<?= base_url('pra-pemenang/tambah') ?>" class="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:from-indigo-600 hover:to-purple-700">
                    <i class="fas fa-plus mr-2"></i>Tambah Pra-Pemenang
                </a>
            </div>

            <!-- Filters -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <!-- Filter Hadiah -->
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">Filter Hadiah</label>
                    <select id="filter-hadiah" onchange="applyFilter()" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500">
                        <option value="">Semua Hadiah</option>
                        <?php foreach ($byHadiah as $hadiah => $count): ?>
                            <option value="<?= esc($hadiah) ?>"><?= esc($hadiah) ?> (<?= $count ?>)</option>
                        <?php endforeach; ?>
                    </select>
                </div>

                <!-- Filter Ronde -->
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">Filter Ronde</label>
                    <select id="filter-ronde" onchange="applyFilter()" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500">
                        <option value="">Semua Ronde</option>
                        <?php foreach ($byRonde as $ronde => $count):
                            $val = ($ronde === 'Belum Ditentukan') ? '__belum__' : esc($ronde);
                        ?>
                            <option value="<?= $val ?>"><?= esc($ronde) ?> (<?= $count ?>)</option>
                        <?php endforeach; ?>
                    </select>

                </div>

                <!-- Search -->
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">Cari Peserta</label>
                    <div class="relative">
                        <input
                            type="text"
                            id="search-input"
                            onkeyup="applyFilter()"
                            placeholder="Nama peserta..."
                            class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500">
                        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <i class="fas fa-search text-gray-400"></i>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Bulk Actions -->
            <div class="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between">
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

                <div class="flex space-x-2">
                    <button onclick="exportToExcel()" class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                        <i class="fas fa-file-excel mr-2"></i>Export Excel
                    </button>
                    <button onclick="showStatistics()" class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                        <i class="fas fa-chart-bar mr-2"></i>Statistik
                    </button>
                </div>
            </div>
        </div>

        <!-- Table -->
        <div class="bg-white rounded-xl shadow-md overflow-hidden">
            <?php if (empty($praPemenang)): ?>
                <div class="text-center py-12">
                    <div class="secret-badge inline-block px-6 py-3 rounded-full mb-4">
                        <i class="fas fa-user-secret text-4xl"></i>
                    </div>
                    <p class="text-gray-500 text-lg">Belum ada pra-pemenang yang ditetapkan</p>
                    <p class="text-gray-400 mt-2">Tambahkan peserta yang akan menjadi pemenang terseleksi</p>
                    <a href="<?= base_url('pra-pemenang/tambah') ?>" class="mt-4 inline-block bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700">
                        <i class="fas fa-plus mr-2"></i>Tambah Pra-Pemenang
                    </a>
                </div>
            <?php else: ?>
                <div class="overflow-x-auto">
                    <table class="w-full" id="preselected-table">
                        <thead class="bg-gradient-to-r from-purple-50 to-indigo-50 border-b border-gray-200">
                            <tr>
                                <th class="px-4 py-3 text-left">
                                    <input
                                        type="checkbox"
                                        id="table-select-all"
                                        onchange="toggleSelectAll()"
                                        class="checkbox-custom">
                                </th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">No</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    <i class="fas fa-user mr-1"></i>Peserta
                                </th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    <i class="fas fa-gift mr-1"></i>Hadiah
                                </th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    <i class="fas fa-sync mr-1"></i>Ronde
                                </th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    <i class="fas fa-sticky-note mr-1"></i>Catatan
                                </th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    <i class="fas fa-lock mr-1"></i>Status
                                </th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dibuat</th>
                                <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                            </tr>
                        </thead>
                        <tbody class="bg-white divide-y divide-gray-200">
                            <?php
                            $no = 1;
                            foreach ($praPemenang as $pp):
                            ?>
                                <tr class="preselected-row table-hover-row"
                                    data-id="<?= $pp['id'] ?>"
                                    data-hadiah="<?= esc($pp['hadiah_nama']) ?>"
                                    data-ronde="<?= esc($pp['ronde_nama'] ?? '') ?>"
                                    data-peserta="<?= strtolower(esc($pp['peserta_nama'])) ?>">
                                    <td class="px-4 py-4">
                                        <input
                                            type="checkbox"
                                            class="row-checkbox checkbox-custom"
                                            value="<?= $pp['id'] ?>"
                                            onchange="updateSelectedCount()">
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                        <?= $no++ ?>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap">
                                        <div class="flex items-center">
                                            <div class="flex-shrink-0 h-10 w-10">
                                                <div class="h-10 w-10 rounded-full bg-gradient-to-br from-purple-400 to-indigo-500 flex items-center justify-center text-white font-bold">
                                                    <?= strtoupper(substr($pp['peserta_nama'], 0, 1)) ?>
                                                </div>
                                            </div>
                                            <div class="ml-3">
                                                <div class="text-sm font-medium text-gray-900">
                                                    <?= esc($pp['peserta_nama']) ?>
                                                </div>
                                                <div class="text-xs text-gray-500">
                                                    ID: <?= str_pad($pp['peserta_id'], 6, '0', STR_PAD_LEFT) ?>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap">
                                        <span class="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-indigo-100 text-indigo-800">
                                            <i class="fas fa-gift mr-1"></i><?= esc($pp['hadiah_nama']) ?>
                                        </span>
                                    </td>
                                    <!-- Di dalam loop, ubah bagian ronde menjadi: -->
                                    <td class="px-6 py-4 whitespace-nowrap">
                                        <?php if (!empty($pp['ronde_nama'])): ?>
                                            <span class="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded-full">
                                                <?= esc($pp['ronde_nama']) ?>
                                            </span>
                                        <?php else: ?>
                                            <span class="text-gray-400">Belum Ditentukan</span>
                                        <?php endif; ?>
                                    </td>
                                    <td class="px-6 py-4">
                                        <div class="text-sm text-gray-600 max-w-xs truncate" title="<?= esc($pp['catatan'] ?? '') ?>">
                                            <?= esc($pp['catatan'] ?? '-') ?>
                                        </div>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap">
                                        <div class="secret-badge px-3 py-1 rounded-full inline-flex items-center text-xs font-bold">
                                            <i class="fas fa-star mr-1"></i>RAHASIA
                                        </div>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        <?= date('d/m/Y H:i', strtotime($pp['created_at'])) ?>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap text-center">
                                        <button
                                            onclick="hapusPreselected(<?= $pp['id'] ?>, '<?= esc(str_replace("'", "\'", $pp['peserta_nama'])) ?>')"
                                            class="text-red-600 hover:text-red-900 transition-colors"
                                            title="Hapus">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                    </td>
                                </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>

                <!-- Table Footer with Summary -->
                <div class="bg-gray-50 px-6 py-4 border-t border-gray-200">
                    <div class="flex items-center justify-between">
                        <div class="text-sm text-gray-700">
                            Menampilkan <span class="font-medium"><?= count($praPemenang) ?></span> pra-pemenang
                        </div>
                        <div class="flex space-x-4 text-sm">
                            <span class="text-gray-600">
                                <i class="fas fa-gift mr-1 text-indigo-500"></i>
                                <?= count($byHadiah) ?> Hadiah
                            </span>
                            <span class="text-gray-600">
                                <i class="fas fa-sync mr-1 text-blue-500"></i>
                                <?= count($byRonde) ?> Ronde
                            </span>
                            <span class="text-gray-600">
                                <i class="fas fa-users mr-1 text-green-500"></i>
                                <?= count($uniquePeserta) ?> Peserta
                            </span>
                        </div>
                    </div>
                </div>
            <?php endif; ?>
        </div>
    </main>

    <!-- Bulk Delete Bar -->
    <div id="bulk-delete-bar" class="bulk-delete-bar">
        <div class="flex items-center space-x-6">
            <span class="font-semibold">
                <i class="fas fa-exclamation-triangle mr-2"></i>
                <span id="bulk-selected-count">0</span> item dipilih
            </span>
            <div class="flex space-x-3">
                <button onclick="confirmBulkDelete()" class="px-4 py-2 bg-white text-red-600 rounded-lg hover:bg-red-50 font-medium flex items-center">
                    <i class="fas fa-trash mr-2"></i>Hapus Terpilih
                </button>
                <button onclick="exportSelected()" class="px-4 py-2 bg-white/20 rounded-lg hover:bg-white/30 flex items-center">
                    <i class="fas fa-file-excel mr-2"></i>Export Terpilih
                </button>
                <button onclick="deselectAll()" class="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-800">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        </div>
    </div>

    <!-- Statistics Modal -->
    <div id="statsModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full hidden z-50">
        <div class="relative top-20 mx-auto p-5 border w-[600px] shadow-lg rounded-lg bg-white">
            <div class="mt-3">
                <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">
                    <i class="fas fa-chart-bar mr-2 text-indigo-600"></i>Statistik Pra-Pemenang
                </h3>
                <div id="stats-content" class="space-y-4">
                    <!-- Stats will be loaded here -->
                </div>
                <div class="mt-6 flex justify-end">
                    <button onclick="closeStatsModal()" class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">
                        Tutup
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- Mobile Navbar -->
    <?= view('navbar/mobile', ['activePage' => $activePage ?? '']) ?>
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
            if (!confirm('Hapus pra-pemenang: ' + nama + ' ?')) return;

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
                    alert('Berhasil dihapus');
                } else {
                    alert(j.message || 'Gagal menghapus');
                }
            } catch (err) {
                console.error(err);
                alert('Terjadi kesalahan saat menghapus');
            }
        }

        async function confirmBulkDelete() {
            const checked = qsa('.row-checkbox').filter(c => c.checked);
            if (!checked.length) return alert('Tidak ada item terpilih');
            if (!confirm('Hapus ' + checked.length + ' pra-pemenang terpilih?')) return;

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
                    alert('Berhasil menghapus terpilih');
                } else {
                    alert(j.message || 'Gagal menghapus beberapa item');
                }
            } catch (err) {
                console.error(err);
                alert('Terjadi kesalahan saat penghapusan massal');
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
            if (!checked.length) return alert('Tidak ada item terpilih');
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
                    alert((j && j.message) ? j.message : 'Gagal memuat statistik');
                    return;
                }

                const stats = j.data || {};
                const content = qs('#stats-content');
                content.innerHTML = '';

                // ----- TOTAL -----
                const total = stats.total ?? 0;
                const totalDiv = document.createElement('div');
                totalDiv.innerHTML = '<div class="text-sm text-gray-600">Total Preselected</div>' +
                    '<div class="text-2xl font-bold">' + total + '</div>';
                content.appendChild(totalDiv);

                // ----- BY HADIAH (sorted desc) -----
                const bh = stats.byHadiah || {};
                const bhEntries = Object.entries(bh).sort((a, b) => b[1] - a[1]); // [ [nama, jumlah], ... ]
                const byHadiahDiv = document.createElement('div');
                byHadiahDiv.innerHTML = '<h4 class="font-semibold">Per Hadiah</h4>';
                const ulH = document.createElement('ul');
                ulH.className = 'list-disc list-inside text-sm text-gray-700 space-y-1';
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
                ulR.className = 'list-disc list-inside text-sm text-gray-700 space-y-1';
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
                ulRecent.className = 'text-sm text-gray-700 space-y-2';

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
                        li.innerHTML = '<strong>' + (peserta) + '</strong> — ' + (hadiah) +
                            ' <span class="text-xs text-gray-400">(' + (created || '-') + ')</span>';
                        ulRecent.appendChild(li);
                    });
                }
                recDiv.appendChild(ulRecent);
                content.appendChild(recDiv);

                // tampilkan modal
                qs('#statsModal').classList.remove('hidden');

            } catch (err) {
                console.error(err);
                alert('Gagal memuat statistik');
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
</body>

</html>