<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= esc($title) ?></title>
    
    <!-- Core CSS Libraries -->
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Orbitron:wght@400;700;900&family=Inter:wght@400;600;700;900&family=Poppins:wght@300;400;500;600;700;800;900&family=Montserrat:wght@300;400;500;600;700;800;900&family=Roboto:wght@300;400;500;700;900&family=Raleway:wght@300;400;500;600;700;800;900&family=Space+Grotesk:wght@300;400;500;600;700&family=Outfit:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
    
    <!-- Animation Libraries -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.4/gsap.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.4/TextPlugin.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.4/CustomEase.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.4/MotionPathPlugin.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.4/DrawSVGPlugin.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/howler/2.2.4/howler.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/animate.css@4.1.1/animate.min.css">
    <script src="https://cdn.jsdelivr.net/npm/particles.js@2.0.0/particles.min.js"></script>
    
    <style id="dynamic-styles">
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            width: 100vw;
            height: 100vh;
            overflow: hidden;
            background: #000;
            color: #fff;
            position: relative;
            font-family: 'Inter', sans-serif;
        }
        
        /* Main Container with 16:9 Ratio */
        .fullscreen-wrapper {
            width: 100vw;
            height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
        }
        
        .ratio-container {
            position: relative;
            width: 100%;
            height: 100%;
            max-width: calc(100vh * 16 / 9);
            max-height: calc(100vw * 9 / 16);
            background: #000;
            overflow: hidden;
        }
        
        /* Background Layers */
        .background-layer {
            position: absolute;
            inset: 0;
            z-index: 1;
            background-size: cover;
            background-position: center;
            background-repeat: no-repeat;
        }
        
        .background-overlay {
            position: absolute;
            inset: 0;
            z-index: 2;
            pointer-events: none;
        }
        
        /* Particle Background */
        #particles-js {
            position: absolute;
            inset: 0;
            z-index: 3;
        }
        
        /* Content Wrapper */
        .content-wrapper {
            position: relative;
            z-index: 10;
            width: 100%;
            height: 100%;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 2rem;
        }
        
        /* Floating Title */
        .floating-title {
            position: absolute;
            top: 5%;
            left: 50%;
            transform: translateX(-50%);
            z-index: 15;
            text-align: center;
            transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .title-text {
            font-family: var(--title-font, 'Bebas Neue'), sans-serif;
            font-size: var(--title-size, 96px);
            font-weight: var(--title-weight, 900);
            text-shadow: 0 8px 32px rgba(0, 0, 0, 0.8);
            letter-spacing: 0.05em;
            background: var(--title-gradient, linear-gradient(135deg, #3b82f6, #8b5cf6));
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }
        
        /* Winner Grid Container */
        .winner-grid {
            width: 100%;
            max-width: var(--max-width, 1400px);
            margin: 0 auto;
            display: grid;
            grid-template-columns: repeat(var(--grid-cols, 3), 1fr);
            gap: var(--grid-gap, 20px);
            justify-items: center;
            align-items: center;
        }
        
        /* Winner Box Styles */
        .winner-box {
            width: var(--box-width, 400px);
            height: var(--box-height, 140px);
            background: var(--box-bg, rgba(255, 255, 255, 0.9));
            border: var(--border-width, 3px) solid var(--border-color, #3b82f6);
            border-radius: var(--border-radius, 20px);
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            backdrop-filter: blur(12px);
            overflow: hidden;
        }
        
        .winner-box.dummy-box {
            visibility: hidden;
            pointer-events: none;
        }
        
        .winner-box .box-number {
            position: absolute;
            top: -2px;
            left: -2px;
            background: var(--number-bg, linear-gradient(135deg, #3b82f6, #2563eb));
            color: var(--number-color, #ffffff);
            padding: 0.5rem 0.75rem;
            border-radius: 0 0 calc(var(--border-radius, 20px) - 4px) 0;
            font-weight: 800;
            font-size: 1rem;
            font-family: 'Inter', sans-serif;
            z-index: 2;
        }
        
        .winner-box .slot-text {
            font-family: var(--slot-font, 'Orbitron'), monospace;
            font-size: var(--slot-size, 28px);
            font-weight: var(--slot-weight, 600);
            color: var(--placeholder-color, #94a3b8);
            text-align: center;
            transition: all 0.3s ease;
            letter-spacing: 0.05em;
            text-transform: uppercase;
            z-index: 1;
        }
        
        .winner-box .slot-text.winner {
            color: var(--winner-color, #3b82f6);
            font-weight: 700;
        }
        
        /* Animated Border */
        @keyframes borderRotate {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
        }
        
        .winner-box.revealed::before {
            content: '';
            position: absolute;
            inset: -3px;
            background: linear-gradient(45deg, #3b82f6, #8b5cf6, #ec4899, #10b981, #3b82f6);
            background-size: 400% 400%;
            border-radius: var(--border-radius, 20px);
            z-index: -1;
            animation: borderRotate var(--border-animation-speed, 2s) ease infinite;
            opacity: 0;
            transition: opacity 0.5s;
        }
        
        .winner-box.revealed.animated-border::before {
            opacity: 1;
        }
        
        /* Glow Effect */
        .winner-box.glow {
            box-shadow: 0 0 60px var(--glow-color, rgba(59, 130, 246, 0.8));
        }
        
        /* Spin Animations */
        @keyframes spin-smooth {
            from { transform: rotateY(0deg); }
            to { transform: rotateY(360deg); }
        }
        
        @keyframes spin-bounce {
            0%, 100% { transform: scale(1) rotateY(0deg); }
            25% { transform: scale(1.05) rotateY(90deg); }
            50% { transform: scale(1) rotateY(180deg); }
            75% { transform: scale(1.05) rotateY(270deg); }
        }
        
        @keyframes spin-shake {
            0%, 100% { transform: translateX(0) rotateZ(0deg); }
            25% { transform: translateX(-3px) rotateZ(-2deg); }
            75% { transform: translateX(3px) rotateZ(2deg); }
        }
        
        @keyframes spin-flip {
            0% { transform: perspective(400px) rotateX(0); }
            100% { transform: perspective(400px) rotateX(360deg); }
        }
        
        @keyframes spin-slide {
            0% { transform: translateX(-100%); opacity: 0; }
            50% { transform: translateX(0); opacity: 1; }
            100% { transform: translateX(100%); opacity: 0; }
        }
        
        @keyframes spin-fade {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.2; }
        }
        
        @keyframes spin-zoom {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(0.8); }
        }
        
        @keyframes spin-rotate3d {
            from { transform: rotate3d(1, 1, 0, 0deg); }
            to { transform: rotate3d(1, 1, 0, 360deg); }
        }
        
        .spinning.spin-smooth { animation: spin-smooth 2s linear infinite; }
        .spinning.spin-bounce { animation: spin-bounce 2s ease-in-out infinite; }
        .spinning.spin-shake { animation: spin-shake 0.1s linear infinite; }
        .spinning.spin-flip { animation: spin-flip 1s linear infinite; }
        .spinning.spin-slide { animation: spin-slide 1s linear infinite; }
        .spinning.spin-fade { animation: spin-fade 0.5s linear infinite; }
        .spinning.spin-zoom { animation: spin-zoom 1s ease-in-out infinite; }
        .spinning.spin-rotate3d { animation: spin-rotate3d 2s linear infinite; }
        
        /* Enhanced Controls Panel - Icon Only with Transparency */
        .controls-panel {
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            z-index: 100;
            display: flex;
            gap: 0.75rem;
            padding: 0.75rem;
            background: rgba(0, 0, 0, 0.3);
            border-radius: 50px;
            backdrop-filter: blur(20px);
            transition: all 0.3s ease;
            border: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        .controls-panel:hover {
            background: rgba(0, 0, 0, 0.6);
            border-color: rgba(255, 255, 255, 0.2);
        }
        
        .control-btn {
            width: 42px;
            height: 42px;
            border-radius: 50%;
            font-size: 18px;
            cursor: pointer;
            transition: all 0.3s;
            border: 1px solid rgba(255, 255, 255, 0.2);
            outline: none;
            background: rgba(255, 255, 255, 0.1);
            color: rgba(255, 255, 255, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
        }
        
        .control-btn:hover:not(:disabled) {
            transform: translateY(-3px) scale(1.1);
            background: rgba(255, 255, 255, 0.2);
            color: white;
            box-shadow: 0 8px 24px rgba(255, 255, 255, 0.2);
        }
        
        .control-btn:disabled {
            opacity: 0.3;
            cursor: not-allowed;
        }
        
        .control-btn.primary {
            background: rgba(59, 130, 246, 0.3);
        }
        
        .control-btn.primary:hover:not(:disabled) {
            background: rgba(59, 130, 246, 0.5);
        }
        
        .control-btn.danger {
            background: rgba(239, 68, 68, 0.3);
        }
        
        .control-btn.danger:hover:not(:disabled) {
            background: rgba(239, 68, 68, 0.5);
        }
        
        /* Tooltip on hover */
        .control-btn::after {
            content: attr(data-tooltip);
            position: absolute;
            bottom: 120%;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(0, 0, 0, 0.9);
            color: white;
            padding: 0.5rem 1rem;
            border-radius: 8px;
            font-size: 12px;
            white-space: nowrap;
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.3s;
        }
        
        .control-btn:hover::after {
            opacity: 1;
        }
        
        /* Minimalist Info Panel - Icon Only */
        .info-icon {
            position: fixed;
            bottom: 20px;
            right: 20px;
            width: 42px;
            height: 42px;
            background: rgba(0, 0, 0, 0.3);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: all 0.3s;
            z-index: 100;
            color: rgba(255, 255, 255, 0.8);
        }
        
        .info-icon:hover {
            background: rgba(0, 0, 0, 0.6);
            transform: scale(1.1);
            color: white;
        }
        
        .info-panel {
            position: fixed;
            bottom: 80px;
            right: 20px;
            background: rgba(0, 0, 0, 0.85);
            backdrop-filter: blur(20px);
            padding: 1.5rem;
            border-radius: 16px;
            z-index: 99;
            min-width: 250px;
            opacity: 0;
            transform: translateY(20px) scale(0.9);
            pointer-events: none;
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            border: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        .info-panel.show {
            opacity: 1;
            transform: translateY(0) scale(1);
            pointer-events: all;
        }
        
        .info-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 0.5rem 0;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        .info-item:last-child {
            border-bottom: none;
        }
        
        .info-label {
            color: rgba(255, 255, 255, 0.6);
            font-size: 0.875rem;
        }
        
        .info-value {
            color: white;
            font-weight: 600;
            font-size: 0.875rem;
        }
        
        /* Countdown Overlay */
        .countdown-overlay {
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.95);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 99999;
            backdrop-filter: blur(20px);
        }
        
        .countdown-number {
            font-size: clamp(8rem, 20vw, 20rem);
            font-weight: 900;
            font-family: 'Orbitron', monospace;
            background: linear-gradient(135deg, #3b82f6, #8b5cf6);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            text-shadow: 0 0 100px rgba(59, 130, 246, 0.5);
            animation: countdownPulse 1s ease-out;
        }
        
        @keyframes countdownPulse {
            0% {
                transform: scale(0);
                opacity: 0;
            }
            50% {
                transform: scale(1.2);
                opacity: 1;
            }
            100% {
                transform: scale(1);
                opacity: 1;
            }
        }
        
        /* Hidden UI mode */
        .controls-panel.hidden,
        .info-icon.hidden {
            opacity: 0;
            transform: translateY(100px);
            pointer-events: none;
        }
        
        /* Floating hint */
        .floating-hint {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.9);
            color: white;
            padding: 1.5rem 2.5rem;
            border-radius: 16px;
            font-size: 1.1rem;
            z-index: 9999;
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.2);
            animation: fadeInOut 3s ease;
        }
        
        @keyframes fadeInOut {
            0%, 100% { opacity: 0; }
            20%, 80% { opacity: 1; }
        }
        
        /* Custom particle styles */
        .particle {
            position: absolute;
            pointer-events: none;
            z-index: 1000;
        }
        
        /* Loading screen */
        .loading-overlay {
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.95);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            z-index: 99999;
            backdrop-filter: blur(10px);
        }
        
        .spinner {
            width: 60px;
            height: 60px;
            border: 3px solid rgba(255, 255, 255, 0.1);
            border-top-color: #3b82f6;
            border-radius: 50%;
            animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
        
        .loading-text {
            color: white;
            margin-top: 1.5rem;
            font-size: 1.1rem;
            opacity: 0.9;
        }
        
        /* Responsive adjustments */
        @media (max-width: 768px) {
            .floating-title {
                top: 2%;
            }
            
            .title-text {
                font-size: calc(var(--title-size, 96px) * 0.6);
            }
            
            .winner-grid {
                gap: calc(var(--grid-gap, 20px) * 0.5);
            }
            
            .winner-box {
                width: calc(var(--box-width, 400px) * 0.7);
                height: calc(var(--box-height, 140px) * 0.7);
            }
        }
    </style>
</head>
<body>
    <div class="fullscreen-wrapper">
        <div class="ratio-container" id="ratioContainer">
            <!-- Background Layer with Image from Hadiah -->
            <div class="background-layer" id="backgroundLayer" 
                <?php if (!empty($hadiah['bg_image_url'])): ?>
                style="background-image: url('<?= esc($hadiah['bg_image_url']) ?>');"
                <?php endif; ?>>
            </div>
            
            <!-- Background Overlay -->
            <div class="background-overlay" id="backgroundOverlay"></div>
            
            <!-- Particles Background (Optional) -->
            <div id="particles-js"></div>
            
            <!-- Main Content -->
            <div class="content-wrapper">
                <!-- Floating Title -->
                <div class="floating-title" id="floatingTitle">
                    <h1 class="title-text animate__animated animate__fadeInDown" id="mainTitle">
                        <?= strtoupper(esc($hadiah['nama'])) ?>
                    </h1>
                </div>
                
                <!-- Winner Grid -->
                <div id="winnerGrid" class="winner-grid">
                    <!-- Boxes will be generated dynamically -->
                </div>
            </div>
            
            <!-- Minimalist Info Icon -->
            <div class="info-icon" id="infoIcon" onclick="toggleInfoPanel()">
                <i class="fas fa-info"></i>
            </div>
            
            <!-- Expandable Info Panel -->
            <div class="info-panel" id="infoPanel">
                <div class="info-item">
                    <span class="info-label"><i class="fas fa-gift mr-2"></i>Hadiah</span>
                    <span class="info-value"><?= esc($hadiah['nama']) ?></span>
                </div>
                <div class="info-item">
                    <span class="info-label"><i class="fas fa-sync mr-2"></i>Ronde</span>
                    <span class="info-value"><?= esc($ronde['nama']) ?></span>
                </div>
                <div class="info-item">
                    <span class="info-label"><i class="fas fa-trophy mr-2"></i>Jumlah</span>
                    <span class="info-value"><?= $hadiah['jumlah_default'] ?></span>
                </div>
                <div class="info-item">
                    <span class="info-label"><i class="fas fa-users mr-2"></i>Eligible</span>
                    <span class="info-value" id="eligibleCount"><?= $eligibleCount ?></span>
                </div>
                <?php if($preselectedCount > 0): ?>
                <div class="info-item">
                    <span class="info-label"><i class="fas fa-star mr-2"></i>Preselected</span>
                    <span class="info-value"><?= $preselectedCount ?></span>
                </div>
                <?php endif; ?>
            </div>
            
            <!-- Minimalist Controls Panel -->
            <div class="controls-panel" id="controlsPanel">
                <button id="btnStart" class="control-btn primary" data-tooltip="Start (Space)">
                    <i class="fas fa-play"></i>
                </button>
                <button id="btnStopOne" class="control-btn" data-tooltip="Stop Satu (S)" disabled>
                    <i class="fas fa-pause"></i>
                </button>
                <button id="btnStopAll" class="control-btn" data-tooltip="Stop Semua (A)" disabled>
                    <i class="fas fa-stop"></i>
                </button>
                <button id="btnReset" class="control-btn" data-tooltip="Reset (R)">
                    <i class="fas fa-redo"></i>
                </button>
                <button id="btnSound" class="control-btn" data-tooltip="Sound (M)">
                    <i class="fas fa-volume-up"></i>
                </button>
                <button id="btnFullscreen" class="control-btn" data-tooltip="Fullscreen (F)">
                    <i class="fas fa-expand"></i>
                </button>
                <button id="btnHideUI" class="control-btn" data-tooltip="Hide UI (H)">
                    <i class="fas fa-eye-slash"></i>
                </button>
                <a href="<?= base_url('undian') ?>" class="control-btn danger" data-tooltip="Back (Esc)">
                    <i class="fas fa-arrow-left"></i>
                </a>
            </div>
        </div>
    </div>
    
    <!-- Load Modules -->
    <script src="<?= base_url('assets/js/modules/utils.js') ?>"></script>
    <script src="<?= base_url('assets/js/modules/renderer.js') ?>"></script>
    <script src="<?= base_url('assets/js/modules/animations.js') ?>"></script>
    <script src="<?= base_url('assets/js/modules/lottery-controller.js') ?>"></script>
    
    <script>
        // Global variables
        let lotteryController = null;
        let isInitialized = false;
        let infoExpanded = false;
        
        // Configuration from server
        const lotteryConfig = {
            hadiah: <?= json_encode($hadiah) ?>,
            ronde: <?= json_encode($ronde) ?>,
            preset: <?= json_encode($preset) ?>,
            gridLayout: <?= json_encode($gridLayout) ?>,
            eligibleCount: <?= $eligibleCount ?>,
            preselectedCount: <?= $preselectedCount ?>,
            csrfToken: '<?= $csrfToken ?>',
            csrfName: '<?= $csrfName ?>',
            apiBase: '<?= base_url('undian') ?>',
            baseUrl: '<?= base_url() ?>'
        };
        
        // Apply dynamic styles from preset
        function applyPresetStyles() {
            if (!lotteryConfig.preset || !lotteryConfig.preset.config) {
                console.warn('No preset config available');
                return;
            }
            
            const config = lotteryConfig.preset.config;
            const root = document.documentElement;
            
            // Layout styles
            if (config.layout) {
                root.style.setProperty('--grid-cols', config.layout.gridCols || 3);
                root.style.setProperty('--grid-gap', `${config.layout.gridGap || 20}px`);
                root.style.setProperty('--box-width', `${config.layout.boxWidth || 400}px`);
                root.style.setProperty('--box-height', `${config.layout.boxHeight || 140}px`);
                root.style.setProperty('--max-width', `${config.layout.maxWidth || 1400}px`);
            }
            
            // Styling
            if (config.styling) {
                const s = config.styling;
                
                // Box background with proper opacity handling
                if (s.boxGradient) {
                    root.style.setProperty('--box-bg', s.boxGradient);
                } else {
                    const opacity = (s.boxOpacity || 90) / 100;
                    const bgColor = hexToRgba(s.boxBgColor || '#ffffff', opacity);
                    root.style.setProperty('--box-bg', bgColor);
                }
                
                root.style.setProperty('--border-color', s.borderColor || '#3b82f6');
                root.style.setProperty('--border-width', `${s.borderWidth || 3}px`);
                root.style.setProperty('--border-radius', `${s.borderRadius || 20}px`);
                root.style.setProperty('--glow-color', s.glowColor || 'rgba(59, 130, 246, 0.8)');
                
                // Animated border settings
                if (s.animatedBorder) {
                    root.style.setProperty('--border-animation-speed', 
                        s.borderAnimationSpeed === 'slow' ? '4s' : 
                        s.borderAnimationSpeed === 'fast' ? '1s' : '2s');
                }
            }
            
            // Typography
            if (config.typography) {
                const t = config.typography;
                
                // Title styles
                root.style.setProperty('--title-font', t.titleFont || 'Bebas Neue');
                root.style.setProperty('--title-size', `${t.titleSize || 96}px`);
                root.style.setProperty('--title-weight', t.titleWeight || 900);
                
                if (t.titleGradient && t.titleGradientColors) {
                    root.style.setProperty('--title-gradient', 
                        `linear-gradient(135deg, ${t.titleGradientColors.join(', ')})`);
                }
                
                // Slot styles
                root.style.setProperty('--slot-font', t.slotFont || 'Orbitron');
                root.style.setProperty('--slot-size', `${t.slotSize || 28}px`);
                root.style.setProperty('--slot-weight', t.slotWeight || 600);
                root.style.setProperty('--placeholder-color', t.placeholderColor || '#94a3b8');
                root.style.setProperty('--winner-color', t.winnerColor || '#3b82f6');
                
                // Number badge
                root.style.setProperty('--number-bg', 
                    `linear-gradient(135deg, ${t.numberBgColor || '#3b82f6'}, ${darkenColor(t.numberBgColor || '#3b82f6', 15)})`);
                root.style.setProperty('--number-color', t.numberColor || '#ffffff');
                
                // Custom placeholder text
                if (t.placeholderText) {
                    window.PLACEHOLDER_TEXT = t.placeholderText;
                }
            }
            
            // Background
            const bgConfig = config.background || {};
            const bgLayer = document.getElementById('backgroundLayer');
            const overlay = document.getElementById('backgroundOverlay');
            
            // Only apply background style if no bg_image_url from hadiah
            if (bgLayer && !lotteryConfig.hadiah.bg_image_url) {
                if (bgConfig.type === 'gradient' && bgConfig.gradientColors) {
                    bgLayer.style.background = `linear-gradient(${bgConfig.gradientAngle || 135}deg, ${bgConfig.gradientColors.join(', ')})`;
                } else if (bgConfig.color) {
                    bgLayer.style.background = bgConfig.color;
                }
            }
            
            // Apply overlay
            if (overlay && bgConfig.overlay) {
                overlay.style.background = bgConfig.overlayColor || '#000';
                overlay.style.opacity = (bgConfig.overlayOpacity || 30) / 100;
            }
            
            // Title position adjustment
            if (config.layout?.titleOffset) {
                const title = document.getElementById('floatingTitle');
                if (title) {
                    const offset = parseInt(config.layout.titleOffset);
                    title.style.top = `calc(5% + ${offset}px)`;
                }
            }
            
            // Initialize particles if enabled
            if (bgConfig.particles && typeof particlesJS !== 'undefined') {
                initializeParticles(bgConfig);
            }
        }
        
        // Initialize particles background
        function initializeParticles(bgConfig) {
            particlesJS('particles-js', {
                particles: {
                    number: {
                        value: bgConfig.particlesCount || 50,
                        density: {
                            enable: true,
                            value_area: 800
                        }
                    },
                    color: {
                        value: bgConfig.particlesColor || '#3b82f6'
                    },
                    shape: {
                        type: 'circle'
                    },
                    opacity: {
                        value: 0.3,
                        random: true
                    },
                    size: {
                        value: 3,
                        random: true
                    },
                    line_linked: {
                        enable: false
                    },
                    move: {
                        enable: true,
                        speed: 1,
                        direction: 'none',
                        random: true,
                        straight: false,
                        out_mode: 'out'
                    }
                },
                interactivity: {
                    detect_on: 'canvas',
                    events: {
                        onhover: {
                            enable: true,
                            mode: 'repulse'
                        }
                    }
                }
            });
        }
        
        // Initialize lottery system
        async function initializeLottery() {
            if (isInitialized) return;
            
            try {
                showLoading('Menginisialisasi sistem...');
                
                // Apply preset styles first
                applyPresetStyles();
                
                // Create controller instance
                lotteryController = new LotteryController({
                    apiBase: lotteryConfig.apiBase,
                    csrfToken: lotteryConfig.csrfToken,
                    csrfName: lotteryConfig.csrfName,
                    preset: lotteryConfig.preset,
                    hadiah: lotteryConfig.hadiah,
                    ronde: lotteryConfig.ronde,
                    soundEnabled: lotteryConfig.preset?.config?.sound?.enabled !== false,
                    baseUrl: lotteryConfig.baseUrl
                });
                
                // Initialize controller
                const initSuccess = await lotteryController.init();
                if (!initSuccess) {
                    throw new Error('Controller initialization failed');
                }
                
                // Initialize with data
                await lotteryController.initialize(
                    lotteryConfig.hadiah.id,
                    lotteryConfig.ronde.id,
                    lotteryConfig.preset?.id
                );
                
                isInitialized = true;
                hideLoading();
                
                // Show ready notification
                if (lotteryConfig.preset?.config?.ui?.showReadyMessage !== false) {
                    Swal.fire({
                        icon: 'success',
                        title: 'Siap!',
                        text: 'Undian siap dimulai',
                        timer: 2000,
                        timerProgressBar: true,
                        toast: true,
                        position: 'top-end',
                        showConfirmButton: false
                    });
                }
                
            } catch (error) {
                console.error('Initialization error:', error);
                hideLoading();
                
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'Gagal menginisialisasi sistem: ' + error.message,
                    confirmButtonText: 'Kembali',
                    confirmButtonColor: '#ef4444'
                }).then(() => {
                    window.location.href = '<?= base_url('undian') ?>';
                });
            }
        }
        
        // Setup control buttons
        function setupControls() {
            const btnStart = document.getElementById('btnStart');
            const btnStopOne = document.getElementById('btnStopOne');
            const btnStopAll = document.getElementById('btnStopAll');
            const btnReset = document.getElementById('btnReset');
            const btnSound = document.getElementById('btnSound');
            const btnFullscreen = document.getElementById('btnFullscreen');
            const btnHideUI = document.getElementById('btnHideUI');
            
            if (btnStart) {
                btnStart.addEventListener('click', async () => {
                    if (lotteryController && isInitialized) {
                        // Check if countdown is enabled
                        const countdownEnabled = lotteryConfig.preset?.config?.animation?.countdownEnabled !== false;
                        if (countdownEnabled) {
                            const style = lotteryConfig.preset?.config?.animation?.countdownStyle || '321';
                            await showCountdown(style);
                        }
                        await lotteryController.start();
                    }
                });
            }
            
            if (btnStopOne) {
                btnStopOne.addEventListener('click', async () => {
                    if (lotteryController && isInitialized) {
                        await lotteryController.stopOne();
                    }
                });
            }
            
            if (btnStopAll) {
                btnStopAll.addEventListener('click', async () => {
                    if (lotteryController && isInitialized) {
                        await lotteryController.stopAll();
                    }
                });
            }
            
            if (btnReset) {
                btnReset.addEventListener('click', async () => {
                    if (lotteryController && isInitialized) {
                        await lotteryController.reset();
                    }
                });
            }
            
            if (btnSound) {
                btnSound.addEventListener('click', () => {
                    if (lotteryController) {
                        lotteryController.toggleSound();
                        const icon = btnSound.querySelector('i');
                        if (icon) {
                            const isEnabled = lotteryController.config.soundEnabled;
                            icon.className = isEnabled ? 'fas fa-volume-up' : 'fas fa-volume-mute';
                        }
                    }
                });
            }
            
            if (btnFullscreen) {
                btnFullscreen.addEventListener('click', toggleFullscreen);
            }
            
            if (btnHideUI) {
                btnHideUI.addEventListener('click', toggleUIVisibility);
            }
        }
        
        // Show countdown overlay
        async function showCountdown(style = '321') {
            return new Promise((resolve) => {
                const overlay = document.createElement('div');
                overlay.className = 'countdown-overlay';
                
                const counter = document.createElement('div');
                counter.className = 'countdown-number';
                overlay.appendChild(counter);
                document.body.appendChild(overlay);
                
                let count = style === '321' ? 3 : 1;
                const end = style === '321' ? 0 : 4;
                const step = style === '321' ? -1 : 1;
                
                const interval = setInterval(() => {
                    if ((style === '321' && count <= 0) || (style === '123' && count >= end)) {
                        clearInterval(interval);
                        overlay.style.opacity = '0';
                        setTimeout(() => {
                            overlay.remove();
                            resolve();
                        }, 300);
                    } else {
                        counter.textContent = count;
                        counter.style.animation = 'none';
                        setTimeout(() => {
                            counter.style.animation = 'countdownPulse 1s ease-out';
                        }, 10);
                        count += step;
                    }
                }, 1000);
                
                // Initial number
                counter.textContent = style === '321' ? 3 : 1;
            });
        }
        
        // Toggle info panel
        function toggleInfoPanel() {
            const panel = document.getElementById('infoPanel');
            const icon = document.getElementById('infoIcon');
            
            if (!panel || !icon) return;
            
            infoExpanded = !infoExpanded;
            
            if (infoExpanded) {
                panel.classList.add('show');
                icon.innerHTML = '<i class="fas fa-times"></i>';
            } else {
                panel.classList.remove('show');
                icon.innerHTML = '<i class="fas fa-info"></i>';
            }
        }
        
        // Toggle fullscreen
        function toggleFullscreen() {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen().catch(err => {
                    console.error('Fullscreen error:', err);
                });
            } else {
                document.exitFullscreen();
            }
        }
        
        // Toggle UI visibility
        function toggleUIVisibility() {
            const controls = document.getElementById('controlsPanel');
            const info = document.getElementById('infoIcon');
            
            if (!controls || !info) return;
            
            const isHidden = controls.classList.contains('hidden');
            
            if (isHidden) {
                controls.classList.remove('hidden');
                info.classList.remove('hidden');
            } else {
                controls.classList.add('hidden');
                info.classList.add('hidden');
                showFloatingHint();
            }
        }
        
        // Show floating hint
        function showFloatingHint() {
            const hint = document.createElement('div');
            hint.className = 'floating-hint';
            hint.innerHTML = 'Tekan <strong>H</strong> untuk menampilkan kontrol';
            document.body.appendChild(hint);
            setTimeout(() => hint.remove(), 3000);
        }
        
        // Helper functions
        function hexToRgba(hex, alpha = 1) {
            if (!hex) return 'rgba(255,255,255,' + alpha + ')';
            const r = parseInt(hex.slice(1, 3), 16);
            const g = parseInt(hex.slice(3, 5), 16);
            const b = parseInt(hex.slice(5, 7), 16);
            return `rgba(${r}, ${g}, ${b}, ${alpha})`;
        }
        
        function darkenColor(hex, percent) {
            if (!hex) return '#000000';
            const num = parseInt(hex.replace('#', ''), 16);
            const r = Math.max(0, (num >> 16) - Math.round(255 * percent / 100));
            const g = Math.max(0, ((num >> 8) & 0x00FF) - Math.round(255 * percent / 100));
            const b = Math.max(0, (num & 0x0000FF) - Math.round(255 * percent / 100));
            return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
        }
        
        function showLoading(message = 'Loading...') {
            const existing = document.getElementById('globalLoader');
            if (existing) existing.remove();
            
            const loader = document.createElement('div');
            loader.id = 'globalLoader';
            loader.className = 'loading-overlay';
            loader.innerHTML = `
                <div class="spinner"></div>
                <div class="loading-text">${message}</div>
            `;
            document.body.appendChild(loader);
        }
        
        function hideLoading() {
            const loader = document.getElementById('globalLoader');
            if (loader) loader.remove();
        }
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            
            // Global shortcuts
            if (key === 'h') {
                toggleUIVisibility();
            }
            
            // Controller shortcuts (if initialized)
            if (lotteryController && isInitialized) {
                // These are handled by the controller itself
            }
        });
        
        // Handle fullscreen change
        document.addEventListener('fullscreenchange', () => {
            const btn = document.getElementById('btnFullscreen');
            if (btn) {
                const icon = btn.querySelector('i');
                if (icon) {
                    icon.className = document.fullscreenElement ? 
                        'fas fa-compress' : 'fas fa-expand';
                }
            }
        });
        
        // Initialize on DOM ready
        document.addEventListener('DOMContentLoaded', async () => {
            setupControls();
            await initializeLottery();
            
            // Auto-hide info panel after 5 seconds
            setTimeout(() => {
                const panel = document.getElementById('infoPanel');
                if (panel && panel.classList.contains('show')) {
                    toggleInfoPanel();
                }
            }, 5000);
        });
        
        // Prevent right-click on production
        if (window.location.hostname !== 'localhost') {
            document.addEventListener('contextmenu', e => e.preventDefault());
        }
    </script>
</body>
</html>