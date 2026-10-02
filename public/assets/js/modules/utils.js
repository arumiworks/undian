/**
 * public/assets/js/modules/utils.js
 * Utility Functions Module - perbaikan minor
 */

const LotteryUtils = (function() {
    'use strict';

    const Storage = {
        save(key, value) {
            try {
                const data = typeof value === 'object' ? JSON.stringify(value) : value;
                localStorage.setItem(key, data);
                return true;
            } catch (e) {
                console.error('Storage save error:', e);
                return false;
            }
        },
        load(key, defaultValue = null) {
            try {
                const data = localStorage.getItem(key);
                if (!data) return defaultValue;
                try { return JSON.parse(data); } catch { return data; }
            } catch (e) { console.error('Storage load error:', e); return defaultValue; }
        },
        remove(key) {
            try { localStorage.removeItem(key); return true; } catch (e) { console.error('Storage remove error:', e); return false; }
        },
        clearAll() {
            const keys = Object.keys(localStorage).filter(key => key.startsWith('lottery_') || key.startsWith('undian_'));
            keys.forEach(k => localStorage.removeItem(k));
        }
    };

    const DOM = {
        createElement(tag, attributes = {}, content = '') {
            const element = document.createElement(tag);
            Object.entries(attributes).forEach(([key, value]) => {
                if (key === 'className') element.className = value;
                else if (key === 'style' && typeof value === 'object') Object.assign(element.style, value);
                else if (/^data[A-Z0-9]/.test(key)) {
                    const dataKey = key.replace(/^data/, '').replace(/^[A-Z]/, s => s.toLowerCase());
                    element.dataset[dataKey] = value;
                } else element.setAttribute(key, value);
            });

            if (content) {
                if (typeof content === 'string') element.innerHTML = content;
                else if (content instanceof HTMLElement) element.appendChild(content);
                else if (Array.isArray(content)) content.forEach(child => { if (child instanceof HTMLElement) element.appendChild(child); });
            }
            return element;
        },
        $(selector, parent = document) { return parent.querySelector(selector); },
        $$(selector, parent = document) { return Array.from(parent.querySelectorAll(selector)); },
        on(element, events, handler, options = {}) {
            if (typeof events === 'string') events = [events];
            events.forEach(event => element.addEventListener(event, handler, options));
        },
        off(element, events, handler, options = {}) {
            if (typeof events === 'string') events = [events];
            events.forEach(event => element.removeEventListener(event, handler, options));
        },
        show(element, display = 'block') {
            if (typeof element === 'string') element = this.$(element);
            if (element) element.style.display = display;
        },
        hide(element) {
            if (typeof element === 'string') element = this.$(element);
            if (element) element.style.display = 'none';
        },
        toggle(element, display = 'block') {
            if (typeof element === 'string') element = this.$(element);
            if (!element) return;
            element.style.display = (element.style.display === 'none' || getComputedStyle(element).display === 'none') ? display : 'none';
        },
        showLoading(message = 'Loading...') {
            this.hideLoading();
            const overlay = this.createElement('div', {
                id: 'loadingOverlay',
                className: 'loading-overlay',
                style: {
                    position: 'fixed',
                    inset: '0',
                    background: 'rgba(0, 0, 0, 0.8)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: '99999'
                }
            }, `
                <div class="loading-content" style="text-align: center;">
                    <div class="spinner" style="
                        width: 60px;
                        height: 60px;
                        border: 4px solid rgba(255,255,255,0.3);
                        border-top-color: #3b82f6;
                        border-radius: 50%;
                        animation: spin 1s linear infinite;
                        margin: 0 auto 1rem;
                    "></div>
                    <p style="color: white; font-size: 1.1rem;">${message}</p>
                </div>
            `);
            document.body.appendChild(overlay);
            return overlay;
        },
        hideLoading() {
            const overlay = this.$('#loadingOverlay');
            if (overlay) overlay.remove();
        }
    };

    const Animation = {
        fadeIn(element, duration = 300, callback) {
            if (typeof element === 'string') element = DOM.$(element);
            if (!element) return;
            element.style.opacity = '0';
            element.style.display = 'block';
            const start = performance.now();
            const animate = (now) => {
                const elapsed = now - start;
                const progress = Math.min(elapsed / duration, 1);
                element.style.opacity = String(progress);
                if (progress < 1) requestAnimationFrame(animate);
                else if (callback) callback();
            };
            requestAnimationFrame(animate);
        },
        fadeOut(element, duration = 300, callback) {
            if (typeof element === 'string') element = DOM.$(element);
            if (!element) return;
            const start = performance.now();
            const initialOpacity = parseFloat(getComputedStyle(element).opacity) || 1;
            const animate = (now) => {
                const elapsed = now - start;
                const progress = Math.min(elapsed / duration, 1);
                element.style.opacity = String(initialOpacity * (1 - progress));
                if (progress < 1) requestAnimationFrame(animate);
                else { element.style.display = 'none'; if (callback) callback(); }
            };
            requestAnimationFrame(animate);
        },
        shake(element, duration = 500, intensity = 10) {
            if (typeof element === 'string') element = DOM.$(element);
            if (!element) return;
            const originalTransform = element.style.transform || '';
            const start = performance.now();
            const animate = (now) => {
                const elapsed = now - start;
                const progress = Math.min(elapsed / duration, 1);
                if (progress < 1) {
                    const x = (Math.random() - 0.5) * intensity * (1 - progress);
                    const y = (Math.random() - 0.5) * intensity * (1 - progress);
                    element.style.transform = `${originalTransform} translate(${x}px, ${y}px)`;
                    requestAnimationFrame(animate);
                } else {
                    element.style.transform = originalTransform;
                }
            };
            requestAnimationFrame(animate);
        }
    };

    const Color = {
        hexToRgb(hex) {
            if (!hex) return null;
            const h = hex.replace('#','');
            const expand = h.length === 3 ? h.split('').map(c => c+c).join('') : h;
            if (expand.length !== 6) return null;
            return {
                r: parseInt(expand.slice(0,2), 16),
                g: parseInt(expand.slice(2,4), 16),
                b: parseInt(expand.slice(4,6), 16)
            };
        },
        hexToRgba(hex, alpha = 1) {
            const rgb = this.hexToRgb(hex);
            return rgb ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${Number(alpha)})` : null;
        },
        rgbToHex(r, g, b) {
            return '#' + [r,g,b].map(x => x.toString(16).padStart(2,'0')).join('');
        },
        lighten(color, percent = 10) {
            const rgb = this.hexToRgb(color);
            if (!rgb) return color;
            const amount = Math.round(2.55 * percent);
            const r = Math.min(255, rgb.r + amount);
            const g = Math.min(255, rgb.g + amount);
            const b = Math.min(255, rgb.b + amount);
            return this.rgbToHex(r,g,b);
        },
        darken(color, percent = 10) {
            const rgb = this.hexToRgb(color);
            if (!rgb) return color;
            const amount = Math.round(2.55 * percent);
            const r = Math.max(0, rgb.r - amount);
            const g = Math.max(0, rgb.g - amount);
            const b = Math.max(0, rgb.b - amount);
            return this.rgbToHex(r,g,b);
        },
        random() {
            return '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
        },
        gradient(colors, angle = 135) {
            return `linear-gradient(${angle}deg, ${colors.join(', ')})`;
        }
    };

    const Numbers = {
        format(number, locale = 'id-ID') {
            return new Intl.NumberFormat(locale).format(number);
        },
        randomInt(min, max) {
            return Math.floor(Math.random() * (max - min + 1)) + min;
        },
        randomFloat(min, max, decimals = 2) {
            const num = Math.random() * (max - min) + min;
            return parseFloat(num.toFixed(decimals));
        },
        clamp(num, min, max) {
            return Math.min(Math.max(num, min), max);
        },
        lerp(start, end, progress) {
            return start + (end - start) * progress;
        },
        map(value, inMin, inMax, outMin, outMax) {
            if (inMax === inMin) return outMin;
            return (value - inMin) * (outMax - outMin) / (inMax - inMin) + outMin;
        }
    };

    const Arrays = {
        shuffle(array) {
            const arr = [...array];
            for (let i = arr.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [arr[i], arr[j]] = [arr[j], arr[i]];
            }
            return arr;
        },
        random(array) { return array[Math.floor(Math.random() * array.length)]; },
        randomMultiple(array, count) { return this.shuffle(array).slice(0, count); },
        unique(array) { return [...new Set(array)]; },
        chunk(array, size) {
            const chunks = [];
            for (let i = 0; i < array.length; i += size) chunks.push(array.slice(i, i + size));
            return chunks;
        },
        flatten(array) { return array.reduce((flat, item) => flat.concat(Array.isArray(item) ? this.flatten(item) : item), []); }
    };

    const Time = {
        sleep(ms) { return new Promise(res => setTimeout(res, ms)); },
        debounce(func, wait) {
            let timeout;
            return function(...args) {
                const later = () => { clearTimeout(timeout); func(...args); };
                clearTimeout(timeout);
                timeout = setTimeout(later, wait);
            };
        },
        throttle(func, limit) {
            let inThrottle;
            return function(...args) {
                if (!inThrottle) {
                    func.apply(this, args);
                    inThrottle = true;
                    setTimeout(() => inThrottle = false, limit);
                }
            };
        },
        formatDate(date, format = 'DD/MM/YYYY HH:mm') {
            const d = date instanceof Date ? date : new Date(date);
            const formats = {
                'DD': d.getDate().toString().padStart(2,'0'),
                'MM': (d.getMonth() + 1).toString().padStart(2,'0'),
                'YYYY': d.getFullYear(),
                'HH': d.getHours().toString().padStart(2,'0'),
                'mm': d.getMinutes().toString().padStart(2,'0'),
                'ss': d.getSeconds().toString().padStart(2,'0')
            };
            let result = format;
            Object.entries(formats).forEach(([k,v]) => result = result.replace(k, v));
            return result;
        },
        timeAgo(date) {
            const seconds = Math.floor((new Date() - new Date(date)) / 1000);
            const intervals = { tahun:31536000, bulan:2592000, minggu:604800, hari:86400, jam:3600, menit:60, detik:1 };
            for (const [unit, sec] of Object.entries(intervals)) {
                const interval = Math.floor(seconds / sec);
                if (interval >= 1) return `${interval} ${unit} yang lalu`;
            }
            return 'Baru saja';
        }
    };

    const Validation = {
        isEmail(email) {
            const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return re.test(email);
        },
        isPhone(phone) {
            if (!phone) return false;
            const cleaned = phone.replace(/\s/g, '');
            const re = /^(\+62|62|0)[0-9]{9,12}$/;
            return re.test(cleaned);
        },
        isEmpty(str) { return !str || str.trim().length === 0; },
        isNumber(value) { return !isNaN(value) && isFinite(value); },
        inRange(value, min, max) { return value >= min && value <= max; }
    };

    const Browser = {
        canFullscreen() {
            return !!(document.fullscreenEnabled || document.webkitFullscreenEnabled || document.mozFullScreenEnabled || document.msFullscreenEnabled);
        },
        enterFullscreen(element = document.documentElement) {
            if (element.requestFullscreen) element.requestFullscreen();
            else if (element.webkitRequestFullscreen) element.webkitRequestFullscreen();
            else if (element.mozRequestFullScreen) element.mozRequestFullScreen();
            else if (element.msRequestFullscreen) element.msRequestFullscreen();
        },
        exitFullscreen() {
            if (document.exitFullscreen) document.exitFullscreen();
            else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
            else if (document.mozCancelFullScreen) document.mozCancelFullScreen();
            else if (document.msExitFullscreen) document.msExitFullscreen();
        },
        toggleFullscreen(element) { if (!this.isFullscreen()) this.enterFullscreen(element); else this.exitFullscreen(); },
        isFullscreen() {
            return !!(document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement);
        },
        async copyToClipboard(text) {
            try {
                await navigator.clipboard.writeText(text);
                return true;
            } catch (err) {
                const textarea = DOM.createElement('textarea', { style: { position: 'fixed', left: '-999999px' }});
                textarea.value = text;
                document.body.appendChild(textarea);
                textarea.select();
                const result = document.execCommand('copy');
                textarea.remove();
                return result;
            }
        },
        getInfo() {
            const ua = navigator.userAgent;
            let browser = 'Unknown';
            if (ua.indexOf('Chrome') > -1) browser = 'Chrome';
            else if (ua.indexOf('Safari') > -1) browser = 'Safari';
            else if (ua.indexOf('Firefox') > -1) browser = 'Firefox';
            else if (ua.indexOf('MSIE') > -1 || ua.indexOf('Trident') > -1) browser = 'IE';
            else if (ua.indexOf('Edge') > -1) browser = 'Edge';
            return {
                browser, userAgent: ua, platform: navigator.platform, language: navigator.language,
                onLine: navigator.onLine, screenWidth: screen.width, screenHeight: screen.height
            };
        }
    };

    return { Storage, DOM, Animation, Color, Numbers, Arrays, Time, Validation, Browser };
})();

window.LotteryUtils = LotteryUtils;
