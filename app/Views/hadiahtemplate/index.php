<!-- location view/hadiahtemplate/index.php -->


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
        .template-card {
            transition: all 0.3s ease;
            position: relative;
            overflow: hidden;
        }
        .template-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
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
                <h1 class="text-3xl font-bold text-gray-900">Template Hadiah</h1>
                <p class="mt-1 text-gray-600">Kelola template hadiah untuk digunakan dalam pembuatan hadiah</p>
            </div>

            <a href="<?= base_url('hadiahtemplate/tambah') ?>" class="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 flex items-center">
                <i class="fas fa-plus mr-2"></i>Tambah Template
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

        <!-- Template Cards Grid -->
        <?php if(empty($templates)): ?>
        <div class="bg-white rounded-xl shadow-md p-12 text-center">
            <i class="fas fa-clone text-gray-300 text-6xl mb-4"></i>
            <h3 class="text-xl font-semibold text-gray-700 mb-2">Belum Ada Template Hadiah</h3>
            <p class="text-gray-500 mb-6">Mulai dengan menambahkan template untuk hadiah</p>
            <a href="<?= base_url('hadiahtemplate/tambah') ?>" class="inline-block bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700">
                <i class="fas fa-plus mr-2"></i>Tambah Template Pertama
            </a>
        </div>
        <?php else: ?>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <?php foreach($templates as $template): ?>
            <div class="template-card bg-white rounded-xl shadow-lg relative">
                <!-- Image Section -->
                <div class="relative h-48 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-t-xl overflow-hidden">
                    <?php if(!empty($template['image_url'])): ?>
                    <img src="<?= $template['image_url'] ?>" alt="<?= esc($template['name']) ?>" 
                         class="w-full h-full object-cover">
                    <?php else: ?>
                    <div class="w-full h-full flex items-center justify-center">
                        <i class="fas fa-clone text-white text-6xl opacity-50"></i>
                    </div>
                    <?php endif; ?>
                </div>
                
                <!-- Content Section -->
                <div class="p-6">
                    <!-- Title & Description -->
                    <h3 class="text-xl font-bold text-gray-800 mb-2"><?= esc($template['name']) ?></h3>
                    <?php if(!empty($template['description'])): ?>
                    <p class="text-sm text-gray-600 mb-4 line-clamp-2"><?= esc($template['description']) ?></p>
                    <?php endif; ?>
                    
                    <!-- Stats -->
                    <div class="space-y-3 mb-4">
                        <!-- Kuota -->
                        <div class="flex items-center justify-between">
                            <span class="text-sm text-gray-500">Jumlah Default</span>
                            <span class="text-lg font-bold text-gray-800"><?= $template['jumlah_default'] ?></span>
                        </div>
                        
                        <!-- Brand -->
                        <?php if(!empty($template['brand_name'])): ?>
                        <div class="flex items-center justify-between">
                            <span class="text-sm text-gray-500">Brand</span>
                            <span class="text-sm font-medium text-gray-700"><?= esc($template['brand_name']) ?></span>
                        </div>
                        <?php endif; ?>
                    </div>
                    
                    <!-- Action Buttons -->
                    <div class="flex items-center justify-between pt-4 border-t border-gray-200">
                        <div class="flex space-x-2">
                            <a href="<?= base_url('hadiahtemplate/edit/' . $template['id']) ?>" 
                               class="text-indigo-600 hover:text-indigo-800 p-2" 
                               title="Edit">
                                <i class="fas fa-edit"></i>
                            </a>
                            <button onclick="hapusTemplate(<?= $template['id'] ?>, '<?= esc(addslashes($template['name'])) ?>')" 
                                    class="text-red-600 hover:text-red-800 p-2" 
                                    title="Hapus">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                        
                        <a href="<?= base_url('hadiah/tambah?template=' . $template['id']) ?>" 
                           class="text-sm text-green-600 hover:text-green-800 font-medium">
                            Gunakan Template <i class="fas fa-arrow-right ml-1"></i>
                        </a>
                    </div>
                </div>
            </div>
            <?php endforeach; ?>
        </div>
        <?php endif; ?>
    </main>
 <!-- Mobile Navbar -->
    <?= view('navbar/mobile', ['activePage' => $activePage ?? '']) ?>
    <script>
        const baseUrl = '<?= rtrim(base_url(), "/") ?>';

        function hapusTemplate(id, nama) {
            if (!confirm(`Apakah Anda yakin ingin menghapus template \"${nama}\"?`)) {
                return;
            }
            
            fetch(`${baseUrl}/hadiahtemplate/hapus/${id}`, {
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
                    alert(data.message || 'Gagal menghapus template');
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