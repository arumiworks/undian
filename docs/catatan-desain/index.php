<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= esc($title) ?> - Sistem Undian Rucika</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Bebas+Neue&family=Orbitron:wght@400;700;900&family=Poppins:wght@300;400;500;600;700;800;900&family=Montserrat:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
    <style>
        :root {
            --primary: #3b82f6;
            --primary-dark: #2563eb;
            --secondary: #10b981;
            --secondary-dark: #059669;
        }
        
        body {
            font-family: 'Inter', sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
        }
        
        .wizard-step {
            transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .wizard-step.active {
            transform: scale(1.05);
        }
        
        .wizard-content {
            animation: slideIn 0.4s ease;
        }
        
        @keyframes slideIn {
            from {
                opacity: 0;
                transform: translateX(20px);
            }
            to {
                opacity: 1;
                transform: translateX(0);
            }
        }
        
        .preview-container {
            background: #000;
            border-radius: 12px;
            overflow: hidden;
            position: relative;
        }
        
        .preview-screen {
            width: 100%;
            height: 100%;
            transform-origin: top left;
        }
        
        .control-slider {
            -webkit-appearance: none;
            appearance: none;
            height: 6px;
            border-radius: 5px;
            background: #e5e7eb;
            outline: none;
        }
        
        .control-slider::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            width: 18px;
            height: 18px;
            border-radius: 50%;
            background: var(--primary);
            cursor: pointer;
            transition: all 0.2s;
        }
        
        .control-slider::-webkit-slider-thumb:hover {
            transform: scale(1.2);
            box-shadow: 0 0 10px rgba(59, 130, 246, 0.5);
        }
        
        .color-picker-grid {
            display: grid;
            grid-template-columns: repeat(8, 1fr);
            gap: 8px;
        }
        
        .color-preset {
            width: 32px;
            height: 32px;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.2s;
            border: 2px solid transparent;
        }
        
        .color-preset:hover {
            transform: scale(1.1);
            border-color: #fff;
        }
        
        .color-preset.selected {
            border-color: #fff;
            box-shadow: 0 0 15px rgba(255,255,255,0.5);
        }
        
        .animation-preview {
            animation: previewPulse 2s infinite;
        }
        
        @keyframes previewPulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.02); }
        }
        
        .tab-content {
            display: none;
        }
        
        .tab-content.active {
            display: block;
            animation: fadeIn 0.3s ease;
        }
        
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
    </style>
