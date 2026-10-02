// File: public/assets/js/modules/lottery-controller.js
// Lottery Controller Module - COMPLETE FIXED VERSION
// Main controller for lottery operations with full customization support

class LotteryController {
    constructor(config = {}) {
        this.config = {
            apiBase: config.apiBase || '/undian',
            csrfToken: config.csrfToken || '',
            csrfName: config.csrfName || 'csrf_test_name',
            baseUrl: config.baseUrl || '',
            soundEnabled: config.soundEnabled !== false,
            ...config
        };
        
        this.state = {
            isRunning: false,
            isPaused: false,
            isInitialized: false,
            currentSession: null,
            hadiah: null,
            ronde: null,
            preset: null,
            winners: [],
            candidates: [],
            currentRevealIndex: 0,
            stopMode: null // 'one' or 'all'
        };
        
        this.renderer = null;
        this.animator = null;
        this.revealTimer = null;
        this.spinningBoxes = [];
    }
    
    /**
     * Initialize controller - must be called after DOM ready
     */
    async init() {
        if (this.state.isInitialized) return;
        
        try {
            // Initialize animator first
            this.animator = new AnimationManager({
                soundEnabled: this.config.soundEnabled,
                baseUrl: this.config.baseUrl,
                fireworks: this.config.preset?.config?.animation?.particleEffect === 'fireworks'
            });
            await this.animator.init();
            
            // Initialize renderer with proper config
            this.renderer = new GridRenderer({
                container: '#winnerGrid',
                ...(this.config.preset?.config || {})
            });
            
            // Check if container exists
            const container = document.querySelector('#winnerGrid');
            if (!container) {
                throw new Error('Winner grid container not found');
            }
            
            if (!this.renderer.init()) {
                throw new Error('Failed to initialize renderer');
            }
            
            // Initialize keyboard shortcuts
            this.initKeyboardShortcuts();
            
            // Load session if exists
            await this.loadSession();
            
            this.state.isInitialized = true;
            return true;
            
        } catch (error) {
            console.error('Failed to initialize controller:', error);
            this.showNotification('Gagal menginisialisasi sistem: ' + error.message, 'error');
            return false;
        }
    }
    
    /**
     * Initialize lottery with data
     */
    async initialize(hadiahId, rondeId, presetId = null) {
        if (!this.state.isInitialized) {
            await this.init();
        }
        
        try {
            // Update state with provided data
            this.state.hadiah = this.config.hadiah || { id: hadiahId };
            this.state.ronde = this.config.ronde || { id: rondeId };
            this.state.preset = this.config.preset;
            
            // Update renderer config if preset available
            if (this.state.preset?.config) {
                this.renderer.updateConfig(this.state.preset.config);
            }
            
            // Render grid
            const boxCount = this.state.hadiah.jumlah_default || 10;
            this.renderer.renderGrid(boxCount, {
                animate: true
            });
            
            // Update UI
            this.updateUI();
            
            // Show ready message
            this.showNotification('Undian siap dimulai!', 'success');
            
            return true;
            
        } catch (error) {
            console.error('Initialization error:', error);
            this.showNotification('Gagal: ' + error.message, 'error');
            return false;
        }
    }
    
