<!--View Brand view/brand/edit.php -->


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
        <!-- Breadcrumb -->
        <nav class="mb-6">
            <ol class="flex items-center space-x-2 text-sm">
                <li><a href="<?= base_url('dashboard') ?>" class="text-gray-500 hover:text-gray-700">Dashboard</a></li>
                <li><span class="text-gray-400">/</span></li>
                <li><a href="<?= base_url('brand') ?>" class="text-gray-500 hover:text-gray-700">Brand</a></li>
                <li><span class="text-gray-400">/</span></li>
                <li class="text-gray-900 font-medium">Edit</li>
            </ol>
        </nav>
        
        <!-- Header -->
        <div class="mb-6">
            <h1 class="text-3xl font-bold text-gray-900">Edit Brand</h1>
            <p class="mt-1 text-gray-600">Mengubah brand: <?= esc($brand['name']) ?></p>
        </div>
        
        <!-- Validation Errors -->
        <?php if(session()->get('errors')): ?>
        <div class="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
            <div class="flex">
                <i class="fas fa-exclamation-circle text-red-500 mt-0.5"></i>
                <div class="ml-3">
                    <p class="text-red-700 font-medium">Terdapat kesalahan dalam form:</p>
                    <ul class="mt-2 list-disc list-inside text-red-600 text-sm">
                        <?php foreach(session()->get('errors') as $error): ?>
                        <li><?= esc($error) ?></li>
                        <?php endforeach; ?>
                    </ul>
                </div>
            </div>
        </div>
        <?php endif; ?>
        
        <!-- Form -->
        <form action="<?= base_url('brand/update/' . $brand['id']) ?>" method="post">
            <?= csrf_field() ?>
            
            <div class="bg-white rounded-xl shadow-md p-6 max-w-2xl">
                <div class="space-y-4">
                    <div>
                        <label for="code" class="block text-sm font-medium text-gray-700 mb-2">
                            Kode Brand <span class="text-red-500">*</span>
                        </label>
                        <input type="text" 
                               name="code" 
                               id="code"
                               value="<?= old('code', $brand['code']) ?>"
                               required
                               class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                               placeholder="Contoh: ELEC"
                               oninput="this.value = this.value.toUpperCase()">
                        <p class="mt-1 text-xs text-gray-500">Kode unik untuk brand (huruf besar, tanpa spasi)</p>
                    </div>
                    
                    <div>
                        <label for="name" class="block text-sm font-medium text-gray-700 mb-2">
                            Nama Brand <span class="text-red-500">*</span>
                        </label>
                        <input type="text" 
                               name="name" 
                               id="name"
                               value="<?= old('name', $brand['name']) ?>"
                               required
                               class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                               placeholder="Contoh: Elektronik">
                    </div>
                    
                    <div>
                        <label for="description" class="block text-sm font-medium text-gray-700 mb-2">
                            Deskripsi
                        </label>
                        <textarea name="description" 
                                  id="description"
                                  rows="3"
                                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                  placeholder="Deskripsi singkat brand (opsional)"><?= old('description', $brand['description']) ?></textarea>
                    </div>
                    
                    <div class="flex space-x-3 pt-4">
                        <button type="submit" 
                                class="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 font-medium">
                            <i class="fas fa-save mr-2"></i>Simpan Perubahan
                        </button>
                        <a href="<?= base_url('brand') ?>" 
                           class="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 transition-colors font-medium">
                            <i class="fas fa-times mr-2"></i>Batal
                        </a>
                    </div>
                </div>
            </div>
        </form>
    </main>
    
    <script>
        // Form validation
        document.querySelector('form').addEventListener('submit', function(e) {
            const code = document.getElementById('code').value.trim();
            const name = document.getElementById('name').value.trim();
            
            if (code.length < 2) {
                e.preventDefault();
                alert('Kode brand minimal 2 karakter');
                return false;
            }
            
            if (name.length < 3) {
                e.preventDefault();
                alert('Nama brand minimal 3 karakter');
                return false;
            }
        });
    </script>
</body>
</html>