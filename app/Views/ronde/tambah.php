<!-- location view/ronde/tambah.php -->


<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= esc($title) ?> - Sistem Undian Rucika</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
    <style>
        body {
            font-family: 'Inter', sans-serif;
        }
    </style>
</head>

<body class="bg-gray-50">
    <!-- Navbar -->
    <?= view('navbar/navbar', ['activePage' => $activePage ?? '']) ?>


    <!-- Main Content -->
    <main class="max-w-3xl mx-auto py-6 px-4 sm:px-6 lg:px-8">

        <?php
        $breadcrumb = [
            ['label' => 'Dashboard', 'url' => base_url('')],
            ['label' => 'Ronde', 'url' => base_url('ronde')],
            ['label' => 'Tambah', 'url' => null],
        ];
        ?>
        <?= view('navbar/breadcrumb', ['items' => $breadcrumb ?? []]) ?>
        <!-- Header Section -->
        <div class="mb-8">
            <h1 class="text-3xl font-bold text-gray-900">Tambah Ronde</h1>
            <p class="mt-1 text-gray-600">Buat ronde undian baru untuk acara</p>
        </div>

        <!-- Form Section -->
        <div class="bg-white rounded-xl shadow-md p-6">
            <form action="<?= base_url('ronde/simpan') ?>" method="POST">
                <?= csrf_field() ?>

                <!-- Nama Ronde -->
                <div class="mb-6">
                    <label for="nama" class="block text-sm font-medium text-gray-700 mb-2">Nama Ronde</label>
                    <input type="text" id="nama" name="nama" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                        value="<?= old('nama') ?>" placeholder="Contoh: Ronde 1 - Doorprize" required>
                    <?php if (isset($validation) && $validation->hasError('nama')): ?>
                        <p class="mt-1 text-sm text-red-600"><?= $validation->getError('nama') ?></p>
                    <?php endif; ?>
                </div>

                <!-- Urutan -->
                <div class="mb-6">
                    <label for="urutan" class="block text-sm font-medium text-gray-700 mb-2">Urutan</label>
                    <input type="number" id="urutan" name="urutan" min="1" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                        value="<?= old('urutan', $lastUrutan) ?>" required>
                    <?php if (isset($validation) && $validation->hasError('urutan')): ?>
                        <p class="mt-1 text-sm text-red-600"><?= $validation->getError('urutan') ?></p>
                    <?php endif; ?>
                    <p class="mt-1 text-sm text-gray-500">Urutan untuk menampilkan ronde (angka lebih kecil ditampilkan lebih awal)</p>
                </div>

                <!-- Status -->
                <div class="mb-6">
                    <label for="status" class="block text-sm font-medium text-gray-700 mb-2">Status</label>
                    <select id="status" name="status" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500" required>
                        <option value="draft" <?= old('status') == 'draft' ? 'selected' : '' ?>>Draft</option>
                        <option value="open" <?= old('status') == 'open' ? 'selected' : '' ?>>Dibuka</option>
                        <option value="closed" <?= old('status') == 'closed' ? 'selected' : '' ?>>Ditutup</option>
                    </select>
                    <?php if (isset($validation) && $validation->hasError('status')): ?>
                        <p class="mt-1 text-sm text-red-600"><?= $validation->getError('status') ?></p>
                    <?php endif; ?>
                </div>

                <!-- Buttons -->
                <div class="flex justify-end space-x-3">
                    <a href="<?= base_url('ronde') ?>" class="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
                        Batal
                    </a>
                    <button type="submit" class="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700">
                        Simpan Ronde
                    </button>
                </div>
            </form>
        </div>
    </main>
    <!-- Mobile Navbar -->
    <?= view('navbar/mobile', ['activePage' => $activePage ?? '']) ?>
</body>

</html>