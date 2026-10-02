/**
 * public/assets/js/modules/renderer.js
 * Grid Renderer Module - perbaikan
 */

class GridRenderer {
    constructor(config = {}) {
        this.config = {
            container: config.container || '#winnerGrid',
            layout: config.layout || {},
            styling: config.styling || {},
            typography: config.typography || {},
            animation: config.animation || {},
            ...config
        };

        this.container = null;
        this.boxes = [];
        this.initialized = false;
    }

    init() {
        this.container = document.querySelector(this.config.container);
        if (!this.container) {
            console.error('Grid container not found:', this.config.container);
            return false;
        }

        this.applyContainerStyles();
        this.initialized = true;
        return true;
    }

    applyContainerStyles() {
        const layout = this.config.layout;
        Object.assign(this.container.style, {
            display: 'grid',
            gridTemplateColumns: `repeat(${layout.gridCols || 3}, 1fr)`,
            gap: `${layout.gridGap || 1}rem`,
            maxWidth: `${layout.maxWidth || 1400}px`,
            width: '100%',
            margin: '0 auto',
            justifyItems: layout.alignment || 'center',
            alignItems: 'center',
            position: 'relative',
            zIndex: '10'
        });
    }

    renderGrid(boxCount, options = {}) {
        if (!this.initialized) {
            console.error('Renderer not initialized');
            return;
        }

        this.clearGrid();

        const gridData = this.calculateGrid(boxCount);

        gridData.positions.forEach((pos) => {
            const boxObj = this.createBox(pos, options);
            this.boxes.push(boxObj);
            this.container.appendChild(boxObj.element);
        });

        if (options.animate) {
            this.animateBoxesIn();
        }

        return this.boxes;
    }

    calculateGrid(boxCount) {
        const cols = this.config.layout.gridCols || 3;
        const autoFill = this.config.layout.autoFillDummy !== false;
        const rows = Math.ceil(boxCount / cols);
        const totalWithDummy = autoFill ? rows * cols : boxCount;
        const dummyCount = totalWithDummy - boxCount;

        const positions = [];

        for (let i = 0; i < boxCount; i++) {
            positions.push({
                index: i + 1,
                row: Math.floor(i / cols),
                col: i % cols,
                isDummy: false,
                isLastRow: Math.floor(i / cols) === rows - 1
            });
        }

        if (autoFill && dummyCount > 0) {
            for (let j = 0; j < dummyCount; j++) {
                const index = boxCount + j;
                positions.push({
                    index: index + 1,
                    row: Math.floor(index / cols),
                    col: index % cols,
                    isDummy: true,
                    isLastRow: true
                });
            }
        }

        return { cols, rows, boxCount, totalWithDummy, dummyCount, positions };
    }

    createBox(position, options = {}) {
        const box = document.createElement('div');
        box.className = 'winner-box';
        box.id = `box-${position.index}`;
        box.dataset.index = position.index;
        box.dataset.row = position.row;
        box.dataset.col = position.col;

        if (position.isDummy) {
            box.classList.add('dummy-box');
            box.style.opacity = '0.2';
            box.style.pointerEvents = 'none';
        }

        this.applyBoxStyles(box);

        const number = this.createNumberElement(position.index);
        const slot = this.createSlotElement(position);

        box.appendChild(number);
        box.appendChild(slot);

        if (this.config.styling && this.config.styling.glowEffect) {
            const glow = this.createGlowElement();
            box.appendChild(glow);
        }

        return {
            element: box,
            number,
            slot,
            position,
            isDummy: position.isDummy,
            isSpinning: false,
            isRevealed: false,
            spinInterval: null
        };
    }

