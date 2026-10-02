<!-- location view/hadiah/tambah.php -->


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
        body {
            font-family: 'Inter', sans-serif;
        }

        .file-preview {
            max-width: 300px;
            max-height: 200px;
            object-fit: cover;
        }

        .toggle-switch {
            position: relative;
            display: inline-block;
            width: 60px;
            height: 28px;
        }

        .toggle-switch input {
            opacity: 0;
            width: 0;
            height: 0;
        }

        .slider {
            position: absolute;
            cursor: pointer;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background-color: #cbd5e1;
            transition: .4s;
            border-radius: 34px;
        }

        .slider:before {
            position: absolute;
            content: "";
            height: 20px;
            width: 20px;
            left: 4px;
            bottom: 4px;
            background-color: white;
            transition: .4s;
            border-radius: 50%;
        }

        input:checked+.slider {
            background: linear-gradient(90deg, #6366f1 0%, #8b5cf6 100%);
        }

        input:checked+.slider:before {
            transform: translateX(32px);
        }

        .form-section {
            animation: slideIn 0.3s ease-out;
        }

        @keyframes slideIn {
            from {
                opacity: 0;
                transform: translateY(10px);
            }

            to {
                opacity: 1;
                transform: translateY(0);
            }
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
                <li><a href="<?= base_url('hadiah') ?>" class="text-gray-500 hover:text-gray-700">Hadiah</a></li>
                <li><span class="text-gray-400">/</span></li>
                <li class="text-gray-900 font-medium">Tambah</li>
            </ol>
        </nav>

        <!-- Header -->
        <div class="mb-6">
            <h1 class="text-3xl font-bold text-gray-900">Tambah Hadiah Baru</h1>
            <p class="mt-1 text-gray-600">Isi informasi hadiah untuk undian</p>
        </div>

        <!-- Validation Errors -->
        <?php if (session()->get('errors')): ?>
            <div class="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
                <div class="flex">
                    <i class="fas fa-exclamation-circle text-red-500 mt-0.5"></i>
                    <div class="ml-3">
                        <p class="text-red-700 font-medium">Terdapat kesalahan dalam form:</p>
                        <ul class="mt-2 list-disc list-inside text-red-600 text-sm">
                            <?php foreach (session()->get('errors') as $error): ?>
                                <li><?= esc($error) ?></li>
                            <?php endforeach; ?>
                        </ul>
                    </div>
                </div>
            </div>
        <?php endif; ?>

        <!-- Form -->
        <form action="<?= base_url('hadiah/simpan') ?>" method="post" enctype="multipart/form-data">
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
                                <label for="nama" class="block text-sm font-medium text-gray-700 mb-2">
                                    Nama Hadiah <span class="text-red-500">*</span>
                                </label>
                                <input type="text"
                                    name="nama"
                                    id="nama"
                                    value="<?= old('nama') ?>"
                                    required
                                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    placeholder="Contoh: iPhone 15 Pro Max">
                            </div>

                            <div>
                                <label for="deskripsi" class="block text-sm font-medium text-gray-700 mb-2">
                                    Deskripsi
                                </label>
                                <textarea name="deskripsi"
                                    id="deskripsi"
                                    rows="3"
                                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    placeholder="Deskripsi singkat hadiah (opsional)"><?= old('deskripsi') ?></textarea>
                                <p class="mt-1 text-xs text-gray-500">Maksimal 500 karakter</p>
                            </div>

                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label for="jumlah_default" class="block text-sm font-medium text-gray-700 mb-2">
                                        Jumlah Pemenang <span class="text-red-500">*</span>
                                    </label>
                                    <input type="number"
                                        name="jumlah_default"
                                        id="jumlah_default"
                                        value="<?= old('jumlah_default', 1) ?>"
                                        min="1"
                                        required
                                        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                        placeholder="1">
                                    <p class="mt-1 text-xs text-gray-500">Kuota pemenang untuk hadiah ini</p>
                                </div>

                                <div>
                                    <label for="urutan_display" class="block text-sm font-medium text-gray-700 mb-2">
                                        Urutan Tampil <span class="text-red-500">*</span>
                                    </label>
                                    <input type="number"
                                        name="urutan_display"
                                        id="urutan_display"
                                        value="<?= old('urutan_display', 1) ?>"
                                        min="1"
                                        required
                                        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                        placeholder="1">
                                    <p class="mt-1 text-xs text-gray-500">Urutan prioritas hadiah</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Prize Settings -->
                    <div class="form-section bg-white rounded-xl shadow-md p-6">
                        <h2 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <div class="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                                <i class="fas fa-cog text-purple-600"></i>
                            </div>
                            Pengaturan Undian
                        </h2>

                        <div class="space-y-6">
                            <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                <div class="flex-1">
                                    <label for="bolehMenangLebihDariSatu" class="font-medium text-gray-700">
                                        Boleh Menang Hadiah Lain
                                    </label>
                                    <p class="text-sm text-gray-500 mt-1">
                                        Peserta yang sudah menang hadiah ini masih bisa menang hadiah lain
                                    </p>
                                </div>
                                <label class="toggle-switch ml-4">
                                    <input type="checkbox"
                                        name="bolehMenangLebihDariSatu"
                                        id="bolehMenangLebihDariSatu"
                                        value="1"
                                        <?= old('bolehMenangLebihDariSatu') ? 'checked' : '' ?>>
                                    <span class="slider"></span>
                                </label>
                            </div>

                            <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                <div class="flex-1">
                                    <label for="bolehMenangLagiSamaPrize" class="font-medium text-gray-700">
                                        Boleh Menang Lagi (Same Prize)
                                    </label>
                                    <p class="text-sm text-gray-500 mt-1">
                                        Peserta bisa menang hadiah yang sama di ronde berbeda
                                    </p>
                                </div>
                                <label class="toggle-switch ml-4">
                                    <input type="checkbox"
                                        name="bolehMenangLagiSamaPrize"
                                        id="bolehMenangLagiSamaPrize"
                                        value="1"
                                        <?= old('bolehMenangLagiSamaPrize') ? 'checked' : '' ?>>
                                    <span class="slider"></span>
                                </label>
                            </div>
                        </div>
                    </div>

                    <!-- Media Upload -->
                    <div class="form-section bg-white rounded-xl shadow-md p-6">
                        <h2 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <div class="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                                <i class="fas fa-image text-green-600"></i>
                            </div>
                            Media
                        </h2>

                        <div class="space-y-6">
                            <!-- Gambar Hadiah -->
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">
                                    Gambar Hadiah
                                </label>
                                <div class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-indigo-500 transition-colors">
                                    <input type="file"
                                        name="gambar"
                                        id="gambar"
                                        accept="image/*"
                                        onchange="previewImage(this, 'gambarPreview')"
                                        class="hidden">

                                    <div id="gambarPreviewContainer" class="hidden mb-4">
                                        <img id="gambarPreview" class="file-preview mx-auto rounded-lg shadow-md">
                                    </div>

                                    <label for="gambar" class="cursor-pointer">
                                        <i class="fas fa-cloud-upload-alt text-4xl text-gray-400 mb-3"></i>
                                        <p class="text-gray-600">Klik untuk upload gambar hadiah</p>
                                        <p class="text-xs text-gray-500 mt-2">JPG, PNG max 20MB</p>
                                    </label>
                                </div>
                            </div>

                            <!-- Background Image -->
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">
                                    Background untuk Display Undian
                                </label>
                                <div class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-purple-500 transition-colors">
                                    <input type="file"
                                        name="background"
                                        id="background"
                                        accept="image/*"
                                        onchange="previewImage(this, 'bgPreview')"
                                        class="hidden">

                                    <div id="bgPreviewContainer" class="hidden mb-4">
                                        <img id="bgPreview" class="file-preview mx-auto rounded-lg shadow-md">
                                    </div>

                                    <label for="background" class="cursor-pointer">
                                        <i class="fas fa-panorama text-4xl text-gray-400 mb-3"></i>
                                        <p class="text-gray-600">Klik untuk upload background</p>
                                        <p class="text-xs text-gray-500 mt-2">Rekomendasi: 1920x1080, max 50MB</p>
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>


                </div>

                <!-- Sidebar (1 column) -->
                <div class="lg:col-span-1 space-y-6">

                    <!-- Tambahkan di dalam form -->
                    <div class="mb-4">
                        <label for="template_id" class="block text-sm font-medium text-gray-700 mb-2">
                            Pilih Template Hadiah (Opsional)
                        </label>
                        <select name="template_id" id="template_id" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
                            <option value="">-- Tidak menggunakan template --</option>
                            <?php foreach ($templates as $template): ?>
                                <option value="<?= $template['id'] ?>"
                                    <?= old('template_id') == $template['id'] ? 'selected' : '' ?>
                                    data-image="<?= $template['image_url'] ?? '' ?>"
                                    data-bg-image="<?= $template['bg_image_url'] ?? '' ?>"
                                    data-jumlah="<?= $template['jumlah_default'] ?? 1 ?>">
                                    <?= esc($template['name'] ?? $template['nama'] ?? 'Unknown') ?>
                                </option>
                            <?php endforeach; ?>
                        </select>
                        <p class="mt-1 text-xs text-gray-500">Pilih template untuk mengisi otomatis beberapa field</p>
                    </div>

                    <script>
                        // JavaScript untuk mengisi form otomatis saat template dipilih
                        document.getElementById('template_id').addEventListener('change', function() {
                            const selectedOption = this.options[this.selectedIndex];
                            if (selectedOption.value) {
                                // Isi field otomatis dari data-template
                                if (selectedOption.getAttribute('data-jumlah')) {
                                    document.getElementById('jumlah_default').value = selectedOption.getAttribute('data-jumlah');
                                }
                                // Tambahkan logika lainnya sesuai kebutuhan
                            }
                        });
                    </script>
                    <!-- Quick Tips -->
                    <div class="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-6 border border-indigo-200">
                        <h3 class="font-semibold text-indigo-900 mb-3 flex items-center">
                            <i class="fas fa-lightbulb text-yellow-500 mr-2"></i>
                            Tips Pengaturan
                        </h3>
                        <ul class="space-y-2 text-sm text-indigo-700">
                            <li class="flex items-start">
                                <i class="fas fa-check-circle text-green-500 mt-0.5 mr-2 flex-shrink-0"></i>
                                <span>Gunakan nama hadiah yang jelas dan menarik</span>
                            </li>
                            <li class="flex items-start">
                                <i class="fas fa-check-circle text-green-500 mt-0.5 mr-2 flex-shrink-0"></i>
                                <span>Upload gambar berkualitas untuk display yang baik</span>
                            </li>
                            <li class="flex items-start">
                                <i class="fas fa-check-circle text-green-500 mt-0.5 mr-2 flex-shrink-0"></i>
                                <span>Background akan ditampilkan full-screen saat undian</span>
                            </li>
                            <li class="flex items-start">
                                <i class="fas fa-check-circle text-green-500 mt-0.5 mr-2 flex-shrink-0"></i>
                                <span>Urutan tampil menentukan prioritas hadiah</span>
                            </li>
                        </ul>
                    </div>

                    <!-- Prize Preview Card -->
                    <div class="bg-white rounded-xl shadow-md p-6">
                        <h3 class="font-semibold text-gray-800 mb-3">Preview Kartu Hadiah</h3>
                        <div class="border-2 border-gray-200 rounded-lg p-4">
                            <div class="h-32 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-lg mb-3 flex items-center justify-center">
                                <i class="fas fa-gift text-white text-3xl opacity-50"></i>
                            </div>
                            <h4 id="previewNama" class="font-bold text-gray-800 mb-1">Nama Hadiah</h4>
                            <p id="previewDeskripsi" class="text-xs text-gray-500 mb-2">Deskripsi hadiah</p>
                            <div class="flex items-center justify-between text-xs">
                                <span class="text-gray-500">Kuota:</span>
                                <span id="previewKuota" class="font-bold">1</span>
                            </div>
                        </div>
                    </div>

                    <!-- Action Buttons -->
                    <div class="sticky top-4">
                        <button type="submit"
                            class="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-3 rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 font-medium mb-3">
                            <i class="fas fa-save mr-2"></i>Simpan Hadiah
                        </button>

                        <a href="<?= base_url('hadiah') ?>"
                            class="block w-full text-center bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 transition-colors font-medium">
                            <i class="fas fa-times mr-2"></i>Batal
                        </a>
                    </div>
                </div>
            </div>
        </form>
    </main>
    <!-- Mobile Navbar -->
    <?= view('navbar/mobile', ['activePage' => $activePage ?? '']) ?>
    <script>
        // Preview image upload
        function previewImage(input, previewId) {
            const preview = document.getElementById(previewId);
            const container = document.getElementById(previewId + 'Container');

            if (input.files && input.files[0]) {
                const reader = new FileReader();

                reader.onload = function(e) {
                    preview.src = e.target.result;
                    container.classList.remove('hidden');
                }

                reader.readAsDataURL(input.files[0]);
            }
        }

        // Live preview update
        document.getElementById('nama').addEventListener('input', function() {
            document.getElementById('previewNama').textContent = this.value || 'Nama Hadiah';
        });

        document.getElementById('deskripsi').addEventListener('input', function() {
            document.getElementById('previewDeskripsi').textContent = this.value || 'Deskripsi hadiah';
        });

        document.getElementById('jumlah_default').addEventListener('input', function() {
            document.getElementById('previewKuota').textContent = this.value || '1';
        });

        // Form validation
        document.querySelector('form').addEventListener('submit', function(e) {
            const nama = document.getElementById('nama').value.trim();
            const jumlah = document.getElementById('jumlah_default').value;

            if (nama.length < 3) {
                e.preventDefault();
                alert('Nama hadiah minimal 3 karakter');
                return false;
            }

            if (jumlah < 1) {
                e.preventDefault();
                alert('Jumlah pemenang minimal 1');
                return false;
            }

            // Check file sizes
            const gambar = document.getElementById('gambar').files[0];
            const background = document.getElementById('background').files[0];

            if (gambar && gambar.size > 2 * 10240 * 10240) {
                e.preventDefault();
                alert('Ukuran gambar maksimal 20MB');
                return false;
            }

            if (background && background.size > 5 * 10240 * 10240) {
                e.preventDefault();
                alert('Ukuran background maksimal 50MB');
                return false;
            }
        });
    </script>
</body>

</html>