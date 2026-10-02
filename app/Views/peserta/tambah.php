<!-- Location view/peserta/tambah.php -->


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

    <!-- Toast Notification -->
    <div id="toast" class="fixed top-20 right-5 z-50 hidden max-w-sm w-full shadow-lg rounded-lg pointer-events-auto ring-1 ring-black ring-opacity-5 overflow-hidden transition-transform transform">
        <div class="p-4 flex items-start">
            <div id="toast-icon" class="flex-shrink-0"></div>
            <div class="ml-3 w-0 flex-1 pt-0.5">
                <p id="toast-message" class="text-sm text-gray-900"></p>
            </div>
            <button onclick="hideToast()" class="ml-4 flex-shrink-0 inline-flex text-gray-400 hover:text-gray-600">
                <i class="fas fa-times"></i>
            </button>
        </div>
    </div>

    <?php if (session()->getFlashdata('toast')): ?>
        <script>
            const toastData = <?= json_encode(session()->getFlashdata('toast')) ?>;
            document.addEventListener('DOMContentLoaded', () => {
                showToast(toastData.message, toastData.type);
            });
        </script>
    <?php endif; ?>

    <!-- Navbar -->
    <?= view('navbar/navbar', ['activePage' => $activePage ?? '']) ?>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <?php
        $breadcrumb = [
            ['label' => 'Dashboard', 'url' => base_url('dashboard')],
            ['label' => 'Peserta', 'url' => base_url('peserta')],
            ['label' => 'Tambah', 'url' => null]
        ];
        ?>
        <?= view('navbar/breadcrumb', ['items' => $breadcrumb ?? []]) ?>

        <!-- Main Content -->
        <main class="max-w-4xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
            <!-- Header Section -->
            <div class="mb-6 flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
                <div>
                    <h1 class="text-2xl sm:text-3xl font-bold text-gray-900">Tambah Peserta</h1>
                    <p class="mt-1 text-gray-600 text-sm sm:text-base">Tambahkan peserta baru ke dalam sistem</p>
                </div>
                <a href="<?= base_url('peserta') ?>"
                    class="inline-flex items-center justify-center bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 text-sm sm:text-base">
                    <i class="fas fa-arrow-left mr-2"></i>Kembali
                </a>
            </div>


            <!-- Form Errors -->
            <?php if (session()->getFlashdata('errors')): ?>
                <div class="mb-4 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
                    <div class="flex">
                        <i class="fas fa-exclamation-circle text-red-500 mt-0.5"></i>
                        <div class="ml-3">
                            <p class="text-red-700 font-medium">Terdapat kesalahan dalam pengisian form:</p>
                            <ul class="mt-2 text-red-600 text-sm list-disc list-inside">
                                <?php foreach (session()->getFlashdata('errors') as $error): ?>
                                    <li><?= esc($error) ?></li>
                                <?php endforeach; ?>
                            </ul>
                        </div>
                    </div>
                </div>
            <?php endif; ?>

            <!-- Form Section -->
            <div class="bg-white rounded-xl shadow-md p-6">
                <form action="<?= base_url('peserta/simpan') ?>" method="post" enctype="multipart/form-data">
                    <?= csrf_field() ?>
                    <div class="grid grid-cols-1 gap-6">
                        <!-- Avatar -->
                        <div class="flex flex-col items-center mb-4">
                            <div class="mb-4">
                                <img id="avatar-preview" src="<?= base_url('assets/img/default-avatar.png') ?>" alt="Preview Avatar" class="avatar-preview">
                            </div>
                            <label class="cursor-pointer bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
                                <i class="fas fa-upload mr-2"></i>Pilih Foto
                                <input type="file" name="avatar" id="avatar" class="hidden" accept="image/*" onchange="previewImage(this)">
                            </label>
                            <p class="mt-2 text-xs text-gray-500">Format: JPG, JPEG, PNG (Maks. 2MB)</p>
                        </div>

                        <!-- Nama -->
                        <div>
                            <label for="nama" class="block text-sm font-medium text-gray-700 mb-1">Nama Peserta *</label>
                            <input type="text" id="nama" name="nama" value="<?= old('nama') ?>" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" placeholder="Masukkan nama lengkap" required>
                        </div>

                        <!-- Kontak -->
                        <div>
                            <label for="kontak" class="block text-sm font-medium text-gray-700 mb-1">Kontak</label>
                            <input type="text" id="kontak" name="kontak" value="<?= old('kontak') ?>" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" placeholder="Email atau nomor telepon">
                        </div>

                        <!-- Kupon -->
                        <div>
                            <label for="kupon_undian" class="block text-sm font-medium text-gray-700 mb-1">Kupon Undian</label>
                            <input type="text" id="kupon_undian" name="kupon_undian" value="<?= old('kupon_undian') ?>" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" placeholder="Kosongkan untuk generate otomatis">
                            <p class="mt-1 text-xs text-gray-500">Format: RCK-XXXXX (5 karakter alfanumerik)</p>
                        </div>
                    </div>

                    <!-- Action Buttons -->
                    <div class="mt-8 flex justify-end space-x-3">
                        <a href="<?= base_url('peserta') ?>" class="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300">Batal</a>
                        <button type="submit" class="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-6 py-2 rounded-lg hover:from-indigo-600 hover:to-purple-700">
                            <i class="fas fa-save mr-2"></i>Simpan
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
                    reader.onload = e => preview.src = e.target.result;
                    reader.readAsDataURL(file);
                }
            }

            function showToast(message, type = 'success') {
                const toast = document.getElementById('toast');
                const toastIcon = document.getElementById('toast-icon');
                const toastMessage = document.getElementById('toast-message');

                toastMessage.textContent = message;

                toast.className = 'fixed top-20 right-5 z-50 hidden max-w-sm w-full shadow-lg rounded-lg pointer-events-auto ring-1 ring-black ring-opacity-5 overflow-hidden transition-transform transform';

                if (type === 'success') {
                    toast.classList.add('bg-green-50', 'ring-green-500');
                    toastIcon.innerHTML = '<i class="fas fa-check-circle text-green-500 text-xl"></i>';
                } else if (type === 'error') {
                    toast.classList.add('bg-red-50', 'ring-red-500');
                    toastIcon.innerHTML = '<i class="fas fa-exclamation-circle text-red-500 text-xl"></i>';
                }

                toast.classList.remove('hidden');
                toast.classList.add('translate-y-0');

                setTimeout(() => hideToast(), 4000);
            }

            function hideToast() {
                const toast = document.getElementById('toast');
                toast.classList.add('hidden');
            }
        </script>

</body>

</html>