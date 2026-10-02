/**
 * Undian.js - Main JavaScript untuk Sistem Undian Rucika
 * Handles animasi, interaksi, dan logika undian
 */

// ========================================
// Global Configuration
// ========================================
const UndianConfig = {
    baseUrl: 'http://localhost/undian/public/',
    animationSpeed: 100, // ms per cycle
    revealDelay: 1000, // ms between reveals
    soundEnabled: true,
    confettiEnabled: true,
    debugMode: false
};

// ========================================
// State Management
// ========================================
const UndianState = {
    isRunning: false,
    isPaused: false,
    currentHadiah: null,
    currentRonde: null,
    candidates: [],
    winners: [],
    animationLoop: null,
    currentIndex: 0,
    revealMode: null,
    sessionId: null
};

// ========================================
// Sound Manager
// ========================================
class SoundManager {
    constructor() {
        this.sounds = {
            start: null,
            tick: null,
            drum: null,
            win: null,
            applause: null
        };
        this.enabled = UndianConfig.soundEnabled;
        this.volume = 0.5;
        
        this.initSounds();
    }
    
    initSounds() {
        // Using Howler.js if available, fallback to Audio API
        if (typeof Howl !== 'undefined') {
            this.sounds.start = new Howl({
                src: [`${UndianConfig.baseUrl}/assets/sounds/start.mp3`],
                volume: this.volume
            });
            
            this.sounds.tick = new Howl({
                src: [`${UndianConfig.baseUrl}/assets/sounds/tick.mp3`],
                volume: this.volume * 0.3
            });
            
            this.sounds.drum = new Howl({
                src: [`${UndianConfig.baseUrl}/assets/sounds/drum-roll.mp3`],
                volume: this.volume * 0.7,
                loop: true
            });
            
            this.sounds.win = new Howl({
                src: [`${UndianConfig.baseUrl}/assets/sounds/win.mp3`],
                volume: this.volume
            });
            
            this.sounds.applause = new Howl({
                src: [`${UndianConfig.baseUrl}/assets/sounds/applause.mp3`],
                volume: this.volume * 0.8
            });
        } else {
            // Fallback to native Audio
            console.log('Howler.js not found, using native Audio API');
        }
    }
    
    play(soundName) {
        if (!this.enabled || !this.sounds[soundName]) return;
        
        try {
            this.sounds[soundName].play();
        } catch (error) {
            console.error(`Error playing sound ${soundName}:`, error);
        }
    }
    
    stop(soundName) {
        if (!this.sounds[soundName]) return;
        
        try {
            this.sounds[soundName].stop();
        } catch (error) {
            console.error(`Error stopping sound ${soundName}:`, error);
        }
    }
    
    stopAll() {
        Object.keys(this.sounds).forEach(key => {
            this.stop(key);
        });
    }
    
    toggle() {
        this.enabled = !this.enabled;
        if (!this.enabled) {
            this.stopAll();
        }
        return this.enabled;
    }
    
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
        Object.values(this.sounds).forEach(sound => {
            if (sound) sound.volume(this.volume);
        });
    }
}

// Initialize Sound Manager
const soundManager = new SoundManager();

// ========================================
// Animation Manager
// ========================================
class AnimationManager {
    constructor() {
        this.timeline = null;
        this.slotElement = null;
    }
    
    init(elementId) {
        this.slotElement = document.getElementById(elementId);
        if (!this.slotElement) {
            console.error(`Element with ID ${elementId} not found`);
        }
    }
    
    startCycling(tokens) {
        if (!this.slotElement || !tokens.length) return;
        
        let index = 0;
        
        UndianState.animationLoop = setInterval(() => {
            if (UndianState.isPaused) return;
            
            // Update display
            this.slotElement.textContent = tokens[index];
            
            // Add animation effect
            if (typeof gsap !== 'undefined') {
                gsap.fromTo(this.slotElement,
                    { scale: 0.9, opacity: 0.7 },
                    { scale: 1, opacity: 1, duration: 0.1 }
                );
            } else {
                // Fallback animation
                this.slotElement.style.transform = 'scale(0.9)';
                setTimeout(() => {
                    this.slotElement.style.transform = 'scale(1)';
                }, 50);
            }
            
            // Play tick sound occasionally
            if (Math.random() > 0.8) {
                soundManager.play('tick');
            }
            
            // Update index
            index = (index + 1) % tokens.length;
            UndianState.currentIndex = index;
            
        }, UndianConfig.animationSpeed);
    }
    
    stopCycling() {
        if (UndianState.animationLoop) {
            clearInterval(UndianState.animationLoop);
            UndianState.animationLoop = null;
        }
    }
    