    /**
     * Start lottery
     */
    async start() {
        if (this.state.isRunning) {
            this.showNotification('Undian sedang berjalan', 'warning');
            return;
        }
        
        try {
            // Show countdown
            await this.animator.countdown(3);
            
            // Get candidates first
            const candidatesResponse = await this.fetchAPI('/getCandidates', {
                method: 'GET',
                query: {
                    hadiah_id: this.state.hadiah.id,
                    ronde_id: this.state.ronde.id
                }
            });
            
            if (!candidatesResponse.success || !candidatesResponse.candidates) {
                throw new Error('Gagal mengambil data kandidat');
            }
            
            this.state.candidates = candidatesResponse.candidates;
            
            // Start lottery session
            const response = await this.fetchAPI('/start', {
                method: 'POST',
                body: {
                    hadiah_id: this.state.hadiah.id,
                    ronde_id: this.state.ronde.id
                }
            });
            
            if (!response.success) {
                throw new Error(response.message || 'Gagal memulai undian');
            }
            
            this.state.isRunning = true;
            this.state.currentSession = response.sessionId;
            
            // Start animations
            const boxes = this.renderer.getRealBoxes();
            this.spinningBoxes = boxes;
            
            // Start GSAP animations
            if (boxes.length > 0) {
                await this.animator.startLotteryAnimation(
                    boxes.map(b => b.element)
                );
            }
            
            // Start spinning for each box
            boxes.forEach((box, index) => {
                setTimeout(() => {
                    this.renderer.startSpinning(box.position.index, this.state.candidates);
                }, index * 50);
            });
            
            // Update UI
            this.updateControlButtons(true);
            
        } catch (error) {
            console.error('Start error:', error);
            this.showNotification('Error: ' + error.message, 'error');
            this.updateControlButtons(false);
        }
    }
    
    /**
     * Stop and reveal one by one
     */
    async stopOne() {
        if (!this.state.isRunning) return;
        
        this.state.stopMode = 'one';
        this.updateControlButtons(false, true);
        
        try {
            const response = await this.fetchAPI('/stopOne', {
                method: 'POST',
                body: {
                    session_id: this.state.currentSession
                }
            });
            
            if (!response.success) {
                throw new Error(response.message || 'Gagal menghentikan undian');
            }
            
            this.state.winners = response.sequence || response.winners;
            await this.revealWinnersSequentially();
            
        } catch (error) {
            console.error('Stop one error:', error);
            this.showNotification('Error: ' + error.message, 'error');
            this.resetState();
        }
    }
    
    /**
     * Stop and reveal all at once
     */
    async stopAll() {
        if (!this.state.isRunning) return;
        
        this.state.stopMode = 'all';
        this.updateControlButtons(false, true);
        
        try {
            const response = await this.fetchAPI('/stopAll', {
                method: 'POST',
                body: {
                    session_id: this.state.currentSession
                }
            });
            
            if (!response.success) {
                throw new Error(response.message || 'Gagal menghentikan undian');
            }
            
            this.state.winners = response.winners;
            await this.revealAllWinners();
            
        } catch (error) {
            console.error('Stop all error:', error);
            this.showNotification('Error: ' + error.message, 'error');
            this.resetState();
        }
    }
    
    /**
     * Reveal winners one by one
     */
    async revealWinnersSequentially() {
        const revealDelay = this.config.preset?.config?.animation?.staggerDelay || 1000;
        
        for (let i = 0; i < this.state.winners.length; i++) {
            const winner = this.state.winners[i];
            const boxIndex = winner.index || winner.urutan || (i + 1);
            
            // Stop spinning for this box
            const box = this.renderer.getBox(boxIndex);
            if (box && box.spinInterval) {
                clearInterval(box.spinInterval);
            }
            
            // Reveal winner
            this.renderer.revealWinner(boxIndex, winner.display || winner.token || winner.nama, {
                revealType: this.config.preset?.config?.animation?.revealType || 'scale',
                duration: this.config.preset?.config?.animation?.revealDuration || 600
            });
            
            // Play reveal animation
            if (this.animator && box) {
                this.animator.revealWinnerAnimation(box.element, winner, {
                    type: this.config.preset?.config?.animation?.revealType || 'scale',
                    confetti: i === this.state.winners.length - 1 // Confetti on last winner
                });
            }
            
            // Wait before next reveal
            if (i < this.state.winners.length - 1) {
                await this.sleep(revealDelay);
            }
        }
        
        // Celebration after all revealed
        await this.sleep(500);
        this.animator.celebration(this.spinningBoxes.map(b => b.element));
        this.completeUndian();
    }
    
