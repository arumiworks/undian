<!-- location view/pra-pemenang/tambah.php -->

<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= esc($title) ?> - Sistem Undian Rucika</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
    <link href="https://cdn.jsdelivr.net/npm/select2@4.1.0-rc.0/dist/css/select2.min.css" rel="stylesheet" />
    <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/select2@4.1.0-rc.0/dist/js/select2.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.4/gsap.min.js"></script>
    <style>
        body {
            font-family: 'Inter', sans-serif;
        }

        .select2-container--default .select2-selection--multiple {
            border: 1px solid #d1d5db !important;
            border-radius: 0.5rem !important;
            min-height: 42px !important;
            padding: 4px !important;
        }

        .select2-container--default.select2-container--focus .select2-selection--multiple {
            border-color: #6366f1 !important;
            box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1) !important;
        }

        .select2-container--default .select2-selection--single {
            border: 1px solid #d1d5db !important;
            border-radius: 0.5rem !important;
            height: 42px !important;
            padding: 6px 12px !important;
        }

        .peserta-card {
            transition: all 0.2s ease;
            cursor: pointer;
            user-select: none;
        }

        .peserta-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
        }

        .peserta-card.selected {
            border-color: #6366f1;
            background: linear-gradient(to right, rgba(99, 102, 241, 0.05), rgba(139, 92, 246, 0.05));
        }

        .peserta-card.selected .checkbox-icon {
            background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
            color: white;
        }

        .bulk-select-bar {
            background: linear-gradient(to right, #6366f1, #8b5cf6);
            color: white;
            padding: 1rem;
            border-radius: 0.75rem;
            margin-bottom: 1rem;
            display: none;
        }

        .bulk-select-bar.active {
            display: block;
            animation: slideDown 0.3s ease;
        }

        @keyframes slideDown {
            from {
                opacity: 0;
                transform: translateY(-10px);
            }

            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        .filter-chip {
            transition: all 0.2s ease;
        }

        .filter-chip.active {
            background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
            color: white;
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
            ['label' => 'Pra-Pemenang', 'url' => base_url('pra-pemenang')],
            ['label' => 'Tambah', 'url' => null],
        ];
        ?>
        <?= view('navbar/breadcrumb', ['items' => $breadcrumb ?? []]) ?>
        <!-- Header -->
        <div class="mb-6">
            <div class="flex items-center justify-between">
                <div>
                    <div class="flex items-center">
                        <a href="<?= base_url('pra-pemenang') ?>" class="text-gray-500 hover:text-gray-700 mr-3">
                            <i class="fas fa-arrow-left"></i>
                        </a>
                        <h1 class="text-3xl font-bold text-gray-900">Tambah Pra-Pemenang</h1>
                    </div>
                    <p class="mt-1 text-gray-600 ml-8">Tentukan peserta yang akan menjadi pemenang (rahasia)</p>
                </div>
            </div>
        </div>

        <!-- Warning Alert -->
        <div class="mb-6 bg-amber-50 border-l-4 border-amber-500 p-4 rounded-lg">
            <div class="flex">
                <i class="fas fa-exclamation-triangle text-amber-500 mt-0.5"></i>
                <div class="ml-3">
                    <p class="text-amber-700 font-medium">Perhatian: Informasi Rahasia!</p>
                    <p class="text-amber-600 text-sm mt-1">
                        Data pra-pemenang bersifat rahasia dan tidak akan ditampilkan di layar undian.
                        Peserta akan tetap muncul dalam animasi acak untuk menjaga kerahasiaan.
                    </p>
                </div>
            </div>
        </div>

        <!-- Selection Mode Toggle -->
        <div class="bg-white rounded-xl shadow-md p-6 mb-6">
            <div class="flex items-center justify-between mb-4">
                <h2 class="text-lg font-semibold text-gray-800">Mode Pemilihan</h2>
                <div class="flex space-x-2">
                    <button onclick="setMode('single')" id="mode-single" class="mode-btn px-4 py-2 rounded-lg border-2 border-indigo-500 bg-indigo-500 text-white font-medium transition-all">
                        <i class="fas fa-user mr-2"></i>Single Select
                    </button>
                    <button onclick="setMode('multi')" id="mode-multi" class="mode-btn px-4 py-2 rounded-lg border-2 border-gray-300 text-gray-600 font-medium transition-all">
                        <i class="fas fa-users mr-2"></i>Multi Select
                    </button>
                </div>
            </div>
        </div>

        <!-- Single Select Form (Default) -->
        <div id="single-form" class="bg-white rounded-xl shadow-md p-6 mb-6">
            <h2 class="text-lg font-semibold text-gray-800 mb-4">Form Pra-Pemenang</h2>
            <form action="<?= base_url('pra-pemenang/simpan') ?>" method="post">
                <?= csrf_field() ?>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <!-- Pilih Hadiah -->
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            Hadiah <span class="text-red-500">*</span>
                        </label>
                        <select name="hadiah_id" id="hadiah_id" required class="form-select w-full select2-single">
                            <option value="">-- Pilih Hadiah --</option>
                            <?php foreach ($hadiah as $h): ?>
                                <option value="<?= $h['id'] ?>" data-kuota="<?= $h['jumlah_default'] ?>">
                                    <?= esc($h['nama']) ?> (Kuota: <?= $h['jumlah_default'] ?>)
                                </option>
                            <?php endforeach; ?>
                        </select>
                    </div>

                    <!-- Pilih Ronde -->
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            Ronde <span class="text-red-500">*</span>
                        </label>
                        <select name="ronde_id" id="ronde_id" required class="form-select w-full select2-single">
                            <option value="">-- Pilih Ronde --</option>
                            <?php foreach ($ronde as $r): ?>
                                <?php
                                $statusText = '';
                                if (($r['status'] ?? '') == 'open') {
                                    $statusText = ' (Aktif)';
                                } elseif (($r['status'] ?? '') == 'closed') {
                                    $statusText = ' (Ditutup)';
                                } else {
                                    $statusText = ' (Draft)';
                                }
                                ?>
                                <option value="<?= $r['id'] ?>" <?= ($r['status'] ?? '') == 'closed' ? 'disabled' : '' ?>>
                                    <?= esc($r['nama']) . $statusText ?>
                                </option>
                            <?php endforeach; ?>

                        </select>
                    </div>

                    <!-- Pilih Peserta -->
                    <div class="md:col-span-2">
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            Peserta <span class="text-red-500">*</span>
                        </label>
                        <select name="peserta_id" id="peserta_id" required class="form-select w-full select2-single">
                            <option value="">-- Pilih Peserta --</option>
                            <?php foreach ($peserta as $p): ?>
                                <option value="<?= $p['id'] ?>">
                                    <?= esc($p['nama']) ?> <?= $p['kontak'] ? '(' . esc($p['kontak']) . ')' : '' ?>
                                </option>
                            <?php endforeach; ?>
                        </select>
                    </div>

                    <!-- Catatan -->
                    <div class="md:col-span-2">
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            Catatan (Opsional)
                        </label>
                        <textarea name="catatan" rows="3" class="form-textarea w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent" placeholder="Catatan internal (tidak ditampilkan)..."></textarea>
                    </div>
                </div>

                <div class="mt-6 flex justify-end space-x-3">
                    <a href="<?= base_url('pra-pemenang') ?>" class="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
                        Batal
                    </a>
                    <button type="submit" class="px-6 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:from-indigo-600 hover:to-purple-700">
                        <i class="fas fa-save mr-2"></i>Simpan
                    </button>
                </div>
            </form>
        </div>

        <!-- Multi Select Form -->
        <div id="multi-form" class="hidden">
            <!-- Bulk Selection Bar -->
            <div id="bulk-select-bar" class="bulk-select-bar">
                <div class="flex items-center justify-between">
                    <div class="flex items-center space-x-4">
                        <span class="font-semibold">
                            <span id="selected-count">0</span> peserta dipilih
                        </span>
                        <button onclick="selectAll()" class="px-3 py-1 bg-white/20 rounded-lg hover:bg-white/30">
                            <i class="fas fa-check-double mr-1"></i>Pilih Semua
                        </button>
                        <button onclick="deselectAll()" class="px-3 py-1 bg-white/20 rounded-lg hover:bg-white/30">
                            <i class="fas fa-times mr-1"></i>Batal Pilih
                        </button>
                    </div>
                    <div class="flex items-center space-x-3">
                        <select id="bulk-hadiah" class="px-4 py-2 rounded-lg bg-white text-gray-700 border-0">
                            <option value="">-- Pilih Hadiah --</option>
                            <?php foreach ($hadiah as $h): ?>
                                <option value="<?= $h['id'] ?>"><?= esc($h['nama']) ?></option>
                            <?php endforeach; ?>
                        </select>
                        <select id="bulk-ronde" class="px-4 py-2 rounded-lg bg-white text-gray-700 border-0">
                            <option value="">-- Pilih Ronde --</option>
                            <?php foreach ($ronde as $r): ?>
                                <?php if ($r['status'] != 'closed'): ?>
                                    <option value="<?= $r['id'] ?>"><?= esc($r['nama']) ?></option>
                                <?php endif; ?>
                            <?php endforeach; ?>
                        </select>
                        <button onclick="saveBulkSelection()" class="px-4 py-2 bg-white text-indigo-600 rounded-lg font-medium hover:bg-gray-100">
                            <i class="fas fa-save mr-2"></i>Simpan Semua
                        </button>
                    </div>
                </div>
            </div>

            <!-- Filter Section -->
            <div class="bg-white rounded-xl shadow-md p-6 mb-6">
                <div class="flex items-center justify-between mb-4">
                    <h3 class="text-lg font-semibold text-gray-800">Filter Peserta</h3>
                    <div class="flex space-x-2">
                        <button onclick="filterActive('all', event)" class="filter-chip active px-4 py-2 rounded-lg bg-gray-100 text-gray-600 font-medium">
                            Semua (<?= count($peserta) ?>)
                        </button>
                        <button onclick="filterActive('active', event)" class="filter-chip px-4 py-2 rounded-lg bg-gray-100 text-gray-600 font-medium">
                            Aktif Saja
                        </button>
                        <button onclick="filterActive('nowin', event)" class="filter-chip px-4 py-2 rounded-lg bg-gray-100 text-gray-600 font-medium">
                            Belum Menang
                        </button>
                    </div>
                </div>

                <!-- Search -->
                <div class="relative">
                    <input
                        type="text"
                        id="search-peserta"
                        placeholder="Cari nama peserta..."
                        onkeyup="searchPeserta()"
                        class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
                    <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <i class="fas fa-search text-gray-400"></i>
                    </div>
                </div>
            </div>

            <!-- Peserta Grid -->
            <div class="bg-white rounded-xl shadow-md p-6">
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="peserta-grid">
                    <?php foreach ($peserta as $p): ?>
                        <div class="peserta-card border-2 border-gray-200 rounded-lg p-4 hover:border-indigo-300"
                            data-id="<?= $p['id'] ?>"
                            data-nama="<?= strtolower(esc($p['nama'])) ?>"
                            data-aktif="<?= $p['aktif'] ?>"
                            onclick="togglePeserta(<?= $p['id'] ?>)">
                            <div class="flex items-center justify-between">
                                <div class="flex items-center space-x-3">
                                    <div class="checkbox-icon w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                                        <i class="fas fa-check hidden"></i>
                                    </div>
                                    <div>
                                        <div class="font-medium text-gray-800"><?= esc($p['nama']) ?></div>
                                        <div class="text-sm text-gray-500"><?= esc($p['kontak'] ?? 'Tidak ada kontak') ?></div>
                                    </div>
                                </div>
                                <?php if ($p['aktif']): ?>
                                    <span class="px-2 py-1 text-xs bg-green-100 text-green-700 rounded-full">Aktif</span>
                                <?php else: ?>
                                    <span class="px-2 py-1 text-xs bg-gray-100 text-gray-500 rounded-full">Nonaktif</span>
                                <?php endif; ?>
                            </div>
                        </div>
                    <?php endforeach; ?>
                </div>

                <?php if (empty($peserta)): ?>
                    <div class="text-center py-12">
                        <i class="fas fa-users text-gray-300 text-6xl mb-4"></i>
                        <p class="text-gray-500">Tidak ada peserta tersedia</p>
                    </div>
                <?php endif; ?>
            </div>
        </div>
    </main>

    <!-- Success Modal -->
    <div id="successModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full hidden z-50">
        <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-lg bg-white">
            <div class="text-center">
                <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                    <i class="fas fa-check text-green-600 text-xl"></i>
                </div>
                <h3 class="text-lg leading-6 font-medium text-gray-900 mb-2">Berhasil!</h3>
                <p class="text-sm text-gray-500" id="success-message">
                    Pra-pemenang berhasil ditambahkan
                </p>
                <div class="mt-4">
                    <button onclick="closeSuccessModal()" class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 w-full">
                        OK
                    </button>
                </div>
            </div>
        </div>
    </div>
    <!-- Mobile Navbar -->
    <?= view('navbar/mobile', ['activePage' => $activePage ?? '']) ?>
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
            btn.classList.remove('bg-indigo-500', 'text-white', 'border-indigo-500');
            btn.classList.add('border-gray-300', 'text-gray-600');
        });

        const activeBtn = document.getElementById(`mode-${mode}`);
        if (activeBtn) {
            activeBtn.classList.remove('border-gray-300', 'text-gray-600');
            activeBtn.classList.add('bg-indigo-500', 'text-white', 'border-indigo-500');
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

</body>

</html>