<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= esc($title) ?> - Sistem Undian</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
    <script src="<?= base_url('assets/vendor/gsap.min.js') ?>"></script>
    <style>
        body { font-family: 'Inter', system-ui, sans-serif; }
        details > summary::-webkit-details-marker { display: none; }
        .field label { display:block; font-size:.875rem; font-weight:500; color:#374151; margin-bottom:.25rem; }
        .field input, .field select, .field textarea { width:100%; border:1px solid #d1d5db; border-radius:.5rem; padding:.55rem .75rem; font-size:.9rem; }
        .field input:focus, .field select:focus, .field textarea:focus { outline:2px solid #6366f1; outline-offset:0; border-color:transparent; }
        .field small { color:#6b7280; font-size:.75rem; }
    </style>
</head>
<body class="bg-gray-50 min-h-screen">
<?= view('navbar/navbar', ['activePage' => $activePage ?? '']) ?>
<main class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
    <?php if (session()->getFlashdata('success')): ?>
        <div class="mb-4 bg-green-50 border-l-4 border-green-500 p-4 rounded-lg text-green-800"><i class="fas fa-check-circle mr-2"></i><?= esc(session()->getFlashdata('success')) ?></div>
    <?php endif; ?>
    <?php if (session()->getFlashdata('error')): ?>
        <div class="mb-4 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg text-red-800"><i class="fas fa-exclamation-circle mr-2"></i><?= esc(session()->getFlashdata('error')) ?></div>
    <?php endif; ?>
    <?php if ($errors = session()->getFlashdata('errors')): ?>
        <div class="mb-4 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg text-red-800">
            <ul class="list-disc ml-5"><?php foreach ((array) $errors as $e): ?><li><?= esc($e) ?></li><?php endforeach; ?></ul>
        </div>
    <?php endif; ?>
