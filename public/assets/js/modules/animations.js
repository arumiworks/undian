/**
 * public/assets/js/modules/animation.js
 * Animation Manager Module - perbaikan
 */

class AnimationManager {
    constructor(config = {}) {
        this.config = {
            particleContainer: config.particleContainer || document.body,
            soundEnabled: config.soundEnabled !== false,
            baseUrl: config.baseUrl || '',
            fireworks: config.fireworks || false,
            ...config
        };

        this.state = {
            isInitialized: false,
            soundsLoaded: false
        };

        this.timelines = new Map();
        this.activeAnimations = new Set();
        this.sounds = {};
    }

    async init() {
        if (this.state.isInitialized) return true;

        // Register GSAP plugins if available
        if (typeof gsap !== 'undefined') {
            if (typeof TextPlugin !== 'undefined') {
                try { gsap.registerPlugin(TextPlugin); } catch (e) { /* ignore */ }
            }
        }

        if (this.config.soundEnabled) {
            await this.initSounds();
        }

        this.injectAnimationStyles();

        this.state.isInitialized = true;
        return true;
    }

    async initSounds() {
        if (typeof Howl === 'undefined') {
            console.warn('Howler.js not loaded, sounds disabled');
            this.config.soundEnabled = false;
            return;
        }

        // Normalize baseUrl: trim trailing slashes and strip any '/assets' suffix
        let baseUrl = (this.config.baseUrl || '').toString().trim();
        baseUrl = baseUrl.replace(/\/+$/, ''); // remove trailing slash(es)
        // If baseUrl already contains '/assets', strip that part so we don't duplicate later
        const assetsIndex = baseUrl.search(/\/assets(\/|$)/);
        if (assetsIndex !== -1) {
            baseUrl = baseUrl.slice(0, assetsIndex);
        }
        // Helper to join URL segments without producing double slashes
        const urlJoin = (...parts) => parts
            .map((p, i) => {
                if (!p && p !== 0) return '';
                p = p.toString();
                if (i === 0) return p.replace(/\/+$/, '');      // trim end on first part
                return p.replace(/^\/+|\/+$/g, '');             // trim both ends on middle parts
            })
            .filter(Boolean)
            .join('/');

        const soundFiles = {
            start: ['start.mp3'],
            spin: ['tick.mp3'],
            reveal: ['reveal.mp3'],
            win: ['win.mp3'],
            fanfare: ['fanfare.mp3']
        };

        for (const [key, files] of Object.entries(soundFiles)) {
            try {
                // Build source list like: (baseUrl ? baseUrl + '/' : '') + 'assets/sounds/<file>'
                const sources = files.map(f => urlJoin(baseUrl, 'assets', 'sounds', f));
                this.sounds[key] = new Howl({
                    src: sources,
                    volume: key === 'spin' ? 0.3 : 0.7,
                    loop: key === 'spin',
                    onloaderror: (id, err) => {
                        console.warn(`Failed to load sound '${key}':`, err);
                        // keep null so playSound will ignore it
                        this.sounds[key] = null;
                    }
                });
            } catch (e) {
                console.error(`Error creating sound ${key}:`, e);
                this.sounds[key] = null;
            }
        }

        this.state.soundsLoaded = true;
    }

