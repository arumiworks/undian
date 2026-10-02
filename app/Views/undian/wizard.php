<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= esc($title) ?> - Sistem Undian</title>

    <!-- Core CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Bebas+Neue&family=Orbitron:wght@400;700;900&family=Poppins:wght@300;400;500;600;700;800;900&family=Montserrat:wght@300;400;500;600;700;800;900&family=Roboto:wght@300;400;500;700;900&family=Raleway:wght@300;400;500;600;700;800;900&family=Space+Grotesk:wght@300;400;500;600;700&family=Outfit:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">

    <!-- Animation Libraries -->
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.4/gsap.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.4/TextPlugin.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.4/CustomEase.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/howler/2.2.4/howler.min.js"></script>


    <!-- Additional Libraries for Enhanced Features -->
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/nouislider@15.7.1/dist/nouislider.min.css">
    <script src="https://cdn.jsdelivr.net/npm/nouislider@15.7.1/dist/nouislider.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/@jaames/iro@5"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/wavesurfer.js/7.7.3/wavesurfer.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/particles.js@2.0.0/particles.min.js"></script>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/animate.css@4.1.1/animate.min.css">

    <style>
        :root {
            --primary: #3b82f6;
            --primary-dark: #2563eb;
            --secondary: #8b5cf6;
            --success: #10b981;
            --warning: #f59e0b;
            --danger: #ef4444;
            --dark: #1e293b;
        }

        body {
            font-family: 'Inter', sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
        }

        /* Enhanced Wizard Container */
        .wizard-container {
            background: rgba(255, 255, 255, 0.98);
            backdrop-filter: blur(30px);
            border-radius: 32px;
            box-shadow: 0 30px 60px -12px rgba(0, 0, 0, 0.3);
            overflow: hidden;
        }

        /* Step Indicators */
        .step-indicator {
            transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
            position: relative;
        }

        .step-indicator::after {
            content: '';
            position: absolute;
            bottom: -8px;
            left: 50%;
            transform: translateX(-50%) scale(0);
            width: 40px;
            height: 3px;
            background: var(--primary);
            border-radius: 2px;
            transition: transform 0.3s ease;
        }

        .step-indicator.active::after {
            transform: translateX(-50%) scale(1);
        }

        .step-indicator.active {
            transform: scale(1.15);
            background: linear-gradient(135deg, var(--primary), var(--secondary));
            color: white;
            box-shadow: 0 8px 20px rgba(59, 130, 246, 0.4);
        }

        .step-indicator.completed {
            background: linear-gradient(135deg, var(--success), #059669);
            color: white;
        }

        /* Enhanced Cards */
        .preset-card,
        .hadiah-card,
        .ronde-card {
            transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            cursor: pointer;
            background: white;
            border: 2px solid transparent;
            position: relative;
            overflow: hidden;
        }

        .preset-card::before,
        .hadiah-card::before,
        .ronde-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: linear-gradient(135deg, transparent, rgba(59, 130, 246, 0.1));
            opacity: 0;
            transition: opacity 0.3s;
        }

        .preset-card:hover::before,
        .hadiah-card:hover::before,
        .ronde-card:hover::before {
            opacity: 1;
        }

        .preset-card:hover,
        .hadiah-card:hover,
        .ronde-card:hover {
            transform: translateY(-6px) scale(1.02);
            box-shadow: 0 25px 35px -8px rgba(0, 0, 0, 0.15);
            border-color: var(--primary);
        }

        .preset-card.selected,
        .hadiah-card.selected,
        .ronde-card.selected {
            border-color: var(--primary);
            background: linear-gradient(135deg, rgba(59, 130, 246, 0.08) 0%, rgba(139, 92, 246, 0.08) 100%);
            box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.2);
        }

        /* Live Preview Container */
        .preview-container {
            background: #000;
            border-radius: 24px;
            position: relative;
            width: 100%;
            padding-bottom: 56.25%;
            /* 16:9 Aspect Ratio */
            overflow: hidden;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
        }

        .preview-content {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            transform: scale(0.5);
            transform-origin: center;
        }

        /* Control Groups */
        .control-group {
            background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
            padding: 1.25rem;
            border-radius: 16px;
            margin-bottom: 1.25rem;
            border: 1px solid #e2e8f0;
            position: relative;
        }

        .control-group::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 3px;
            background: linear-gradient(90deg, var(--primary), var(--secondary));
            border-radius: 16px 16px 0 0;
        }

        /* Enhanced Sliders */
        .control-slider {
            width: 100%;
            height: 8px;
            border-radius: 4px;
            background: linear-gradient(90deg, #e2e8f0, #cbd5e1);
            outline: none;
            -webkit-appearance: none;
            position: relative;
        }

        .control-slider::-webkit-slider-thumb {
            -webkit-appearance: none;
            width: 24px;
            height: 24px;
            border-radius: 50%;
            background: linear-gradient(135deg, var(--primary), var(--secondary));
            cursor: pointer;
            transition: all 0.2s;
            box-shadow: 0 4px 10px rgba(59, 130, 246, 0.3);
        }

        .control-slider::-webkit-slider-thumb:hover {
            transform: scale(1.3);
            box-shadow: 0 6px 20px rgba(59, 130, 246, 0.5);
        }

        /* Color Picker Enhancement */
        .color-picker-wrapper {
            position: relative;
            display: inline-block;
        }

        .color-picker-preview {
            width: 60px;
            height: 60px;
            border-radius: 12px;
            cursor: pointer;
            border: 3px solid #fff;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
            transition: transform 0.2s;
        }

        .color-picker-preview:hover {
            transform: scale(1.1);
        }

        /* Tab Content Animation */
        .tab-content {
            display: none;
            animation: slideInUp 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .tab-content.active {
            display: block;
        }

        @keyframes slideInUp {
            from {
                opacity: 0;
                transform: translateY(20px);
            }

            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        /* Enhanced Tab Buttons */
        .tab-btn {
            position: relative;
            overflow: hidden;
            transition: all 0.3s;
        }

        .tab-btn::after {
            content: '';
            position: absolute;
            bottom: 0;
            left: 50%;
            transform: translateX(-50%) scaleX(0);
            width: 100%;
            height: 3px;
            background: linear-gradient(90deg, var(--primary), var(--secondary));
            transition: transform 0.3s;
        }

        .tab-btn.active::after {
            transform: translateX(-50%) scaleX(1);
        }

        /* Sound Test Button */
        .sound-test-btn {
            padding: 0.5rem 1rem;
            background: linear-gradient(135deg, #10b981, #059669);
            color: white;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.3s;
            border: none;
            font-size: 0.875rem;
        }

        .sound-test-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(16, 185, 129, 0.3);
        }

        /* Animation Preview Cards */
        .animation-preview-card {
            padding: 1rem;
            background: white;
            border-radius: 12px;
            cursor: pointer;
            transition: all 0.3s;
            text-align: center;
            border: 2px solid transparent;
        }

        .animation-preview-card:hover {
            border-color: var(--primary);
            transform: translateY(-4px);
            box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
        }

        .animation-preview-card.selected {
            background: linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(139, 92, 246, 0.1));
            border-color: var(--primary);
        }

        /* Gradient Picker */
        .gradient-preview {
            height: 60px;
            border-radius: 12px;
            border: 2px solid #e2e8f0;
            cursor: pointer;
            position: relative;
            overflow: hidden;
        }

        .gradient-preview::after {
            content: 'Click to edit';
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            color: white;
            text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
            font-size: 0.875rem;
            opacity: 0;
            transition: opacity 0.3s;
        }

        .gradient-preview:hover::after {
            opacity: 1;
        }

        /* Enhanced Winner Box Preview */
        .winner-box-preview {
            background: rgba(255, 255, 255, 0.95);
            border: 3px solid #3b82f6;
            border-radius: 20px;
            padding: 1.5rem;
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100px;
            transition: all 0.3s;
        }

        .winner-box-preview .box-number {
            position: absolute;
            top: -2px;
            left: -2px;
            background: linear-gradient(135deg, #3b82f6, #2563eb);
            color: white;
            padding: 0.5rem 0.75rem;
            border-radius: 0 0 16px 0;
            font-weight: bold;
            font-size: 1rem;
        }

        /* Floating Title Adjuster */
        .title-adjuster {
            display: flex;
            align-items: center;
            gap: 1rem;
            padding: 1rem;
            background: white;
            border-radius: 12px;
            margin-top: 1rem;
        }

        .position-control {
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
        }

        .position-btn {
            padding: 0.5rem;
            background: #f1f5f9;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.2s;
        }

        .position-btn:hover {
            background: var(--primary);
            color: white;
        }

        /* Sound Upload Area */
        .sound-upload-area {
            border: 2px dashed #cbd5e1;
            border-radius: 12px;
            padding: 1.5rem;
            text-align: center;
            cursor: pointer;
            transition: all 0.3s;
            background: #f8fafc;
        }

        .sound-upload-area:hover {
            border-color: var(--primary);
            background: #f0f9ff;
        }

        .sound-upload-area.dragover {
            background: #dbeafe;
            border-color: var(--primary);
        }

        /* Particle Effect Selector */
        .particle-selector {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
            gap: 1rem;
        }

        .particle-option {
            padding: 1rem;
            background: white;
            border-radius: 12px;
            cursor: pointer;
            text-align: center;
            border: 2px solid #e2e8f0;
            transition: all 0.3s;
        }

        .particle-option:hover {
            border-color: var(--primary);
            transform: translateY(-2px);
        }

        .particle-option.selected {
            background: linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(139, 92, 246, 0.1));
            border-color: var(--primary);
        }

        .particle-option i {
            font-size: 2rem;
            margin-bottom: 0.5rem;
        }

        /* NoUISlider Custom Styling */
        .noUi-target {
            background: #e2e8f0;
            border: none;
            box-shadow: none;
            height: 8px;
        }

        .noUi-connect {
            background: linear-gradient(90deg, var(--primary), var(--secondary));
        }

        .noUi-handle {
            width: 24px !important;
            height: 24px !important;
            border-radius: 50%;
            background: linear-gradient(135deg, var(--primary), var(--secondary));
            border: 3px solid white;
            box-shadow: 0 4px 10px rgba(59, 130, 246, 0.3);
            cursor: grab;
            top: -8px !important;
            right: -12px !important;
        }

        .noUi-handle:hover {
            transform: scale(1.2);
        }

        .noUi-handle:active {
            cursor: grabbing;
        }

        .noUi-handle::before,
        .noUi-handle::after {
            display: none;
        }
    </style>
</head>

<body>
    <div class="min-h-screen flex items-center justify-center p-6">
        <div class="max-w-7xl w-full">
            <!-- Enhanced Header -->
            <div class="text-center mb-8 animate__animated animate__fadeInDown">
                <h1 class="text-6xl font-black text-white mb-4 tracking-tight">
                    <span class="bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-purple-200">
                        Wizard Konfigurasi Undian
                    </span>
                </h1>
                <p class="text-white/90 text-xl">Atur setiap detail untuk pengalaman undian yang sempurna</p>
            </div>

            <!-- Enhanced Wizard Container -->
            <div class="wizard-container animate__animated animate__fadeInUp">
                <!-- Steps Header with Progress -->
                <div class="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-8 relative overflow-hidden">
                    <!-- Animated Background Pattern -->
                    <div class="absolute inset-0 opacity-20">
                        <div class="absolute inset-0" style="background-image: url('data:image/svg+xml,%3Csvg width=" 60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg" %3E%3Cg fill="none" fill-rule="evenodd" %3E%3Cg fill="%23ffffff" fill-opacity="0.1" %3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z" /%3E%3C/g%3E%3C/g%3E%3C/svg%3E')"></div>
                    </div>

                    <div class="flex justify-between items-center max-w-5xl mx-auto relative z-10">
                        <!-- Step 1 -->
                        <div class="flex items-center">
                            <div class="step-indicator w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-lg" id="step-1">
                                <i class="fas fa-gift"></i>
                            </div>
                            <span class="ml-3 text-white font-semibold hidden sm:inline">Pilih Hadiah</span>
                        </div>

                        <div class="flex-1 h-2 bg-white/20 mx-4 rounded-full overflow-hidden">
                            <div class="h-full bg-gradient-to-r from-green-400 to-blue-400 transition-all duration-500 rounded-full" id="progress-1" style="width: 0%"></div>
                        </div>

                        <!-- Step 2 -->
                        <div class="flex items-center">
                            <div class="step-indicator w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-lg" id="step-2">
                                <i class="fas fa-sync"></i>
                            </div>
                            <span class="ml-3 text-white font-semibold hidden sm:inline">Pilih Ronde</span>
                        </div>

                        <div class="flex-1 h-2 bg-white/20 mx-4 rounded-full overflow-hidden">
                            <div class="h-full bg-gradient-to-r from-blue-400 to-purple-400 transition-all duration-500 rounded-full" id="progress-2" style="width: 0%"></div>
                        </div>

                        <!-- Step 3 -->
                        <div class="flex items-center">
                            <div class="step-indicator w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-lg" id="step-3">
                                <i class="fas fa-palette"></i>
                            </div>
                            <span class="ml-3 text-white font-semibold hidden sm:inline">Pilih Preset</span>
                        </div>

                        <div class="flex-1 h-2 bg-white/20 mx-4 rounded-full overflow-hidden">
                            <div class="h-full bg-gradient-to-r from-purple-400 to-pink-400 transition-all duration-500 rounded-full" id="progress-3" style="width: 0%"></div>
                        </div>

                        <!-- Step 4 -->
                        <div class="flex items-center">
                            <div class="step-indicator w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-lg" id="step-4">
                                <i class="fas fa-sliders-h"></i>
                            </div>
                            <span class="ml-3 text-white font-semibold hidden sm:inline">Kustomisasi</span>
                        </div>
                    </div>
                </div>

                <!-- Wizard Content -->
                <div class="p-8">
                    <!-- Step 1: Enhanced Pilih Hadiah -->
                    <div id="content-step-1" class="wizard-content">
                        <div class="mb-8">
                            <h2 class="text-3xl font-bold text-gray-800 mb-3">Pilih Hadiah</h2>
                            <p class="text-gray-600 text-lg">Pilih hadiah yang akan diundi atau gunakan template untuk membuat baru</p>
                        </div>

                        <!-- Quick Templates with Icons -->
                        <div class="mb-8">
                            <h3 class="text-xl font-semibold text-gray-700 mb-4 flex items-center">
                                <i class="fas fa-magic text-purple-500 mr-2"></i>
                                Template Cepat
                            </h3>
                            <div class="flex flex-wrap gap-3">
                                <?php foreach ($templates as $template): ?>
                                    <button class="template-btn group px-5 py-3 bg-gradient-to-r from-gray-50 to-gray-100 hover:from-indigo-50 hover:to-purple-50 rounded-xl text-sm font-medium transition-all duration-300 transform hover:scale-105 hover:shadow-lg border border-gray-200 hover:border-indigo-300"
                                        data-template='<?= json_encode($template, JSON_HEX_APOS | JSON_HEX_QUOT) ?>'>
                                        <i class="fas fa-crown text-yellow-500 mr-2 group-hover:animate-bounce"></i>
                                        <?= esc($template['name']) ?>
                                    </button>
                                <?php endforeach; ?>
                            </div>
                        </div>

                        <!-- Hadiah Grid Enhanced -->
                        <div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                            <?php foreach ($hadiah as $h): ?>
                                <div class="hadiah-card bg-white rounded-2xl p-5 shadow-xl hover:shadow-2xl transform transition-all duration-500 hover:rotate-1"
                                    data-hadiah='<?= json_encode($h, JSON_HEX_APOS | JSON_HEX_QUOT) ?>'>
                                    <div class="aspect-video bg-gradient-to-br from-indigo-400 via-purple-400 to-pink-400 rounded-xl mb-4 flex items-center justify-center overflow-hidden relative group">
                                        <?php if (!empty($h['gambar_url'])): ?>
                                            <img src="<?= esc($h['gambar_url']) ?>" alt="<?= esc($h['nama']) ?>"
                                                class="w-full h-full object-cover rounded-xl group-hover:scale-110 transition-transform duration-500">
                                        <?php else: ?>
                                            <i class="fas fa-gift text-white text-5xl group-hover:animate-pulse"></i>
                                        <?php endif; ?>

                                        <!-- Overlay with stats -->
                                        <div class="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
                                            <div class="text-white text-xs">
                                                <p>Target: <?= intval($h['jumlah_default']) ?></p>
                                                <p>Tercapai: <?= intval($h['total_pemenang'] ?? 0) ?></p>
                                            </div>
                                        </div>
                                    </div>

                                    <h3 class="font-bold text-xl text-gray-800 mb-2"><?= esc($h['nama']) ?></h3>

                                    <div class="space-y-2">
                                        <div class="flex justify-between items-center">
                                            <span class="text-sm text-gray-600">Jumlah</span>
                                            <span class="font-bold text-indigo-600"><?= intval($h['jumlah_default']) ?></span>
                                        </div>

                                        <div class="flex justify-between items-center">
                                            <span class="text-sm text-gray-600">Sudah diundi</span>
                                            <span class="font-bold text-green-600"><?= intval($h['total_pemenang'] ?? 0) ?></span>
                                        </div>

                                        <!-- Enhanced Progress Bar -->
                                        <div class="relative">
                                            <div class="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                                                <div class="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 h-3 rounded-full transition-all duration-1000 ease-out"
                                                    style="width: <?= ($h['jumlah_default'] > 0) ? min(100, round(((($h['total_pemenang'] ?? 0) / $h['jumlah_default']) * 100))) : 0 ?>%">
                                                    <div class="h-full bg-white/30 animate-pulse"></div>
                                                </div>
                                            </div>
                                            <span class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-xs font-bold text-gray-700">
                                                <?= ($h['jumlah_default'] > 0) ? round(((($h['total_pemenang'] ?? 0) / $h['jumlah_default']) * 100)) : 0 ?>%
                                            </span>
                                        </div>
                                    </div>

                                    <!-- Background indicator -->
                                    <?php if (!empty($h['bg_image_url'])): ?>
                                        <div class="mt-3 flex items-center text-xs text-green-600">
                                            <i class="fas fa-image mr-1"></i>
                                            Background tersedia
                                        </div>
                                    <?php endif; ?>
                                </div>
                            <?php endforeach; ?>

                            <!-- Add New Hadiah Card -->
                            <div class="hadiah-card bg-gradient-to-br from-gray-50 to-gray-100 border-3 border-dashed border-gray-300 rounded-2xl p-5 flex flex-col items-center justify-center hover:border-indigo-400 hover:from-indigo-50 hover:to-purple-50 group"
                                onclick="showAddHadiahModal()">
                                <i class="fas fa-plus-circle text-6xl text-gray-400 mb-3 group-hover:text-indigo-500 group-hover:animate-pulse"></i>
                                <span class="text-gray-600 font-semibold group-hover:text-indigo-600">Tambah Hadiah</span>
                            </div>
                        </div>
                    </div>

                    <!-- Step 2: Enhanced Pilih Ronde -->
                    <div id="content-step-2" class="wizard-content hidden">
                        <div class="mb-8">
                            <h2 class="text-3xl font-bold text-gray-800 mb-3">Pilih Ronde</h2>
                            <p class="text-gray-600 text-lg">Tentukan ronde untuk undian ini</p>
                        </div>

                        <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
                            <?php foreach ($ronde as $r): ?>
                                <div class="ronde-card bg-white rounded-2xl p-6 shadow-xl hover:shadow-2xl cursor-pointer transition-all transform hover:scale-105"
                                    data-ronde='<?= json_encode($r, JSON_HEX_APOS | JSON_HEX_QUOT) ?>'>
                                    <div class="text-center">
                                        <div class="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                                            <i class="fas fa-sync text-white text-3xl animate-spin-slow"></i>
                                        </div>
                                        <h3 class="font-bold text-xl text-gray-800 mb-2"><?= esc($r['nama']) ?></h3>
                                        <div class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium
                                            <?= $r['status'] === 'open' ? 'bg-green-100 text-green-800' : ($r['status'] === 'closed' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800') ?>">
                                            <i class="fas fa-circle text-xs mr-2"></i>
                                            <?= ucfirst(esc($r['status'])) ?>
                                        </div>
                                    </div>
                                </div>
                            <?php endforeach; ?>
                        </div>
                    </div>

                    <!-- Step 3: Enhanced Pilih Preset -->
                    <div id="content-step-3" class="wizard-content hidden">
                        <div class="mb-8">
                            <h2 class="text-3xl font-bold text-gray-800 mb-3">Pilih Preset Tampilan</h2>
                            <p class="text-gray-600 text-lg">Pilih tema yang sudah tersedia atau buat custom sesuai keinginan</p>
                        </div>

                        <!-- Popular Presets with Live Previews -->
                        <div class="mb-10">
                            <h3 class="text-xl font-semibold text-gray-700 mb-5 flex items-center">
                                <i class="fas fa-star text-yellow-500 mr-2"></i>
                                Preset Populer
                            </h3>
                            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <?php foreach ($popularPresets as $preset): ?>
                                    <div class="preset-card rounded-2xl p-5 shadow-xl hover:shadow-2xl"
                                        data-preset='<?= json_encode($preset, JSON_HEX_APOS | JSON_HEX_QUOT) ?>'>
                                        <div class="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl mb-4 overflow-hidden relative">
                                            <!-- Mini preview -->
                                            <div class="absolute inset-0 p-4 flex items-center justify-center">
                                                <div class="grid grid-cols-3 gap-2 w-full max-w-xs">
                                                    <?php for ($i = 1; $i <= 6; $i++): ?>
                                                        <div class="winner-box-preview text-xs" style="min-height: 40px; padding: 0.5rem;">
                                                            <span class="box-number" style="padding: 0.2rem 0.4rem; font-size: 0.6rem;"><?= $i ?></span>
                                                            <span style="font-size: 0.7rem;">.....</span>
                                                        </div>
                                                    <?php endfor; ?>
                                                </div>
                                            </div>
                                        </div>

                                        <h4 class="font-bold text-lg text-gray-800 mb-2"><?= esc($preset['name']) ?></h4>

                                        <div class="flex items-center justify-between text-sm">
                                            <span class="text-gray-600">
                                                <i class="fas fa-user text-gray-400 mr-1"></i>
                                                <?= esc($preset['author_name'] ?? 'System') ?>
                                            </span>
                                            <span class="text-indigo-600 font-semibold">
                                                <i class="fas fa-fire text-orange-500 mr-1"></i>
                                                <?= intval($preset['usage_count'] ?? 0) ?>x
                                            </span>
                                        </div>
                                    </div>
                                <?php endforeach; ?>
                            </div>
                        </div>

                        <!-- All Presets Grid -->
                        <div>
                            <h3 class="text-xl font-semibold text-gray-700 mb-5 flex items-center">
                                <i class="fas fa-th text-indigo-500 mr-2"></i>
                                Semua Preset
                            </h3>
                            <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                                <?php foreach ($presets as $preset): ?>
                                    <div class="preset-card rounded-xl p-4 shadow-lg cursor-pointer text-center hover:shadow-xl"
                                        data-preset='<?= json_encode($preset, JSON_HEX_APOS | JSON_HEX_QUOT) ?>'>
                                        <div class="w-16 h-16 bg-gradient-to-br from-indigo-400 to-purple-400 rounded-full flex items-center justify-center mx-auto mb-3">
                                            <i class="fas fa-paint-brush text-white text-xl"></i>
                                        </div>
                                        <h4 class="font-semibold text-gray-800 text-sm"><?= esc($preset['name']) ?></h4>
                                        <p class="text-xs text-gray-500 mt-1"><?= esc($preset['brand_name'] ?? 'General') ?></p>
                                    </div>
                                <?php endforeach; ?>

                                <!-- Custom Preset Card -->
                                <div class="preset-card rounded-xl p-4 shadow-lg cursor-pointer bg-gradient-to-br from-indigo-50 to-purple-50 hover:from-indigo-100 hover:to-purple-100"
                                    onclick="selectCustomPreset()">
                                    <div class="text-center">
                                        <div class="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-3 animate-pulse">
                                            <i class="fas fa-palette text-white text-2xl"></i>
                                        </div>
                                        <h4 class="font-bold text-gray-800">Custom</h4>
                                        <p class="text-xs text-gray-600 mt-1">Buat sendiri</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Step 4: Enhanced Kustomisasi -->
                    <div id="content-step-4" class="wizard-content hidden">
                        <div class="grid grid-cols-1 xl:grid-cols-2 gap-8">
                            <!-- Left: Enhanced Controls -->
                            <div>
                                <h2 class="text-3xl font-bold text-gray-800 mb-6">Kustomisasi Detail</h2>

                                <!-- Enhanced Tabs -->
                                <div class="flex flex-wrap gap-2 mb-6">
                                    <button class="tab-btn px-5 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-medium shadow-lg" data-tab="layout">
                                        <i class="fas fa-layer-group mr-2"></i>Layout
                                    </button>
                                    <button class="tab-btn px-5 py-3 bg-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-300" data-tab="styling">
                                        <i class="fas fa-palette mr-2"></i>Styling
                                    </button>
                                    <button class="tab-btn px-5 py-3 bg-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-300" data-tab="animation">
                                        <i class="fas fa-magic mr-2"></i>Animasi
                                    </button>
                                    <button class="tab-btn px-5 py-3 bg-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-300" data-tab="typography">
                                        <i class="fas fa-font mr-2"></i>Typography
                                    </button>
                                    <button class="tab-btn px-5 py-3 bg-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-300" data-tab="effects">
                                        <i class="fas fa-sparkles mr-2"></i>Effects
                                    </button>
                                    <button class="tab-btn px-5 py-3 bg-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-300" data-tab="sound">
                                        <i class="fas fa-volume-up mr-2"></i>Sound
                                    </button>
                                </div>

                                <!-- Tab Contents -->
                                <div class="max-h-[600px] overflow-y-auto pr-4 custom-scrollbar">
                                    <!-- Layout Tab -->
                                    <div id="tab-layout" class="tab-content active">
                                        <div class="control-group">
                                            <label class="block text-sm font-bold text-gray-700 mb-3">
                                                Jumlah Kolom: <span id="grid-cols-value" class="text-indigo-600">3</span>
                                            </label>
                                            <input type="range" id="grid-cols" class="control-slider" min="1" max="8" value="3">
                                        </div>

                                        <div class="control-group">
                                            <label class="block text-sm font-bold text-gray-700 mb-3">
                                                Gap Antar Kolom: <span id="grid-gap-value" class="text-indigo-600">20px</span>
                                            </label>
                                            <input type="range" id="grid-gap" class="control-slider" min="0" max="50" value="20">
                                        </div>

                                        <div class="control-group">
                                            <label class="block text-sm font-bold text-gray-700 mb-3">
                                                Ukuran Box
                                            </label>
                                            <div class="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label class="text-xs text-gray-600">Lebar: <span id="box-width-value" class="text-indigo-600">400px</span></label>
                                                    <input type="range" id="box-width" class="control-slider" min="200" max="600" value="400">
                                                </div>
                                                <div>
                                                    <label class="text-xs text-gray-600">Tinggi: <span id="box-height-value" class="text-indigo-600">140px</span></label>
                                                    <input type="range" id="box-height" class="control-slider" min="80" max="200" value="140">
                                                </div>
                                            </div>
                                        </div>

                                        <div class="control-group">
                                            <label class="flex items-center">
                                                <input type="checkbox" id="auto-fill" class="mr-3 w-5 h-5 text-indigo-600 rounded" checked>
                                                <span class="text-sm font-bold text-gray-700">Auto tambah dummy box (invisible) untuk centering</span>
                                            </label>
                                        </div>

                                        <!-- Title Position Control -->
                                        <div class="control-group">
                                            <label class="block text-sm font-bold text-gray-700 mb-3">
                                                <i class="fas fa-arrows-alt mr-2 text-indigo-500"></i>
                                                Posisi Judul Hadiah (Floating)
                                            </label>
                                            <div class="title-adjuster">
                                                <div class="position-control">
                                                    <label class="text-xs text-gray-600 mb-1">Vertikal</label>
                                                    <div class="flex gap-2">
                                                        <button class="position-btn" onclick="adjustTitle('up')">
                                                            <i class="fas fa-arrow-up"></i>
                                                        </button>
                                                        <button class="position-btn" onclick="adjustTitle('down')">
                                                            <i class="fas fa-arrow-down"></i>
                                                        </button>
                                                    </div>
                                                </div>
                                                <div class="position-control">
                                                    <label class="text-xs text-gray-600 mb-1">Offset: <span id="title-offset-value">0px</span></label>
                                                    <input type="range" id="title-offset" class="control-slider" min="-100" max="100" value="0">
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Styling Tab -->
                                    <div id="tab-styling" class="tab-content">
                                        <div class="control-group">
                                            <label class="block text-sm font-bold text-gray-700 mb-3">
                                                Box Background
                                            </label>
                                            <div class="flex items-center gap-4">
                                                <div>
                                                    <label class="text-xs text-gray-600">Solid Color</label>
                                                    <div class="color-picker-wrapper">
                                                        <div id="box-bg-color-preview" class="color-picker-preview" style="background: #ffffff;"></div>
                                                    </div>
                                                </div>
                                                <div>
                                                    <label class="text-xs text-gray-600">Or Gradient</label>
                                                    <div class="gradient-preview cursor-pointer" id="box-gradient-preview"
                                                        style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
                                                    </div>
                                                </div>
                                                <div class="flex-1">
                                                    <label class="text-xs text-gray-600">
                                                        Opacity (Box Only): <span id="box-opacity-value">90%</span>
                                                    </label>
                                                    <input type="range" id="box-opacity" class="control-slider" min="0" max="100" value="90">
                                                </div>
                                            </div>
                                        </div>

                                        <div class="control-group">
                                            <label class="block text-sm font-bold text-gray-700 mb-3">
                                                Border Style
                                            </label>
                                            <div class="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label class="text-xs text-gray-600">Color</label>
                                                    <div id="border-color-preview" class="color-picker-preview" style="background: #3b82f6;"></div>
                                                </div>
                                                <div>
                                                    <label class="text-xs text-gray-600">
                                                        Width: <span id="border-width-value">3px</span>
                                                    </label>
                                                    <input type="range" id="border-width" class="control-slider" min="0" max="10" value="3">
                                                </div>
                                            </div>
                                        </div>

                                        <div class="control-group">
                                            <label class="block text-sm font-bold text-gray-700 mb-3">
                                                Animated Border (After Reveal)
                                            </label>
                                            <div class="flex items-center gap-3">
                                                <input type="checkbox" id="animated-border" class="w-5 h-5" checked>
                                                <span class="text-sm text-gray-600">Enable rotating gradient border</span>
                                            </div>
                                            <div class="mt-3">
                                                <label class="text-xs text-gray-600">Animation Speed</label>
                                                <select id="border-animation-speed" class="w-full px-3 py-2 border rounded-lg">
                                                    <option value="slow">Slow (4s)</option>
                                                    <option value="normal" selected>Normal (2s)</option>
                                                    <option value="fast">Fast (1s)</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div class="control-group">
                                            <label class="block text-sm font-bold text-gray-700 mb-3">
                                                Border Radius: <span id="border-radius-value">20px</span>
                                            </label>
                                            <input type="range" id="border-radius" class="control-slider" min="0" max="50" value="20">
                                        </div>
                                    </div>

                                    <!-- Animation Tab -->
                                    <div id="tab-animation" class="tab-content">
                                        <div class="control-group">
                                            <label class="block text-sm font-bold text-gray-700 mb-3">
                                                Countdown Settings
                                            </label>
                                            <div class="space-y-3">
                                                <label class="flex items-center">
                                                    <input type="checkbox" id="countdown-enabled" class="mr-3 w-5 h-5" checked>
                                                    <span class="text-sm text-gray-700">Enable countdown on start</span>
                                                </label>
                                                <div class="flex items-center gap-4">
                                                    <label class="text-sm text-gray-700">Style:</label>
                                                    <label class="flex items-center">
                                                        <input type="radio" name="countdown-style" value="321" class="mr-2" checked>
                                                        <span>3 → 2 → 1</span>
                                                    </label>
                                                    <label class="flex items-center">
                                                        <input type="radio" name="countdown-style" value="123" class="mr-2">
                                                        <span>1 → 2 → 3</span>
                                                    </label>
                                                </div>
                                            </div>
                                        </div>

                                        <div class="control-group">
                                            <label class="block text-sm font-bold text-gray-700 mb-3">
                                                Spin Animation Type
                                            </label>
                                            <div class="grid grid-cols-3 gap-3">
                                                <?php
                                                $spinTypes = [
                                                    'smooth' => ['icon' => 'sync', 'label' => 'Smooth'],
                                                    'bounce' => ['icon' => 'bounce', 'label' => 'Bounce'],
                                                    'shake' => ['icon' => 'random', 'label' => 'Shake'],
                                                    'flip' => ['icon' => 'retweet', 'label' => 'Flip'],
                                                    'slide' => ['icon' => 'exchange-alt', 'label' => 'Slide'],
                                                    'fade' => ['icon' => 'adjust', 'label' => 'Fade'],
                                                    'zoom' => ['icon' => 'search-plus', 'label' => 'Zoom'],
                                                    'rotate3d' => ['icon' => 'cube', 'label' => '3D Rotate'],
                                                    'typewriter' => ['icon' => 'keyboard', 'label' => 'Typewriter']
                                                ];
                                                foreach ($spinTypes as $value => $type): ?>
                                                    <div class="animation-preview-card" data-spin-type="<?= $value ?>">
                                                        <i class="fas fa-<?= $type['icon'] ?> text-2xl mb-2 text-indigo-500"></i>
                                                        <p class="text-sm font-medium"><?= $type['label'] ?></p>
                                                    </div>
                                                <?php endforeach; ?>
                                            </div>
                                        </div>

                                        <div class="control-group">
                                            <label class="block text-sm font-bold text-gray-700 mb-3">
                                                Reveal Animation Type
                                            </label>
                                            <div class="grid grid-cols-3 gap-3">
                                                <?php
                                                $revealTypes = [
                                                    'scale' => ['icon' => 'expand', 'label' => 'Scale'],
                                                    'flip' => ['icon' => 'sync-alt', 'label' => 'Flip'],
                                                    'explosion' => ['icon' => 'bomb', 'label' => 'Explosion'],
                                                    'spiral' => ['icon' => 'spinner', 'label' => 'Spiral'],
                                                    'slide' => ['icon' => 'arrow-right', 'label' => 'Slide'],
                                                    'bounce' => ['icon' => 'basketball-ball', 'label' => 'Bounce'],
                                                    'unfold' => ['icon' => 'book-open', 'label' => 'Unfold'],
                                                    'zoom' => ['icon' => 'search-plus', 'label' => 'Zoom'],
                                                    'rotate' => ['icon' => 'redo', 'label' => 'Rotate']
                                                ];
                                                foreach ($revealTypes as $value => $type): ?>
                                                    <div class="animation-preview-card" data-reveal-type="<?= $value ?>">
                                                        <i class="fas fa-<?= $type['icon'] ?> text-2xl mb-2 text-purple-500"></i>
                                                        <p class="text-sm font-medium"><?= $type['label'] ?></p>
                                                    </div>
                                                <?php endforeach; ?>
                                            </div>
                                        </div>

                                        <div class="control-group">
                                            <label class="block text-sm font-bold text-gray-700 mb-3">
                                                Animation Speed
                                            </label>
                                            <div class="space-y-3">
                                                <div>
                                                    <label class="text-xs text-gray-600">
                                                        Spin Speed: <span id="spin-speed-value">100ms</span>
                                                    </label>
                                                    <input type="range" id="spin-speed" class="control-slider" min="20" max="500" value="100">
                                                </div>
                                                <div>
                                                    <label class="text-xs text-gray-600">
                                                        Reveal Duration: <span id="reveal-duration-value">600ms</span>
                                                    </label>
                                                    <input type="range" id="reveal-duration" class="control-slider" min="200" max="2000" value="600">
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Typography Tab -->
                                    <div id="tab-typography" class="tab-content">
                                        <div class="control-group">
                                            <label class="block text-sm font-bold text-gray-700 mb-3">
                                                Title Settings
                                            </label>
                                            <div class="space-y-3">
                                                <div>
                                                    <label class="text-xs text-gray-600">Font</label>
                                                    <select id="title-font" class="w-full px-3 py-2 border rounded-lg">
                                                        <option value="Bebas Neue">Bebas Neue</option>
                                                        <option value="Orbitron">Orbitron</option>
                                                        <option value="Poppins">Poppins</option>
                                                        <option value="Montserrat">Montserrat</option>
                                                        <option value="Roboto">Roboto</option>
                                                        <option value="Raleway">Raleway</option>
                                                        <option value="Space Grotesk">Space Grotesk</option>
                                                        <option value="Outfit">Outfit</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label class="text-xs text-gray-600">
                                                        Size: <span id="title-size-value">96px</span>
                                                    </label>
                                                    <input type="range" id="title-size" class="control-slider" min="48" max="144" value="96">
                                                </div>
                                                <div>
                                                    <label class="text-xs text-gray-600">Color Style</label>
                                                    <div class="flex gap-3">
                                                        <label class="flex items-center">
                                                            <input type="radio" name="title-color-type" value="solid" class="mr-2">
                                                            <span>Solid</span>
                                                        </label>
                                                        <label class="flex items-center">
                                                            <input type="radio" name="title-color-type" value="gradient" class="mr-2" checked>
                                                            <span>Gradient</span>
                                                        </label>
                                                    </div>
                                                </div>
                                                <div id="title-gradient-colors" class="flex gap-3">
                                                    <div>
                                                        <label class="text-xs text-gray-600">Color 1</label>
                                                        <div id="title-color1-preview" class="color-picker-preview" style="background: #3b82f6;"></div>
                                                    </div>
                                                    <div>
                                                        <label class="text-xs text-gray-600">Color 2</label>
                                                        <div id="title-color2-preview" class="color-picker-preview" style="background: #8b5cf6;"></div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div class="control-group">
                                            <label class="block text-sm font-bold text-gray-700 mb-3">
                                                Placeholder Text (Before Start)
                                            </label>
                                            <input type="text" id="placeholder-text" class="w-full px-4 py-2 border rounded-lg"
                                                value="....." placeholder="Enter placeholder text">
                                            <div class="mt-3">
                                                <label class="text-xs text-gray-600">Placeholder Color</label>
                                                <div id="placeholder-color-preview" class="color-picker-preview" style="background: #94a3b8;"></div>
                                            </div>
                                        </div>

                                        <div class="control-group">
                                            <label class="block text-sm font-bold text-gray-700 mb-3">
                                                Winner Text Settings
                                            </label>
                                            <div class="space-y-3">
                                                <div>
                                                    <label class="text-xs text-gray-600">Font</label>
                                                    <select id="winner-font" class="w-full px-3 py-2 border rounded-lg">
                                                        <option value="Orbitron">Orbitron</option>
                                                        <option value="Poppins">Poppins</option>
                                                        <option value="Inter">Inter</option>
                                                        <option value="Roboto">Roboto</option>
                                                        <option value="Montserrat">Montserrat</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label class="text-xs text-gray-600">
                                                        Size: <span id="winner-size-value">28px</span>
                                                    </label>
                                                    <input type="range" id="winner-size" class="control-slider" min="16" max="48" value="28">
                                                </div>
                                                <div>
                                                    <label class="text-xs text-gray-600">Winner Color</label>
                                                    <div id="winner-color-preview" class="color-picker-preview" style="background: #3b82f6;"></div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Effects Tab -->
                                    <div id="tab-effects" class="tab-content">
                                        <div class="control-group">
                                            <label class="block text-sm font-bold text-gray-700 mb-3">
                                                Particle Effects
                                            </label>
                                            <div class="particle-selector">
                                                <div class="particle-option selected" data-particle="confetti">
                                                    <i class="fas fa-birthday-cake text-pink-500"></i>
                                                    <p class="text-sm">Confetti</p>
                                                </div>
                                                <div class="particle-option" data-particle="fireworks">
                                                    <i class="fas fa-fire text-orange-500"></i>
                                                    <p class="text-sm">Fireworks</p>
                                                </div>
                                                <div class="particle-option" data-particle="stars">
                                                    <i class="fas fa-star text-yellow-500"></i>
                                                    <p class="text-sm">Stars</p>
                                                </div>
                                                <div class="particle-option" data-particle="snow">
                                                    <i class="fas fa-snowflake text-blue-300"></i>
                                                    <p class="text-sm">Snow</p>
                                                </div>
                                                <div class="particle-option" data-particle="hearts">
                                                    <i class="fas fa-heart text-red-500"></i>
                                                    <p class="text-sm">Hearts</p>
                                                </div>
                                                <div class="particle-option" data-particle="bubbles">
                                                    <i class="fas fa-circle text-cyan-400"></i>
                                                    <p class="text-sm">Bubbles</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div class="control-group">
                                            <label class="block text-sm font-bold text-gray-700 mb-3">
                                                Particle Settings
                                            </label>
                                            <div class="space-y-3">
                                                <div>
                                                    <label class="text-xs text-gray-600">
                                                        Intensity: <span id="particle-intensity-value">Medium</span>
                                                    </label>
                                                    <select id="particle-intensity" class="w-full px-3 py-2 border rounded-lg">
                                                        <option value="low">Low</option>
                                                        <option value="medium" selected>Medium</option>
                                                        <option value="high">High</option>
                                                        <option value="extreme">Extreme</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label class="text-xs text-gray-600">Trigger</label>
                                                    <div class="space-y-2">
                                                        <label class="flex items-center">
                                                            <input type="checkbox" id="particle-on-reveal" class="mr-2" checked>
                                                            <span class="text-sm">On each winner reveal</span>
                                                        </label>
                                                        <label class="flex items-center">
                                                            <input type="checkbox" id="particle-on-complete" class="mr-2" checked>
                                                            <span class="text-sm">On completion</span>
                                                        </label>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div class="control-group">
                                            <label class="block text-sm font-bold text-gray-700 mb-3">
                                                Background Effects
                                            </label>
                                            <div class="space-y-3">
                                                <label class="flex items-center">
                                                    <input type="checkbox" id="animated-bg" class="mr-3 w-5 h-5" checked>
                                                    <span class="text-sm text-gray-700">Animated gradient background</span>
                                                </label>
                                                <label class="flex items-center">
                                                    <input type="checkbox" id="particle-bg" class="mr-3 w-5 h-5">
                                                    <span class="text-sm text-gray-700">Floating particles in background</span>
                                                </label>
                                            </div>
                                        </div>
                                    </div>

                                    <div class="tab-content hidden">
                                        <!-- Styling Controls -->
                                        <div class="control-group">
                                            <label>Box Background</label>
                                            <div class="color-picker-wrapper">
                                                <div class="color-picker-preview" id="boxBgColor-preview" style="background-color: #ffffff;"></div>
                                            </div>
                                        </div>
                                        <div class="control-group">
                                            <label>Border Color</label>
                                            <div class="color-picker-wrapper">
                                                <div class="color-picker-preview" id="borderColor-preview" style="background-color: #3b82f6;"></div>
                                            </div>
                                        </div>
                                        <div class="control-group">
                                            <label>Glow Effect</label>
                                            <input type="checkbox" id="glow-effect" checked>
                                        </div>
                                    </div>


                                    <!-- Sound Tab -->
                                    <div id="tab-sound" class="tab-content">
                                        <div class="control-group">
                                            <label class="flex items-center mb-4">
                                                <input type="checkbox" id="sound-enabled" class="mr-3 w-5 h-5" checked>
                                                <span class="text-sm font-bold text-gray-700">Enable Sound Effects</span>
                                            </label>

                                            <div class="space-y-4" id="sound-controls">
                                                <?php
                                                $sounds = [
                                                    'start' => ['label' => 'Start Sound', 'default' => 'bell.mp3'],
                                                    'spin' => ['label' => 'Spinning Sound', 'default' => 'tick.mp3'],
                                                    'reveal' => ['label' => 'Reveal Sound', 'default' => 'win.mp3'],
                                                    'celebration' => ['label' => 'Celebration Sound', 'default' => 'fanfare.mp3']
                                                ];
                                                foreach ($sounds as $key => $sound): ?>
                                                    <div class="p-3 bg-gray-50 rounded-lg">
                                                        <div class="flex items-center justify-between mb-2">
                                                            <label class="text-sm font-medium text-gray-700"><?= $sound['label'] ?></label>
                                                            <button type="button" class="sound-test-btn" onclick="testSound('<?= $key ?>')">
                                                                <i class="fas fa-play mr-1"></i>Test
                                                            </button>
                                                        </div>
                                                        <select id="sound-<?= $key ?>" class="w-full px-3 py-2 border rounded-lg text-sm">
                                                            <option value="default"><?= $sound['default'] ?> (Default)</option>
                                                            <option value="custom">Upload Custom...</option>
                                                        </select>
                                                        <div class="sound-upload-area mt-2 hidden" id="upload-<?= $key ?>">
                                                            <i class="fas fa-cloud-upload-alt text-3xl text-gray-400 mb-2"></i>
                                                            <p class="text-sm text-gray-600">Drop audio file or click to browse</p>
                                                            <input type="file" accept="audio/*" class="hidden" id="file-<?= $key ?>">
                                                        </div>
                                                    </div>
                                                <?php endforeach; ?>

                                                <div class="control-group">
                                                    <label class="block text-sm font-bold text-gray-700 mb-3">
                                                        Master Volume: <span id="volume-value">70%</span>
                                                    </label>
                                                    <input type="range" id="volume" class="control-slider" min="0" max="100" value="70">
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <!-- Save/Load Preset Controls -->
                                <div class="mt-6 pt-6 border-t border-gray-200">
                                    <div class="flex gap-3">
                                        <button onclick="saveCurrentPreset()"
                                            class="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 rounded-xl hover:from-green-600 hover:to-emerald-700 font-medium shadow-lg transform hover:scale-105 transition-all">
                                            <i class="fas fa-save mr-2"></i>Simpan Preset
                                        </button>
                                        <button onclick="resetToDefault()"
                                            class="flex-1 bg-gradient-to-r from-gray-500 to-gray-600 text-white py-3 rounded-xl hover:from-gray-600 hover:to-gray-700 font-medium shadow-lg transform hover:scale-105 transition-all">
                                            <i class="fas fa-undo mr-2"></i>Reset
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <!-- Right: Enhanced Live Preview -->
                            <div>
                                <h2 class="text-3xl font-bold text-gray-800 mb-6">Live Preview</h2>

                                <!-- Preview Container with 16:9 Ratio -->
                                <div class="preview-container">
                                    <div class="preview-content" id="preview-content">
                                        <!-- Background Layer -->
                                        <div class="absolute inset-0" id="preview-background"></div>

                                        <!-- Title -->
                                        <h1 id="preview-title" class="absolute top-8 left-1/2 transform -translate-x-1/2 text-white font-bold text-5xl">
                                            HADIAH UTAMA
                                        </h1>

                                        <!-- Winner Grid -->
                                        <div id="preview-grid" class="grid gap-4 p-8">
                                            <!-- Preview boxes will be generated here -->
                                        </div>
                                    </div>
                                </div>

                                <!-- Preview Controls -->
                                <div class="mt-6 grid grid-cols-3 gap-3">
                                    <button onclick="refreshPreview()"
                                        class="bg-gradient-to-r from-gray-200 to-gray-300 text-gray-700 py-3 rounded-xl hover:from-gray-300 hover:to-gray-400 font-medium shadow transform hover:scale-105 transition-all">
                                        <i class="fas fa-sync mr-2"></i>Refresh
                                    </button>
                                    <button onclick="testAnimation()"
                                        class="bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-3 rounded-xl hover:from-indigo-600 hover:to-purple-700 font-medium shadow transform hover:scale-105 transition-all">
                                        <i class="fas fa-play mr-2"></i>Test Animasi
                                    </button>
                                    <button onclick="togglePreviewFullscreen()"
                                        class="bg-gradient-to-r from-purple-500 to-pink-600 text-white py-3 rounded-xl hover:from-purple-600 hover:to-pink-700 font-medium shadow transform hover:scale-105 transition-all">
                                        <i class="fas fa-expand mr-2"></i>Fullscreen
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Enhanced Navigation Buttons -->
                <div class="px-8 pb-8 flex justify-between items-center border-t pt-6">
                    <button id="btn-prev"
                        class="px-8 py-4 bg-gradient-to-r from-gray-400 to-gray-500 text-white rounded-xl hover:from-gray-500 hover:to-gray-600 disabled:opacity-50 font-medium shadow-lg transform hover:scale-105 transition-all disabled:transform-none"
                        disabled>
                        <i class="fas fa-arrow-left mr-2"></i>Sebelumnya
                    </button>

                    <div class="flex items-center gap-4">
                        <button id="btn-next"
                            class="px-8 py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl hover:from-indigo-600 hover:to-purple-700 font-medium shadow-lg transform hover:scale-105 transition-all"
                            disabled>
                            Selanjutnya<i class="fas fa-arrow-right ml-2"></i>
                        </button>
                        <button id="btn-start"
                            class="px-10 py-4 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-600 text-white rounded-xl hover:from-green-600 hover:via-emerald-600 hover:to-teal-700 font-bold text-lg shadow-xl transform hover:scale-110 transition-all hidden animate-pulse">
                            <i class="fas fa-rocket mr-3"></i>MULAI UNDIAN
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Color Picker Modal (Hidden) -->
    <div id="color-picker-modal" class="hidden fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-white rounded-2xl p-6 shadow-2xl">
            <h3 class="text-lg font-bold mb-4">Pick a Color</h3>
            <div id="color-picker"></div>
            <div class="mt-4 flex gap-3">
                <button onclick="applyColor()" class="px-6 py-2 bg-indigo-500 text-white rounded-lg">Apply</button>
                <button onclick="closeColorPicker()" class="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg">Cancel</button>
            </div>
        </div>
    </div>
    <script src="<?= base_url('assets/js/modules/renderer.js') ?>"></script>
    <script src="<?= base_url('assets/js/modules/animations.js') ?>"></script>
    <script src="<?= base_url('assets/js/modules/utils.js') ?>"></script>
    <!-- Continue with the JavaScript section... -->
    <script>
        // [The JavaScript code would continue here with all the enhanced functionality]
        // This would be too long to include in full, but would include:
        // - All wizard state management
        // - Enhanced preview system with zoom
        // - Color picker integration
        // - Sound upload and testing
        // - Animation previews
        // - Gradient editors
        // - Title positioning
        // - All the customization handlers
        // etc.
        // Wizard State
        let wizardState = {
            currentStep: 1,
            selectedHadiah: null,
            selectedRonde: null,
            selectedPreset: null,
            config: {
                layout: {
                    gridCols: 3,
                    gridGap: 20,
                    boxWidth: 400,
                    boxHeight: 140,
                    autoFillDummy: true
                },
                styling: {
                    boxBgColor: '#ffffff',
                    boxOpacity: 90,
                    borderWidth: 3,
                    borderColor: '#3b82f6',
                    borderRadius: 20,
                    boxShadow: 2,
                    numberBgColor: '#3b82f6',
                    numberColor: '#ffffff',
                    placeholderColor: '#94a3b8',
                    winnerColor: '#3b82f6',
                    glowColor: '#3b82f6',
                    glowEffect: true,
                    background: '#000000' // Preview background
                },
                typography: {
                    titleFont: 'Bebas Neue',
                    titleSize: 96,
                    titleWeight: 900,
                    titleGradient: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                    slotFont: 'Orbitron',
                    slotSize: 28,
                    slotWeight: 600
                },
                animation: {
                    staggerDelay: 50,
                    staggerPattern: 'linear',
                    revealType: 'scale',
                    revealDuration: 600,
                    revealEasing: 'back.out(1.7)',
                    particleEffect: 'fireworks'
                },
                sound: {
                    enabled: true,
                    volume: 70,
                    start: 'start.mp3',
                    spin: 'tick.mp3',
                    reveal: 'reveal.mp3',
                    win: 'win.mp3',
                    fanfare: 'fanfare.mp3'
                }
            }
        };

        // Global Variables
        let previewRenderer;
        let animationManager;
        let colorPicker;
        let currentColorTarget;
        let nouiSliders = {};
        let wavesurfers = {}; // For sound preview

        // Initialize on DOM Ready
        document.addEventListener('DOMContentLoaded', async () => {
            console.log('DOM loaded, initializing...');
            try {
                previewRenderer = new GridRenderer({
                    container: '#preview-grid',
                    ...wizardState.config
                });
                previewRenderer.init();

                animationManager = new AnimationManager({
                    soundEnabled: wizardState.config.sound.enabled,
                    baseUrl: '<?= base_url('assets/') ?>',
                    fireworks: wizardState.config.animation.particleEffect === 'fireworks'
                });
                await animationManager.init();

                colorPicker = new iro.ColorPicker('#color-picker', {
                    width: 280,
                    color: '#ffffff',
                    layout: [{
                            component: iro.ui.Box
                        },
                        {
                            component: iro.ui.Slider,
                            options: {
                                sliderType: 'hue'
                            }
                        },
                        {
                            component: iro.ui.Slider,
                            options: {
                                sliderType: 'alpha'
                            }
                        }
                    ]
                });

                initCardListeners();
                initNavigationListeners();
                initCustomizationListeners();
                initTabListeners();
                initSliderListeners();
                initSelectListeners();
                initCheckboxListeners();
                initColorPickerListeners();
                initSoundListeners();

                updateStepIndicators();
                updateNavigationButtons();
                if (wizardState.currentStep === 4) refreshPreview();
            } catch (err) {
                console.error('Initialization error:', err);
            }
        });

        // Initialize Card Selection Listeners
        function initCardListeners() {
            document.querySelectorAll('.hadiah-card').forEach(card => {
                card.addEventListener('click', () => selectItem(card, 'hadiah'));
            });
            document.querySelectorAll('.ronde-card').forEach(card => {
                card.addEventListener('click', () => selectItem(card, 'ronde'));
            });
            document.querySelectorAll('.preset-card').forEach(card => {
                card.addEventListener('click', () => selectItem(card, 'preset'));
            });
        }

        // Select Item Function
        function selectItem(card, type) {
            const cards = document.querySelectorAll(`.${type}-card`);
            cards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            if (type === 'hadiah') wizardState.selectedHadiah = card.dataset.id;
            else if (type === 'ronde') wizardState.selectedRonde = card.dataset.id;
            else if (type === 'preset') wizardState.selectedPreset = card.dataset.id;
            updateNavigationButtons();
        }

        // Initialize Navigation Listeners
        function initNavigationListeners() {
            document.getElementById('btn-prev').addEventListener('click', prevStep);
            document.getElementById('btn-next').addEventListener('click', nextStep);
            document.getElementById('btn-start').addEventListener('click', startUndian);
        }

        // Previous Step
        function prevStep() {
            if (wizardState.currentStep > 1) {
                wizardState.currentStep--;
                updateSteps();
            }
        }

        // Next Step
        function nextStep() {
            console.log('Next clicked, currentStep:', wizardState.currentStep, 'canProceed:', canProceedToNext());
            if (canProceedToNext()) {
                wizardState.currentStep++;
                updateSteps();
                if (wizardState.currentStep === 4) {
                    loadPresetIfSelected();
                    refreshPreview();
                }
            } else {
                Swal.fire('Peringatan', 'Pilih item terlebih dahulu!', 'warning');
            }
        }

        // Check if Can Proceed
        function canProceedToNext() {
            switch (wizardState.currentStep) {
                case 1:
                    return !!wizardState.selectedHadiah;
                case 2:
                    return !!wizardState.selectedRonde;
                case 3:
                    return !!wizardState.selectedPreset;
                default:
                    return true;
            }
        }

        // Update Steps Display
        function updateSteps() {
            document.querySelectorAll('.step-content').forEach(step => {
                step.classList.add('hidden');
            });
            document.getElementById(`step-${wizardState.currentStep}`).classList.remove('hidden');
            updateStepIndicators();
            updateNavigationButtons();
        }

        // Update Step Indicators
        function updateStepIndicators() {
            document.querySelectorAll('.step-indicator').forEach((ind, idx) => {
                ind.classList.toggle('active', idx + 1 === wizardState.currentStep);
                ind.classList.toggle('completed', idx + 1 < wizardState.currentStep);
            });
        }

        // Update Navigation Buttons
        function updateNavigationButtons() {
            const prevBtn = document.getElementById('btn-prev');
            const nextBtn = document.getElementById('btn-next');
            const startBtn = document.getElementById('btn-start');
            if (prevBtn) prevBtn.disabled = wizardState.currentStep === 1;
            if (nextBtn) {
                nextBtn.disabled = !canProceedToNext();
                nextBtn.classList.toggle('hidden', wizardState.currentStep === 4);
            }
            if (startBtn) startBtn.classList.toggle('hidden', wizardState.currentStep !== 4);
        }
        // Load Preset if Selected (AJAX)
        async function loadPresetIfSelected() {
            if (wizardState.selectedPreset) {
                try {
                    const res = await fetch(`/undian/clonePreset/${wizardState.selectedPreset}`, {
                        method: 'POST',
                        headers: {
                            'X-Requested-With': 'XMLHttpRequest'
                        }
                    });
                    const data = await res.json();
                    if (data.success) {
                        wizardState.config = {
                            ...wizardState.config,
                            ...data.config
                        }; // Merge config
                        updateCustomizationControls();
                    }
                } catch (err) {
                    console.error('Error loading preset:', err);
                }
            }
        }

        // Update Customization Controls from Config
        function updateCustomizationControls() {
            // Update Sliders
            Object.keys(nouiSliders).forEach(key => {
                nouiSliders[key].set(wizardState.config[key.split('.')[0]][key.split('.')[1]]);
            });

            // Update Selects
            document.getElementById('reveal-type').value = wizardState.config.animation.revealType;

            // Update Colors
            document.getElementById('box-bg-preview').style.backgroundColor = wizardState.config.styling.boxBgColor;
            // Add more for other colors

            // Update Checkboxes
            // e.g., glowEffect checkbox

            // Update Volume
            document.getElementById('volume-value').textContent = `${wizardState.config.sound.volume}%`;
        }

        // Initialize Customization Listeners
        function initCustomizationListeners() {
            // General change listener for inputs/selects
            document.querySelectorAll('#step-4 input, #step-4 select').forEach(el => {
                el.addEventListener('change', () => {
                    updateConfigFromControls();
                    refreshPreview();
                });
            });
        }

        // Update Config from Controls
        function updateConfigFromControls() {
            // Example for layout.gridCols
            wizardState.config.layout.gridCols = parseInt(document.getElementById('grid-cols').noUiSlider.get());

            // Animation revealType
            wizardState.config.animation.revealType = document.getElementById('reveal-type').value;

            // Sound volume
            wizardState.config.sound.volume = parseInt(document.getElementById('volume').noUiSlider.get());

            // Add more for other controls
        }

        // Initialize Slider Listeners
        function initSliderListeners() {
            const sliders = {
                'layout.gridCols': {
                    id: 'grid-cols',
                    min: 1,
                    max: 6,
                    start: wizardState.config.layout.gridCols
                },
                'layout.gridGap': {
                    id: 'grid-gap',
                    min: 0,
                    max: 50,
                    start: wizardState.config.layout.gridGap
                },
                'animation.staggerDelay': {
                    id: 'stagger-delay',
                    min: 0,
                    max: 200,
                    start: wizardState.config.animation.staggerDelay
                },
                'sound.volume': {
                    id: 'volume',
                    min: 0,
                    max: 100,
                    start: wizardState.config.sound.volume
                }
            };

            Object.entries(sliders).forEach(([key, {
                id,
                min,
                max,
                start
            }]) => {
                const el = document.getElementById(id);
                if (!el) {
                    console.warn(`Slider #${id} not found`);
                    return;
                }
                nouiSliders[key] = noUiSlider.create(el, {
                    start: start,
                    connect: true,
                    range: {
                        min,
                        max
                    }
                });
                el.noUiSlider.on('update', values => {
                    const [section, prop] = key.split('.');
                    wizardState.config[section][prop] = parseInt(values[0]);
                    if (key === 'sound.volume') {
                        const valueEl = document.getElementById('volume-value');
                        if (valueEl) valueEl.textContent = `${parseInt(values[0])}%`;
                        animationManager.config.volume = values[0] / 100;
                    }
                    refreshPreview();
                });
            });
        }

        // Initialize Select Listeners
        function initSelectListeners() {
            const revealType = document.getElementById('reveal-type');
            if (revealType) {
                revealType.value = wizardState.config.animation.revealType;
                revealType.addEventListener('change', e => {
                    wizardState.config.animation.revealType = e.target.value;
                    refreshPreview();
                });
            } else {
                console.warn('Select #reveal-type not found');
            }
        }


        // Initialize Checkbox Listeners
        function initCheckboxListeners() {
            const glowCheckbox = document.getElementById('glow-effect');
            if (glowCheckbox) {
                glowCheckbox.checked = wizardState.config.styling.glowEffect;
                glowCheckbox.addEventListener('change', e => {
                    console.log('Glow effect changed:', e.target.checked);
                    wizardState.config.styling.glowEffect = e.target.checked;
                    refreshPreview();
                });
            } else {
                console.warn('Checkbox #glow-effect not found');
            }
        }

        // Initialize Color Picker Listeners
        function initColorPickerListeners() {
            const colors = ['boxBgColor', 'borderColor'];
            colors.forEach(key => {
                const preview = document.getElementById(`${key}-preview`);
                if (preview) {
                    preview.style.backgroundColor = wizardState.config.styling[key];
                    preview.addEventListener('click', () => {
                        currentColorTarget = preview;
                        colorPicker.color.hexString = wizardState.config.styling[key];
                        document.getElementById('color-picker-modal').classList.remove('hidden');
                    });
                } else {
                    console.warn(`Color preview #${key}-preview not found`);
                }
            });
        }


        // Apply Color from Picker
        function applyColor() {
            const color = colorPicker.color.hexString;
            const alpha = colorPicker.color.alpha / 255;
            currentColorTarget.style.backgroundColor = color;
            const key = currentColorTarget.id.replace('-preview', '');
            wizardState.config.styling[key] = color; // Or with alpha if needed
            refreshPreview();
            closeColorPicker();
        }

        // Close Color Picker
        function closeColorPicker() {
            document.getElementById('color-picker-modal').classList.add('hidden');
        }

        // Initialize Sound Listeners
        function initSoundListeners() {
            // Sound Upload Areas
            document.querySelectorAll('.sound-upload-area').forEach(area => {
                const key = area.id.replace('upload-', '');
                const input = document.getElementById(`file-${key}`);
                area.addEventListener('click', () => input.click());
                input.addEventListener('change', e => uploadSound(key, e.target.files[0]));

                // Preview Button
                const previewBtn = document.getElementById(`preview-${key}`);
                if (previewBtn) previewBtn.addEventListener('click', () => testSound(key));
            });
        }

        // Upload Sound (Example, adjust to your backend)
        async function uploadSound(key, file) {
            if (!file) return;
            const formData = new FormData();
            formData.append('sound', file);
            formData.append('key', key);
            try {
                const res = await fetch('/undian/uploadSound', { // Assume endpoint
                    method: 'POST',
                    body: formData
                });
                const data = await res.json();
                if (data.success) {
                    wizardState.config.sound[key] = data.filename;
                    Swal.fire('Sukses', 'Sound diupload!', 'success');
                    initWaveSurfer(key, data.filename);
                }
            } catch (err) {
                console.error('Upload error:', err);
            }
        }

        // Init WaveSurfer for Sound Preview
        function initWaveSurfer(key, filename) {
            const container = document.getElementById(`waveform-${key}`);
            if (container) {
                wavesurfers[key] = WaveSurfer.create({
                    container: `#waveform-${key}`,
                    waveColor: '#3b82f6',
                    progressColor: '#2563eb',
                    height: 50
                });
                wavesurfers[key].load(`/assets/sounds/${filename}`);
            }
        }

        // Test Sound
        function testSound(key) {
            // stop sebelumnya
            if (wavesurfers[key]) {
                try {
                    if (wavesurfers[key].isPlaying()) wavesurfers[key].pause();
                    wavesurfers[key].play();
                    return;
                } catch (e) {
                    console.warn('WaveSurfer play failed, fallback to audio element', e);
                }
            }

            // fallback: pakai audio element
            const filename = document.getElementById(`sound-${key}`).value === 'default' ?
                {
                    start: 'bell.mp3',
                    spin: 'tick.mp3',
                    reveal: 'win.mp3',
                    celebration: 'fanfare.mp3'
                } [key] :
                null; // kalau ada custom, Anda harus handle upload path
            if (!filename) {
                alert('No sound selected');
                return;
            }
            const url = `/assets/sounds/${filename}`;
            const audio = new Audio(url);
            audio.play().catch(err => {
                console.error('Play failed:', err);
                alert('Gagal memutar audio. Cek console/network.');
            });
        }

        async function isLikelyAudio(url) {
            try {
                // coba HEAD dulu (lebih ringan)
                const head = await fetch(url, {
                    method: 'HEAD',
                    cache: 'no-cache'
                });
                if (head && head.ok) {
                    const ct = (head.headers.get('content-type') || '').toLowerCase();
                    if (ct.startsWith('audio/')) return true;
                    // jika content-type tidak jelas tapi status 200, kita anggap peluangnya ada
                    if (head.status === 200) return true;
                }
            } catch (e) {
                // HEAD bisa gagal karena CORS — lanjutkan ke Range GET
            }

            try {
                // coba ambil 1 byte (Range) untuk memastikan endpoint merespons
                const resp = await fetch(url, {
                    method: 'GET',
                    headers: {
                        'Range': 'bytes=0-0'
                    },
                    cache: 'no-cache'
                });
                if (resp && (resp.ok || resp.status === 206)) {
                    const ct = (resp.headers.get('content-type') || '').toLowerCase();
                    if (ct.startsWith('audio/')) return true;
                    return resp.status === 206 || resp.status === 200;
                }
            } catch (e) {
                // Range GET juga bisa gagal (CORS) -> tidak dapat divalidasi
            }

            // Jika tidak bisa dipastikan, kembalikan false supaya tidak memanggil .load()
            return false;
        }

        /* ----- UBAH initWaveSurfer MENJADI VERSI AMAN ----- */
        async function initWaveSurfer(key, filename) {
            const container = document.getElementById(`waveform-${key}`);
            if (!container) return;

            // pastikan object wavesurfers ada
            window.wavesurfers = window.wavesurfers || {};

            const url = `/assets/sounds/${filename}`;

            // buat instance WaveSurfer (tapi jangan langsung load kalau belum divalidasi)
            // backend bisa 'WebAudio' atau 'MediaElement' (MediaElement kadang less strict)
            wavesurfers[key] = WaveSurfer.create({
                container: `#waveform-${key}`,
                waveColor: '#3b82f6',
                progressColor: '#2563eb',
                height: 50,
                backend: 'WebAudio'
            });

            // validasi file dulu agar tidak memicu decode error / navigasi
            const ok = await isLikelyAudio(url);
            if (!ok) {
                console.warn(`Audio file tidak valid / tidak terakses: ${url}`);
                container.innerHTML = '<div class="text-xs text-red-500">Tidak dapat memuat audio preview</div>';
                return;
            }

            try {
                wavesurfers[key].load(url);
            } catch (err) {
                console.error('WaveSurfer.load error:', err);
                container.innerHTML = '<div class="text-xs text-red-500">Gagal memuat audio</div>';
            }
        }

        // Initialize Tab Listeners
        function initTabListeners() {
            document.querySelectorAll('.tab-btn').forEach((btn, idx) => {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                    btn.classList.add('active');
                    document.querySelectorAll('.tab-content')[idx].classList.add('active');
                });
            });
        }

        // Refresh Preview Function
        function refreshPreview() {
            previewRenderer.updateConfig(wizardState.config);
            const boxCount = 10; // Ganti dengan AJAX ke /undian/preview jika hadiah_id ada
            previewRenderer.renderGrid(boxCount);

            // Update title dan background
            const title = document.getElementById('preview-title');
            title.style.fontFamily = wizardState.config.typography.titleFont;
            title.style.fontSize = `${wizardState.config.typography.titleSize}px`;
            title.style.fontWeight = wizardState.config.typography.titleWeight;
            title.style.background = wizardState.config.typography.titleGradient;
            title.style.webkitBackgroundClip = 'text';
            title.style.webkitTextFillColor = 'transparent';
            document.getElementById('preview-background').style.backgroundColor = wizardState.config.styling.background;

            // Apply glow effect
            const boxes = document.querySelectorAll('#preview-grid .winner-box');
            boxes.forEach(box => {
                if (wizardState.config.styling.glowEffect) {
                    box.style.boxShadow = `0 0 10px ${wizardState.config.styling.glowColor}`;
                } else {
                    box.style.boxShadow = 'none';
                }
            });

            gsap.from('#preview-grid .winner-box', {
                scale: 0,
                stagger: 0.1,
                duration: 0.5
            });
        }

        // Test Animation in Preview
        function testAnimation() {
            const boxes = previewRenderer.getRealBoxes();
            animationManager.startLotteryAnimation(boxes.map(b => b.element));

            // Simulate Stop One by One
            setTimeout(() => {
                boxes.forEach((box, index) => {
                    setTimeout(() => {
                        previewRenderer.revealWinner(index + 1, {
                            display: `Winner ${index + 1}`,
                            revealType: wizardState.config.animation.revealType
                        });
                        animationManager.playSound('reveal');
                    }, index * (wizardState.config.animation.staggerDelay + 200));
                });
            }, 3000);
        }

        // Toggle Preview Fullscreen
        function togglePreviewFullscreen() {
            const container = document.querySelector('.preview-container');
            if (document.fullscreenElement) {
                document.exitFullscreen();
            } else {
                container.requestFullscreen().catch(err => console.error('Fullscreen error:', err));
            }
        }

        // Save Current Preset
        function saveCurrentPreset() {
            const name = prompt('Masukkan nama preset:');
            if (!name) return;

            fetch('/undian/savePreset', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                        'X-Requested-With': 'XMLHttpRequest'
                    },
                    body: new URLSearchParams({
                        name: name,
                        config: JSON.stringify(wizardState.config),
                        // Add other fields like animation_config, etc. if needed
                    })
                })
                .then(res => res.json())
                .then(data => {
                    if (data.success) {
                        Swal.fire('Sukses', 'Preset disimpan dengan ID: ' + data.preset_id, 'success');
                    } else {
                        Swal.fire('Error', data.message, 'error');
                    }
                })
                .catch(err => console.error('Save error:', err));
        }

        // Reset to Default
        function resetToDefault() {
            wizardState.config = {
                layout: {
                    gridCols: 3,
                    gridGap: 20,
                    boxWidth: 400,
                    boxHeight: 140,
                    autoFillDummy: true
                },
                styling: {
                    boxBgColor: '#ffffff',
                    boxOpacity: 90,
                    borderWidth: 3,
                    borderColor: '#3b82f6',
                    borderRadius: 20,
                    boxShadow: 2,
                    numberBgColor: '#3b82f6',
                    numberColor: '#ffffff',
                    placeholderColor: '#94a3b8',
                    winnerColor: '#3b82f6',
                    glowColor: '#3b82f6',
                    glowEffect: true,
                    background: '#000000'
                },
                typography: {
                    titleFont: 'Bebas Neue',
                    titleSize: 96,
                    titleWeight: 900,
                    titleGradient: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                    slotFont: 'Orbitron',
                    slotSize: 28,
                    slotWeight: 600
                },
                animation: {
                    staggerDelay: 50,
                    staggerPattern: 'linear',
                    revealType: 'scale',
                    revealDuration: 600,
                    revealEasing: 'back.out(1.7)',
                    particleEffect: 'fireworks'
                },
                sound: {
                    enabled: true,
                    volume: 70,
                    start: 'start.mp3',
                    spin: 'tick.mp3',
                    reveal: 'reveal.mp3',
                    win: 'win.mp3',
                    fanfare: 'fanfare.mp3'
                }
            };
            updateCustomizationControls();
            refreshPreview();
            Swal.fire('Reset', 'Konfigurasi direset ke default!', 'info');
        }

        // Start Undian
        function startUndian() {
            if (!wizardState.selectedHadiah || !wizardState.selectedRonde) {
                Swal.fire('Error', 'Pilih hadiah dan ronde terlebih dahulu!', 'error');
                return;
            }

            const payload = {
                hadiah_id: wizardState.selectedHadiah,
                ronde_id: wizardState.selectedRonde,
                preset_id: wizardState.selectedPreset || null
            };

            fetch('/undian/initialize', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                        'X-Requested-With': 'XMLHttpRequest'
                    },
                    body: new URLSearchParams(payload)
                })
                .then(res => res.json())
                .then(data => {
                    if (data.success) {
                        window.location.href = `/undian/fullscreen/${wizardState.selectedHadiah}/${wizardState.selectedRonde}?preset=${data.preset.id || ''}`;
                    } else {
                        Swal.fire('Error', data.message, 'error');
                    }
                })
                .catch(err => console.error('Initialize error:', err));
        }
    </script>

</body>

</html>