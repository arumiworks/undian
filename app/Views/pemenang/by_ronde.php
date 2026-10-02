
<!-- location view/pemenang/by_ronde.php -->

<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= esc($title) ?> - Sistem Undian Rucika</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
    <style>
        body { font-family: 'Inter', sans-serif; }
        
        .ronde-header {
            background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
            position: relative;
            overflow: hidden;
        }
        
        .ronde-header::after {
            content: '';
            position: absolute;
            top: 0;
            right: -200px;
            width: 400px;
            height: 400px;
            background: rgba(255,255,255,0.1);
            border-radius: 50%;
            animation: float 6s ease-in-out infinite;
        }
        
        @keyframes float {
            0%, 100% { transform: translateY(0) rotate(0deg); }
            50% { transform: translateY(-30px) rotate(180deg); }
        }
        
        .timeline-container {
            position: relative;
        }
        
        .timeline-line {
            position: absolute;
            left: 50%;
            top: 0;
            bottom: 0;
            width: 2px;
            background: linear-gradient(to bottom, #f093fb, #f5576c);
            transform: translateX(-50%);
        }
        
        .timeline-item {
            position: relative;
            padding: 20px 0;
        }
        
        .timeline-dot {
            position: absolute;
            left: 50%;
            top: 30px;
            width: 20px;
            height: 20px;
            background: white;
            border: 3px solid #f5576c;
            border-radius: 50%;
            transform: translateX(-50%);
            z-index: 10;
        }
        
        .timeline-content {
            width: 45%;
            background: white;
            padding: 20px;
            border-radius: 12px;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }
        
        .timeline-item:nth-child(odd) .timeline-content {
            margin-left: auto;
        }
        
        .timeline-item:nth-child(even) .timeline-content {
            margin-right: auto;
        }
        
        @media (max-width: 768px) {
            .timeline-line {
                left: 20px;
            }
            
            .timeline-dot {
                left: 20px;
            }
            
            .timeline-content {
                width: calc(100% - 60px);
                margin-left: 60px !important;
            }
        }
        
        .badge-hadiah {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 9999px;
            font-size: 0.75rem;
            font-weight: 500;
            background: linear-gradient(135deg, var(--color-from), var(--color-to));
            color: white;
        }
    </style>
</head>
<body class="bg-gray-50">
    <!-- Navbar -->
    <?= view('navbar/navbar', ['activePage' => $activePage ?? '']) ?>
    
    <!-- Main Content -->
    <main>
        <!-- Ronde Header -->
        <div class="ronde-header text-white py-16 px-4 relative">
            <div class="max-w-7xl mx-auto relative z-10">
                <div class="text-center">
                    <h1 class="text-4xl md:text-5xl font-bold mb-4 flex items-center justify-center">
                        <i class="fas fa-sync-alt mr-4 animate-spin" style="animation-duration: 3s;"></i>
                        <?= esc($ronde['nama']) ?>
                    </h1>
                    
                    <!-- Ronde Status -->
                    <div class="inline-flex items-center space-x-4 bg-white/20 backdrop-blur-md rounded-full px-6 py-3">
                        <?php if($ronde['status'] == 'open'): ?>
                        <span class="flex items-center">
                            <span class="w-3 h-3 bg-green-400 rounded-full animate-pulse mr-2"></span>
                            <span class="font-medium">Aktif</span>
                        </span>
                        <?php elseif($ronde['status'] == 'closed'): ?>
                        <span class="flex items-center">
                            <span class="w-3 h-3 bg-red-400 rounded-full mr-2"></span>
                            <span class="font-medium">Selesai</span>
                        </span>
                        <?php else: ?>
                        <span class="flex items-center">
                            <span class="w-3 h-3 bg-gray-400 rounded-full mr-2"></span>
                            <span class="font-medium">Draft</span>
                        </span>
                        <?php endif; ?>
                        
                        <span class="text-white/80">|</span>
                        <span>Urutan: #<?= $ronde['urutan'] ?></span>
                    </div>
                </div>
                
                <!-- Stats Cards -->
                <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8">
                    <div class="bg-white/20 backdrop-blur-md rounded-xl p-4 text-center">
                        <i class="fas fa-trophy text-3xl mb-2"></i>
                        <p class="text-4xl font-bold"><?= $total ?></p>
                        <p class="text-sm text-white/80">Total Pemenang</p>
                    </div>
                    
                    <?php
                    // Group by hadiah
                    $hadiahCount = [];
                    foreach($pemenang as $p) {
                        if(!isset($hadiahCount[$p['hadiah_nama']])) {
                            $hadiahCount[$p['hadiah_nama']] = 0;
                        }
                        $hadiahCount[$p['hadiah_nama']]++;
                    }
                    $uniqueHadiah = count($hadiahCount);
                    ?>
                    
                    <div class="bg-white/20 backdrop-blur-md rounded-xl p-4 text-center">
                        <i class="fas fa-gift text-3xl mb-2"></i>
                        <p class="text-4xl font-bold"><?= $uniqueHadiah ?></p>
                        <p class="text-sm text-white/80">Jenis Hadiah</p>
                    </div>
                    
                    <div class="bg-white/20 backdrop-blur-md rounded-xl p-4 text-center">
                        <i class="fas fa-calendar text-3xl mb-2"></i>
                        <p class="text-xl font-bold">
                            <?= $ronde['started_at'] ? date('d/m/Y', strtotime($ronde['started_at'])) : '-' ?>
                        </p>
                        <p class="text-sm text-white/80">Tanggal Mulai</p>
                    </div>
                    
                    <div class="bg-white/20 backdrop-blur-md rounded-xl p-4 text-center">
                        <i class="fas fa-clock text-3xl mb-2"></i>
                        <p class="text-xl font-bold">
                            <?= $ronde['ended_at'] ? date('d/m/Y', strtotime($ronde['ended_at'])) : 'Ongoing' ?>
                        </p>
                        <p class="text-sm text-white/80">Tanggal Selesai</p>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Content -->
        <div class="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            <!-- Hadiah Distribution -->
            <?php if(!empty($hadiahCount)): ?>
            <div class="mb-8 bg-white rounded-xl shadow-md p-6">
                <h2 class="text-xl font-semibold text-gray-800 mb-4">
                    <i class="fas fa-chart-pie mr-2"></i>Distribusi Hadiah
                </h2>
                <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    <?php 
                    $colors = [
                        ['from' => '#6366f1', 'to' => '#8b5cf6'],
                        ['from' => '#ec4899', 'to' => '#f43f5e'],
                        ['from' => '#10b981', 'to' => '#059669'],
                        ['from' => '#f59e0b', 'to' => '#ea580c'],
                        ['from' => '#3b82f6', 'to' => '#2563eb'],
                        ['from' => '#f97316', 'to' => '#dc2626'],
                    ];
                    $colorIndex = 0;
                    ?>
                    <?php foreach($hadiahCount as $hadiah => $count): ?>
                    <?php $color = $colors[$colorIndex % count($colors)]; $colorIndex++; ?>
                    <div class="bg-gray-50 rounded-lg p-4">
                        <div class="flex items-center justify-between mb-2">
                            <span class="badge-hadiah" style="--color-from: <?= $color['from'] ?>; --color-to: <?= $color['to'] ?>;">
                                <?= esc($hadiah) ?>
                            </span>
                        </div>
                        <p class="text-2xl font-bold text-gray-800"><?= $count ?></p>
                        <p class="text-xs text-gray-500">pemenang</p>
                    </div>
                    <?php endforeach; ?>
                </div>
            </div>
            <?php endif; ?>
            
            <!-- Action Buttons -->
            <div class="mb-6 flex justify-between items-center">
                <h2 class="text-2xl font-bold text-gray-800">Timeline Pemenang</h2>
                <a href="<?= base_url('pemenang/export-csv?ronde=' . $ronde['id']) ?>" 
                   class="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
                    <i class="fas fa-file-csv mr-2"></i>Export CSV
                </a>
            </div>
            
            <?php if(empty($pemenang)): ?>
            <div class="bg-white rounded-xl shadow-md p-12 text-center">
                <i class="fas fa-hourglass-half text-gray-300 text-6xl mb-4"></i>
                <p class="text-gray-500 text-lg">Belum ada pemenang di ronde ini</p>
                <?php if($ronde['status'] == 'open'): ?>
                <a href="<?= base_url('undian') ?>" class="mt-4 inline-block bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700">
                    <i class="fas fa-play mr-2"></i>Mulai Undian
                </a>
                <?php endif; ?>
            </div>
            <?php else: ?>
            
            <!-- Timeline View -->
            <div class="timeline-container relative">
                <div class="timeline-line hidden md:block"></div>
                
                <?php 
                // Group by time
                $groupedByTime = [];
                foreach($pemenang as $p) {
                    $timeKey = date('H:i', strtotime($p['created_at']));
                    if(!isset($groupedByTime[$timeKey])) {
                        $groupedByTime[$timeKey] = [];
                    }
                    $groupedByTime[$timeKey][] = $p;
                }
                ?>
                
                <?php $itemIndex = 0; ?>
                <?php foreach($groupedByTime as $time => $group): ?>
                <div class="timeline-item">
                    <div class="timeline-dot"></div>
                    <div class="timeline-content">
                        <div class="flex items-center justify-between mb-3">
                            <span class="text-lg font-semibold text-gray-800">
                                <i class="fas fa-clock mr-2"></i><?= $time ?>
                            </span>
                            <span class="text-sm text-gray-500">
                                <?= count($group) ?> pemenang
                            </span>
                        </div>
                        
                        <div class="space-y-3">
                            <?php foreach($group as $p): ?>
                            <div class="bg-gray-50 rounded-lg p-3 hover:bg-gray-100 transition-colors">
                                <div class="flex items-center justify-between">
                                    <div>
                                        <div class="font-medium text-gray-800">
                                            <?= esc($p['peserta_nama']) ?>
                                            <?php if($p['is_preselected']): ?>
                                            <span class="ml-1 text-purple-600 text-xs" title="Preselected">
                                                <i class="fas fa-star"></i>
                                            </span>
                                            <?php endif; ?>
                                        </div>
                                        <div class="text-xs text-gray-500 mt-1">
                                            <?= esc($p['kontak'] ?? 'No contact') ?>
                                        </div>
                                    </div>
                                    <div class="text-right">
                                        <span class="inline-block px-3 py-1 text-xs font-medium bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-full">
                                            <?= esc($p['hadiah_nama']) ?>
                                        </span>
                                        <div class="text-xs text-gray-500 mt-1">
                                            Token: <code><?= esc($p['display_token']) ?></code>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="mt-2 flex space-x-3 text-xs">
                                    <button onclick="verifikasiPemenang(<?= $p['id'] ?>)" 
                                            class="text-blue-600 hover:text-blue-700">
                                        <i class="fas fa-check-circle mr-1"></i>Verifikasi
                                    </button>
                                    <button onclick="batalkanPemenang(<?= $p['id'] ?>, '<?= esc($p['peserta_nama']) ?>')" 
                                            class="text-red-600 hover:text-red-700">
                                        <i class="fas fa-times-circle mr-1"></i>Batalkan
                                    </button>
                                </div>
                            </div>
                            <?php endforeach; ?>
                        </div>
                    </div>
                </div>
                <?php $itemIndex++; ?>
                <?php endforeach; ?>
            </div>
            
            <!-- Summary -->
            <div class="mt-12 bg-gradient-to-r from-pink-50 to-red-50 rounded-xl p-6">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">Ringkasan Ronde</h3>
                <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div class="bg-white rounded-lg p-4">
                        <p class="text-sm text-gray-600">Total Pemenang</p>
                        <p class="text-2xl font-bold text-gray-800"><?= $total ?></p>
                    </div>
                    <div class="bg-white rounded-lg p-4">
                        <p class="text-sm text-gray-600">Jenis Hadiah</p>
                        <p class="text-2xl font-bold text-gray-800"><?= $uniqueHadiah ?></p>
                    </div>
                    <div class="bg-white rounded-lg p-4">
                        <p class="text-sm text-gray-600">Preselected</p>
                        <p class="text-2xl font-bold text-purple-600">
                            <?= count(array_filter($pemenang, function($p) { return $p['is_preselected']; })) ?>
                        </p>
                    </div>
                    <div class="bg-white rounded-lg p-4">
                        <p class="text-sm text-gray-600">Random</p>
                        <p class="text-2xl font-bold text-blue-600">
                            <?= count(array_filter($pemenang, function($p) { return !$p['is_preselected']; })) ?>
                        </p>
                    </div>
                    <div class="bg-white rounded-lg p-4">
                        <p class="text-sm text-gray-600">Durasi</p>
                        <p class="text-xl font-bold text-gray-800">
                            <?php 
                            if($ronde['started_at'] && $ronde['ended_at']) {
                                $start = new DateTime($ronde['started_at']);
                                $end = new DateTime($ronde['ended_at']);
                                $interval = $start->diff($end);
                                echo $interval->format('%h jam %i menit');
                            } else {
                                echo 'Ongoing';
                            }
                            ?>
                        </p>
                    </div>
                </div>
            </div>
            <?php endif; ?>
        </div>
    </main>
    
    <!-- Verification Modal -->
    <div id="verificationModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full hidden z-50">
        <div class="relative top-20 mx-auto p-5 border w-11/12 max-w-2xl shadow-lg rounded-lg bg-white">
            <div class="mt-3">
                <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">
                    <i class="fas fa-check-circle text-blue-600 mr-2"></i>Verifikasi Pemenang
                </h3>
                <div id="verificationContent" class="space-y-3">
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

    <script>
        function batalkanPemenang(id, nama) {
            if (!confirm(`Apakah Anda yakin ingin membatalkan kemenangan "${nama}"?\n\nTindakan ini akan menandai pemenang sebagai dibatalkan.`)) {
                return;
            }
            
            const alasan = prompt('Alasan pembatalan (opsional):');
            
            fetch(`<?= base_url('pemenang/batalkan') ?>/${id}`, {
                method: 'POST',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: `<?= csrf_token() ?>=<?= csrf_hash() ?>&alasan=${encodeURIComponent(alasan || '')}`
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    alert('Pemenang berhasil dibatalkan');
                    location.reload();
                } else {
                    alert(data.message || 'Gagal membatalkan pemenang');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                alert('Terjadi kesalahan');
            });
        }
        
        function verifikasiPemenang(id) {
            fetch(`<?= base_url('pemenang/verifikasi') ?>/${id}`, {
                headers: {
                    'X-Requested-With': 'XMLHttpRequest'
                }
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    showVerificationDetails(data);
                } else {
                    alert(data.message || 'Gagal memuat data verifikasi');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                alert('Terjadi kesalahan');
            });
        }
        
        function showVerificationDetails(data) {
            const content = document.getElementById('verificationContent');
            const d = data.data;
            const v = data.verifikasi;
            
            let html = `
                <div class="bg-gray-50 rounded-lg p-4">
                    <h4 class="font-semibold text-gray-800 mb-2">Informasi Pemenang</h4>
                    <dl class="grid grid-cols-2 gap-2 text-sm">
                        <dt class="text-gray-600">Nama:</dt>
                        <dd class="font-medium">${d.peserta_nama}</dd>
                        <dt class="text-gray-600">Hadiah:</dt>
                        <dd class="font-medium">${d.hadiah_nama}</dd>
                        <dt class="text-gray-600">Ronde:</dt>
                        <dd class="font-medium">${d.ronde_nama || '-'}</dd>
                        <dt class="text-gray-600">Token:</dt>
                        <dd class="font-mono bg-gray-100 px-2 py-1 rounded">${d.display_token}</dd>
                        <dt class="text-gray-600">Waktu Undian:</dt>
                        <dd>${new Date(d.created_at).toLocaleString('id-ID')}</dd>
                    </dl>
                </div>
                
                <div class="bg-blue-50 rounded-lg p-4">
                    <h4 class="font-semibold text-blue-800 mb-2">Status Verifikasi</h4>
                    <ul class="space-y-2 text-sm">
                        <li class="flex items-center">
                            <i class="fas ${v.peserta_aktif ? 'fa-check text-green-600' : 'fa-times text-red-600'} mr-2"></i>
                            Peserta ${v.peserta_aktif ? 'Aktif' : 'Tidak Aktif'}
                        </li>
                        <li class="flex items-center">
                            <i class="fas ${v.is_preselected_db ? 'fa-star text-purple-600' : 'fa-dice text-blue-600'} mr-2"></i>
                            ${v.is_preselected_db ? 'Preselected Winner' : 'Random Selection'}
                        </li>
                        <li class="flex items-center">
                            <i class="fas ${!v.dibatalkan ? 'fa-check text-green-600' : 'fa-times text-red-600'} mr-2"></i>
                            Status: ${v.dibatalkan ? 'Dibatalkan' : 'Valid'}
                        </li>
                    </ul>
                </div>
            `;
            
            if (data.audit_trail && data.audit_trail.length > 0) {
                html += `
                    <div class="bg-yellow-50 rounded-lg p-4">
                        <h4 class="font-semibold text-yellow-800 mb-2">Audit Trail</h4>
                        <ul class="space-y-1 text-xs text-gray-600">
                `;
                data.audit_trail.forEach(audit => {
                    html += `<li>${audit.aksi} - ${new Date(audit.created_at).toLocaleString('id-ID')}</li>`;
                });
                html += `</ul></div>`;
            }
            
            content.innerHTML = html;
            document.getElementById('verificationModal').classList.remove('hidden');
        }
        
        function closeVerificationModal() {
            document.getElementById('verificationModal').classList.add('hidden');
        }
        
        // Animate timeline on scroll
        window.addEventListener('scroll', () => {
            const timelineItems = document.querySelectorAll('.timeline-item');
            timelineItems.forEach(item => {
                const rect = item.getBoundingClientRect();
                if (rect.top < window.innerHeight && rect.bottom > 0) {
                    item.classList.add('animate-fade-in');
                }
            });
        });
    </script>
</body>
</html>