    /**
     * Reveal all winners at once
     */
    async revealAllWinners() {
        // Stop all spinning
        this.spinningBoxes.forEach(box => {
            if (box.spinInterval) {
                clearInterval(box.spinInterval);
            }
        });
        
        // Reveal all winners simultaneously
        this.state.winners.forEach((winner, index) => {
            const boxIndex = winner.index || winner.urutan || (index + 1);
            
            this.renderer.revealWinner(boxIndex, winner.display || winner.token || winner.nama, {
                revealType: this.config.preset?.config?.animation?.revealType || 'scale',
                duration: this.config.preset?.config?.animation?.revealDuration || 600
            });
            
            // Stagger animations slightly
            const box = this.renderer.getBox(boxIndex);
            if (this.animator && box) {
                setTimeout(() => {
                    this.animator.revealWinnerAnimation(box.element, winner, {
                        type: this.config.preset?.config?.animation?.revealType || 'scale',
                        confetti: true
                    });
                }, index * 100);
            }
        });
        
        // Celebration
        setTimeout(() => {
            this.animator.celebration(this.spinningBoxes.map(b => b.element));
            this.completeUndian();
        }, 1000);
    }
    
    /**
     * Reset lottery
     */
    async reset() {
        const confirmed = await Swal.fire({
            title: 'Reset Undian?',
            text: 'Semua data undian akan direset',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Ya, Reset',
            cancelButtonText: 'Batal'
        });
        
        if (!confirmed.isConfirmed) return;
        
        // Stop all animations
        this.animator.killAll();
        
        // Clear spinners
        this.spinningBoxes.forEach(box => {
            if (box.spinInterval) {
                clearInterval(box.spinInterval);
            }
        });
        
        // Reset renderer
        this.renderer.resetGrid();
        
        // Reset state
        this.resetState();
        
        // Release lock
        await this.fetchAPI('/releaseLock', { method: 'POST' });
        
        this.showNotification('Undian berhasil direset', 'success');
    }
    
    /**
     * Toggle sound
     */
    toggleSound() {
        this.config.soundEnabled = !this.config.soundEnabled;
        
        if (this.animator) {
            this.animator.setSoundEnabled(this.config.soundEnabled);
        }
        
        // Update button icon
        const btnSound = document.getElementById('btnSound');
        if (btnSound) {
            const icon = btnSound.querySelector('i');
            if (icon) {
                icon.className = this.config.soundEnabled ? 
                    'fas fa-volume-up' : 'fas fa-volume-mute';
            }
        }
        
        this.showNotification(
            this.config.soundEnabled ? 'Suara diaktifkan' : 'Suara dimatikan',
            'info'
        );
    }
    
    /**
     * Complete undian
     */
    completeUndian() {
        this.state.isRunning = false;
        this.state.currentSession = null;
        this.updateControlButtons(false);
        
        this.showNotification('Undian selesai!', 'success');
    }
    
    /**
     * Reset state
     */
    resetState() {
        this.state.isRunning = false;
        this.state.isPaused = false;
        this.state.currentSession = null;
        this.state.winners = [];
        this.state.currentRevealIndex = 0;
        this.state.stopMode = null;
        this.spinningBoxes = [];
        
        this.updateControlButtons(false);
    }
    
    /**
     * Update control buttons state
     */
    updateControlButtons(isRunning = false, isStopping = false) {
        const btnStart = document.getElementById('btnStart');
        const btnStopOne = document.getElementById('btnStopOne');
        const btnStopAll = document.getElementById('btnStopAll');
        const btnReset = document.getElementById('btnReset');
        
        if (btnStart) {
            btnStart.disabled = isRunning || isStopping;
        }
        
        if (btnStopOne) {
            btnStopOne.disabled = !isRunning || isStopping;
        }
        
        if (btnStopAll) {
            btnStopAll.disabled = !isRunning || isStopping;
        }
        
        if (btnReset) {
            btnReset.disabled = isRunning;
        }
    }
    
