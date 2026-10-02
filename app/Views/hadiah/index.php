<!-- location view/hadiah/index.php -->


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

        .prize-card {
            transition: all 0.3s ease;
            position: relative;
            overflow: hidden;
        }

        .prize-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
        }

        .prize-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 4px;
            background: linear-gradient(90deg, #6366f1 0%, #8b5cf6 50%, #ec4899 100%);
        }

        .progress-bar {
            transition: width 0.5s ease;
        }

        .badge-shimmer {
            background: linear-gradient(90deg, #fbbf24, #f59e0b, #fbbf24);
            background-size: 200% 100%;
            animation: shimmer 2s linear infinite;
        }

        @keyframes shimmer {
            0% {
                background-position: -200% 0;
            }

            100% {
                background-position: 200% 0;
            }
        }

        /* Checkbox overlay */
        .card-checkbox {
            position: absolute;
            top: 12px;
            left: 12px;
            z-index: 30;
            background: rgba(255, 255, 255, 0.85);
            border-radius: 6px;
            padding: 4px;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 34px;
            height: 34px;
            box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
        }

        .card-checkbox input[type="checkbox"] {
            width: 18px;
            height: 18px;
            cursor: pointer;
        }

        /* bulk-delete floating bar */
        .bulk-delete-bar {
            background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
            color: white;
            position: fixed;
            bottom: 24px;
            left: 50%;
            transform: translateX(-50%);
            padding: 0.8rem 1rem;
            border-radius: 0.75rem;
            box-shadow: 0 12px 30px rgba(0, 0, 0, 0.15);
            z-index: 60;
            display: none;
            align-items: center;
            gap: 1rem;
        }

        .bulk-delete-bar.active {
            display: flex;
        }

        /* master checkbox */
        .master-checkbox {
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            padding: 0.25rem 0.5rem;
            border-radius: 0.5rem;
            background: #fff;
            box-shadow: 0 6px 18px rgba(0, 0, 0, 0.03);
        }
    </style>
</head>

<body class="bg-gray-50">
    <!-- Navbar -->
    <?= view('navbar/navbar', ['activePage' => $activePage ?? '']) ?>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <!-- Header Section -->
        <div class="mb-6 flex items-center justify-between">
            <div>
                <h1 class="text-3xl font-bold text-gray-900">Data Hadiah</h1>
                <p class="mt-1 text-gray-600">Kelola hadiah undian dan pengaturannya</p>
            </div>

            <div class="flex items-center gap-4">
                <!-- Master checkbox + label -->
                <label class="master-checkbox">
                    <input id="hadiah-select-all" type="checkbox" onchange="toggleSelectAllHadiah()" />
                    <span class="text-sm text-gray-700">Pilih Semua</span>
                </label>

                <a href="<?= base_url('hadiah/tambah') ?>" class="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 flex items-center">
                    <i class="fas fa-plus mr-2"></i>Tambah Hadiah
                </a>
            </div>
        </div>

        <!-- Alert Messages -->
        <?php if (session()->getFlashdata('success')): ?>
            <div class="mb-4 bg-green-50 border-l-4 border-green-500 p-4 rounded-lg animate-pulse">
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

        <!-- Prize Cards Grid -->
        <?php if (empty($hadiah)): ?>
            <div class="bg-white rounded-xl shadow-md p-12 text-center">
                <i class="fas fa-gift text-gray-300 text-6xl mb-4"></i>
                <h3 class="text-xl font-semibold text-gray-700 mb-2">Belum Ada Hadiah</h3>
                <p class="text-gray-500 mb-6">Mulai dengan menambahkan hadiah untuk undian</p>
                <a href="<?= base_url('hadiah/tambah') ?>" class="inline-block bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700">
                    <i class="fas fa-plus mr-2"></i>Tambah Hadiah Pertama
                </a>
            </div>
        <?php else: ?>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="hadiah-grid">
                <?php foreach ($hadiah as $h): ?>
                    <?php
                    $percentage = $h['jumlah_default'] > 0
                        ? (($h['total_pemenang'] ?? 0) / $h['jumlah_default']) * 100
                        : 0;
                    $isComplete = $percentage >= 100;
                    ?>
                    <div class="prize-card bg-white rounded-xl shadow-lg relative" data-id="<?= $h['id'] ?>">
                        <!-- Checkbox overlay -->
                        <div class="card-checkbox">
                            <input type="checkbox"
                                class="hadiah-row-checkbox"
                                value="<?= $h['id'] ?>"
                                onchange="updateHadiahSelectedCount()" />
                        </div>

                        <!-- Badge Urutan -->
                        <div class="absolute top-4 right-4 z-10">
                            <span class="px-3 py-1 bg-gray-900 text-white text-xs font-bold rounded-full">
                                #<?= $h['urutan_display'] ?>
                            </span>
                        </div>

                        <!-- Image Section -->
                        <div class="relative h-48 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-t-xl overflow-hidden">
                            <?php if (!empty($h['gambar_url'])): ?>
                                <img src="<?= $h['gambar_url'] ?>" alt="<?= esc($h['nama']) ?>"
                                    class="w-full h-full object-cover">
                            <?php else: ?>
                                <div class="w-full h-full flex items-center justify-center">
                                    <i class="fas fa-gift text-white text-6xl opacity-50"></i>
                                </div>
                            <?php endif; ?>

                            <!-- Background Badge -->
                            <?php if (!empty($h['bg_image_url'])): ?>
                                <div class="absolute top-2 left-2">
                                    <span class="px-2 py-1 bg-white/90 backdrop-blur text-xs font-medium text-gray-700 rounded-full">
                                        <i class="fas fa-image mr-1"></i>BG Ready
                                    </span>
                                </div>
                            <?php endif; ?>

                            <!-- Upload Buttons Overlay -->
                            <div class="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 transition-opacity duration-300 flex items-center justify-center space-x-2">
                                <button onclick="uploadGambar(<?= $h['id'] ?>)"
                                    class="bg-white text-gray-800 px-3 py-2 rounded-lg text-sm hover:bg-gray-100">
                                    <i class="fas fa-camera mr-1"></i>Gambar
                                </button>
                                <button onclick="uploadBackground(<?= $h['id'] ?>)"
                                    class="bg-white text-gray-800 px-3 py-2 rounded-lg text-sm hover:bg-gray-100">
                                    <i class="fas fa-image mr-1"></i>Background
                                </button>
                            </div>
                        </div>

                        <!-- Content Section -->
                        <div class="p-6">
                            <!-- Title & Description -->
                            <h3 class="text-xl font-bold text-gray-800 mb-2"><?= esc($h['nama']) ?></h3>
                            <?php if (!empty($h['deskripsi'])): ?>
                                <p class="text-sm text-gray-600 mb-4 line-clamp-2"><?= esc($h['deskripsi']) ?></p>
                            <?php endif; ?>
                            <?php if (!empty($h['template_name'])): ?>
                                <div class="mt-2">
                                    <span class="inline-flex items-center px-2 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full">
                                        <i class="fas fa-template mr-1"></i>Template: <?= esc($h['template_name']) ?>
                                    </span>
                                </div>
                            <?php endif; ?>
                            <!-- Stats -->
                            <div class="space-y-3 mb-4">
                                <!-- Kuota -->
                                <div class="flex items-center justify-between">
                                    <span class="text-sm text-gray-500">Kuota Pemenang</span>
                                    <span class="text-lg font-bold text-gray-800"><?= $h['jumlah_default'] ?></span>
                                </div>

                                <!-- Progress -->
                                <div>
                                    <div class="flex items-center justify-between mb-1">
                                        <span class="text-sm text-gray-500">Terpilih</span>
                                        <span class="text-sm font-medium <?= $isComplete ? 'text-green-600' : 'text-gray-700' ?>">
                                            <?= $h['total_pemenang'] ?? 0 ?> / <?= $h['jumlah_default'] ?>
                                        </span>
                                    </div>
                                    <div class="w-full bg-gray-200 rounded-full h-2">
                                        <div class="progress-bar h-2 rounded-full <?= $isComplete ? 'bg-green-500' : 'bg-gradient-to-r from-indigo-500 to-purple-600' ?>"
                                            style="width: <?= min($percentage, 100) ?>%"></div>
                                    </div>
                                </div>
                            </div>

                            <!-- Options Badges -->
                            <div class="flex flex-wrap gap-2 mb-4">
                                <?php if (!empty($h['bolehMenangLebihDariSatu'])): ?>
                                    <span class="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                                        <i class="fas fa-trophy mr-1"></i>Multi Win
                                    </span>
                                <?php endif; ?>

                                <?php if (!empty($h['bolehMenangLagiSamaPrize'])): ?>
                                    <span class="px-2 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded-full">
                                        <i class="fas fa-redo mr-1"></i>Re-Win
                                    </span>
                                <?php endif; ?>

                                <?php if ($isComplete): ?>
                                    <span class="px-2 py-1 badge-shimmer text-white text-xs font-bold rounded-full">
                                        <i class="fas fa-check mr-1"></i>COMPLETE
                                    </span>
                                <?php endif; ?>
                            </div>

                            <!-- Action Buttons -->
                            <div class="flex items-center justify-between pt-4 border-t border-gray-200">
                                <div class="flex space-x-2">
                                    <a href="<?= base_url('hadiah/edit/' . $h['id']) ?>"
                                        class="text-indigo-600 hover:text-indigo-800 p-2"
                                        title="Edit">
                                        <i class="fas fa-edit"></i>
                                    </a>
                                    <button onclick="hapusHadiah(<?= $h['id'] ?>, '<?= esc(addslashes($h['nama'])) ?>')"
                                        class="text-red-600 hover:text-red-800 p-2"
                                        title="Hapus">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </div>

                                <?php if (($h['total_pemenang'] ?? 0) > 0): ?>
                                    <a href="<?= base_url('pemenang/by-hadiah/' . $h['id']) ?>"
                                        class="text-sm text-indigo-600 hover:text-indigo-800 font-medium">
                                        Lihat Pemenang <i class="fas fa-arrow-right ml-1"></i>
                                    </a>
                                <?php else: ?>
                                    <a href="<?= base_url('undian?hadiah=' . $h['id']) ?>"
                                        class="text-sm text-green-600 hover:text-green-800 font-medium">
                                        Mulai Undian <i class="fas fa-play ml-1"></i>
                                    </a>
                                <?php endif; ?>
                            </div>
                        </div>
                    </div>
                <?php endforeach; ?>
            </div>
        <?php endif; ?>

        <!-- Summary Stats -->
        <?php if (!empty($hadiah)): ?>
            <div class="mt-8 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white">
                <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div class="text-center">
                        <div class="text-3xl font-bold"><?= count($hadiah) ?></div>
                        <div class="text-sm opacity-90">Total Hadiah</div>
                    </div>
                    <div class="text-center">
                        <div class="text-3xl font-bold">
                            <?= array_sum(array_column($hadiah, 'jumlah_default')) ?>
                        </div>
                        <div class="text-sm opacity-90">Total Kuota</div>
                    </div>
                    <div class="text-center">
                        <div class="text-3xl font-bold">
                            <?= array_sum(array_column($hadiah, 'total_pemenang')) ?>
                        </div>
                        <div class="text-sm opacity-90">Sudah Terpilih</div>
                    </div>
                    <div class="text-center">
                        <div class="text-3xl font-bold">
                            <?= array_sum(array_column($hadiah, 'jumlah_default')) - array_sum(array_column($hadiah, 'total_pemenang')) ?>
                        </div>
                        <div class="text-sm opacity-90">Sisa Kuota</div>
                    </div>
                </div>
            </div>
        <?php endif; ?>
    </main>

    <!-- Bulk Delete Floating Bar -->
    <div id="hadiah-bulk-bar" class="bulk-delete-bar" role="region" aria-live="polite">
        <div class="flex items-center gap-3">
            <i class="fas fa-exclamation-triangle text-white text-xl"></i>
            <div>
                <div class="text-white text-sm"><span id="hadiah-bulk-count">0</span> hadiah dipilih</div>
                <div class="text-xs text-white/90">Tindakan: Hapus permanen</div>
            </div>
        </div>
        <div class="flex items-center ml-4 gap-2">
            <button id="hadiah-bulk-delete-btn" onclick="confirmBulkDeleteHadiah()" class="px-3 py-1 bg-white text-red-600 rounded-md hover:bg-red-50">
                <i class="fas fa-trash mr-2"></i>Hapus Terpilih
            </button>
            <button onclick="deselectAllHadiah()" class="px-3 py-1 bg-white/20 text-white rounded-md hover:bg-white/30">Batal</button>
        </div>
    </div>

    <!-- Upload Image Modal -->
    <div id="uploadGambarModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full hidden z-50">
        <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-lg bg-white">
            <div class="mt-3">
                <h3 class="text-lg font-medium text-gray-900 mb-4">Upload Gambar Hadiah</h3>
                <form id="uploadGambarForm" enctype="multipart/form-data">
                    <?= csrf_field() ?>
                    <input type="hidden" id="hadiah_id_gambar" name="hadiah_id">
                    <div class="mb-4">
                        <input type="file" name="gambar" accept="image/*" required
                            class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100">
                        <p class="mt-2 text-xs text-gray-500">Max 2MB. Format: JPG, PNG</p>
                    </div>
                    <div class="flex justify-end space-x-2">
                        <button type="button" onclick="closeUploadModal('uploadGambarModal')"
                            class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">
                            Batal
                        </button>
                        <button type="submit"
                            class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                            <i class="fas fa-upload mr-2"></i>Upload
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <!-- Upload Background Modal -->
    <div id="uploadBgModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full hidden z-50">
        <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-lg bg-white">
            <div class="mt-3">
                <h3 class="text-lg font-medium text-gray-900 mb-4">Upload Background Undian</h3>
                <form id="uploadBgForm" enctype="multipart/form-data">
                    <?= csrf_field() ?>
                    <input type="hidden" id="hadiah_id_bg" name="hadiah_id">
                    <div class="mb-4">
                        <input type="file" name="background" accept="image/*" required
                            class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100">
                        <p class="mt-2 text-xs text-gray-500">Max 5MB. Resolusi rekomendasi: 1920x1080</p>
                    </div>
                    <div class="flex justify-end space-x-2">
                        <button type="button" onclick="closeUploadModal('uploadBgModal')"
                            class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">
                            Batal
                        </button>
                        <button type="submit"
                            class="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
                            <i class="fas fa-upload mr-2"></i>Upload
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
    <!-- Mobile Navbar -->
    <?= view('navbar/mobile', ['activePage' => $activePage ?? '']) ?>
    <script>
        const baseUrl = '<?= rtrim(base_url(), "/") ?>';

        function uploadGambar(id) {
            document.getElementById('hadiah_id_gambar').value = id;
            document.getElementById('uploadGambarModal').classList.remove('hidden');
        }

        function uploadBackground(id) {
            document.getElementById('hadiah_id_bg').value = id;
            document.getElementById('uploadBgModal').classList.remove('hidden');
        }

        function closeUploadModal(modalId) {
            document.getElementById(modalId).classList.add('hidden');
        }

        // HANDLE SINGLE DELETE (existing)
        function hapusHadiah(id, nama) {
            if (!confirm(`Apakah Anda yakin ingin menghapus hadiah \"${nama}\"?\n\nPeringatan: Hadiah yang sudah memiliki pemenang tidak dapat dihapus.`)) {
                return;
            }

            fetch(`${baseUrl}/hadiah/hapus/${id}`, {
                    method: 'DELETE',
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest',
                        'Content-Type': 'application/x-www-form-urlencoded',
                    },
                    body: `${document.querySelector('meta[name="csrf-name"]')?.getAttribute('content') || ''}=${document.querySelector('meta[name="csrf-hash"]')?.getAttribute('content') || ''}`
                })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        // remove card
                        const el = document.querySelector('.prize-card[data-id="' + id + '"]');
                        if (el) el.remove();
                    } else {
                        alert(data.message || 'Gagal menghapus hadiah');
                    }
                })
                .catch(error => {
                    console.error('Error:', error);
                    alert('Terjadi kesalahan');
                });
        }

        // Upload forms handlers (keep existing logic - reload on success)
        document.getElementById('uploadGambarForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const hadiahId = formData.get('hadiah_id');
            try {
                const response = await fetch(`${baseUrl}/hadiah/upload-gambar/${hadiahId}`, {
                    method: 'POST',
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest'
                    },
                    body: formData
                });
                const result = await response.json();
                if (result.success) location.reload();
                else alert(result.message || 'Gagal upload gambar');
            } catch (err) {
                console.error(err);
                alert('Terjadi kesalahan saat upload');
            }
        });

        document.getElementById('uploadBgForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const hadiahId = formData.get('hadiah_id');
            try {
                const response = await fetch(`${baseUrl}/hadiah/upload-bg/${hadiahId}`, {
                    method: 'POST',
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest'
                    },
                    body: formData
                });
                const result = await response.json();
                if (result.success) location.reload();
                else alert(result.message || 'Gagal upload background');
            } catch (err) {
                console.error(err);
                alert('Terjadi kesalahan saat upload');
            }
        });

        /* ----------------------------
            BULK DELETE - JS Functions
           ---------------------------- */
        function qs(sel, root = document) {
            return (root || document).querySelector(sel);
        }

        function qsa(sel, root = document) {
            return Array.from((root || document).querySelectorAll(sel));
        }

        function updateHadiahSelectedCount() {
            const checked = qsa('.hadiah-row-checkbox').filter(cb => cb.checked);
            const count = checked.length;
            const bulkBar = qs('#hadiah-bulk-bar');
            const countEl = qs('#hadiah-bulk-count');
            if (countEl) countEl.textContent = count;
            if (bulkBar) {
                if (count > 0) bulkBar.classList.add('active');
                else bulkBar.classList.remove('active');
            }

            // update master checkbox (only considering visible cards)
            const visibleCards = qsa('#hadiah-grid .prize-card').filter(card => card.style.display !== 'none');
            const visibleCbs = visibleCards.map(c => c.querySelector('.hadiah-row-checkbox')).filter(Boolean);
            const master = qs('#hadiah-select-all');
            if (visibleCbs.length === 0) {
                if (master) master.checked = false;
            } else {
                const allChecked = visibleCbs.every(cb => cb.checked);
                if (master) master.checked = allChecked;
            }
        }

        function toggleSelectAllHadiah() {
            const master = qs('#hadiah-select-all');
            if (!master) return;
            const check = master.checked;
            const cards = qsa('#hadiah-grid .prize-card');
            cards.forEach(card => {
                if (card.style.display === 'none') return;
                const cb = card.querySelector('.hadiah-row-checkbox');
                if (cb) cb.checked = check;
            });
            updateHadiahSelectedCount();
        }

        function deselectAllHadiah() {
            qsa('.hadiah-row-checkbox').forEach(cb => cb.checked = false);
            updateHadiahSelectedCount();
        }

        async function confirmBulkDeleteHadiah() {
            const checked = qsa('.hadiah-row-checkbox').filter(cb => cb.checked);
            if (!checked.length) return alert('Tidak ada hadiah yang dipilih');
            if (!confirm('Hapus ' + checked.length + ' hadiah terpilih? Tindakan ini permanen.')) return;

            const form = new FormData();
            checked.forEach(cb => form.append('ids[]', cb.value));

            // append CSRF if meta present
            const csrfName = qs('meta[name="csrf-name"]')?.getAttribute('content');
            const csrfHash = qs('meta[name="csrf-hash"]')?.getAttribute('content');
            if (csrfName && csrfHash) form.append(csrfName, csrfHash);

            try {
                const res = await fetch(`${baseUrl}/hadiah/bulk-delete`, {
                    method: 'POST',
                    body: form,
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest'
                    }
                });
                const j = await res.json();
                if (j && j.success) {
                    // remove each card from DOM
                    checked.forEach(cb => {
                        const card = cb.closest('.prize-card');
                        if (card) card.remove();
                    });
                    updateHadiahSelectedCount();
                    alert(j.message || 'Berhasil menghapus hadiah terpilih');
                } else {
                    // If server returns list of failed / partial information, show it
                    if (j && j.failed && Array.isArray(j.failed) && j.failed.length) {
                        const names = j.failed.map(f => f.nama || f.id).join(', ');
                        alert((j.message || 'Beberapa hadiah gagal dihapus: ') + names);
                        // remove successful ones if server returned that info
                        if (j.deleted_ids && Array.isArray(j.deleted_ids)) {
                            j.deleted_ids.forEach(id => {
                                const el = qs('.prize-card[data-id="' + id + '"]');
                                if (el) el.remove();
                            });
                        }
                        updateHadiahSelectedCount();
                    } else {
                        alert(j.message || 'Gagal menghapus hadiah');
                    }
                }
            } catch (err) {
                console.error(err);
                alert('Terjadi kesalahan saat menghapus hadiah');
            }
        }

        // Close modals when clicking outside
        window.onclick = function(event) {
            const modals = ['uploadGambarModal', 'uploadBgModal'];
            modals.forEach(modalId => {
                const modal = document.getElementById(modalId);
                if (event.target == modal) {
                    closeUploadModal(modalId);
                }
            });
        }

        // init: make sure counts correct if any boxes pre-checked
        document.addEventListener('DOMContentLoaded', function() {
            updateHadiahSelectedCount();
        });
    </script>
</body>

</html>