    // Single, idempotent style injector
    injectAnimationStyles() {
        // core animation styles (idempotent)
        if (!document.getElementById('animation-styles')) {
            const style = document.createElement('style');
            style.id = 'animation-styles';
            style.type = 'text/css';
            style.textContent = `
                @keyframes glowPulse {
                    0%, 100% { opacity: 0.5; transform: scale(1); }
                    50% { opacity: 1; transform: scale(1.1); }
                }
                @keyframes borderGlow {
                    0%, 100% { box-shadow: 0 0 5px currentColor, inset 0 0 5px currentColor; }
                    50% { box-shadow: 0 0 20px currentColor, inset 0 0 10px currentColor; }
                }
                @keyframes spin-smooth { from { transform: rotateY(0deg); } to { transform: rotateY(360deg); } }
                @keyframes spin-bounce {
                    0%,100% { transform: scale(1) rotateY(0deg); }
                    25% { transform: scale(1.05) rotateY(90deg); }
                    50% { transform: scale(1) rotateY(180deg); }
                    75% { transform: scale(1.05) rotateY(270deg); }
                }
                @keyframes spin-shake {
                    0%,100% { transform: translateX(0) rotateZ(0deg); }
                    25% { transform: translateX(-2px) rotateZ(-1deg); }
                    75% { transform: translateX(2px) rotateZ(1deg); }
                }
                .spinning.spin-smooth { animation: spin-smooth 2s linear infinite; }
                .spinning.spin-bounce { animation: spin-bounce 2s ease-in-out infinite; }
                .spinning.spin-shake { animation: spin-shake 0.1s linear infinite; }
                .box-glow { animation: glowPulse 3s ease-in-out infinite; }
                .winner-glow { animation: borderGlow 2s ease-in-out infinite; }
                /* small utility styles */
                .lottery-box { transition: transform 0.4s ease, opacity 0.4s ease; }
                .lottery-box.reveal { transform: scale(1.05); opacity: 1; }
            `;
            document.head.appendChild(style);
        }
    }

    animateTitle(element, text, options = {}) {
        if (typeof gsap === 'undefined') return null;
        const timeline = gsap.timeline();

        const chars = text.split('');
        element.innerHTML = chars.map(char =>
            `<span class="title-char" style="display:inline-block">${char}</span>`
        ).join('');

        const charElements = element.querySelectorAll('.title-char');

        timeline
            .from(charElements, {
                y: -100,
                opacity: 0,
                rotation: gsap.utils.random(-30, 30, 1),
                stagger: 0.05,
                duration: 0.8,
                ease: "back.out(1.7)"
            })
            .to(charElements, {
                color: () => gsap.utils.random(['#3b82f6', '#8b5cf6', '#ec4899']),
                stagger: 0.02,
                duration: 0.3,
                repeat: -1,
                yoyo: true,
                ease: "power2.inOut"
            }, "+=0.5");

        this.timelines.set('title', timeline);
        return timeline;
    }

    countdown(duration = 3, onComplete) {
        return new Promise((resolve) => {
            if (typeof gsap === 'undefined') {
                // fallback simple countdown
                let c = duration;
                const overlay = document.createElement('div');
                overlay.className = 'countdown-overlay';
                overlay.style.cssText = `position:fixed;inset:0;background:rgba(0,0,0,0.8);display:flex;align-items:center;justify-content:center;z-index:99999;`;
                const counter = document.createElement('div');
                counter.style.cssText = `font-size:8rem;color:#fff;font-weight:900;`;
                counter.textContent = c;
                overlay.appendChild(counter);
                document.body.appendChild(overlay);
                const interval = setInterval(() => {
                    c--;
                    if (c <= 0) {
                        clearInterval(interval);
                        overlay.remove();
                        if (onComplete) onComplete();
                        resolve();
                    } else {
                        counter.textContent = c;
                    }
                }, 1000);
                this.playSound('start');
                return;
            }

            const overlay = document.createElement('div');
            overlay.className = 'countdown-overlay';
            overlay.style.cssText = `position: fixed; inset: 0; background: rgba(0, 0, 0, 0.8); display:flex;align-items:center;justify-content:center; z-index:99999;`;
            const counter = document.createElement('div');
            counter.className = 'countdown-number';
            counter.style.cssText = `font-size:15rem; font-weight:900; color:#fff; font-family: 'Orbitron', monospace;`;
            overlay.appendChild(counter);
            document.body.appendChild(overlay);

            let count = duration;
            counter.textContent = count;

            const timeline = gsap.timeline({
                onComplete: () => {
                    overlay.remove();
                    if (onComplete) onComplete();
                    resolve();
                }
            });

            for (let i = 0; i < duration; i++) {
                timeline
                    .to(counter, {
                        scale: 0,
                        opacity: 0,
                        duration: 0.4,
                        ease: "power2.in",
                        onComplete: () => {
                            count--;
                            if (count > 0) {
                                counter.textContent = count;
                                gsap.set(counter, { scale: 1.5, opacity: 0 });
                            }
                        }
                    })
                    .to(counter, {
                        scale: 1,
                        opacity: 1,
                        duration: 0.4,
                        ease: "back.out(1.7)"
                    });
            }

            timeline.to(overlay, { opacity: 0, duration: 0.3, ease: "power2.out" });
            this.playSound('start');
            this.timelines.set('countdown', timeline);
        });
    }