    /**
     * Update UI elements
     */
    updateUI() {
        // Update info panel
        const eligibleCount = document.getElementById('eligibleCount');
        if (eligibleCount && this.config.eligibleCount) {
            eligibleCount.textContent = this.config.eligibleCount;
        }
        
        // Update other UI elements as needed
    }
    
    /**
     * Initialize keyboard shortcuts
     */
    initKeyboardShortcuts() {
        const shortcuts = this.config.preset?.keyboard_shortcuts || {
            start: ' ', // space
            stopOne: 's',
            stopAll: 'a',
            reset: 'r',
            toggleSound: 'm',
            fullscreen: 'f'
        };
        
        document.addEventListener('keydown', async (e) => {
            // Ignore if typing in input
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
            
            const key = e.key.toLowerCase();
            
            if (key === shortcuts.start || key === ' ') {
                e.preventDefault();
                if (!this.state.isRunning) await this.start();
            } else if (key === shortcuts.stopOne) {
                e.preventDefault();
                if (this.state.isRunning) await this.stopOne();
            } else if (key === shortcuts.stopAll) {
                e.preventDefault();
                if (this.state.isRunning) await this.stopAll();
            } else if (key === shortcuts.reset) {
                e.preventDefault();
                await this.reset();
            } else if (key === shortcuts.toggleSound) {
                e.preventDefault();
                this.toggleSound();
            } else if (key === shortcuts.fullscreen) {
                e.preventDefault();
                this.toggleFullscreen();
            }
        });
    }
    
    /**
     * Toggle fullscreen
     */
    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.error('Fullscreen error:', err);
            });
        } else {
            document.exitFullscreen();
        }
    }
    
    /**
     * Load session from storage
     */
    async loadSession() {
        try {
            const response = await this.fetchAPI('/status', { method: 'GET' });
            if (response.undian_aktif && response.session_data) {
                this.state.currentSession = response.session_data.undian_id;
                this.state.hadiah = response.session_data.hadiah;
                this.state.ronde = response.session_data.ronde;
                return true;
            }
        } catch (error) {
            console.error('Failed to load session:', error);
        }
        return false;
    }
    
    /**
     * Sleep helper
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    /**
     * Unified notification helper
     */
    showNotification(message, type = 'info', title = '') {
        if (window.Swal) {
            const Toast = Swal.mixin({
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true,
                didOpen: (toast) => {
                    toast.addEventListener('mouseenter', Swal.stopTimer);
                    toast.addEventListener('mouseleave', Swal.resumeTimer);
                }
            });
            
            Toast.fire({
                icon: type === 'error' ? 'error' : (type === 'success' ? 'success' : 'info'),
                title: title || message
            });
            return;
        }

        // Fallback
        console.log(`[${type.toUpperCase()}] ${message}`);
    }
    
    /**
     * Fetch API helper
     */
    async fetchAPI(endpoint, options = {}) {
        if (!endpoint.startsWith('/')) {
            endpoint = '/' + endpoint;
        }
        
        let url = this.config.apiBase + endpoint;
        
        if (options.query && options.method === 'GET') {
            const params = new URLSearchParams(options.query);
            url += '?' + params.toString();
        }
        
        const headers = {
            'X-Requested-With': 'XMLHttpRequest',
            ...options.headers
        };
        
        if (options.body && options.method === 'POST') {
            const formData = new URLSearchParams();
            formData.append(this.config.csrfName, this.config.csrfToken);
            
            Object.entries(options.body).forEach(([key, value]) => {
                formData.append(key, value);
            });
            
            options.body = formData;
            headers['Content-Type'] = 'application/x-www-form-urlencoded';
        }
        
        try {
            const response = await fetch(url, {
                method: options.method || 'GET',
                headers,
                body: options.body
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            return data;
            
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }
}

// Export for use
window.LotteryController = LotteryController;