    applyBoxStyles(box) {
        const styling = this.config.styling || {};
        const bgColor = styling.boxBgColor || '#ffffff';
        const opacity = Number(styling.boxOpacity || 100) / 100;
        const bgRgba = this.hexToRgba(bgColor, opacity) || bgColor;

        Object.assign(box.style, {
            width: `${this.config.layout.boxWidth || 420}px`,
            height: `${this.config.layout.boxHeight || 140}px`,
            background: bgRgba,
            border: `${styling.borderWidth || 2}px solid ${styling.borderColor || '#3b82f6'}`,
            borderRadius: `${styling.borderRadius || 16}px`,
            backdropFilter: `blur(${styling.backdropBlur || 12}px)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            overflow: 'hidden'
        });

        this.applyBoxShadow(box, styling.boxShadow || 2);
    }

    createNumberElement(index) {
        const number = document.createElement('div');
        number.className = 'box-number';
        number.textContent = index;

        const numBg = this.config.typography.numberBgColor || '#3b82f6';
        const darker = this.darkenColor(numBg, 15) || numBg;

        Object.assign(number.style, {
            position: 'absolute',
            top: '-2px',
            left: '-2px',
            background: `linear-gradient(135deg, ${numBg}, ${darker})`,
            color: this.config.typography.numberColor || '#ffffff',
            padding: '0.5rem 0.75rem',
            borderRadius: '0 0 1.25rem 0',
            fontWeight: '800',
            fontSize: '0.9rem',
            zIndex: '2',
            fontFamily: "'Inter', sans-serif"
        });

        return number;
    }

    createSlotElement(position) {
        const slot = document.createElement('div');
        slot.className = 'slot-text placeholder';
        slot.id = `slot-${position.index}`;
        slot.textContent = position.isDummy ? '---' : '.....';

        const typography = this.config.typography || {};

        Object.assign(slot.style, {
            fontFamily: `'${typography.slotFont || 'Orbitron'}', monospace`,
            fontSize: `${typography.slotSize || 28}px`,
            fontWeight: typography.slotWeight || '600',
            color: typography.placeholderColor || '#94a3b8',
            textAlign: 'center',
            transition: 'all 0.3s ease',
            letterSpacing: '0.05em',
            textTransform: 'uppercase'
        });

        return slot;
    }

    createGlowElement() {
        const glow = document.createElement('div');
        glow.className = 'box-glow';

        const glowColor = this.config.styling.glowColor || '#3b82f6';
        const glowIntensity = Number(this.config.styling.glowIntensity || 50);

        Object.assign(glow.style, {
            position: 'absolute',
            inset: '-2px',
            background: `linear-gradient(45deg, ${glowColor}, transparent, ${glowColor})`,
            opacity: Math.max(0, Math.min(1, glowIntensity / 100)),
            filter: 'blur(10px)',
            zIndex: '-1',
            animation: 'glowPulse 3s ease-in-out infinite'
        });

        return glow;
    }

    startSpinning(boxIndex, candidates = []) {
        const box = this.getBox(boxIndex);
        if (!box || box.isDummy) return;

        box.isSpinning = true;
        box.element.classList.add('spinning');

        const animationType = this.config.animation.spinType || 'smooth';
        const speed = Number(this.config.animation.spinSpeed || 100);

        box.element.classList.add(`spin-${animationType}`);

        if (candidates && candidates.length > 0) {
            box.spinInterval = setInterval(() => {
                const randomCandidate = candidates[Math.floor(Math.random() * candidates.length)];
                box.slot.textContent = (randomCandidate && (randomCandidate.display || randomCandidate.token || randomCandidate.nama)) || randomCandidate || '.....';
                if (Math.random() > 0.8) this.flashBox(box);
            }, Math.max(20, speed));
        }

        if (typeof gsap !== 'undefined') {
            gsap.to(box.element, {
                scale: 1.02,
                duration: 0.5,
                repeat: -1,
                yoyo: true,
                ease: "power2.inOut"
            });
        }
    }

    revealWinner(boxIndex, winner, options = {}) {
        const box = this.getBox(boxIndex);
        if (!box || box.isDummy) return;

        if (box.spinInterval) {
            clearInterval(box.spinInterval);
            box.spinInterval = null;
        }

        box.isSpinning = false;
        box.isRevealed = true;
        box.element.classList.remove('spinning', `spin-${this.config.animation.spinType}`);
        box.element.classList.add('revealed');

        box.slot.textContent = (winner && (winner.display || winner.token || winner.nama)) || winner || '—';
        box.slot.classList.remove('placeholder');
        box.slot.classList.add('winner');

        box.slot.style.color = this.config.typography.winnerColor || '#3b82f6';

        const revealType = options.revealType || this.config.animation.revealType || 'scale';
        this.applyRevealAnimation(box, revealType, options);

        return box;
    }

    applyRevealAnimation(box, type, options = {}) {
        if (typeof gsap === 'undefined') {
            // simple fallback
            box.element.style.transform = 'scale(1)';
            box.element.style.opacity = '1';
            return;
        }

        const duration = (options.duration || this.config.animation.revealDuration || 600) / 1000;
        const easing = options.easing || this.config.animation.revealEasing || 'back.out(1.7)';

        gsap.killTweensOf(box.element);

        switch (type) {
            case 'scale':
                gsap.fromTo(box.element, { scale: 0, opacity: 0 }, { scale: 1.05, opacity: 1, duration, ease: easing, onComplete: () => gsap.to(box.element, { scale: 1, duration: 0.3 }) });
                break;
            case 'flip':
                gsap.fromTo(box.element, { rotationY: 90, opacity: 0 }, { rotationY: 0, opacity: 1, duration, ease: easing });
                break;
            case 'slide':
                gsap.fromTo(box.element, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration, ease: easing });
                break;
            case 'explosion':
                gsap.fromTo(box.element, { scale: 0, rotation: 180 }, { scale: 1.1, rotation: 0, duration, ease: easing, onComplete: () => gsap.to(box.element, { scale: 1, duration: 0.3 }) });
                break;
            case 'spiral':
                gsap.fromTo(box.element, { scale: 0, rotation: 720 }, { scale: 1, rotation: 0, duration: duration * 1.5, ease: easing });
                break;
            default:
                gsap.fromTo(box.element, { opacity: 0 }, { opacity: 1, duration, ease: easing });
        }

        if (this.config.styling && this.config.styling.glowEffect) {
            this.animateGlow(box);
        }

        this.applyBoxShadow(box.element, (this.config.styling.boxShadow || 2) + 1);
    }

    animateGlow(box) {
        const glowEl = box.element.querySelector('.box-glow');
        if (!glowEl) return;
        if (typeof gsap === 'undefined') {
            glowEl.style.opacity = '0.7';
            setTimeout(() => { glowEl.style.opacity = '0.5'; }, 1000);
            return;
        }
        gsap.to(glowEl, { opacity: 1, scale: 1.2, duration: 0.5, repeat: 3, yoyo: true, onComplete: () => gsap.to(glowEl, { opacity: 0.5, scale: 1, duration: 0.3 }) });
    }

    flashBox(box) {
        const original = box.element.style.borderColor || '';
        box.element.style.borderColor = this.config.styling.glowColor || '#3b82f6';
        setTimeout(() => { box.element.style.borderColor = original; }, 120);
    }

    animateBoxesIn() {
        if (typeof gsap === 'undefined') return;
        const staggerMs = Number(this.config.animation.staggerDelay || 50);
        gsap.fromTo('.winner-box:not(.dummy-box)', { scale: 0, opacity: 0 }, {
            scale: 1, opacity: 1,
            duration: 0.5,
            stagger: (staggerMs / 1000),
            ease: 'back.out(1.2)'
        });
    }

    resetGrid() {
        this.boxes.forEach(box => {
            if (box.spinInterval) clearInterval(box.spinInterval);
            box.isSpinning = false;
            box.isRevealed = false;
            box.element.classList.remove('spinning', 'revealed');
            box.slot.classList.add('placeholder');
            box.slot.classList.remove('winner');
            box.slot.textContent = box.isDummy ? '---' : '.....';
            box.slot.style.color = this.config.typography.placeholderColor || '#94a3b8';

            if (typeof gsap !== 'undefined') {
                gsap.killTweensOf(box.element);
                gsap.set(box.element, { scale: 1, opacity: box.isDummy ? 0.2 : 1 });
            } else {
                box.element.style.transform = 'scale(1)';
                box.element.style.opacity = box.isDummy ? '0.2' : '1';
            }
        });
    }

    clearGrid() {
        this.boxes.forEach(box => { if (box.spinInterval) clearInterval(box.spinInterval); });
        this.boxes = [];
        if (this.container) this.container.innerHTML = '';
    }

    applyBoxShadow(element, level) {
        const shadows = [
            'none',
            '0 4px 6px rgba(0,0,0,0.1)',
            '0 10px 15px rgba(0,0,0,0.15)',
            '0 20px 25px rgba(0,0,0,0.2)',
            '0 25px 35px rgba(0,0,0,0.25)',
            '0 30px 40px rgba(0,0,0,0.3)'
        ];
        element.style.boxShadow = shadows[Math.min(Math.max(0, level || 0), shadows.length - 1)];
    }

    hexToRgba(hex, alpha = 1) {
        if (!hex || typeof hex !== 'string') return null;
        const h = hex.replace('#', '');
        if (![3,6].includes(h.length)) return null;
        const expand = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
        const r = parseInt(expand.slice(0,2), 16);
        const g = parseInt(expand.slice(2,4), 16);
        const b = parseInt(expand.slice(4,6), 16);
        return `rgba(${r}, ${g}, ${b}, ${Number(alpha)})`;
    }

    darkenColor(hex, percent = 10) {
        if (!hex || typeof hex !== 'string') return hex;
        const h = hex.replace('#', '');
        if (![3,6].includes(h.length)) return hex;
        const expand = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
        const r = Math.max(0, parseInt(expand.slice(0,2),16) - Math.round(2.55 * percent));
        const g = Math.max(0, parseInt(expand.slice(2,4),16) - Math.round(2.55 * percent));
        const b = Math.max(0, parseInt(expand.slice(4,6),16) - Math.round(2.55 * percent));
        const toHex = (v) => v.toString(16).padStart(2, '0');
        return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    }

    updateConfig(newConfig) {
        this.config = { ...this.config, ...newConfig };
        if (this.initialized) this.applyContainerStyles();
    }

    getBox(index) {
        return this.boxes[index - 1] || null;
    }

    getRealBoxes() {
        return this.boxes.filter(box => !box.isDummy);
    }
}

window.GridRenderer = GridRenderer;