    startLotteryAnimation(boxes, options = {}) {
        if (typeof gsap === 'undefined') return null;
        const timeline = gsap.timeline();
        this.playSound('start');

        timeline
            .to(boxes, {
                scale: 0.9,
                duration: 0.3,
                stagger: 0.02,
                ease: "power2.in"
            })
            .to(boxes, {
                scale: 1.05,
                duration: 0.5,
                stagger: 0.02,
                ease: "back.out(1.7)"
            })
            .to(boxes, {
                scale: 1,
                duration: 0.3,
                ease: "power2.out"
            });

        if (this.sounds.spin && typeof this.sounds.spin.play === 'function') {
            try { this.sounds.spin.play(); } catch (e) { /* ignore */ }
        }

        this.timelines.set('lottery-start', timeline);
        return timeline;
    }

    revealWinnerAnimation(box, winnerData, options = {}) {
        if (typeof gsap === 'undefined') return null;
        const type = options.type || 'scale';
        const duration = (options.duration || 0.6);
        const timeline = gsap.timeline();

        if (this.sounds.spin && typeof this.sounds.spin.stop === 'function') {
            try { this.sounds.spin.stop(); } catch (e) { /* ignore */ }
        }

        this.playSound('reveal');

        switch (type) {
            case 'scale':
                timeline
                    .set(box, { transformOrigin: "center center" })
                    .from(box, { scale: 0, rotation: 180, duration, ease: "back.out(1.7)" })
                    .to(box, { scale: 1.1, duration: 0.2, yoyo: true, repeat: 1, ease: "power2.inOut" });
                break;
            case 'flip':
                timeline
                    .set(box, { transformOrigin: "center center", transformStyle: "preserve-3d" })
                    .from(box, { rotationY: 180, duration, ease: "power3.out" });
                break;
            case 'explosion':
                this.createParticleExplosion(box);
                timeline
                    .from(box, { scale: 0, rotation: 720, duration: duration * 1.5, ease: "expo.out" })
                    .to(box, { scale: 1.2, duration: 0.2 })
                    .to(box, { scale: 1, duration: 0.3, ease: "elastic.out(1, 0.3)" });
                break;
            case 'spiral':
                timeline
                    .from(box, {
                        scale: 0,
                        rotation: 1080,
                        x: gsap.utils.random(-200, 200),
                        y: gsap.utils.random(-200, 200),
                        duration: duration * 1.5,
                        ease: "expo.out"
                    });
                break;
            default:
                timeline.from(box, { opacity: 0, duration });
        }

        this.addGlowEffect(box);

        if (options.confetti) this.triggerConfetti(box);

        this.activeAnimations.add(timeline);
        timeline.eventCallback("onComplete", () => {
            this.activeAnimations.delete(timeline);
        });

        return timeline;
    }

