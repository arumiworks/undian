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

        .success-badge {
            animation: pulse 2s infinite;
        }

        @keyframes pulse {

            0%,
            100% {
                opacity: 1;
            }

            50% {
                opacity: 0.5;
            }
        }

        .template-option {
            border: 1px solid #e5e7eb;
            border-radius: 0.5rem;
            padding: 0.75rem;
            margin-bottom: 0.5rem;
            cursor: pointer;
            transition: all 0.2s;
        }

        .template-option:hover {
            background-color: #f9fafb;
        }

        .template-option.selected {
            border-color: #6366f1;
            background-color: #eff6ff;
        }

        .upload-progress {
            height: 4px;
            background-color: #e5e7eb;
            border-radius: 2px;
            overflow: hidden;
            margin-top: 0.5rem;
        }

        .upload-progress-bar {
            height: 100%;
            background-color: #10b981;
            width: 0%;
            transition: width 0.3s;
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
                <li class="text-gray-900 font-medium">Edit</li>
            </ol>
        </nav>

        <!-- Header with Prize Info -->
        <div class="mb-6 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white">
            <div class="flex items-center justify-between">
                <div>
                    <h1 class="text-3xl font-bold">Edit Hadiah</h1>
                    <p class="mt-2 opacity-90">Mengubah: <?= esc($hadiah['nama']) ?></p>
                </div>
                <div class="text-right">
                    <p class="text-sm opacity-75">Hadiah ID</p>
                    <p class="text-2xl font-bold">#<?= str_pad($hadiah['id'], 4, '0', STR_PAD_LEFT) ?></p>
                </div>
            </div>
        </div>

        <!-- Warning if prize has winners -->
        <?php
        // Query untuk mengecek apakah hadiah sudah memiliki pemenang
        $db = \Config\Database::connect();
        $winnerCount = $db->table('pemenang')
            ->where('hadiah_id', $hadiah['id'])
            ->where('dibatalkan', 0)
            ->countAllResults();
        $hasWinners = $winnerCount > 0;
        ?>

        <?php if ($hasWinners): ?>
            <div class="mb-6 warning-box rounded-lg p-4">
                <div class="flex">
                    <i class="fas fa-exclamation-triangle text-amber-600 mt-0.5"></i>
                    <div class="ml-3">
                        <p class="text-amber-800 font-medium">Peringatan: Hadiah sudah memiliki pemenang</p>
                        <p class="text-amber-700 text-sm mt-1">
                            Hadiah ini sudah memiliki <?= $winnerCount ?> pemenang. Perubahan pada jumlah pemenang atau pengaturan undian mungkin mempengaruhi hasil undian yang sudah berjalan.
                        </p>
                    </div>
                </div>
            </div>
        <?php endif; ?>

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

        <!-- Success Message -->
        <?php if (session()->get('success')): ?>
            <div class="mb-6 bg-green-50 border-l-4 border-green-500 p-4 rounded-lg">
                <div class="flex">
                    <i class="fas fa-check-circle text-green-500 mt-0.5"></i>
                    <div class="ml-3">
                        <p class="text-green-700 font-medium"><?= session()->get('success') ?></p>
                    </div>
                </div>
            </div>
        <?php endif; ?>

        <!-- Form -->
        <form action="<?= base_url('hadiah/update/' . $hadiah['id']) ?>" method="post" id="hadiahForm">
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
                                    value="<?= old('nama', $hadiah['nama']) ?>"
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
                                    placeholder="Deskripsi singkat hadiah (opsional)"><?= old('deskripsi', $hadiah['deskripsi']) ?></textarea>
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
                                        value="<?= old('jumlah_default', $hadiah['jumlah_default']) ?>"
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
                                        value="<?= old('urutan_display', $hadiah['urutan_display']) ?>"
                                        min="1"
                                        required
                                        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                        placeholder="1">
                                    <p class="mt-1 text-xs text-gray-500">Urutan prioritas hadiah</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Template Selection -->
                    <?php if (!empty($templates)): ?>
                    <div class="form-section bg-white rounded-xl shadow-md p-6">
                        <h2 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                                <i class="fas fa-palette text-blue-600"></i>
                            </div>
                            Template Hadiah
                        </h2>

                        <div class="mb-4">
                            <label for="template_id" class="block text-sm font-medium text-gray-700 mb-2">
                                Pilih Template Hadiah (Opsional)
                            </label>
                            <select name="template_id" id="template_id" 
                                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
                                <option value="">-- Tidak menggunakan template --</option>
                                <?php foreach ($templates as $template): ?>
                                    <option value="<?= $template['id'] ?>" 
                                        <?= (isset($hadiah['template_id']) && $hadiah['template_id'] == $template['id']) ? 'selected' : '' ?>
                                        data-image="<?= $template['image_url'] ?? '' ?>"
                                        data-bg-image="<?= $template['bg_image_url'] ?? '' ?>"
                                        data-jumlah="<?= $template['jumlah_default'] ?? 1 ?>">
                                        <?= esc($template['name']) ?>
                                    </option>
                                <?php endforeach; ?>
                            </select>
                            <p class="mt-1 text-xs text-gray-500">Pilih template untuk mengisi otomatis beberapa field</p>
                        </div>

                        <div id="templatePreview" class="hidden mt-4 p-4 bg-gray-50 rounded-lg">
                            <h3 class="font-medium text-gray-700 mb-2">Preview Template</h3>
                            <div class="flex space-x-4">
                                <div class="flex-1">
                                    <p class="text-sm text-gray-600">Gambar Hadiah:</p>
                                    <img id="templateImagePreview" class="w-full h-32 object-contain mt-2 bg-white rounded border">
                                </div>
                                <div class="flex-1">
                                    <p class="text-sm text-gray-600">Background:</p>
                                    <img id="templateBgPreview" class="w-full h-32 object-contain mt-2 bg-white rounded border">
                                </div>
                            </div>
                            <div class="mt-3 text-sm">
                                <p>Jumlah Default: <span id="templateJumlahPreview" class="font-medium"></span></p>
                            </div>
                        </div>
                    </div>
                    <?php endif; ?>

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
                                        <?= old('bolehMenangLebihDariSatu', $hadiah['bolehMenangLebihDariSatu']) ? 'checked' : '' ?>>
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
                                        <?= old('bolehMenangLagiSamaPrize', $hadiah['bolehMenangLagiSamaPrize']) ? 'checked' : '' ?>>
                                    <span class="slider"></span>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Sidebar (1 column) -->
                <div class="lg:col-span-1 space-y-6">
                    <!-- Media Upload Section -->
                    <div class="form-section bg-white rounded-xl shadow-md p-6">
                        <h2 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <div class="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                                <i class="fas fa-image text-green-600"></i>
                            </div>
                            Media
                        </h2>

                        <!-- Current Prize Image -->
                        <div class="mb-6">
                            <label class="block text-sm font-medium text-gray-700 mb-2">
                                Gambar Hadiah
                            </label>
                            <?php if ($hadiah['gambar_url']): ?>
                                <div class="image-container mb-2">
                                    <img src="<?= $hadiah['gambar_url'] ?>?t=<?= time() ?>"
                                        alt="<?= esc($hadiah['nama']) ?>"
                                        class="w-full h-48 object-contain rounded-lg shadow-md bg-white">
                                    <div class="image-overlay">
                                        <button type="button"
                                            onclick="showUploadModal('gambar')"
                                            class="bg-white text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-100">
                                            <i class="fas fa-camera mr-2"></i>Ganti Gambar
                                        </button>
                                    </div>
                                </div>
                            <?php else: ?>
                                <div class="h-48 bg-gray-100 rounded-lg flex items-center justify-center mb-2">
                                    <div class="text-center">
                                        <i class="fas fa-image text-gray-400 text-4xl mb-2"></i>
                                        <p class="text-gray-500">Belum ada gambar</p>
                                        <button type="button"
                                            onclick="showUploadModal('gambar')"
                                            class="mt-2 text-indigo-600 hover:text-indigo-700 text-sm font-medium">
                                            Upload Gambar
                                        </button>
                                    </div>
                                </div>
                            <?php endif; ?>
                            <p class="text-xs text-gray-500">Format: JPG, PNG (Maks. 20MB)</p>
                        </div>

                        <!-- Current Background -->
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">
                                Background Display
                            </label>
                            <?php if ($hadiah['bg_image_url']): ?>
                                <div class="image-container mb-2">
                                    <img src="<?= $hadiah['bg_image_url'] ?>?t=<?= time() ?>"
                                        alt="Background"
                                        class="w-full h-48 object-contain rounded-lg shadow-md bg-white">
                                    <div class="image-overlay">
                                        <button type="button"
                                            onclick="showUploadModal('background')"
                                            class="bg-white text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-100">
                                            <i class="fas fa-image mr-2"></i>Ganti Background
                                        </button>
                                    </div>
                                </div>
                            <?php else: ?>
                                <div class="h-48 bg-gray-100 rounded-lg flex items-center justify-center mb-2">
                                    <div class="text-center">
                                        <i class="fas fa-panorama text-gray-400 text-4xl mb-2"></i>
                                        <p class="text-gray-500">Belum ada background</p>
                                        <button type="button"
                                            onclick="showUploadModal('background')"
                                            class="mt-2 text-purple-600 hover:text-purple-700 text-sm font-medium">
                                            Upload Background
                                        </button>
                                    </div>
                                </div>
                            <?php endif; ?>
                            <p class="text-xs text-gray-500">Format: JPG, PNG (Maks. 50MB)</p>
                        </div>
                    </div>

                    <!-- Status Card -->
                    <div class="bg-white rounded-xl shadow-md p-6">
                        <h3 class="font-semibold text-gray-800 mb-4">Status Hadiah</h3>

                        <div class="space-y-3">
                            <div class="flex items-center justify-between py-2 border-b border-gray-200">
                                <span class="text-sm text-gray-600">Created</span>
                                <span class="text-sm font-medium"><?= date('d/m/Y', strtotime($hadiah['created_at'])) ?></span>
                            </div>

                            <?php if ($hadiah['updated_at'] && $hadiah['updated_at'] != $hadiah['created_at']): ?>
                                <div class="flex items-center justify-between py-2 border-b border-gray-200">
                                    <span class="text-sm text-gray-600">Last Update</span>
                                    <span class="text-sm font-medium"><?= date('d/m/Y H:i', strtotime($hadiah['updated_at'])) ?></span>
                                </div>
                            <?php endif; ?>

                            <div class="flex items-center justify-between py-2">
                                <span class="text-sm text-gray-600">Total Pemenang</span>
                                <span class="text-lg font-bold text-indigo-600"><?= $winnerCount ?></span>
                            </div>
                        </div>

                        <?php if ($hasWinners): ?>
                            <div class="warning-box rounded-lg p-4 mt-4">
                                <p class="text-sm text-amber-800">
                                    <i class="fas fa-exclamation-triangle mr-2"></i>
                                    Hadiah ini sudah memiliki <?= $winnerCount ?> pemenang. Perubahan pengaturan tidak akan mempengaruhi pemenang yang sudah ada.
                                </p>
                            </div>
                        <?php endif; ?>
                    </div>

                    <!-- Preview Card -->
                    <div class="bg-white rounded-xl shadow-md p-6">
                        <h3 class="font-semibold text-gray-800 mb-3">Preview Kartu</h3>
                        <div class="border-2 border-gray-200 rounded-lg p-4">
                            <div class="h-32 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-lg mb-3 overflow-hidden">
                                <?php if ($hadiah['gambar_url']): ?>
                                    <img src="<?= $hadiah['gambar_url'] ?>?t=<?= time() ?>"
                                        alt="Preview"
                                        id="cardPreviewImage"
                                        class="w-full h-full object-contain bg-white">
                                <?php else: ?>
                                    <div class="w-full h-full flex items-center justify-center bg-gray-100">
                                        <i class="fas fa-gift text-gray-400 text-3xl"></i>
                                    </div>
                                <?php endif; ?>
                            </div>
                            <h4 id="previewNama" class="font-bold text-gray-800 mb-1"><?= esc($hadiah['nama']) ?></h4>
                            <p id="previewDeskripsi" class="text-xs text-gray-500 mb-2 line-clamp-2">
                                <?= esc($hadiah['deskripsi'] ?? 'Deskripsi hadiah') ?>
                            </p>
                            <div class="flex items-center justify-between text-xs">
                                <span class="text-gray-500">Kuota:</span>
                                <span id="previewKuota" class="font-bold"><?= $hadiah['jumlah_default'] ?></span>
                            </div>
                            <div class="flex flex-wrap gap-1 mt-2" id="badgesContainer">
                                <?php if ($hadiah['bolehMenangLebihDariSatu']): ?>
                                    <span class="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full" id="badgeMulti">
                                        Multi Win
                                    </span>
                                <?php endif; ?>
                                <?php if ($hadiah['bolehMenangLagiSamaPrize']): ?>
                                    <span class="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full" id="badgeRewin">
                                        Re-Win
                                    </span>
                                <?php endif; ?>
                            </div>
                        </div>
                    </div>

                    <!-- Action Buttons -->
                    <div class="sticky top-4">
                        <button type="submit"
                            class="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-3 rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 font-medium mb-3">
                            <i class="fas fa-save mr-2"></i>Simpan Perubahan
                        </button>

                        <a href="<?= base_url('hadiah') ?>"
                            class="block w-full text-center bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 transition-colors font-medium">
                            <i class="fas fa-times mr-2"></i>Batal
                        </a>

                        <?php if (!$hasWinners): ?>
                            <button type="button"
                                onclick="hapusHadiah(<?= $hadiah['id'] ?>)"
                                class="w-full mt-3 bg-red-50 text-red-600 py-3 rounded-lg hover:bg-red-100 transition-colors font-medium border border-red-200">
                                <i class="fas fa-trash mr-2"></i>Hapus Hadiah
                            </button>
                        <?php endif; ?>
                    </div>
                </div>
            </div>
        </form>
    </main>

    <!-- Upload Modal -->
    <div id="uploadModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 hidden">
        <div class="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 class="text-lg font-semibold text-gray-800 mb-4" id="modalTitle">Upload Gambar</h3>
            
            <form id="uploadForm" enctype="multipart/form-data">
                <input type="file" id="fileInput" class="hidden" accept="image/*">
                
                <div class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer" 
                     id="dropZone" onclick="document.getElementById('fileInput').click()">
                    <i class="fas fa-cloud-upload-alt text-gray-400 text-4xl mb-2"></i>
                    <p class="text-gray-600">Klik atau drop file di sini</p>
                    <p class="text-xs text-gray-500 mt-1" id="fileTypeDesc">Format: JPG, PNG (Maks. 20MB)</p>
                </div>
                
                <div class="mt-4 hidden" id="previewContainer">
                    <p class="text-sm font-medium text-gray-700 mb-2">Preview:</p>
                    <img id="uploadPreview" class="w-full h-40 object-contain rounded-lg border">
                </div>
                
                <div class="upload-progress mt-4 hidden" id="progressContainer">
                    <div class="upload-progress-bar" id="progressBar"></div>
                </div>
                
                <div class="mt-6 flex justify-end space-x-3">
                    <button type="button" onclick="hideUploadModal()" 
                            class="px-4 py-2 text-gray-600 hover:text-gray-800">
                        Batal
                    </button>
                    <button type="button" id="uploadButton" onclick="uploadFile()" 
                            class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50" disabled>
                        Upload
                    </button>
                </div>
            </form>
        </div>
    </div>

    <!-- Mobile Navbar -->
    <?= view('navbar/mobile', ['activePage' => $activePage ?? '']) ?>

    <script>
        // Global variables
        let currentUploadType = '';
        let formChanged = false;
        let selectedFile = null;

        // Template selection functionality
        document.addEventListener('DOMContentLoaded', function() {
            // Initialize template selection
            const templateSelect = document.getElementById('template_id');
            if (templateSelect) {
                templateSelect.addEventListener('change', handleTemplateChange);
                
                // Trigger change on load if a template is selected
                if (templateSelect.value) {
                    handleTemplateChange.call(templateSelect);
                }
            }

            // Live preview update
            document.getElementById('nama').addEventListener('input', function() {
                document.getElementById('previewNama').textContent = this.value || 'Nama Hadiah';
                formChanged = true;
            });

            document.getElementById('deskripsi').addEventListener('input', function() {
                document.getElementById('previewDeskripsi').textContent = this.value || 'Deskripsi hadiah';
                formChanged = true;
            });

            document.getElementById('jumlah_default').addEventListener('input', function() {
                document.getElementById('previewKuota').textContent = this.value || '1';
                formChanged = true;
            });

            // Toggle badge preview
            document.getElementById('bolehMenangLebihDariSatu').addEventListener('change', function() {
                updateBadge('badgeMulti', 'Multi Win', 'blue', this.checked);
                formChanged = true;
            });

            document.getElementById('bolehMenangLagiSamaPrize').addEventListener('change', function() {
                updateBadge('badgeRewin', 'Re-Win', 'purple', this.checked);
                formChanged = true;
            });

            // File upload handling
            setupFileUpload();
        });

        // Template change handler
        function handleTemplateChange() {
            const selectedOption = this.options[this.selectedIndex];
            const previewContainer = document.getElementById('templatePreview');
            
            if (selectedOption.value) {
                previewContainer.classList.remove('hidden');
                
                // Update preview images
                const imageUrl = selectedOption.getAttribute('data-image');
                const bgUrl = selectedOption.getAttribute('data-bg-image');
                const jumlah = selectedOption.getAttribute('data-jumlah');
                
                document.getElementById('templateImagePreview').src = imageUrl || '';
                document.getElementById('templateBgPreview').src = bgUrl || '';
                document.getElementById('templateJumlahPreview').textContent = jumlah || '1';
                
                // Auto-fill jumlah if empty
                if (jumlah && (!document.getElementById('jumlah_default').value || confirm('Ganti jumlah pemenang dengan nilai dari template?'))) {
                    document.getElementById('jumlah_default').value = jumlah;
                    document.getElementById('previewKuota').textContent = jumlah;
                }
                
                formChanged = true;
            } else {
                previewContainer.classList.add('hidden');
            }
        }

        // Update badge display
        function updateBadge(id, text, color, show) {
            let badge = document.getElementById(id);
            const container = document.getElementById('badgesContainer');
            
            if (show && !badge) {
                badge = document.createElement('span');
                badge.id = id;
                badge.className = `px-2 py-1 bg-${color}-100 text-${color}-700 text-xs rounded-full`;
                badge.textContent = text;
                container.appendChild(badge);
            } else if (!show && badge) {
                badge.remove();
            }
        }

        // Setup file upload functionality
        function setupFileUpload() {
            const fileInput = document.getElementById('fileInput');
            const dropZone = document.getElementById('dropZone');
            
            // File input change
            fileInput.addEventListener('change', function(e) {
                if (this.files && this.files[0]) {
                    handleFileSelection(this.files[0]);
                }
            });
            
            // Drag and drop
            dropZone.addEventListener('dragover', function(e) {
                e.preventDefault();
                this.classList.add('border-indigo-500', 'bg-indigo-50');
            });
            
            dropZone.addEventListener('dragleave', function(e) {
                e.preventDefault();
                this.classList.remove('border-indigo-500', 'bg-indigo-50');
            });
            
            dropZone.addEventListener('drop', function(e) {
                e.preventDefault();
                this.classList.remove('border-indigo-500', 'bg-indigo-50');
                
                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    handleFileSelection(e.dataTransfer.files[0]);
                }
            });
        }

        // Handle file selection
        function handleFileSelection(file) {
            // Validate file type
            const validTypes = ['image/jpeg', 'image/png', 'image/jpg'];
            if (!validTypes.includes(file.type)) {
                alert('Format file tidak didukung. Harap pilih file JPG atau PNG.');
                return;
            }
            
            // Validate file size based on type
            const maxSize = currentUploadType === 'background' ? 50 : 20; // in MB
            if (file.size > maxSize * 1024 * 1024) {
                alert(`Ukuran file terlalu besar. Maksimal ${maxSize}MB.`);
                return;
            }
            
            selectedFile = file;
            
            // Show preview
            const reader = new FileReader();
            reader.onload = function(e) {
                document.getElementById('uploadPreview').src = e.target.result;
                document.getElementById('previewContainer').classList.remove('hidden');
                document.getElementById('uploadButton').disabled = false;
            };
            reader.readAsDataURL(file);
        }

        // Show upload modal
        function showUploadModal(type) {
            currentUploadType = type;
            const modal = document.getElementById('uploadModal');
            const title = document.getElementById('modalTitle');
            const fileDesc = document.getElementById('fileTypeDesc');
            
            // Reset form
            document.getElementById('fileInput').value = '';
            document.getElementById('previewContainer').classList.add('hidden');
            document.getElementById('progressContainer').classList.add('hidden');
            document.getElementById('uploadButton').disabled = true;
            selectedFile = null;
            
            // Update modal based on type
            if (type === 'background') {
                title.textContent = 'Upload Background';
                fileDesc.textContent = 'Format: JPG, PNG (Maks. 50MB)';
            } else {
                title.textContent = 'Upload Gambar Hadiah';
                fileDesc.textContent = 'Format: JPG, PNG (Maks. 20MB)';
            }
            
            modal.classList.remove('hidden');
        }

        // Hide upload modal
        function hideUploadModal() {
            document.getElementById('uploadModal').classList.add('hidden');
        }

        // Upload file
        function uploadFile() {
            if (!selectedFile) return;
            
            const formData = new FormData();
            formData.append(currentUploadType, selectedFile);
            formData.append('<?= csrf_token() ?>', '<?= csrf_hash() ?>');
            
            const progressBar = document.getElementById('progressBar');
            const progressContainer = document.getElementById('progressContainer');
            const uploadButton = document.getElementById('uploadButton');
            
            // Show progress bar
            progressContainer.classList.remove('hidden');
            uploadButton.disabled = true;
            
            // Determine endpoint
            const endpoint = currentUploadType === 'background' 
                ? '<?= base_url("hadiah/uploadBackground/") ?><?= $hadiah["id"] ?>'
                : '<?= base_url("hadiah/uploadGambar/") ?><?= $hadiah["id"] ?>';
            
            // Send AJAX request
            const xhr = new XMLHttpRequest();
            
            xhr.upload.addEventListener('progress', function(e) {
                if (e.lengthComputable) {
                    const percentComplete = (e.loaded / e.total) * 100;
                    progressBar.style.width = percentComplete + '%';
                }
            });
            
            xhr.addEventListener('load', function() {
                if (xhr.status === 200) {
                    const response = JSON.parse(xhr.responseText);
                    if (response.success) {
                        // Success
                        alert('Upload berhasil!');
                        hideUploadModal();
                        location.reload(); // Reload to show new image
                    } else {
                        // Error
                        alert(response.message || 'Terjadi kesalahan saat upload');
                        hideUploadModal();
                    }
                } else {
                    alert('Terjadi kesalahan saat upload');
                    hideUploadModal();
                }
            });
            
            xhr.addEventListener('error', function() {
                alert('Terjadi kesalahan saat upload');
                hideUploadModal();
            });
            
            xhr.open('POST', endpoint, true);
            xhr.send(formData);
        }

        // Form validation
        document.getElementById('hadiahForm').addEventListener('submit', function(e) {
            const nama = document.getElementById('nama').value.trim();
            const jumlah = document.getElementById('jumlah_default').value;
            const urutan = document.getElementById('urutan_display').value;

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

            if (urutan < 1) {
                e.preventDefault();
                alert('Urutan tampil minimal 1');
                return false;
            }

            // Show loading state
            const submitBtn = e.target.querySelector('button[type="submit"]');
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Menyimpan...';
            submitBtn.disabled = true;
            
            formChanged = false;
        });

        // Delete hadiah
        function hapusHadiah(id) {
            if (!confirm('Apakah Anda yakin ingin menghapus hadiah ini?\n\nPeringatan: Tindakan ini tidak dapat dibatalkan!')) {
                return;
            }

            fetch(`<?= base_url('hadiah/hapus') ?>/${id}`, {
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
                        window.location.href = '<?= base_url('hadiah') ?>';
                    } else {
                        alert(data.message || 'Gagal menghapus hadiah');
                    }
                })
                .catch(error => {
                    console.error('Error:', error);
                    alert('Terjadi kesalahan saat menghapus');
                });
        }

        // Show unsaved changes warning
        window.addEventListener('beforeunload', function(e) {
            if (formChanged) {
                e.preventDefault();
                e.returnValue = 'Ada perubahan yang belum disimpan. Yakin ingin meninggalkan halaman?';
            }
        });

        // Image zoom on click
        document.querySelectorAll('.image-container img').forEach(img => {
            img.style.cursor = 'pointer';
            img.addEventListener('click', function() {
                // Create modal for image preview
                const modal = document.createElement('div');
                modal.className = 'fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4';
                modal.onclick = function() {
                    modal.remove();
                };

                const modalImg = document.createElement('img');
                modalImg.src = this.src;
                modalImg.className = 'max-w-full max-h-full object-contain';

                modal.appendChild(modalImg);
                document.body.appendChild(modal);
            });
        });
    </script>
</body>

</html>