</head>
<body>
    <!-- Main Container -->
    <div class="min-h-screen flex items-center justify-center p-6">
        <div class="max-w-7xl w-full">
            <!-- Header -->
            <div class="text-center mb-8">
                <h1 class="text-5xl font-bold text-white mb-3">Konfigurasi Undian</h1>
                <p class="text-white/80 text-lg">Atur tampilan dan mulai undian dengan wizard interaktif</p>
            </div>
            
            <!-- Wizard Container -->
            <div class="bg-white/95 backdrop-blur-lg rounded-3xl shadow-2xl overflow-hidden">
                <!-- Wizard Steps -->
                <div class="bg-gradient-to-r from-indigo-500 to-purple-600 p-6">
                    <div class="flex justify-between items-center max-w-4xl mx-auto">
                        <div class="wizard-step flex items-center" id="step-1">
                            <div class="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center text-white font-bold text-lg">
                                1
                            </div>
                            <span class="ml-3 text-white font-medium">Pilih Hadiah</span>
                        </div>
                        
                        <div class="flex-1 h-1 bg-white/20 mx-4">
                            <div class="h-full bg-white transition-all duration-500" id="progress-1" style="width: 0%"></div>
                        </div>
                        
                        <div class="wizard-step flex items-center" id="step-2">
                            <div class="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center text-white font-bold text-lg">
                                2
                            </div>
                            <span class="ml-3 text-white font-medium">Pilih Ronde</span>
                        </div>
                        
                        <div class="flex-1 h-1 bg-white/20 mx-4">
                            <div class="h-full bg-white transition-all duration-500" id="progress-2" style="width: 0%"></div>
                        </div>
                        
                        <div class="wizard-step flex items-center" id="step-3">
                            <div class="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center text-white font-bold text-lg">
                                3
                            </div>
                            <span class="ml-3 text-white font-medium">Kustomisasi</span>
                        </div>
                    </div>
                </div>
                
                <!-- Wizard Content -->
                <div class="p-8">
                    <!-- Step 1: Pilih Hadiah -->
                    <div id="content-step-1" class="wizard-content">
                        <h2 class="text-2xl font-bold text-gray-800 mb-6">Pilih Hadiah</h2>
                        <div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            <?php foreach($hadiah as $h): ?>
                            <div class="hadiah-card bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-4 cursor-pointer hover:shadow-lg transition-all hover:scale-105"
                                 data-id="<?= $h['id'] ?>" 
                                 data-nama="<?= esc($h['nama']) ?>"
                                 data-jumlah="<?= $h['jumlah_default'] ?>">
                                <div class="h-32 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-lg mb-3 flex items-center justify-center">
                                    <i class="fas fa-gift text-white text-4xl"></i>
                                </div>
                                <h3 class="font-bold text-lg text-gray-800"><?= esc($h['nama']) ?></h3>
                                <p class="text-sm text-gray-600 mt-1">Jumlah: <?= $h['jumlah_default'] ?> pemenang</p>
                                <button class="mt-3 w-full bg-indigo-500 text-white py-2 rounded-lg hover:bg-indigo-600">
                                    Pilih
                                </button>
                            </div>
                            <?php endforeach; ?>
                        </div>
                    </div>
                    
                    <!-- Step 2: Pilih Ronde -->
                    <div id="content-step-2" class="wizard-content hidden">
                        <h2 class="text-2xl font-bold text-gray-800 mb-6">Pilih Ronde</h2>
                        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <?php foreach($ronde as $r): ?>
                            <div class="ronde-card bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 cursor-pointer hover:shadow-lg transition-all hover:scale-105"
                                 data-id="<?= $r['id'] ?>"
                                 data-nama="<?= esc($r['nama']) ?>">
                                <div class="text-center">
                                    <i class="fas fa-sync text-4xl text-emerald-500 mb-3"></i>
                                    <h3 class="font-bold text-lg text-gray-800"><?= esc($r['nama']) ?></h3>
                                    <button class="mt-3 w-full bg-emerald-500 text-white py-2 rounded-lg hover:bg-emerald-600">
                                        Pilih
                                    </button>
                                </div>
                            </div>
                            <?php endforeach; ?>
                        </div>
                    </div>
                    
                    <!-- Step 3: Kustomisasi Tampilan -->
                    <div id="content-step-3" class="wizard-content hidden">
                        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <!-- Left: Controls -->
                            <div>
                                <h2 class="text-2xl font-bold text-gray-800 mb-6">Kustomisasi Tampilan</h2>
                                
                                <!-- Tabs -->
                                <div class="flex space-x-2 mb-6">
                                    <button class="tab-btn px-4 py-2 bg-indigo-500 text-white rounded-lg" data-tab="layout">
                                        <i class="fas fa-layer-group mr-2"></i>Layout
                                    </button>
                                    <button class="tab-btn px-4 py-2 bg-gray-200 text-gray-700 rounded-lg" data-tab="styling">
                                        <i class="fas fa-palette mr-2"></i>Styling
                                    </button>
                                    <button class="tab-btn px-4 py-2 bg-gray-200 text-gray-700 rounded-lg" data-tab="animation">
                                        <i class="fas fa-magic mr-2"></i>Animasi
                                    </button>
                                    <button class="tab-btn px-4 py-2 bg-gray-200 text-gray-700 rounded-lg" data-tab="typography">
                                        <i class="fas fa-font mr-2"></i>Typography
                                    </button>
                                </div>
                                
                                <!-- Tab Contents -->
                                <!-- Layout Tab -->
                                <div id="tab-layout" class="tab-content active">
                                    <div class="space-y-4">
                                        <!-- Grid Columns -->
                                        <div class="control-group">
                                            <label class="block text-sm font-medium text-gray-700 mb-2">
                                                Jumlah Kolom: <span id="grid-cols-value">2</span>
                                            </label>
                                            <input type="range" id="grid-cols" class="control-slider w-full" 
                                                   min="1" max="6" value="2" step="1">
                                        </div>
                                        
                                        <!-- Max Width -->
                                        <div class="control-group">
                                            <label class="block text-sm font-medium text-gray-700 mb-2">
                                                Lebar Maksimal: <span id="max-width-value">1200px</span>
                                            </label>
                                            <input type="range" id="max-width" class="control-slider w-full" 
                                                   min="800" max="1920" value="1200" step="10">
                                        </div>
                                        
                                        <!-- Gap -->
                                        <div class="control-group">
                                            <label class="block text-sm font-medium text-gray-700 mb-2">
                                                Jarak Antar Box: <span id="grid-gap-value">3rem</span>
                                            </label>
                                            <input type="range" id="grid-gap" class="control-slider w-full" 
                                                   min="0.5" max="5" value="3" step="0.5">
                                        </div>
                                        
                                        <!-- Box Width & Height -->
                                        <div class="grid grid-cols-2 gap-4">
                                            <div class="control-group">
                                                <label class="block text-sm font-medium text-gray-700 mb-2">
                                                    Lebar Box: <span id="box-width-value">480px</span>
                                                </label>
                                                <input type="range" id="box-width" class="control-slider w-full" 
                                                       min="300" max="600" value="480" step="10">
                                            </div>
                                            <div class="control-group">
                                                <label class="block text-sm font-medium text-gray-700 mb-2">
                                                    Tinggi Box: <span id="box-height-value">140px</span>
                                                </label>
                                                <input type="range" id="box-height" class="control-slider w-full" 
                                                       min="100" max="250" value="140" step="10">
                                            </div>
                                        </div>
                                        
                                        <!-- Alignment -->
                                        <div class="control-group">
                                            <label class="block text-sm font-medium text-gray-700 mb-2">Alignment</label>
                                            <div class="flex space-x-2">
                                                <button class="align-btn px-4 py-2 bg-indigo-500 text-white rounded" data-align="center">
                                                    <i class="fas fa-align-center"></i> Center
                                                </button>
                                                <button class="align-btn px-4 py-2 bg-gray-200 rounded" data-align="left">
                                                    <i class="fas fa-align-left"></i> Left
                                                </button>
                                                <button class="align-btn px-4 py-2 bg-gray-200 rounded" data-align="right">
                                                    <i class="fas fa-align-right"></i> Right
                                                </button>
                                            </div>
                                        </div>
                                        
                                        <!-- Auto Fill Dummy -->
                                        <div class="control-group">
                                            <label class="flex items-center">
                                                <input type="checkbox" id="auto-fill" class="mr-2" checked>
                                                <span class="text-sm font-medium text-gray-700">Auto tambah dummy box untuk center baris terakhir</span>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                                
                                <!-- Styling Tab -->
                                <div id="tab-styling" class="tab-content">
                                    <div class="space-y-4">
                                        <!-- Theme Preset -->
                                        <div class="control-group">
                                            <label class="block text-sm font-medium text-gray-700 mb-2">Theme Preset</label>
                                            <div class="grid grid-cols-3 gap-2">
                                                <button class="theme-preset px-3 py-2 bg-gray-100 rounded text-sm" data-theme="modern">Modern Glass</button>
                                                <button class="theme-preset px-3 py-2 bg-gray-100 rounded text-sm" data-theme="neon">Neon Glow</button>
                                                <button class="theme-preset px-3 py-2 bg-gray-100 rounded text-sm" data-theme="elegant">Elegant Gold</button>
                                                <button class="theme-preset px-3 py-2 bg-gray-100 rounded text-sm" data-theme="minimal">Minimal</button>
                                                <button class="theme-preset px-3 py-2 bg-gray-100 rounded text-sm" data-theme="dark">Dark Mode</button>
                                                <button class="theme-preset px-3 py-2 bg-gray-100 rounded text-sm" data-theme="vibrant">Vibrant</button>
                                            </div>
                                        </div>
                                        
                                        <!-- Box Background -->
                                        <div class="control-group">
                                            <label class="block text-sm font-medium text-gray-700 mb-2">Box Background</label>
                                            <div class="flex space-x-2">
                                                <input type="color" id="box-bg-color" value="#ffffff" class="w-12 h-12 rounded">
                                                <input type="range" id="box-opacity" class="control-slider flex-1" 
                                                       min="0" max="100" value="80">
                                                <span id="box-opacity-value">80%</span>
                                            </div>
                                        </div>
                                        
                                        <!-- Border -->
                                        <div class="control-group">
                                            <label class="block text-sm font-medium text-gray-700 mb-2">Border</label>
                                            <div class="grid grid-cols-3 gap-2">
                                                <input type="color" id="border-color" value="#e5e7eb" class="w-full h-10 rounded">
                                                <input type="range" id="border-width" class="control-slider" 
                                                       min="0" max="5" value="1" step="0.5">
                                                <input type="range" id="border-radius" class="control-slider" 
                                                       min="0" max="30" value="14" step="1">
                                            </div>
                                            <div class="text-xs text-gray-500 mt-1">Color | Width: <span id="border-width-value">1px</span> | Radius: <span id="border-radius-value">14px</span></div>
                                        </div>
                                        
                                        <!-- Shadow -->
                                        <div class="control-group">
                                            <label class="block text-sm font-medium text-gray-700 mb-2">
                                                Shadow Intensity: <span id="shadow-value">medium</span>
                                            </label>
                                            <input type="range" id="box-shadow" class="control-slider w-full" 
                                                   min="0" max="4" value="2" step="1">
                                        </div>
                                        
                                        <!-- Blur Effect -->
                                        <div class="control-group">
                                            <label class="block text-sm font-medium text-gray-700 mb-2">
                                                Backdrop Blur: <span id="blur-value">10px</span>
                                            </label>
                                            <input type="range" id="backdrop-blur" class="control-slider w-full" 
                                                   min="0" max="20" value="10" step="1">
                                        </div>
                                    </div>
                                </div>
                                
                                <!-- Animation Tab -->
                                <div id="tab-animation" class="tab-content">
                                    <div class="space-y-4">
                                        <!-- Animation Type -->
                                        <div class="control-group">
                                            <label class="block text-sm font-medium text-gray-700 mb-2">Tipe Animasi Spin</label>
                                            <select id="spin-animation" class="w-full px-3 py-2 border rounded-lg">
                                                <option value="pulse">Pulse</option>
                                                <option value="bounce">Bounce</option>
                                                <option value="shake">Shake</option>
                                                <option value="rotate">Rotate</option>
                                                <option value="glow">Glow</option>
                                                <option value="flip">Flip</option>
                                            </select>
                                        </div>
                                        
                                        <!-- Animation Speed -->
                                        <div class="control-group">
                                            <label class="block text-sm font-medium text-gray-700 mb-2">
                                                Kecepatan Animasi: <span id="anim-speed-value">100ms</span>
                                            </label>
                                            <input type="range" id="animation-speed" class="control-slider w-full" 
                                                   min="50" max="500" value="100" step="10">
                                        </div>
                                        
                                        <!-- Reveal Effect -->
                                        <div class="control-group">
                                            <label class="block text-sm font-medium text-gray-700 mb-2">Efek Reveal</label>
                                            <select id="reveal-effect" class="w-full px-3 py-2 border rounded-lg">
                                                <option value="scale">Scale Up</option>
                                                <option value="flip">3D Flip</option>
                                                <option value="fade">Fade In</option>
                                                <option value="slide">Slide</option>
                                                <option value="explosion">Explosion</option>
                                                <option value="spiral">Spiral</option>
                                            </select>
                                        </div>
                                        
                                        <!-- Particle Effects -->
                                        <div class="control-group">
                                            <label class="block text-sm font-medium text-gray-700 mb-2">Efek Partikel</label>
                                            <div class="flex space-x-2">
                                                <label class="flex items-center">
                                                    <input type="checkbox" id="confetti-enabled" class="mr-2" checked>
                                                    <span class="text-sm">Confetti</span>
                                                </label>
                                                <label class="flex items-center">
                                                    <input type="checkbox" id="fireworks-enabled" class="mr-2">
                                                    <span class="text-sm">Fireworks</span>
                                                </label>
                                                <label class="flex items-center">
                                                    <input type="checkbox" id="sparkles-enabled" class="mr-2">
                                                    <span class="text-sm">Sparkles</span>
                                                </label>
                                            </div>
                                        </div>
                                        
                                        <!-- Sound Effects -->
                                        <div class="control-group">
                                            <label class="flex items-center">
                                                <input type="checkbox" id="sound-enabled" class="mr-2" checked>
                                                <span class="text-sm font-medium text-gray-700">Aktifkan Sound Effects</span>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                                
                                <!-- Typography Tab -->
                                <div id="tab-typography" class="tab-content">
                                    <div class="space-y-4">
                                        <!-- Title Font -->
                                        <div class="control-group">
                                            <label class="block text-sm font-medium text-gray-700 mb-2">Font Judul Hadiah</label>
                                            <select id="title-font" class="w-full px-3 py-2 border rounded-lg">
                                                <option value="Bebas Neue">Bebas Neue</option>
                                                <option value="Orbitron">Orbitron</option>
                                                <option value="Poppins">Poppins</option>
                                                <option value="Montserrat">Montserrat</option>
                                                <option value="Inter">Inter</option>
                                            </select>
                                        </div>
                                        
                                        <!-- Title Size -->
                                        <div class="control-group">
                                            <label class="block text-sm font-medium text-gray-700 mb-2">
                                                Ukuran Judul: <span id="title-size-value">90px</span>
                                            </label>
                                            <input type="range" id="title-size" class="control-slider w-full" 
                                                   min="40" max="120" value="90" step="5">
                                        </div>
                                        
                                        <!-- Slot Text Font -->
                                        <div class="control-group">
                                            <label class="block text-sm font-medium text-gray-700 mb-2">Font Nama Pemenang</label>
                                            <select id="slot-font" class="w-full px-3 py-2 border rounded-lg">
                                                <option value="Orbitron">Orbitron (Digital)</option>
                                                <option value="Inter">Inter</option>
                                                <option value="Poppins">Poppins</option>
                                                <option value="Montserrat">Montserrat</option>
                                            </select>
                                        </div>
                                        
                                        <!-- Slot Text Size -->
                                        <div class="control-group">
                                            <label class="block text-sm font-medium text-gray-700 mb-2">
                                                Ukuran Text Pemenang: <span id="slot-size-value">1.4rem</span>
                                            </label>
                                            <input type="range" id="slot-size" class="control-slider w-full" 
                                                   min="0.8" max="2.5" value="1.4" step="0.1">
                                        </div>
                                        
                                        <!-- Text Colors -->
                                        <div class="control-group">
                                            <label class="block text-sm font-medium text-gray-700 mb-2">Warna Text</label>
                                            <div class="grid grid-cols-3 gap-2">
                                                <div>
                                                    <label class="text-xs">Placeholder</label>
                                                    <input type="color" id="placeholder-color" value="#9ca3af" class="w-full h-10 rounded">
                                                </div>
                                                <div>
                                                    <label class="text-xs">Winner</label>
                                                    <input type="color" id="winner-color" value="#3b82f6" class="w-full h-10 rounded">
                                                </div>
                                                <div>
                                                    <label class="text-xs">Number</label>
                                                    <input type="color" id="number-color" value="#ffffff" class="w-full h-10 rounded">
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <!-- Format Display -->
                                        <div class="control-group">
                                            <label class="block text-sm font-medium text-gray-700 mb-2">Format Tampilan</label>
                                            <select id="display-format" class="w-full px-3 py-2 border rounded-lg">
                                                <option value="nama">Nama Peserta</option>
                                                <option value="kupon">Kupon Undian</option>
                                                <option value="both">Nama + Kupon</option>
                                                <option value="id">ID Peserta</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                
                                <!-- Save/Load Preset -->
                                <div class="mt-6 pt-6 border-t">
                                    <div class="flex space-x-2">
                                        <button id="save-preset" class="flex-1 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600">
                                            <i class="fas fa-save mr-2"></i>Simpan Preset
                                        </button>
                                        <button id="load-preset" class="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600">
                                            <i class="fas fa-folder-open mr-2"></i>Load Preset
                                        </button>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- Right: Live Preview -->
                            <div>
                                <h2 class="text-2xl font-bold text-gray-800 mb-6">Live Preview</h2>
                                <div class="preview-container" style="height: 500px;">
                                    <div id="preview-screen" class="preview-screen p-4">
                                        <!-- Preview content will be generated here -->
                                    </div>
                                </div>
                                
                                <!-- Preview Controls -->
                                <div class="mt-4 flex space-x-2">
                                    <button id="preview-refresh" class="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300">
                                        <i class="fas fa-sync mr-2"></i>Refresh Preview
                                    </button>
                                    <button id="preview-animate" class="flex-1 bg-indigo-500 text-white py-2 rounded-lg hover:bg-indigo-600">
                                        <i class="fas fa-play mr-2"></i>Test Animasi
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Navigation Buttons -->
                <div class="px-8 pb-8 flex justify-between">
                    <button id="btn-prev" class="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed" disabled>
                        <i class="fas fa-arrow-left mr-2"></i>Sebelumnya
                    </button>
                    
                    <div class="flex space-x-3">
                        <button id="btn-reset" class="px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600">
                            <i class="fas fa-redo mr-2"></i>Reset
                        </button>
                        <button id="btn-next" class="px-6 py-3 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed">
                            Selanjutnya<i class="fas fa-arrow-right ml-2"></i>
                        </button>
                        <button id="btn-start" class="px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 font-bold hidden">
                            <i class="fas fa-rocket mr-2"></i>MULAI UNDIAN
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
    
    <!-- Save Preset Modal -->
    <div id="save-preset-modal" class="fixed inset-0 bg-black/50 flex items-center justify-center hidden z-50">
        <div class="bg-white rounded-xl p-6 w-96">
            <h3 class="text-lg font-bold mb-4">Simpan Preset</h3>
            <input type="text" id="preset-name" class="w-full px-3 py-2 border rounded-lg mb-4" placeholder="Nama preset...">
            <div class="flex space-x-2">
                <button onclick="saveCustomPreset()" class="flex-1 bg-green-500 text-white py-2 rounded-lg">Simpan</button>
                <button onclick="closeSaveModal()" class="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg">Batal</button>
            </div>
        </div>
    </div>

    <script>
        // State Management
        const wizardState = {
            currentStep: 1,
            selectedHadiah: null,
            selectedRonde: null,
            customSettings: {
                layout: {
                    gridCols: 2,
                    maxWidth: 1200,
                    gridGap: 3,
                    boxWidth: 480,
                    boxHeight: 140,
                    alignment: 'center',
                    autoFill: true
                },
                styling: {
                    theme: 'modern',
                    boxBgColor: '#ffffff',
                    boxOpacity: 80,
                    borderColor: '#e5e7eb',
                    borderWidth: 1,
                    borderRadius: 14,
                    boxShadow: 2,
                    backdropBlur: 10
                },
                animation: {
                    spinAnimation: 'pulse',
                    animationSpeed: 100,
                    revealEffect: 'scale',
                    confettiEnabled: true,
                    fireworksEnabled: false,
                    sparklesEnabled: false,
                    soundEnabled: true
                },
                typography: {
                    titleFont: 'Bebas Neue',
                    titleSize: 90,
                    slotFont: 'Orbitron',
                    slotSize: 1.4,
                    placeholderColor: '#9ca3af',
                    winnerColor: '#3b82f6',
                    numberColor: '#ffffff',
                    displayFormat: 'nama'
                }
            }
        };
        
        // Initialize
        document.addEventListener('DOMContentLoaded', () => {
            initializeWizard();
            initializeControls();
            initializePreview();
        });
        
        function initializeWizard() {
            // Hadiah selection
            document.querySelectorAll('.hadiah-card').forEach(card => {
                card.addEventListener('click', function() {
                    document.querySelectorAll('.hadiah-card').forEach(c => c.classList.remove('ring-4', 'ring-indigo-500'));
                    this.classList.add('ring-4', 'ring-indigo-500');
                    
                    wizardState.selectedHadiah = {
                        id: this.dataset.id,
                        nama: this.dataset.nama,
                        jumlah: this.dataset.jumlah
                    };
                    
                    enableNextButton();
                });
            });
            
            // Ronde selection
            document.querySelectorAll('.ronde-card').forEach(card => {
                card.addEventListener('click', function() {
                    document.querySelectorAll('.ronde-card').forEach(c => c.classList.remove('ring-4', 'ring-emerald-500'));
                    this.classList.add('ring-4', 'ring-emerald-500');
                    
                    wizardState.selectedRonde = {
                        id: this.dataset.id,
                        nama: this.dataset.nama
                    };
                    
                    enableNextButton();
                });
            });
            
            // Navigation
            document.getElementById('btn-next').addEventListener('click', nextStep);
            document.getElementById('btn-prev').addEventListener('click', prevStep);
            document.getElementById('btn-reset').addEventListener('click', resetWizard);
            document.getElementById('btn-start').addEventListener('click', startUndian);
            
            // Tabs
            document.querySelectorAll('.tab-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    switchTab(this.dataset.tab);
                });
            });
        }
        
        function initializeControls() {
            // Layout controls
            setupSlider('grid-cols', 'gridCols', 'layout', val => val);
            setupSlider('max-width', 'maxWidth', 'layout', val => val + 'px');
            setupSlider('grid-gap', 'gridGap', 'layout', val => val + 'rem');
            setupSlider('box-width', 'boxWidth', 'layout', val => val + 'px');
            setupSlider('box-height', 'boxHeight', 'layout', val => val + 'px');
            
            // Styling controls
            setupSlider('box-opacity', 'boxOpacity', 'styling', val => val + '%');
            setupSlider('border-width', 'borderWidth', 'styling', val => val + 'px');
            setupSlider('border-radius', 'borderRadius', 'styling', val => val + 'px');
            setupSlider('box-shadow', 'boxShadow', 'styling', val => ['none', 'small', 'medium', 'large', 'xl'][val]);
            setupSlider('backdrop-blur', 'backdropBlur', 'styling', val => val + 'px');
            
            // Animation controls
            setupSlider('animation-speed', 'animationSpeed', 'animation', val => val + 'ms');
            
            // Typography controls
            setupSlider('title-size', 'titleSize', 'typography', val => val + 'px');
            setupSlider('slot-size', 'slotSize', 'typography', val => val + 'rem');
            
            // Color pickers
            setupColorPicker('box-bg-color', 'boxBgColor', 'styling');
            setupColorPicker('border-color', 'borderColor', 'styling');
            setupColorPicker('placeholder-color', 'placeholderColor', 'typography');
            setupColorPicker('winner-color', 'winnerColor', 'typography');
            setupColorPicker('number-color', 'numberColor', 'typography');
            
            // Selects
            setupSelect('spin-animation', 'spinAnimation', 'animation');
            setupSelect('reveal-effect', 'revealEffect', 'animation');
            setupSelect('title-font', 'titleFont', 'typography');
            setupSelect('slot-font', 'slotFont', 'typography');
            setupSelect('display-format', 'displayFormat', 'typography');
            
            // Checkboxes
            setupCheckbox('auto-fill', 'autoFill', 'layout');
            setupCheckbox('confetti-enabled', 'confettiEnabled', 'animation');
            setupCheckbox('fireworks-enabled', 'fireworksEnabled', 'animation');
            setupCheckbox('sparkles-enabled', 'sparklesEnabled', 'animation');
            setupCheckbox('sound-enabled', 'soundEnabled', 'animation');
            
            // Alignment buttons
            document.querySelectorAll('.align-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    document.querySelectorAll('.align-btn').forEach(b => {
                        b.classList.remove('bg-indigo-500', 'text-white');
                        b.classList.add('bg-gray-200');
                    });
                    this.classList.remove('bg-gray-200');
                    this.classList.add('bg-indigo-500', 'text-white');
                    wizardState.customSettings.layout.alignment = this.dataset.align;
                    updatePreview();
                });
            });
            
            // Theme presets
            document.querySelectorAll('.theme-preset').forEach(btn => {
                btn.addEventListener('click', function() {
                    applyThemePreset(this.dataset.theme);
                });
            });
            
            // Preview controls
            document.getElementById('preview-refresh').addEventListener('click', updatePreview);
            document.getElementById('preview-animate').addEventListener('click', testAnimation);
            
            // Save/Load preset
            document.getElementById('save-preset').addEventListener('click', () => {
                document.getElementById('save-preset-modal').classList.remove('hidden');
            });
        }
        
        function setupSlider(id, prop, category, formatter) {
            const slider = document.getElementById(id);
            const valueDisplay = document.getElementById(id + '-value');
            
            slider.addEventListener('input', function() {
                wizardState.customSettings[category][prop] = parseFloat(this.value);
                valueDisplay.textContent = formatter(this.value);
                updatePreview();
            });
        }
        
        function setupColorPicker(id, prop, category) {
            const picker = document.getElementById(id);
            picker.addEventListener('input', function() {
                wizardState.customSettings[category][prop] = this.value;
                updatePreview();
            });
        }
        
        function setupSelect(id, prop, category) {
            const select = document.getElementById(id);
            select.addEventListener('change', function() {
                wizardState.customSettings[category][prop] = this.value;
                updatePreview();
            });
        }
        
        function setupCheckbox(id, prop, category) {
            const checkbox = document.getElementById(id);
            checkbox.addEventListener('change', function() {
                wizardState.customSettings[category][prop] = this.checked;
                updatePreview();
            });
        }
        
        function switchTab(tabName) {
            document.querySelectorAll('.tab-btn').forEach(btn => {
                btn.classList.remove('bg-indigo-500', 'text-white');
                btn.classList.add('bg-gray-200', 'text-gray-700');
            });
            
            document.querySelector(`[data-tab="${tabName}"]`).classList.remove('bg-gray-200', 'text-gray-700');
            document.querySelector(`[data-tab="${tabName}"]`).classList.add('bg-indigo-500', 'text-white');
            
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.remove('active');
            });
            
            document.getElementById(`tab-${tabName}`).classList.add('active');
        }
        
        function applyThemePreset(theme) {
            const presets = {
                modern: {
                    boxBgColor: '#ffffff',
                    boxOpacity: 80,
                    borderColor: '#e5e7eb',
                    borderWidth: 1,
                    borderRadius: 14,
                    boxShadow: 2,
                    backdropBlur: 10
                },
                neon: {
                    boxBgColor: '#1a1a2e',
                    boxOpacity: 90,
                    borderColor: '#00ff88',
                    borderWidth: 2,
                    borderRadius: 8,
                    boxShadow: 4,
                    backdropBlur: 15
                },
                elegant: {
                    boxBgColor: '#fef3c7',
                    boxOpacity: 95,
                    borderColor: '#d97706',
                    borderWidth: 2,
                    borderRadius: 20,
                    boxShadow: 3,
                    backdropBlur: 5
                },
                minimal: {
                    boxBgColor: '#ffffff',
                    boxOpacity: 100,
                    borderColor: '#000000',
                    borderWidth: 1,
                    borderRadius: 0,
                    boxShadow: 0,
                    backdropBlur: 0
                },
                dark: {
                    boxBgColor: '#1f2937',
                    boxOpacity: 95,
                    borderColor: '#374151',
                    borderWidth: 1,
                    borderRadius: 12,
                    boxShadow: 3,
                    backdropBlur: 8
                },
                vibrant: {
                    boxBgColor: '#f97316',
                    boxOpacity: 90,
                    borderColor: '#dc2626',
                    borderWidth: 3,
                    borderRadius: 25,
                    boxShadow: 4,
                    backdropBlur: 12
                }
            };
            
            const preset = presets[theme];
            if (preset) {
                Object.assign(wizardState.customSettings.styling, preset);
                
                // Update UI controls
                document.getElementById('box-bg-color').value = preset.boxBgColor;
                document.getElementById('box-opacity').value = preset.boxOpacity;
                document.getElementById('border-color').value = preset.borderColor;
                document.getElementById('border-width').value = preset.borderWidth;
                document.getElementById('border-radius').value = preset.borderRadius;
                document.getElementById('box-shadow').value = preset.boxShadow;
                document.getElementById('backdrop-blur').value = preset.backdropBlur;
                
                // Update value displays
                document.getElementById('box-opacity-value').textContent = preset.boxOpacity + '%';
                document.getElementById('border-width-value').textContent = preset.borderWidth + 'px';
                document.getElementById('border-radius-value').textContent = preset.borderRadius + 'px';
                document.getElementById('blur-value').textContent = preset.backdropBlur + 'px';
                
                updatePreview();
            }
        }
        
        function initializePreview() {
            updatePreview();
        }
        
        function updatePreview() {
            const preview = document.getElementById('preview-screen');
            const settings = wizardState.customSettings;
            
            // Calculate number of boxes
            const numBoxes = wizardState.selectedHadiah ? parseInt(wizardState.selectedHadiah.jumlah) : 4;
            const cols = settings.layout.gridCols;
            const totalBoxes = settings.layout.autoFill ? Math.ceil(numBoxes / cols) * cols : numBoxes;
            
            // Generate preview HTML
            let html = `
                <style>
                    #preview-screen {
                        background: url('/assets/images/default-bg.jpg') center/cover;
                        font-family: '${settings.typography.slotFont}', monospace;
                    }
                    .preview-grid {
                        display: grid;
                        grid-template-columns: repeat(${cols}, 1fr);
                        gap: ${settings.layout.gridGap}rem;
                        max-width: ${settings.layout.maxWidth}px;
                        margin: 0 auto;
                        justify-items: ${settings.layout.alignment};
                    }
                    .preview-box {
                        width: ${settings.layout.boxWidth}px;
                        height: ${settings.layout.boxHeight}px;
                        background: ${settings.styling.boxBgColor}${Math.round(settings.styling.boxOpacity * 2.55).toString(16).padStart(2, '0')};
                        border: ${settings.styling.borderWidth}px solid ${settings.styling.borderColor};
                        border-radius: ${settings.styling.borderRadius}px;
                        backdrop-filter: blur(${settings.styling.backdropBlur}px);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        position: relative;
                        ${getShadowStyle(settings.styling.boxShadow)}
                    }
                    .preview-box-number {
                        position: absolute;
                        top: -2px;
                        left: -2px;
                        background: linear-gradient(135deg, #3572EF, #050C9C);
                        color: ${settings.typography.numberColor};
                        padding: 0.45rem 0.65rem;
                        border-radius: 0 0 20px 0;
                        font-weight: 800;
                        font-size: 0.9rem;
                    }
                    .preview-slot {
                        font-size: ${settings.typography.slotSize}rem;
                        color: ${settings.typography.placeholderColor};
                        font-family: '${settings.typography.slotFont}', monospace;
                    }
                    .preview-title {
                        font-family: '${settings.typography.titleFont}', sans-serif;
                        font-size: ${settings.typography.titleSize}px;
                        color: white;
                        text-align: center;
                        margin-bottom: 2rem;
                        text-shadow: 0 4px 6px rgba(0,0,0,0.3);
                    }
                </style>
                <div class="preview-title">${wizardState.selectedHadiah?.nama || 'HADIAH UTAMA'}</div>
                <div class="preview-grid">
            `;
            
            for (let i = 1; i <= totalBoxes; i++) {
                const isDummy = i > numBoxes;
                const opacity = isDummy ? 0.3 : 1;
                html += `
                    <div class="preview-box" style="opacity: ${opacity}">
                        <div class="preview-box-number">${i}</div>
                        <div class="preview-slot">
                            ${isDummy ? '---' : '.....'}
                        </div>
                    </div>
                `;
            }
            
            html += '</div>';
            preview.innerHTML = html;
        }
        
        function getShadowStyle(level) {
            const shadows = [
                '',
                'box-shadow: 0 4px 6px rgba(0,0,0,0.1);',
                'box-shadow: 0 10px 15px rgba(0,0,0,0.15);',
                'box-shadow: 0 20px 25px rgba(0,0,0,0.2);',
                'box-shadow: 0 25px 35px rgba(0,0,0,0.25);'
            ];
            return shadows[level] || '';
        }
        
        function testAnimation() {
            const boxes = document.querySelectorAll('.preview-box');
            boxes.forEach((box, index) => {
                setTimeout(() => {
                    box.style.transform = 'scale(1.05)';
                    box.style.transition = 'transform 0.3s';
                    
                    setTimeout(() => {
                        box.style.transform = 'scale(1)';
                    }, 300);
                }, index * 100);
            });
        }
        
        function nextStep() {
            if (wizardState.currentStep < 3) {
                wizardState.currentStep++;
                updateWizardUI();
            }
        }
        
        function prevStep() {
            if (wizardState.currentStep > 1) {
                wizardState.currentStep--;
                updateWizardUI();
            }
        }
        
        function updateWizardUI() {
            // Hide all content
            document.querySelectorAll('.wizard-content').forEach(content => {
                content.classList.add('hidden');
            });
            
            // Show current content
            document.getElementById(`content-step-${wizardState.currentStep}`).classList.remove('hidden');
            
            // Update progress bars
            for (let i = 1; i <= 2; i++) {
                const progress = document.getElementById(`progress-${i}`);
                if (i < wizardState.currentStep) {
                    progress.style.width = '100%';
                } else {
                    progress.style.width = '0%';
                }
            }
            
            // Update step indicators
            document.querySelectorAll('.wizard-step').forEach((step, index) => {
                if (index + 1 === wizardState.currentStep) {
                    step.classList.add('active');
                } else {
                    step.classList.remove('active');
                }
            });
            
            // Update buttons
            document.getElementById('btn-prev').disabled = wizardState.currentStep === 1;
            
            if (wizardState.currentStep === 3) {
                document.getElementById('btn-next').classList.add('hidden');
                document.getElementById('btn-start').classList.remove('hidden');
                updatePreview();
            } else {
                document.getElementById('btn-next').classList.remove('hidden');
                document.getElementById('btn-start').classList.add('hidden');
            }
        }
        
        function enableNextButton() {
            const canProceed = 
                (wizardState.currentStep === 1 && wizardState.selectedHadiah) ||
                (wizardState.currentStep === 2 && wizardState.selectedRonde) ||
                (wizardState.currentStep === 3);
            
            document.getElementById('btn-next').disabled = !canProceed;
        }
        
        function resetWizard() {
            if (confirm('Reset semua pengaturan?')) {
                wizardState.currentStep = 1;
                wizardState.selectedHadiah = null;
                wizardState.selectedRonde = null;
                
                document.querySelectorAll('.hadiah-card, .ronde-card').forEach(card => {
                    card.classList.remove('ring-4', 'ring-indigo-500', 'ring-emerald-500');
                });
                
                updateWizardUI();
            }
        }
        
        function startUndian() {
            if (!wizardState.selectedHadiah || !wizardState.selectedRonde) {
                alert('Pilih hadiah dan ronde terlebih dahulu!');
                return;
            }
            
            // Save settings to localStorage
            localStorage.setItem('undianSettings', JSON.stringify(wizardState.customSettings));
            
            // Redirect to fullscreen with parameters
            const params = new URLSearchParams({
                hadiah_id: wizardState.selectedHadiah.id,
                ronde_id: wizardState.selectedRonde.id
            });
            
            window.location.href = `<?= base_url('undian/mulai') ?>/${wizardState.selectedHadiah.id}/${wizardState.selectedRonde.id}`;
        }
        
        function saveCustomPreset() {
            const name = document.getElementById('preset-name').value;
            if (!name) {
                alert('Masukkan nama preset!');
                return;
            }
            
            const presets = JSON.parse(localStorage.getItem('customPresets') || '{}');
            presets[name] = wizardState.customSettings;
            localStorage.setItem('customPresets', JSON.stringify(presets));
            
            closeSaveModal();
            alert('Preset berhasil disimpan!');
        }
        
        function closeSaveModal() {
            document.getElementById('save-preset-modal').classList.add('hidden');
            document.getElementById('preset-name').value = '';
        }
    </script>
</body>
</html>