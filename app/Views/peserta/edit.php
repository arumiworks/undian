<!-- Location view/peserta/edit.php -->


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
        .avatar-preview {
            width: 120px;
            height: 120px;
            border-radius: 50%;
            object-fit: cover;
            border: 3px solid #e5e7eb;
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
            ['label' => 'Dashboard', 'url' => base_url('dashboard')],
            ['label' => 'Peserta', 'url' => base_url('peserta')],
            ['label' => 'Edit', 'url' => null]
        ];
        ?>
        <?= view('navbar/breadcrumb', ['items' => $breadcrumb ?? []]) ?>
    
    <!-- Main Content -->
    <main class="max-w-4xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <!-- Header Section -->
        <div class="mb-6">
            <div class="flex items-center justify-between">
                <div>
                    <h1 class="text-3xl font-bold text-gray-900">Edit Peserta</h1>
                    <p class="mt-1 text-gray-600">Edit data peserta <?= esc($peserta['nama']) ?></p>
                </div>
                <a href="<?= base_url('peserta') ?>" class="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300">
                    <i class="fas fa-arrow-left mr-2"></i>Kembali
                </a>
            </div>
        </div>
        
        <!-- Alert Messages -->
        <?php if(session()->getFlashdata('errors')): ?>
        <div class="mb-4 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
            <div class="flex">
                <i class="fas fa-exclamation-circle text-red-500 mt-0.5"></i>
                <div class="ml-3">
                    <p class="text-red-700 font-medium">Terdapat kesalahan dalam pengisian form:</p>
                    <ul class="mt-2 text-red-600 text-sm list-disc list-inside">
                        <?php foreach(session()->getFlashdata('errors') as $error): ?>
                        <li><?= esc($error) ?></li>
                        <?php endforeach; ?>
                    </ul>
                </div>
            </div>
        </div>
        <?php endif; ?>
        
        <!-- Form Section -->
        <div class="bg-white rounded-xl shadow-md p-6">
            <form action="<?= base_url('peserta/update/' . $peserta['id']) ?>" method="post" enctype="multipart/form-data">
                <?= csrf_field() ?>
                
                <div class="grid grid-cols-1 gap-6">
                    <!-- Avatar Upload -->
                    <div class="flex flex-col items-center mb-4">
                        <div class="mb-4">
                            <img id="avatar-preview" src="<?= $peserta['avatar_url'] ? $peserta['avatar_url'] : base_url('assets/img/default-avatar.png') ?>" alt="Preview Avatar" class="avatar-preview">
                        </div>
                        <label class="cursor-pointer bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
                            <i class="fas fa-upload mr-2"></i>Ubah Foto
                            <input type="file" name="avatar" id="avatar" class="hidden" accept="image/*" onchange="previewImage(this)">
                        </label>
                        <p class="mt-2 text-xs text-gray-500">Format: JPG, JPEG, PNG (Maks. 2MB)</p>
                    </div>
                    
                    <!-- Nama -->
                    <div>
                        <label for="nama" class="block text-sm font-medium text-gray-700 mb-1">Nama Peserta *</label>
                        <input 
                            type="text" 
                            id="nama" 
                            name="nama" 
                            value="<?= old('nama', $peserta['nama']) ?>"
                            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            placeholder="Masukkan nama lengkap"
                            required
                        >
                    </div>
                    
                    <!-- Kontak -->
                    <div>
                        <label for="kontak" class="block text-sm font-medium text-gray-700 mb-1">Kontak</label>
                        <input 
                            type="text" 
                            id="kontak" 
                            name="kontak" 
                            value="<?= old('kontak', $peserta['kontak']) ?>"
                            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            placeholder="Email atau nomor telepon"
                        >
                    </div>
                    
                    <!-- Kupon Undian -->
                    <div>
                        <label for="kupon_undian" class="block text-sm font-medium text-gray-700 mb-1">Kupon Undian</label>
                        <input 
                            type="text" 
                            id="kupon_undian" 
                            name="kupon_undian" 
                            value="<?= old('kupon_undian', $peserta['kupon_undian']) ?>"
                            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            placeholder="Kosongkan untuk generate otomatis"
                        >
                        <p class="mt-1 text-xs text-gray-500">Format: RCK-XXXXX (5 karakter alfanumerik)</p>
                    </div>
                    
                    <!-- Status -->
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <div class="flex items-center">
                            <label class="inline-flex items-center mr-4">
                                <input 
                                    type="radio" 
                                    name="aktif" 
                                    value="1" 
                                    class="form-radio h-4 w-4 text-indigo-600"
                                    <?= $peserta['aktif'] == 1 ? 'checked' : '' ?>
                                >
                                <span class="ml-2">Aktif</span>
                            </label>
                            <label class="inline-flex items-center">
                                <input 
                                    type="radio" 
                                    name="aktif" 
                                    value="0" 
                                    class="form-radio h-4 w-4 text-indigo-600"
                                    <?= $peserta['aktif'] == 0 ? 'checked' : '' ?>
                                >
                                <span class="ml-2">Nonaktif</span>
                            </label>
                        </div>
                    </div>
                    
                    <!-- Info Tambahan -->
                    <div class="bg-gray-50 p-4 rounded-lg">
                        <h3 class="text-sm font-medium text-gray-700 mb-2">Informasi Tambahan</h3>
                        <div class="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <span class="text-gray-500">ID Peserta:</span>
                                <span class="ml-2 font-mono"><?= str_pad($peserta['id'], 6, '0', STR_PAD_LEFT) ?></span>
                            </div>
                            <div>
                                <span class="text-gray-500">External Code:</span>
                                <span class="ml-2 font-mono"><?= esc($peserta['external_code']) ?></span>
                            </div>
                            <div>
                                <span class="text-gray-500">Dibuat pada:</span>
                                <span class="ml-2"><?= date('d/m/Y H:i', strtotime($peserta['created_at'])) ?></span>
                            </div>
                            <div>
                                <span class="text-gray-500">Diupdate pada:</span>
                                <span class="ml-2"><?= date('d/m/Y H:i', strtotime($peserta['updated_at'])) ?></span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Action Buttons -->
                <div class="mt-8 flex justify-end space-x-3">
                    <a href="<?= base_url('peserta') ?>" class="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300">
                        Batal
                    </a>
                    <button type="submit" class="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-6 py-2 rounded-lg hover:from-indigo-600 hover:to-purple-700">
                        <i class="fas fa-save mr-2"></i>Simpan Perubahan
                    </button>
                </div>
            </form>
        </div>
    </main>
    
            <!-- Mobile Navbar -->
<?= view('navbar/mobile', ['activePage' => $activePage ?? '']) ?>
    <script>
        function previewImage(input) {
            const preview = document.getElementById('avatar-preview');
            const file = input.files[0];
            
            if (file) {
                const reader = new FileReader();
                
                reader.onload = function(e) {
                    preview.src = e.target.result;
                }
                
                reader.readAsDataURL(file);
            }
        }
    </script>
</body>
</html>