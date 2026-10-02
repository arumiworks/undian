<!-- location view/pemenang/by_hadiah.php -->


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
        
        .prize-header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            position: relative;
            overflow: hidden;
        }
        
        .prize-header::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320"><path fill="%23ffffff" fill-opacity="0.1" d="M0,96L48,112C96,128,192,160,288,165.3C384,171,480,149,576,144C672,139,768,149,864,170.7C960,192,1056,224,1152,213.3C1248,203,1344,149,1392,122.7L1440,96L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path></svg>') no-repeat bottom;
            background-size: cover;
        }
        
        .winner-card {
            background: linear-gradient(145deg, #ffffff 0%, #f9fafb 100%);
            transition: all 0.3s ease;
        }
        
        .winner-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
        }
        
        .trophy-animation {
            animation: bounce 2s ease-in-out infinite;
        }
        
        @keyframes bounce {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-10px); }
        }
        
        .progress-ring {
            transform: rotate(-90deg);
        }
        
        .medal-gold { 
            background: linear-gradient(135deg, #FFD700, #FFA500); 
            box-shadow: 0 4px 15px rgba(255, 215, 0, 0.4);
        }
        .medal-silver { 
            background: linear-gradient(135deg, #C0C0C0, #B8B8B8); 
            box-shadow: 0 4px 15px rgba(192, 192, 192, 0.4);
        }
        .medal-bronze { 
            background: linear-gradient(135deg, #CD7F32, #B87333); 
            box-shadow: 0 4px 15px rgba(205, 127, 50, 0.4);
        }
    </style>
</head>
<body class="bg-gray-50">
    <!-- Navbar -->
    <?= view('navbar/navbar', ['activePage' => $activePage ?? '']) ?>
    
    <!-- Main Content -->
    <main>
        <!-- Prize Header -->
        <div class="prize-header text-white py-12 px-4 relative">
            <div class="max-w-7xl mx-auto relative z-10">
                <div class="flex items-center justify-between">
                    <div>
                        <h1 class="text-4xl font-bold mb-2 flex items-center">
                            <i class="fas fa-gift mr-4 trophy-animation"></i>
                            <?= esc($hadiah['nama']) ?>
                        </h1>
                        <?php if($hadiah['deskripsi']): ?>
                        <p class="text-white/90 text-lg"><?= esc($hadiah['deskripsi']) ?></p>
                        <?php endif; ?>
                    </div>
                    <?php if($hadiah['gambar_url']): ?>
                    <img src="<?= $hadiah['gambar_url'] ?>" alt="<?= esc($hadiah['nama']) ?>" 
                         class="w-32 h-32 rounded-lg object-cover border-4 border-white/30 shadow-xl">
                    <?php endif; ?>
                </div>
                
                <!-- Stats -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                    <div class="bg-white/20 backdrop-blur-md rounded-lg p-4">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-white/80 text-sm">Total Pemenang</p>
                                <p class="text-3xl font-bold"><?= $total ?></p>
                            </div>
                            <i class="fas fa-trophy text-3xl text-yellow-300"></i>
                        </div>
                    </div>
                    <div class="bg-white/20 backdrop-blur-md rounded-lg p-4">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-white/80 text-sm">Kuota Hadiah</p>
                                <p class="text-3xl font-bold"><?= $kuota ?></p>
                            </div>
                            <i class="fas fa-box-open text-3xl text-white/70"></i>
                        </div>
                    </div>
                    <div class="bg-white/20 backdrop-blur-md rounded-lg p-4">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-white/80 text-sm">Persentase</p>
                                <p class="text-3xl font-bold"><?= $kuota > 0 ? number_format(($total / $kuota) * 100, 0) : 0 ?>%</p>
                            </div>
                            <div class="relative w-16 h-16">
                                <svg class="progress-ring" width="64" height="64">
                                    <circle cx="32" cy="32" r="28" stroke="rgba(255,255,255,0.3)" stroke-width="4" fill="none"/>
                                    <circle cx="32" cy="32" r="28" stroke="#ffffff" stroke-width="4" fill="none"
                                            stroke-dasharray="<?= 176 * ($total / max($kuota, 1)) ?> 176"/>
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Winners List -->
        <div class="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            <!-- Action Buttons -->
            <div class="mb-6 flex justify-between items-center">
                <h2 class="text-2xl font-bold text-gray-800">Daftar Pemenang</h2>
                <a href="<?= base_url('pemenang/export-csv?hadiah=' . $hadiah['id']) ?>" 
                   class="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
                    <i class="fas fa-file-csv mr-2"></i>Export CSV
                </a>
            </div>
            
            <?php if(empty($pemenang)): ?>
            <div class="bg-white rounded-xl shadow-md p-12 text-center">
                <i class="fas fa-inbox text-gray-300 text-6xl mb-4"></i>
                <p class="text-gray-500 text-lg">Belum ada pemenang untuk hadiah ini</p>
                <a href="<?= base_url('undian') ?>" class="mt-4 inline-block bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700">
                    <i class="fas fa-play mr-2"></i>Mulai Undian
                </a>
            </div>
            <?php else: ?>
            <!-- Winners Grid -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <?php foreach($pemenang as $index => $p): ?>
                <div class="winner-card rounded-xl shadow-md p-6">
                    <!-- Medal for top 3 -->
                    <?php if($index < 3): ?>
                    <div class="flex justify-end mb-2">
                        <div class="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold
                            <?= $index == 0 ? 'medal-gold' : ($index == 1 ? 'medal-silver' : 'medal-bronze') ?>">
                            <?= $index + 1 ?>
                        </div>
                    </div>
                    <?php else: ?>
                    <div class="text-right text-gray-400 text-sm mb-2">#<?= $index + 1 ?></div>
                    <?php endif; ?>
                    
                    <!-- Winner Info -->
                    <div class="text-center">
                        <div class="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-2xl font-bold">
                            <?= strtoupper(substr($p['peserta_nama'], 0, 1)) ?>
                        </div>
                        <h3 class="text-lg font-semibold text-gray-800 mb-1">
                            <?= esc($p['peserta_nama']) ?>
                            <?php if($p['is_preselected']): ?>
                            <span class="ml-1 text-purple-600 text-sm" title="Preselected">
                                <i class="fas fa-star"></i>
                            </span>
                            <?php endif; ?>
                        </h3>
                        <p class="text-sm text-gray-600 mb-3"><?= esc($p['kontak'] ?? 'No contact') ?></p>
                        
                        <!-- Details -->
                        <div class="space-y-2 text-sm">
                            <div class="flex justify-between items-center py-1 border-t border-gray-100">
                                <span class="text-gray-500">Token:</span>
                                <code class="px-2 py-1 bg-gray-100 rounded text-xs"><?= esc($p['display_token']) ?></code>
                            </div>
                            <div class="flex justify-between items-center py-1">
                                <span class="text-gray-500">Ronde:</span>
                                <span class="font-medium"><?= esc($p['ronde_nama'] ?? '-') ?></span>
                            </div>
                            <div class="flex justify-between items-center py-1">
                                <span class="text-gray-500">Waktu:</span>
                                <span class="text-xs"><?= date('d/m/Y H:i', strtotime($p['created_at'])) ?></span>
                            </div>
                        </div>
                        
                        <!-- Actions -->
                        <div class="mt-4 pt-4 border-t border-gray-200 flex justify-center space-x-3">
                            <button onclick="verifikasiPemenang(<?= $p['id'] ?>)" 
                                    class="text-blue-600 hover:text-blue-700" title="Verifikasi">
                                <i class="fas fa-check-circle text-lg"></i>
                            </button>
                            <button onclick="batalkanPemenang(<?= $p['id'] ?>, '<?= esc($p['peserta_nama']) ?>')" 
                                    class="text-red-600 hover:text-red-700" title="Batalkan">
                                <i class="fas fa-times-circle text-lg"></i>
                            </button>
                        </div>
                    </div>
                </div>
                <?php endforeach; ?>
            </div>
            
            <!-- Summary Stats -->
            <div class="mt-8 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-6">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">Ringkasan Statistik</h3>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div class="bg-white rounded-lg p-4">
                        <p class="text-sm text-gray-600">Total Pemenang</p>
                        <p class="text-2xl font-bold text-gray-800"><?= $total ?></p>
                    </div>
                    <div class="bg-white rounded-lg p-4">
                        <p class="text-sm text-gray-600">Sisa Kuota</p>
                        <p class="text-2xl font-bold text-gray-800"><?= max(0, $kuota - $total) ?></p>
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
        
        // Winner card animation on load
        window.addEventListener('load', () => {
            const cards = document.querySelectorAll('.winner-card');
            cards.forEach((card, index) => {
                card.style.opacity = '0';
                card.style.transform = 'translateY(20px)';
                setTimeout(() => {
                    card.style.transition = 'all 0.5s ease';
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, index * 100);
            });
        });
    </script>
</body>
</html>