    async revealWinner(winner, instant = false) {
        if (!this.slotElement) return;
        
        // Stop cycling
        this.stopCycling();
        
        // Update display
        this.slotElement.textContent = winner.token;
        
        if (typeof gsap !== 'undefined') {
            // GSAP animation
            await gsap.timeline()
                .to(this.slotElement, {
                    scale: instant ? 1.5 : 0,
                    rotation: instant ? 0 : 180,
                    duration: instant ? 0.3 : 0.5
                })
                .to(this.slotElement, {
                    scale: 1.2,
                    rotation: 0,
                    duration: 0.3
                })
                .to(this.slotElement, {
                    scale: 1,
                    duration: 0.2,
                    ease: "back.out(1.7)"
                });
        } else {
            // Fallback animation
            this.slotElement.classList.add('winner-reveal');
        }
        
        // Play win sound
        soundManager.play('win');
        
        // Trigger confetti
        if (UndianConfig.confettiEnabled) {
            this.triggerConfetti();
        }
    }
    
    triggerConfetti() {
        if (typeof confetti === 'function') {
            // Using canvas-confetti library
            const duration = 3000;
            const animationEnd = Date.now() + duration;
            const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };
            
            function randomInRange(min, max) {
                return Math.random() * (max - min) + min;
            }
            
            const interval = setInterval(function() {
                const timeLeft = animationEnd - Date.now();
                
                if (timeLeft <= 0) {
                    return clearInterval(interval);
                }
                
                const particleCount = 50 * (timeLeft / duration);
                
                confetti(Object.assign({}, defaults, {
                    particleCount,
                    origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
                }));
                confetti(Object.assign({}, defaults, {
                    particleCount,
                    origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
                }));
            }, 250);
        } else {
            // Custom confetti fallback
            this.createCustomConfetti();
        }
    }
    
    createCustomConfetti() {
        const colors = ['#f44336', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5', 
                       '#2196f3', '#03a9f4', '#00bcd4', '#009688', '#4caf50'];
        const confettiCount = 150;
        
        for (let i = 0; i < confettiCount; i++) {
            const confetti = document.createElement('div');
            confetti.style.cssText = `
                position: fixed;
                width: 10px;
                height: 10px;
                background: ${colors[Math.floor(Math.random() * colors.length)]};
                left: ${Math.random() * 100}%;
                top: -10px;
                opacity: ${Math.random() + 0.5};
                transform: rotate(${Math.random() * 360}deg);
                animation: fall ${Math.random() * 3 + 2}s linear;
                z-index: 9999;
            `;
            document.body.appendChild(confetti);
            
            setTimeout(() => confetti.remove(), 5000);
        }
    }
}

// Initialize Animation Manager
const animationManager = new AnimationManager();

// ========================================
// API Manager
// ========================================
class ApiManager {
    constructor() {
        this.csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';
    }
    
