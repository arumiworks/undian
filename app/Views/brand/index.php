<!--View Brand view/brand/index.php -->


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
        .brand-card {
            transition: all 0.3s ease;
        }
        .brand-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
        }
    </style>
</head>
<body class="bg-gray-50">
    <!-- Navbar -->
    <nav class="bg-white shadow-lg border-b border-gray-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex justify-between h-16">
                <div class="flex items-center">
                    <div class="flex-shrink-0 flex items-center">
                        <div class="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                            <i class="fas fa-dice text-white text-xl"></i>
                        </div>
                        <span class="ml-3 text-xl font-bold text-gray-800">Sistem Undian Rucika</span>
                    </div>
                    
                    <!-- Navigation Links -->
                    <div class="hidden md:ml-10 md:flex md:space-x-4">
                        <a href="<?= base_url('dashboard') ?>" class="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                            Dashboard
                        </a>
                        <a href="<?= base_url('peserta') ?>" class="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                            Peserta
                        </a>
                        <a href="<?= base_url('hadiah') ?>" class="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                            Hadiah
                        </a>
                        <a href="<?= base_url('hadiahtemplate') ?>" class="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                            Template Hadiah
                        </a>
                        <a href="<?= base_url('brand') ?>" class="bg-indigo-100 text-indigo-700 px-3 py-2 rounded-md text-sm font-medium">
                            Brand
                        </a>
                        <a href="<?= base_url('ronde') ?>" class="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                            Ronde
                        </a>
                    </div>
                </div>
                
                <!-- Right side -->
                <div class="flex items-center space-x-4">
                    <span class="text-gray-600 text-sm">
                        <i class="fas fa-user-circle mr-1"></i>
                        <?= session()->get('nama') ?>
                    </span>
                    <a href="<?= base_url('logout') ?>" class="text-red-600 hover:text-red-700 text-sm font-medium">
                        <i class="fas fa-sign-out-alt mr-1"></i>Logout
                    </a>
                </div>
            </div>
        </div>
    </nav>
    
    <!-- Main Content -->
    <main class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <!-- Header Section -->
        <div class="mb-6 flex items-center justify-between">
            <div>
                <h1 class="text-3xl font-bold text-gray-900">Data Brand</h1>
                <p class="mt-1 text-gray-600">Kelola brand/merk untuk template hadiah</p>
            </div>

            <a href="<?= base_url('brand/tambah') ?>" class="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 flex items-center">
                <i class="fas fa-plus mr-2"></i>Tambah Brand
            </a>
        </div>
        
        <!-- Alert Messages -->
        <?php if(session()->getFlashdata('success')): ?>
        <div class="mb-4 bg-green-50 border-l-4 border-green-500 p-4 rounded-lg animate-pulse">
            <div class="flex">
                <i class="fas fa-check-circle text-green-500 mt-0.5"></i>
                <p class="ml-3 text-green-700"><?= session()->getFlashdata('success') ?></p>
            </div>
        </div>
        <?php endif; ?>
        
        <?php if(session()->getFlashdata('error')): ?>
        <div class="mb-4 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
            <div class="flex">
                <i class="fas fa-exclamation-circle text-red-500 mt-0.5"></i>
                <p class="ml-3 text-red-700"><?= session()->getFlashdata('error') ?></p>
            </div>
        </div>
        <?php endif; ?>

        <!-- Brand Cards Grid -->
        <?php if(empty($brands)): ?>
        <div class="bg-white rounded-xl shadow-md p-12 text-center">
            <i class="fas fa-tag text-gray-300 text-6xl mb-4"></i>
            <h3 class="text-xl font-semibold text-gray-700 mb-2">Belum Ada Brand</h3>
            <p class="text-gray-500 mb-6">Mulai dengan menambahkan brand untuk template hadiah</p>
            <a href="<?= base_url('brand/tambah') ?>" class="inline-block bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700">
                <i class="fas fa-plus mr-2"></i>Tambah Brand Pertama
            </a>
        </div>
        <?php else: ?>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <?php foreach($brands as $brand): ?>
            <div class="brand-card bg-white rounded-xl shadow-lg p-6">
                <!-- Code Badge -->
                <div class="mb-4">
                    <span class="inline-flex items-center px-3 py-1 bg-indigo-100 text-indigo-800 text-sm font-medium rounded-full">
                        <?= esc($brand['code']) ?>
                    </span>
                </div>
                
                <!-- Name -->
                <h3 class="text-xl font-bold text-gray-800 mb-2"><?= esc($brand['name']) ?></h3>
                
                <!-- Description -->
                <?php if(!empty($brand['description'])): ?>
                <p class="text-sm text-gray-600 mb-4"><?= esc($brand['description']) ?></p>
                <?php endif; ?>
                
                <!-- Usage Count -->
                <div class="flex items-center justify-between text-sm text-gray-500 mb-4">
                    <span>Digunakan oleh:</span>
                    <span class="font-bold"><?= $brand['template_count'] ?> template</span>
                </div>
                
                <!-- Timestamps -->
                <div class="text-xs text-gray-500 mb-4">
                    <div>Dibuat: <?= date('d/m/Y H:i', strtotime($brand['created_at'])) ?></div>
                    <?php if($brand['updated_at']): ?>
                    <div>Diupdate: <?= date('d/m/Y H:i', strtotime($brand['updated_at'])) ?></div>
                    <?php endif; ?>
                </div>
                
                <!-- Action Buttons -->
                <div class="flex items-center justify-between pt-4 border-t border-gray-200">
                    <a href="<?= base_url('brand/edit/' . $brand['id']) ?>" 
                       class="text-indigo-600 hover:text-indigo-800 font-medium">
                        <i class="fas fa-edit mr-1"></i>Edit
                    </a>
                    <button onclick="hapusBrand(<?= $brand['id'] ?>, '<?= esc(addslashes($brand['name'])) ?>')" 
                            class="text-red-600 hover:text-red-800 font-medium">
                        <i class="fas fa-trash mr-1"></i>Hapus
                    </button>
                </div>
            </div>
            <?php endforeach; ?>
        </div>
        <?php endif; ?>
    </main>

    <script>
        const baseUrl = '<?= rtrim(base_url(), "/") ?>';

        function hapusBrand(id, nama) {
            if (!confirm(`Apakah Anda yakin ingin menghapus brand \"${nama}\"?`)) {
                return;
            }
            
            fetch(`${baseUrl}/brand/hapus/${id}`, {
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
                    location.reload();
                } else {
                    alert(data.message || 'Gagal menghapus brand');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                alert('Terjadi kesalahan');
            });
        }
    </script>
</body>
</html>