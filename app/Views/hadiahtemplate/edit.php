<!-- location view/hadiahtemplate/edit.php -->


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
        .file-preview {
            max-width: 300px;
            max-height: 200px;
            object-fit: cover;
        }
        .image-container {
            position: relative;
            display: inline-block;
        }
        .image-overlay {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.7);
            display: flex;
            align-items: center;
            justify-content: center;
            opacity: 0;
            transition: opacity 0.3s;
            border-radius: 0.5rem;
        }
        .image-container:hover .image-overlay {
            opacity: 1;
        }
        .warning-box {
            background: linear-gradient(135deg, #fef3c7 0%, #fed7aa 100%);
            border-left: 4px solid #f59e0b;
        }
    </style>
</head>
<body class="bg-gray-50">
    <!-- Navbar -->
    <?= view('navbar/navbar', ['activePage' => $activePage ?? '']) ?>

    
    <!-- Main Content -->
    <main class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <!-- Breadcrumb -->
        <nav class="mb-6">
            <ol class="flex items-center space-x-2 text-sm">
                <li><a href="<?= base_url('dashboard') ?>" class="text-gray-500 hover:text-gray-700">Dashboard</a></li>
                <li><span class="text-gray-400">/</span></li>
                <li><a href="<?= base_url('hadiahtemplate') ?>" class="text-gray-500 hover:text-gray-700">Template Hadiah</a></li>
                <li><span class="text-gray-400">/</span></li>
                <li class="text-gray-900 font-medium">Edit</li>
            </ol>
        </nav>
        
        <!-- Header with Template Info -->
        <div class="mb-6 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white">
            <div class="flex items-center justify-between">
                <div>
                    <h1 class="text-3xl font-bold">Edit Template Hadiah</h1>
                    <p class="mt-2 opacity-90">Mengubah: <?= esc($template['name']) ?></p>
                </div>
                <div class="text-right">
                    <p class="text-sm opacity-75">Template ID</p>
                    <p class="text-2xl font-bold">#<?= str_pad($template['id'], 4, '0', STR_PAD_LEFT) ?></p>
                </div>
            </div>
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
        <form action="<?= base_url('hadiahtemplate/update/' . $template['id']) ?>" method="post">
            <?= csrf_field() ?>
            
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <!-- Main Form (2 columns) -->
                <div class="lg:col-span-2 space-y-6">
                    <!-- Basic Information -->
                    <div class="form-section bg-white rounded-xl shadow-md p-6">
                        <h2 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <div class="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center mr-3">
                                <i class="fas fa-info-circle text-indigo-600"></i>
                            </div>
                            Informasi Dasar
                        </h2>
                        
                        <div class="space-y-4">
                            <div>
                                <label for="name" class="block text-sm font-medium text-gray-700 mb-2">
                                    Nama Template <span class="text-red-500">*</span>
                                </label>
                                <input type="text" 
                                       name="name" 
                                       id="name"
                                       value="<?= old('name', $template['name']) ?>"
                                       required
                                       class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                       placeholder="Contoh: Template Elektronik Premium">
                            </div>
                            
                            <div>
                                <label for="slug" class="block text-sm font-medium text-gray-700 mb-2">
                                    Slug (URL)
                                </label>
                                <input type="text" 
                                       name="slug" 
                                       id="slug"
                                       value="<?= old('slug', $template['slug']) ?>"
                                       readonly
                                       class="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100"
                                       placeholder="Akan terisi otomatis">
                                <p class="mt-1 text-xs text-gray-500">Identifier unik untuk template (otomatis)</p>
                            </div>
                            
                            <div>
                                <label for="description" class="block text-sm font-medium text-gray-700 mb-2">
                                    Deskripsi
                                </label>
                                <textarea name="description" 
                                          id="description"
                                          rows="3"
                                          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                          placeholder="Deskripsi singkat template (opsional)"><?= old('description', $template['description']) ?></textarea>
                                <p class="mt-1 text-xs text-gray-500">Maksimal 500 karakter</p>
                            </div>
                            
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label for="jumlah_default" class="block text-sm font-medium text-gray-700 mb-2">
                                        Jumlah Default <span class="text-red-500">*</span>
                                    </label>
                                    <input type="number" 
                                           name="jumlah_default" 
                                           id="jumlah_default"
                                           value="<?= old('jumlah_default', $template['jumlah_default']) ?>"
                                           min="1"
                                           required
                                           class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                           placeholder="1">
                                    <p class="mt-1 text-xs text-gray-500">Jumlah pemenang default untuk template ini</p>
                                </div>
                                
                                <div>
                                    <label for="brand_id" class="block text-sm font-medium text-gray-700 mb-2">
                                        Brand
                                    </label>
                                    <select name="brand_id" 
                                            id="brand_id"
                                            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
                                        <option value="">-- Pilih Brand --</option>
                                        <?php foreach($brands as $brand): ?>
                                            <option value="<?= $brand['id'] ?>" <?= (old('brand_id', $template['brand_id']) == $brand['id']) ? 'selected' : '' ?>>
                                                <?= esc($brand['name']) ?>
                                            </option>
                                        <?php endforeach; ?>
                                    </select>
                                    <p class="mt-1 text-xs text-gray-500">Brand associated dengan template ini</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Current Media -->
                    <div class="form-section bg-white rounded-xl shadow-md p-6">
                        <h2 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <div class="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                                <i class="fas fa-image text-green-600"></i>
                            </div>
                            Media Saat Ini
                        </h2>
                        
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <!-- Current Template Image -->
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">
                                    Gambar Template
                                </label>
                                <?php if(!empty($template['image_url'])): ?>
                                <div class="image-container">
                                    <img src="<?= $template['image_url'] ?>" 
                                         alt="<?= esc($template['name']) ?>" 
                                         class="w-full h-48 object-cover rounded-lg shadow-md">
                                    <div class="image-overlay">
                                        <button type="button" 
                                                onclick="uploadImage(<?= $template['id'] ?>)" 
                                                class="bg-white text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-100">
                                            <i class="fas fa-camera mr-2"></i>Ganti Gambar
                                        </button>
                                    </div>
                                </div>
                                <p class="mt-2 text-xs text-gray-500">Klik gambar untuk mengganti</p>
                                <?php else: ?>
                                <div class="h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                                    <div class="text-center">
                                        <i class="fas fa-image text-gray-400 text-4xl mb-2"></i>
                                        <p class="text-gray-500">Belum ada gambar</p>
                                        <button type="button" 
                                                onclick="uploadImage(<?= $template['id'] ?>)" 
                                                class="mt-2 text-indigo-600 hover:text-indigo-700 text-sm font-medium">
                                            Upload Gambar
                                        </button>
                                    </div>
                                </div>
                                <?php endif; ?>
                            </div>
                            
                            <!-- Current Background -->
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">
                                    Background Display
                                </label>
                                <?php if(!empty($template['bg_image_url'])): ?>
                                <div class="image-container">
                                    <img src="<?= $template['bg_image_url'] ?>" 
                                         alt="Background" 
                                         class="w-full h-48 object-cover rounded-lg shadow-md">
                                    <div class="image-overlay">
                                        <button type="button" 
                                                onclick="uploadBackground(<?= $template['id'] ?>)" 
                                                class="bg-white text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-100">
                                            <i class="fas fa-image mr-2"></i>Ganti Background
                                        </button>
                                    </div>
                                </div>
                                <p class="mt-2 text-xs text-gray-500">Klik gambar untuk mengganti</p>
                                <?php else: ?>
                                <div class="h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                                    <div class="text-center">
                                        <i class="fas fa-panorama text-gray-400 text-4xl mb-2"></i>
                                        <p class="text-gray-500">Belum ada background</p>
                                        <button type="button" 
                                                onclick="uploadBackground(<?= $template['id'] ?>)" 
                                                class="mt-2 text-purple-600 hover:text-purple-700 text-sm font-medium">
                                            Upload Background
                                        </button>
                                    </div>
                                </div>
                                <?php endif; ?>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Sidebar (1 column) -->
                <div class="lg:col-span-1 space-y-6">
                    <!-- Status Card -->
                    <div class="bg-white rounded-xl shadow-md p-6">
                        <h3 class="font-semibold text-gray-800 mb-4">Status Template</h3>
                        
                        <div class="space-y-3">
                            <div class="flex items-center justify-between py-2 border-b border-gray-200">
                                <span class="text-sm text-gray-600">Created</span>
                                <span class="text-sm font-medium"><?= date('d/m/Y', strtotime($template['created_at'])) ?></span>
                            </div>
                            
                            <?php if($template['updated_at']): ?>
                            <div class="flex items-center justify-between py-2 border-b border-gray-200">
                                <span class="text-sm text-gray-600">Last Update</span>
                                <span class="text-sm font-medium"><?= date('d/m/Y H:i', strtotime($template['updated_at'])) ?></span>
                            </div>
                            <?php endif; ?>
                            
                            <?php 
                            // Check if template is used by any hadiah
                            $db = \Config\Database::connect();
                            $usedCount = $db->table('hadiah')
                                ->where('template_id', $template['id'])
                                ->countAllResults();
                            ?>
                            <div class="flex items-center justify-between py-2">
                                <span class="text-sm text-gray-600">Digunakan oleh</span>
                                <span class="text-lg font-bold text-indigo-600"><?= $usedCount ?></span>
                            </div>
                        </div>
                        
                        <?php if($usedCount > 0): ?>
                        <div class="warning-box rounded-lg p-4 mt-4">
                            <p class="text-sm text-amber-800">
                                <i class="fas fa-exclamation-triangle mr-2"></i>
                                Template ini digunakan oleh <?= $usedCount ?> hadiah. Perubahan akan mempengaruhi semua hadiah yang menggunakan template ini.
                            </p>
                        </div>
                        <?php endif; ?>
                    </div>
                    
                    <!-- Quick Actions -->
                    <div class="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-6 border border-indigo-200">
                        <h3 class="font-semibold text-indigo-900 mb-4">Aksi Cepat</h3>
                        <div class="space-y-2">
                            <a href="<?= base_url('hadiah/tambah?template=' . $template['id']) ?>" 
                               class="block w-full text-center bg-white text-green-600 px-4 py-2 rounded-lg hover:bg-green-50 border border-green-300">
                                <i class="fas fa-plus mr-2"></i>Buat Hadiah Baru
                            </a>
                            <button type="button" 
                                    onclick="if(confirm('Duplikasi template akan membuat salinan dengan nama berbeda. Lanjutkan?')) { duplicateTemplate(<?= $template['id'] ?>) }"
                                    class="w-full bg-white text-purple-600 px-4 py-2 rounded-lg hover:bg-purple-50 border border-purple-300">
                                <i class="fas fa-copy mr-2"></i>Duplikasi Template
                            </button>
                        </div>
                    </div>
                    
                    <!-- Preview Card -->
                    <div class="bg-white rounded-xl shadow-md p-6">
                        <h3 class="font-semibold text-gray-800 mb-3">Preview Template</h3>
                        <div class="border-2 border-gray-200 rounded-lg p-4">
                            <div class="h-32 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-lg mb-3 overflow-hidden">
                                <?php if(!empty($template['image_url'])): ?>
                                <img src="<?= $template['image_url'] ?>" 
                                     alt="Preview" 
                                     class="w-full h-full object-cover">
                                <?php else: ?>
                                <div class="w-full h-full flex items-center justify-center">
                                    <i class="fas fa-clone text-white text-3xl opacity-50"></i>
                                </div>
                                <?php endif; ?>
                            </div>
                            <h4 id="previewName" class="font-bold text-gray-800 mb-1"><?= esc($template['name']) ?></h4>
                            <p id="previewDescription" class="text-xs text-gray-500 mb-2 line-clamp-2">
                                <?= esc($template['description'] ?? 'Deskripsi template') ?>
                            </p>
                            <div class="flex items-center justify-between text-xs">
                                <span class="text-gray-500">Jumlah Default:</span>
                                <span id="previewJumlah" class="font-bold"><?= $template['jumlah_default'] ?></span>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Action Buttons -->
                    <div class="sticky top-4">
                        <button type="submit" 
                                class="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-3 rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 font-medium mb-3">
                            <i class="fas fa-save mr-2"></i>Simpan Perubahan
                        </button>
                        
                        <a href="<?= base_url('hadiahtemplate') ?>" 
                           class="block w-full text-center bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 transition-colors font-medium">
                            <i class="fas fa-times mr-2"></i>Batal
                        </a>
                        
                        <?php if($usedCount === 0): ?>
                        <button type="button" 
                                onclick="hapusTemplate(<?= $template['id'] ?>)"
                                class="w-full mt-3 bg-red-50 text-red-600 py-3 rounded-lg hover:bg-red-100 transition-colors font-medium border border-red-200">
                            <i class="fas fa-trash mr-2"></i>Hapus Template
                        </button>
                        <?php endif; ?>
                    </div>
                </div>
            </div>
        </form>
    </main>
    
    <!-- Upload Image Modal -->
    <div id="uploadImageModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full hidden z-50">
        <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-lg bg-white">
            <div class="mt-3">
                <h3 class="text-lg font-medium text-gray-900 mb-4">Upload Gambar Template</h3>
                <form id="uploadImageForm" enctype="multipart/form-data">
                    <?= csrf_field() ?>
                    <input type="hidden" id="template_id_image" name="template_id">
                    <div class="mb-4">
                        <input type="file" name="image" accept="image/*" required 
                               class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100">
                        <p class="mt-2 text-xs text-gray-500">Max 20MB. Format: JPG, PNG</p>
                    </div>
                    <div class="flex justify-end space-x-2">
                        <button type="button" onclick="closeUploadModal('uploadImageModal')" 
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
                <h3 class="text-lg font-medium text-gray-900 mb-4">Upload Background Template</h3>
                <form id="uploadBgForm" enctype="multipart/form-data">
                    <?= csrf_field() ?>
                    <input type="hidden" id="template_id_bg" name="template_id">
                    <div class="mb-4">
                        <input type="file" name="background" accept="image/*" required 
                               class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100">
                        <p class="mt-2 text-xs text-gray-500">Max 50MB. Resolusi rekomendasi: 1920x1080</p>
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

        function uploadImage(id) {
            document.getElementById('template_id_image').value = id;
            document.getElementById('uploadImageModal').classList.remove('hidden');
        }
        
        function uploadBackground(id) {
            document.getElementById('template_id_bg').value = id;
            document.getElementById('uploadBgModal').classList.remove('hidden');
        }
        
        function closeUploadModal(modalId) {
            document.getElementById(modalId).classList.add('hidden');
        }

        // Generate slug from name
        document.getElementById('name').addEventListener('input', function() {
            const name = this.value.trim();
            const slug = name.toLowerCase()
                .replace(/[^a-z0-9 -]/g, '')
                .replace(/\s+/g, '-')
                .replace(/-+/g, '-');
            
            document.getElementById('slug').value = slug;
            document.getElementById('previewName').textContent = name || 'Nama Template';
        });

        // Live preview update
        document.getElementById('description').addEventListener('input', function() {
            document.getElementById('previewDescription').textContent = this.value || 'Deskripsi template';
        });
        
        document.getElementById('jumlah_default').addEventListener('input', function() {
            document.getElementById('previewJumlah').textContent = this.value || '1';
        });

        // Form validation
        document.querySelector('form').addEventListener('submit', function(e) {
            const name = document.getElementById('name').value.trim();
            const jumlah = document.getElementById('jumlah_default').value;
            
            if (name.length < 3) {
                e.preventDefault();
                alert('Nama template minimal 3 karakter');
                return false;
            }
            
            if (jumlah < 1) {
                e.preventDefault();
                alert('Jumlah default minimal 1');
                return false;
            }
        });
        
        // Delete template
        function hapusTemplate(id) {
            if (!confirm('Apakah Anda yakin ingin menghapus template ini?\n\nPeringatan: Tindakan ini tidak dapat dibatalkan!')) {
                return;
            }
            
            fetch(`${baseUrl}/hadiahtemplate/hapus/${id}`, {
                method: 'DELETE',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: '<?= csrf_token() ?>=<?= csrf_hash() ?>'
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    window.location.href = '<?= base_url('hadiahtemplate') ?>';
                } else {
                    alert(data.message || 'Gagal menghapus template');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                alert('Terjadi kesalahan saat menghapus');
            });
        }
        
        // Duplicate template
        function duplicateTemplate(id) {
            // This would need a new endpoint in controller
            alert('Fitur duplikasi akan segera tersedia');
        }
        
        // Upload forms handlers
        document.getElementById('uploadImageForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const templateId = formData.get('template_id');
            try {
                const response = await fetch(`${baseUrl}/hadiahtemplate/upload-gambar/${templateId}`, {
                    method: 'POST',
                    headers: { 'X-Requested-With': 'XMLHttpRequest' },
                    body: formData
                });
                const result = await response.json();
                if (result.success) location.reload();
                else alert(result.message || 'Gagal upload gambar');
            } catch (err) {
                console.error(err); alert('Terjadi kesalahan saat upload');
            }
        });

        document.getElementById('uploadBgForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const templateId = formData.get('template_id');
            try {
                const response = await fetch(`${baseUrl}/hadiahtemplate/upload-background/${templateId}`, {
                    method: 'POST',
                    headers: { 'X-Requested-With': 'XMLHttpRequest' },
                    body: formData
                });
                const result = await response.json();
                if (result.success) location.reload();
                else alert(result.message || 'Gagal upload background');
            } catch (err) {
                console.error(err); alert('Terjadi kesalahan saat upload');
            }
        });

        // Close modals when clicking outside
        window.onclick = function(event) {
            const modals = ['uploadImageModal', 'uploadBgModal'];
            modals.forEach(modalId => {
                const modal = document.getElementById(modalId);
                if (event.target == modal) {
                    closeUploadModal(modalId);
                }
            });
        }
    </script>
</body>
</html>