    createParticleExplosion(centerElement) {
        const rect = centerElement.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const particleCount = 30;
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'explosion-particle';
            particle.style.cssText = `
                position: fixed;
                width: 10px; height: 10px;
                background: ${['#3b82f6', '#8b5cf6', '#ec4899', '#10b981'][Math.floor(Math.random()*4)]};
                border-radius: 50%;
                left: ${centerX}px;
                top: ${centerY}px;
                pointer-events: none;
                z-index: 9999;
            `;
            document.body.appendChild(particle);
            if (typeof gsap !== 'undefined') {
                gsap.to(particle, {
                    x: gsap.utils.random(-300, 300),
                    y: gsap.utils.random(-300, 300),
                    scale: gsap.utils.random(0.5, 2),
                    opacity: 0,
                    duration: gsap.utils.random(0.8, 1.5),
                    ease: "power2.out",
                    onComplete: () => particle.remove()
                });
            } else {
                // fallback removal
                setTimeout(() => particle.remove(), 1200);
            }
        }
    }

    addGlowEffect(element) {
        try {
            element.classList.add('winner-glow');
            if (typeof gsap !== 'undefined') {
                gsap.to(element, {
                    boxShadow: "0 0 40px rgba(59, 130, 246, 0.8)",
                    duration: 0.5,
                    yoyo: true,
                    repeat: 3,
                    ease: "power2.inOut",
                    onComplete: () => element.classList.remove('winner-glow')
                });
            } else {
                setTimeout(() => element.classList.remove('winner-glow'), 1500);
            }
        } catch (e) { /* ignore */ }
    }

    triggerConfetti(element) {
        if (typeof confetti === 'undefined') return;
        const rect = element.getBoundingClientRect();
        const x = (rect.left + rect.width / 2) / window.innerWidth;
        const y = (rect.top + rect.height / 2) / window.innerHeight;

        confetti({
            particleCount: 100,
            spread: 70,
            origin: { x, y },
            colors: ['#3b82f6', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b'],
            ticks: 300
        });
    }

    celebration(winners = []) {
        if (typeof gsap === 'undefined') return null;
        const timeline = gsap.timeline();
        this.playSound('fanfare');

        timeline.to(winners, {
            scale: 1.1,
            stagger: 0.1,
            duration: 0.5,
            ease: "back.out(1.7)"
        });

        let confettiInterval = setInterval(() => {
            if (typeof confetti !== 'undefined') {
                confetti({
                    particleCount: 50,
                    angle: gsap.utils.random(60, 120),
                    spread: gsap.utils.random(40, 80),
                    origin: {
                        x: gsap.utils.random(0.2, 0.8),
                        y: gsap.utils.random(0.3, 0.7)
                    }
                });
            }
        }, 500);

        setTimeout(() => clearInterval(confettiInterval), 5000);

        if (this.config.fireworks) {
            this.createFireworks();
        }

        return timeline;
    }

    createFireworks() {
        const duration = 5000;
        const animationEnd = Date.now() + duration;
        const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#10b981'];

        const frame = () => {
            if (Date.now() > animationEnd) return;
            if (typeof confetti !== 'undefined') {
                confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0, y: 0.7 }, colors });
                confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1, y: 0.7 }, colors });
            }
            requestAnimationFrame(frame);
        };

        frame();
    }

    animateBackground(element) {
        if (typeof gsap === 'undefined') return;
        gsap.to(element, {
            backgroundImage: () => {
                const colors = [
                    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                    'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                    'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
                ];
                return colors[Math.floor(Math.random() * colors.length)];
            },
            duration: 5,
            repeat: -1,
            ease: "none"
        });
    }

    playSound(soundName) {
        if (!this.config.soundEnabled) return;
        const s = this.sounds[soundName];
        if (!s) return;
        try {
            if (typeof s.play === 'function') {
                s.play();
            }
        } catch (e) {
            console.warn('Error playing sound:', soundName, e);
        }
    }

    stopAllSounds() {
        Object.values(this.sounds).forEach(sound => {
            if (sound && typeof sound.stop === 'function') {
                try { sound.stop(); } catch (e) { /* ignore */ }
            }
        });
    }

    pauseAll() {
        if (typeof gsap !== 'undefined' && gsap.globalTimeline) gsap.globalTimeline.pause();
        this.stopAllSounds();
    }

    resumeAll() {
        if (typeof gsap !== 'undefined' && gsap.globalTimeline) gsap.globalTimeline.resume();
    }

    killAll() {
        this.timelines.forEach(t => { try { t.kill(); } catch(e){} });
        this.timelines.clear();
        this.activeAnimations.forEach(a => { try { a.kill(); } catch(e){} });
        this.activeAnimations.clear();
        if (typeof gsap !== 'undefined') gsap.killTweensOf("*");
        this.stopAllSounds();
    }

    setSoundEnabled(enabled) {
        this.config.soundEnabled = enabled;
        if (!enabled) this.stopAllSounds();
    }

    destroy() {
        this.killAll();
        this.sounds = {};
    }
}

window.AnimationManager = AnimationManager;