    async post(endpoint, data = {}) {
        try {
            const response = await fetch(`${UndianConfig.baseUrl}${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body: new URLSearchParams({
                    ...data,
                    csrf_token: this.csrfToken
                })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }
    
    async get(endpoint) {
        try {
            const response = await fetch(`${UndianConfig.baseUrl}${endpoint}`, {
                headers: {
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }
}

// Initialize API Manager
const apiManager = new ApiManager();

// ========================================
// Main Undian Controller
// ========================================
class UndianController {
    constructor() {
        this.init();
    }
    
    init() {
        // Initialize components
        animationManager.init('slot-text');
        
        // Bind event listeners
        this.bindEvents();
        
        // Load initial data if needed
        if (UndianConfig.debugMode) {
            console.log('Undian Controller initialized');
        }
    }
    
    bindEvents() {
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && UndianState.isRunning) {
                this.emergencyStop();
            }
            
            if (e.key === ' ' && UndianState.isRunning) {
                e.preventDefault();
                this.pauseToggle();
            }
            
            if (e.key === 'Enter' && !UndianState.isRunning) {
                const startBtn = document.getElementById('btn-start');
                if (startBtn && !startBtn.disabled) {
                    this.startUndian();
                }
            }
        });
        
        // Visibility change (tab switch)
        document.addEventListener('visibilitychange', () => {
            if (document.hidden && UndianState.isRunning) {
                UndianState.isPaused = true;
            } else {
                UndianState.isPaused = false;
            }
        });
    }
    
    async startUndian(hadiahId, rondeId) {
        if (UndianState.isRunning) {
            console.warn('Undian already running');
            return;
        }
        
        try {
            // Start loading
            this.setLoading(true);
            
            // Call API to start
            const result = await apiManager.post('undian/start', {
                hadiah_id: hadiahId || UndianState.currentHadiah,
                ronde_id: rondeId || UndianState.currentRonde
            });
            
            if (!result.success) {
                throw new Error(result.message || 'Failed to start undian');
            }
            
            // Update state
            UndianState.isRunning = true;
            UndianState.sessionId = result.session_id;
            
            // Load candidates
            await this.loadCandidates();
            
            // Update UI
            this.updateUI('running');
            
            // Start animations
            soundManager.play('start');
            soundManager.play('drum');
            animationManager.startCycling(UndianState.candidates);
            
        } catch (error) {
            console.error('Error starting undian:', error);
            this.showError(error.message);
        } finally {
            this.setLoading(false);
        }
    }
    
    async loadCandidates() {
        const result = await apiManager.get('undian/ambil-kandidat?format=nama');
        
        if (result.success && result.tokens) {
            UndianState.candidates = result.tokens;
        } else {
            throw new Error('Failed to load candidates');
        }
    }
    
    async stopOne() {
        if (!UndianState.isRunning) return;
        
        try {
            this.setLoading(true);
            soundManager.stop('drum');
            
            // Call API
            const result = await apiManager.post('undian/stop-one', {
                opsi: JSON.stringify({
                    formatTampilan: 'nama'
                })
            });
            
            if (!result.success) {
                throw new Error(result.message || 'Failed to stop undian');
            }
            
            // Process reveal sequence
            UndianState.winners = result.sequence;
            UndianState.isRunning = false;
            
            // Start reveal sequence
            await this.revealSequence(result.sequence);
            
            // Update UI
            this.updateUI('completed');
            soundManager.play('applause');
            
        } catch (error) {
            console.error('Error stopping undian:', error);
            this.showError(error.message);
        } finally {
            this.setLoading(false);
        }
    }
    
    async stopAll() {
        if (!UndianState.isRunning) return;
        
        try {
            this.setLoading(true);
            soundManager.stop('drum');
            
            // Call API
            const result = await apiManager.post('undian/stop-all', {
                opsi: JSON.stringify({
                    formatTampilan: 'nama'
                })
            });
            
            if (!result.success) {
                throw new Error(result.message || 'Failed to stop undian');
            }
            
            // Process all winners
            UndianState.winners = result.winners;
            UndianState.isRunning = false;
            
            // Reveal all at once
            await this.revealAll(result.winners);
            
            // Update UI
            this.updateUI('completed');
            soundManager.play('applause');
            
        } catch (error) {
            console.error('Error stopping undian:', error);
            this.showError(error.message);
        } finally {
            this.setLoading(false);
        }
    }
    
    async revealSequence(sequence) {
        // Hide slot, show winners container
        const slotDisplay = document.getElementById('slot-display');
        const winnersContainer = document.getElementById('winners-container');
        
        if (slotDisplay) slotDisplay.classList.add('hidden');
        if (winnersContainer) winnersContainer.classList.remove('hidden');
        
        const winnersGrid = document.getElementById('winners-grid');
        if (!winnersGrid) return;
        
        winnersGrid.innerHTML = '';
        
        for (let i = 0; i < sequence.length; i++) {
            const winner = sequence[i];
            await this.revealSingleWinner(winner, winnersGrid);
            
            // Wait before next reveal
            if (i < sequence.length - 1) {
                await this.delay(winner.delay || UndianConfig.revealDelay);
            }
        }
    }
    
    async revealSingleWinner(winner, container) {
        const card = this.createWinnerCard(winner);
        container.appendChild(card);
        
        // Animate entrance
        await animationManager.revealWinner(winner);
        
        // Add animation class
        card.classList.add('winner-card-animated');
    }
    
    async revealAll(winners) {
        // Hide slot, show winners container
        const slotDisplay = document.getElementById('slot-display');
        const winnersContainer = document.getElementById('winners-container');
        
        if (slotDisplay) slotDisplay.classList.add('hidden');
        if (winnersContainer) winnersContainer.classList.remove('hidden');
        
        const winnersGrid = document.getElementById('winners-grid');
        if (!winnersGrid) return;
        
        winnersGrid.innerHTML = '';
        
        // Create all cards
        winners.forEach((winner, index) => {
            const card = this.createWinnerCard(winner);
            winnersGrid.appendChild(card);
            
            // Stagger animation
            setTimeout(() => {
                card.classList.add('winner-card-animated');
            }, index * 100);
        });
        
        // Trigger confetti burst
        animationManager.triggerConfetti();
        soundManager.play('win');
    }
    
    createWinnerCard(winner) {
        const card = document.createElement('div');
        card.className = 'winner-card bg-white rounded-2xl p-8 text-center shadow-2xl';
        card.innerHTML = `
            <div class="text-6xl mb-4">🏆</div>
            <div class="text-3xl font-bold text-gray-800 mb-2">${winner.token}</div>
            <div class="text-xl text-gray-600">${winner.nama}</div>
            <div class="mt-4 text-sm text-gray-500">Pemenang #${winner.urutan}</div>
        `;
        return card;
    }
    
    pauseToggle() {
        UndianState.isPaused = !UndianState.isPaused;
        
        if (UndianState.isPaused) {
            soundManager.stop('drum');
        } else {
            soundManager.play('drum');
        }
        
        this.updateUI(UndianState.isPaused ? 'paused' : 'running');
    }
    
    emergencyStop() {
        if (!confirm('Emergency stop? This will cancel the current draw.')) {
            return;
        }
        
        // Stop everything
        animationManager.stopCycling();
        soundManager.stopAll();
        
        // Release lock
        apiManager.post('undian/release-lock').then(() => {
            console.log('Lock released');
        });
        
        // Reset state
        UndianState.isRunning = false;
        UndianState.isPaused = false;
        UndianState.winners = [];
        
        // Update UI
        this.updateUI('stopped');
    }
    
    updateUI(state) {
        const startBtn = document.getElementById('btn-start');
        const stopOneBtn = document.getElementById('btn-stop-one');
        const stopAllBtn = document.getElementById('btn-stop-all');
        
        switch (state) {
            case 'idle':
                if (startBtn) startBtn.disabled = false;
                if (stopOneBtn) stopOneBtn.disabled = true;
                if (stopAllBtn) stopAllBtn.disabled = true;
                break;
                
            case 'running':
                if (startBtn) startBtn.disabled = true;
                if (stopOneBtn) stopOneBtn.disabled = false;
                if (stopAllBtn) stopAllBtn.disabled = false;
                break;
                
            case 'paused':
                // Visual indicator for pause
                document.body.classList.add('paused');
                break;
                
            case 'completed':
                if (startBtn) startBtn.disabled = false;
                if (stopOneBtn) stopOneBtn.disabled = true;
                if (stopAllBtn) stopAllBtn.disabled = true;
                break;
        }
    }
    
    setLoading(isLoading) {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.classList.toggle('hidden', !isLoading);
        }
    }
    
    showError(message) {
        if (typeof Swal !== 'undefined') {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: message
            });
        } else {
            alert('Error: ' + message);
        }
    }
    
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// ========================================
// Global Functions (untuk onclick handlers)
// ========================================
let undianController = null;

function initUndian() {
    if (!undianController) {
        undianController = new UndianController();
    }
    return undianController;
}

function mulaiUndian() {
    const controller = initUndian();
    controller.startUndian();
}

function stopSatuPerSatu() {
    const controller = initUndian();
    controller.stopOne();
}

function stopSemuaSekaligus() {
    const controller = initUndian();
    controller.stopAll();
}

function toggleSound() {
    const enabled = soundManager.toggle();
    const icon = document.getElementById('sound-icon');
    
    if (icon) {
        if (enabled) {
            icon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"></path>';
        } else {
            icon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2"></path>';
        }
    }
}

function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
            console.error('Error attempting to enable fullscreen:', err);
        });
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }
}

// ========================================
// Initialize on DOM Ready
// ========================================
document.addEventListener('DOMContentLoaded', function() {
    // Auto-init if on undian page
    if (document.getElementById('slot-text')) {
        initUndian();
    }
    
    // Check for saved preferences
    const savedSound = localStorage.getItem('undian_sound_enabled');
    if (savedSound !== null) {
        UndianConfig.soundEnabled = savedSound === 'true';
    }
    
    const savedConfetti = localStorage.getItem('undian_confetti_enabled');
    if (savedConfetti !== null) {
        UndianConfig.confettiEnabled = savedConfetti === 'true';
    }
    
    // Save preferences on change
    window.addEventListener('beforeunload', () => {
        localStorage.setItem('undian_sound_enabled', soundManager.enabled);
        localStorage.setItem('undian_confetti_enabled', UndianConfig.confettiEnabled);
    });
    
    // Debug mode
    if (window.location.hash === '#debug') {
        UndianConfig.debugMode = true;
        console.log('Debug mode enabled');
        console.log('Config:', UndianConfig);
        console.log('State:', UndianState);
    }
});

// Export for use in other scripts
window.UndianSystem = {
    config: UndianConfig,
    state: UndianState,
    controller: undianController,
    sound: soundManager,
    animation: animationManager,
    api: apiManager
};