
<!-- location view/dashboard/index.php -->

<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= esc($title) ?> - Arumi Forge Studios</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.4/gsap.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/howler/2.2.4/howler.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
    <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
    <style>
        [x-cloak] {
            display: none !important
        }
    </style>

    <style>
        body {
            font-family: 'Inter', sans-serif;
        }

        .stat-card {
            background: linear-gradient(135deg, var(--tw-gradient-from) 0%, var(--tw-gradient-to) 100%);
        }

        .glass-card {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
        }
    </style>
</head>

<body class="bg-gray-50">
    <!-- Navbar -->
    <?= view('navbar/navbar', ['activePage' => $activePage ?? '']) ?>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <!-- Welcome Section -->
        <div class="mb-8">
            <h1 class="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p class="mt-1 text-gray-600">Selamat datang di Sistem Undian ArumiFroge</p>
        </div>

        <!-- Statistics Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <!-- Total Peserta -->
            <div class="stat-card rounded-xl shadow-lg p-6 text-white" style="--tw-gradient-from: #6366f1; --tw-gradient-to: #8b5cf6;">
                <div class="flex items-center justify-between">
                    <div>
                        <p class="text-white/80 text-sm font-medium">Total Peserta</p>
                        <p class="text-3xl font-bold mt-2"><?= number_format($statistik['total_peserta']) ?></p>
                        <p class="text-white/60 text-xs mt-1"><?= $statistik['peserta_aktif'] ?> aktif</p>
                    </div>
                    <div class="bg-white/20 p-3 rounded-lg">
                        <i class="fas fa-users text-2xl"></i>
                    </div>
                </div>
            </div>

            <!-- Total Hadiah -->
            <div class="stat-card rounded-xl shadow-lg p-6 text-white" style="--tw-gradient-from: #ec4899; --tw-gradient-to: #f43f5e;">
                <div class="flex items-center justify-between">
                    <div>
                        <p class="text-white/80 text-sm font-medium">Total Hadiah</p>
                        <p class="text-3xl font-bold mt-2"><?= number_format($statistik['total_hadiah']) ?></p>
                        <p class="text-white/60 text-xs mt-1">Kuota: <?= $statistik['total_kuota'] ?></p>
                    </div>
                    <div class="bg-white/20 p-3 rounded-lg">
                        <i class="fas fa-gift text-2xl"></i>
                    </div>
                </div>
            </div>

            <!-- Sudah Diundi -->
            <div class="stat-card rounded-xl shadow-lg p-6 text-white" style="--tw-gradient-from: #10b981; --tw-gradient-to: #059669;">
                <div class="flex items-center justify-between">
                    <div>
                        <p class="text-white/80 text-sm font-medium">Sudah Diundi</p>
                        <p class="text-3xl font-bold mt-2"><?= number_format($statistik['sudah_diundi']) ?></p>
                        <p class="text-white/60 text-xs mt-1">Sisa: <?= $statistik['sisa_kuota'] ?></p>
                    </div>
                    <div class="bg-white/20 p-3 rounded-lg">
                        <i class="fas fa-trophy text-2xl"></i>
                    </div>
                </div>
            </div>

            <!-- Ronde Aktif -->
            <div class="stat-card rounded-xl shadow-lg p-6 text-white" style="--tw-gradient-from: #f59e0b; --tw-gradient-to: #ea580c;">
                <div class="flex items-center justify-between">
                    <div>
                        <p class="text-white/80 text-sm font-medium">Ronde Aktif</p>
                        <p class="text-3xl font-bold mt-2"><?= number_format($statistik['ronde_aktif']) ?></p>
                        <p class="text-white/60 text-xs mt-1">Preselected: <?= $statistik['preselected_aktif'] ?></p>
                    </div>
                    <div class="bg-white/20 p-3 rounded-lg">
                        <i class="fas fa-sync text-2xl"></i>
                    </div>
                </div>
            </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <!-- Left Column - Hadiah List -->
            <?php
            // hadiah-status-view.php
            // View untuk menampilkan daftar hadiah dengan background image blur, overlay, dan gambar hadiah "pop-out" tanpa latar putih.
            // Pastikan TailwindCSS yang kamu pakai sudah mendukung backdrop-filter (backdrop-blur) dan utilities modern.
            // Cara pakai: panggil view ini dari controller dengan variabel $hadiah_list (array) dan $pemenang_terbaru.
            ?>

            <div class="lg:col-span-2 space-y-6">
                <!-- Hadiah Status -->
                <div class="bg-white rounded-2xl shadow-xl p-6">
                    <div class="flex items-center justify-between mb-6">
                        <h2 class="text-xl font-semibold text-gray-800">Status Hadiah</h2>
                        <a href="<?= base_url('hadiah') ?>" class="text-indigo-600 hover:text-indigo-700 text-sm font-medium">
                            Lihat Semua <i class="fas fa-arrow-right ml-1"></i>
                        </a>
                    </div>

                    <div class="space-y-5">
                        <?php foreach ($hadiah_list as $hadiah): ?>
                            <div class="group relative rounded-xl overflow-hidden border border-gray-100 hover:shadow-2xl transition-shadow duration-300">

                                <!-- Background image (full card) - perbaikan -->
                                <?php if (!empty($hadiah['bg_image_url'])): ?>
                                    <!-- background image (di bawah) -->
                                    <div class="absolute inset-0">
                                        <img
                                            src="<?= esc($hadiah['bg_image_url']) ?>"
                                            alt="Background <?= esc($hadiah['nama']) ?>"
                                            class="w-full h-full object-cover object-center block"
                                            loading="lazy"
                                            decoding="async"
                                            style="min-height: 120px;">
                                    </div>

                                    <!-- overlay gelap ringan + blur (LETakkan di atas gambar tapi di bawah konten) -->
                                    <div class="absolute inset-0"
                                        style="background: linear-gradient(rgba(0,0,0,0.08), rgba(0,0,0,0.26)); -webkit-backdrop-filter: blur(2px); backdrop-filter: blur(2px);">
                                    </div>
                                <?php else: ?>
                                    <div class="absolute inset-0 bg-gradient-to-br from-indigo-100 to-purple-100"></div>
                                <?php endif; ?>

                                <div class="relative p-5 md:p-6 flex items-center md:items-start md:gap-6">
                                    <div class="relative w-28 h-28 md:w-32 md:h-32 rounded-xl overflow-hidden shadow-xl mx-auto">
                                        <img src="<?= esc($hadiah['gambar_url']) ?>"
                                            alt="<?= esc($hadiah['nama']) ?>"
                                            class="w-full h-full object-cover object-center block">

                                        <!-- Ikon floating di bawah gambar -->
                                        <div class="absolute left-1/2 transform -translate-x-1/2 -bottom-3 flex space-x-2">
                                            <button
                                                type="button"
                                                class="open-image-btn bg-black/70 hover:bg-black/90 text-white p-2 rounded-full shadow-lg transition-colors"
                                                data-src="<?= esc($hadiah['gambar_url'] ?? '') ?>"
                                                data-title="<?= esc($hadiah['nama'] ?? '') ?>"
                                                aria-label="Lihat gambar hadiah"
                                                title="Lihat gambar hadiah">
                                                <i class="fas fa-image"></i>
                                            </button>

                                            <script>
                                                document.addEventListener('click', function(e) {
                                                    const btn = e.target.closest('.open-image-btn');
                                                    if (!btn) return;
                                                    const src = btn.dataset.src || '';
                                                    const title = btn.dataset.title || '';
                                                    window.dispatchEvent(new CustomEvent('open-image-modal', {
                                                        detail: {
                                                            src,
                                                            title
                                                        }
                                                    }));
                                                });
                                            </script>


                                            <?php if (!empty($hadiah['bg_image_url'])): ?>
                                                <button
                                                    type="button"
                                                    aria-label="Lihat background"
                                                    onclick='window.dispatchEvent(new CustomEvent("open-image-modal", { detail: { src: <?= json_encode($hadiah['bg_image_url']) ?>, title: <?= json_encode("Background {$hadiah['nama']}") ?> } }))'
                                                    class="bg-black/70 hover:bg-black/90 text-white p-2 rounded-full shadow-lg transition-colors"
                                                    title="Lihat background">
                                                    <i class="fas fa-photo-video"></i>
                                                </button>
                                            <?php endif; ?>

                                        </div>
                                    </div>

                                    <!-- end foreach item -->




                                    <!-- Info -->
                                    <div class="flex-1 text-left">
                                        <div class="flex items-center justify-between gap-4">
                                            <div>
                                                <h3 class="text-lg md:text-xl font-semibold text-white drop-shadow-md"><?= esc($hadiah['nama']) ?></h3>
                                                <p class="text-sm text-white/90 mt-1 drop-shadow-sm">Kuota: <span class="font-medium"><?= esc($hadiah['jumlah_default']) ?></span></p>
                                            </div>

                                            <div class="text-right">
                                                <div class="text-2xl md:text-3xl font-bold text-white drop-shadow-md"><?= $hadiah['total_pemenang'] ?? 0 ?></div>
                                                <div class="text-xs text-white/80">Terpilih</div>
                                            </div>
                                        </div>

                                        <!-- Progress bar -->
                                        <?php
                                        $percentage = ($hadiah['jumlah_default'] > 0) ? ((($hadiah['total_pemenang'] ?? 0) / $hadiah['jumlah_default']) * 100) : 0;
                                        $pct = min(max(round($percentage, 2), 0), 100);
                                        ?>
                                        <div class="mt-4">
                                            <div class="w-full bg-white/20 rounded-full h-2">
                                                <div class="h-2 rounded-full" style="width: <?= $pct ?>%; background: linear-gradient(90deg, #6366f1, #7c3aed);"></div>
                                            </div>
                                            <div class="mt-2 text-xs text-white/80"><?= $pct ?>% terpakai</div>
                                        </div>

                                    </div>
                                </div>
                            </div>
                        <?php endforeach; ?>
                    </div>
                </div>

                <!-- Pemenang Terbaru -->
                <div class="bg-white rounded-2xl shadow-xl p-6">
                    <div class="flex items-center justify-between mb-4">
                        <h2 class="text-lg font-semibold text-gray-800">Pemenang Terbaru</h2>
                        <a href="<?= base_url('pemenang') ?>" class="text-indigo-600 hover:text-indigo-700 text-sm font-medium">Lihat Semua <i class="fas fa-arrow-right ml-1"></i></a>
                    </div>

                    <?php if (empty($pemenang_terbaru)): ?>
                        <div class="text-center py-8 text-gray-500">
                            <i class="fas fa-trophy text-4xl mb-3"></i>
                            <p>Belum ada pemenang</p>
                        </div>
                    <?php else: ?>
                        <div class="overflow-x-auto">
                            <table class="w-full table-auto">
                                <thead>
                                    <tr class="text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        <th class="pb-3">Peserta</th>
                                        <th class="pb-3">Hadiah</th>
                                        <th class="pb-3">Ronde</th>
                                        <th class="pb-3">Waktu</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-gray-200">
                                    <?php foreach ($pemenang_terbaru as $pemenang): ?>
                                        <tr class="hover:bg-gray-50">
                                            <td class="py-3">
                                                <div class="font-medium text-gray-900"><?= esc($pemenang['peserta_nama']) ?></div>
                                                <div class="text-xs text-gray-500"><?= esc($pemenang['kontak']) ?></div>
                                            </td>
                                            <td class="py-3">
                                                <span class="px-2 py-1 text-xs font-medium bg-indigo-100 text-indigo-700 rounded-full"><?= esc($pemenang['hadiah_nama']) ?></span>
                                            </td>
                                            <td class="py-3 text-sm text-gray-600"><?= esc($pemenang['ronde_nama'] ?? '-') ?></td>
                                            <td class="py-3 text-xs text-gray-500"><?= date('d/m H:i', strtotime($pemenang['created_at'])) ?></td>
                                        </tr>
                                    <?php endforeach; ?>
                                </tbody>
                            </table>
                        </div>
                    <?php endif; ?>
                </div>
            </div>

            <!-- Catatan integrasi:
- Pastikan Tailwind punya utilities backdrop-blur (Tailwind v2.2+ atau plugin backdrop-filter). Jika belum ada, tambahkan plugin atau update.
- Jika ingin efek hover zoom pada background, tambahkan class group-hover:scale-105 pada img background (ingat akan mempengaruhi perf).
- Untuk performa, pertimbangkan menyajikan versi webp/size-reduced dari gambar di kolom bg_image_url dan gambar_url.
- Jika background terlalu gelap/terang, sesuaikan opacity overlay (bg-black/30) atau ubah ke gradient (bg-gradient-to-b ...).
-->


            <!-- Right Column -->
            <div class="space-y-6">
                <!-- Quick Actions -->
                <div class="bg-white rounded-xl shadow-md p-6">
                    <h2 class="text-lg font-semibold text-gray-800 mb-4">Aksi Cepat</h2>
                    <div class="space-y-2">
                        <a href="<?= base_url('undian') ?>" class="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 px-4 rounded-lg hover:from-green-600 hover:to-emerald-700 flex items-center justify-center font-medium">
                            <i class="fas fa-play mr-2"></i> Mulai Undian
                        </a>
                        <a href="<?= base_url('peserta/tambah') ?>" class="w-full bg-white border border-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-50 flex items-center justify-center">
                            <i class="fas fa-user-plus mr-2"></i> Tambah Peserta
                        </a>
                        <a href="<?= base_url('hadiah/tambah') ?>" class="w-full bg-white border border-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-50 flex items-center justify-center">
                            <i class="fas fa-gift mr-2"></i> Tambah Hadiah
                        </a>
                        <a href="<?= base_url('pra-pemenang') ?>" class="w-full bg-white border border-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-50 flex items-center justify-center">
                            <i class="fas fa-star mr-2"></i> Atur Preselected
                        </a>
                    </div>
                </div>

                <!-- Active Rounds -->
                <div class="bg-white rounded-xl shadow-md p-6">
                    <h2 class="text-lg font-semibold text-gray-800 mb-4">Ronde Aktif</h2>
                    <?php if (empty($ronde_aktif)): ?>
                        <div class="text-center py-4 text-gray-500">
                            <i class="fas fa-clock text-3xl mb-2"></i>
                            <p class="text-sm">Tidak ada ronde aktif</p>
                            <a href="<?= base_url('ronde') ?>" class="text-indigo-600 hover:text-indigo-700 text-sm mt-2 inline-block">
                                Kelola Ronde
                            </a>
                        </div>
                    <?php else: ?>
                        <div class="space-y-2">
                            <?php foreach ($ronde_aktif as $ronde): ?>
                                <div class="p-3 bg-green-50 border border-green-200 rounded-lg">
                                    <div class="flex items-center justify-between">
                                        <span class="font-medium text-green-800"><?= esc($ronde['nama']) ?></span>
                                        <span class="px-2 py-1 bg-green-600 text-white text-xs rounded-full">Aktif</span>
                                    </div>
                                    <?php if ($ronde['started_at']): ?>
                                        <p class="text-xs text-green-600 mt-1">
                                            Dimulai: <?= date('d/m H:i', strtotime($ronde['started_at'])) ?>
                                        </p>
                                    <?php endif; ?>
                                </div>
                            <?php endforeach; ?>
                        </div>
                    <?php endif; ?>
                </div>

                <!-- Recent Activity -->
                <div class="bg-white rounded-xl shadow-md p-6">
                    <h2 class="text-lg font-semibold text-gray-800 mb-4">Aktivitas Terbaru</h2>
                    <?php if (empty($audit_terbaru)): ?>
                        <p class="text-gray-500 text-sm">Belum ada aktivitas</p>
                    <?php else: ?>
                        <div class="space-y-3">
                            <?php foreach ($audit_terbaru as $audit): ?>
                                <div class="text-sm">
                                    <div class="flex items-start space-x-2">
                                        <?php
                                        $iconClass = 'fas fa-circle';
                                        $colorClass = 'text-gray-400';
                                        if (strpos($audit['aksi'], 'LOGIN') !== false) {
                                            $iconClass = 'fas fa-sign-in-alt';
                                            $colorClass = 'text-blue-500';
                                        } elseif (strpos($audit['aksi'], 'UNDIAN') !== false) {
                                            $iconClass = 'fas fa-dice';
                                            $colorClass = 'text-green-500';
                                        } elseif (strpos($audit['aksi'], 'HAPUS') !== false) {
                                            $iconClass = 'fas fa-trash';
                                            $colorClass = 'text-red-500';
                                        }
                                        ?>
                                        <i class="<?= $iconClass ?> <?= $colorClass ?> mt-1"></i>
                                        <div class="flex-1">
                                            <p class="text-gray-800">
                                                <span class="font-medium"><?= esc($audit['admin_nama'] ?? 'System') ?></span>
                                                <span class="text-gray-600"><?= esc($audit['aksi']) ?></span>
                                            </p>
                                            <p class="text-xs text-gray-500"><?= date('d/m H:i', strtotime($audit['created_at'])) ?></p>
                                        </div>
                                    </div>
                                </div>
                            <?php endforeach; ?>
                        </div>
                    <?php endif; ?>
                </div>
            </div>
        </div>
    </main>
    <!-- GLOBAL IMAGE MODAL - paste ONCE before closing </body> -->
    <div x-data="{ open:false, src:'', title:'' }"
        @open-image-modal.window="src = $event?.detail?.src || ''; title = $event?.detail?.title || ''; open = !!src"
        @keydown.escape.window="open = false"
        x-cloak>

        <!-- overlay -->
        <div x-show="open"
            x-transition.opacity
            class="fixed inset-0 z-50 flex items-center justify-center p-4"
            style="background: rgba(0,0,0,0.6);">
            <!-- kotak modal (kotak rapi, seragam) -->
            <div x-show="open"
                x-transition.scale.origin.center
                @click.stop
                class="bg-white rounded-md shadow-xl max-w-4xl w-full overflow-hidden">

                <!-- header -->
                <div class="flex items-center justify-between px-4 py-3 border-b">
                    <div class="text-sm font-medium text-gray-700" x-text="title || 'Preview'"></div>
                    <button @click="open = false" class="text-gray-500 hover:text-gray-800 px-2 py-1" aria-label="Close modal">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <!-- content -->
                <div class="p-4 bg-gray-50 flex justify-center">
                    <img :src="src" alt="" class="max-h-[70vh] object-contain w-full">
                </div>
            </div>
        </div>
    </div>

   <!-- Mobile Navbar -->
    <?= view('navbar/mobile', ['activePage' => $activePage ?? '']) ?>
</body>

</html>