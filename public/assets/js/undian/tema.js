/*!
 * UndianTema — palet tema layar undian & pembacaan konfigurasi preset.
 * Dipakai oleh layar undian (scene3d.js / layar.js) dan halaman persiapan.
 */
(function (global) {
    'use strict';

    const TEMA = {
        galaxy: {
            nama: 'Galaksi Ungu',
            bg: ['#0b1026', '#2a1052', '#05060f'],
            accent: '#8b5cf6', accent2: '#22d3ee', gold: '#fbbf24',
            card: ['#ffffff', '#e0e7ff'], cardText: '#312e81',
            winner: ['#fff7cc', '#fbbf24'], winnerText: '#1f1300',
            confetti: ['#8b5cf6', '#22d3ee', '#fbbf24', '#f472b6', '#ffffff'],
        },
        gold: {
            nama: 'Gala Emas',
            bg: ['#0a0a0a', '#2b2111', '#000000'],
            accent: '#d4af37', accent2: '#fff2b2', gold: '#f7e199',
            card: ['#1c1b19', '#2e2718'], cardText: '#f5e6b8',
            winner: ['#fff3c4', '#c9a227'], winnerText: '#1a1206',
            confetti: ['#d4af37', '#f7e199', '#ffffff', '#b8860b'],
        },
        festive: {
            nama: 'Merah Meriah',
            bg: ['#3b0a0a', '#7f1d1d', '#1a0404'],
            accent: '#fbbf24', accent2: '#fca5a5', gold: '#fde68a',
            card: ['#fff7ed', '#fde68a'], cardText: '#7f1d1d',
            winner: ['#fff1b8', '#f59e0b'], winnerText: '#450a0a',
            confetti: ['#fbbf24', '#ef4444', '#ffffff', '#f97316'],
        },
        ocean: {
            nama: 'Samudra',
            bg: ['#022c43', '#035b7a', '#011a28'],
            accent: '#2dd4bf', accent2: '#38bdf8', gold: '#fde047',
            card: ['#ecfeff', '#cffafe'], cardText: '#083344',
            winner: ['#ccfbf1', '#14b8a6'], winnerText: '#042f2e',
            confetti: ['#2dd4bf', '#38bdf8', '#fde047', '#ffffff'],
        },
        corporate: {
            nama: 'Biru Korporat',
            bg: ['#0f2a5f', '#1e40af', '#0b1d42'],
            accent: '#60a5fa', accent2: '#e0f2fe', gold: '#facc15',
            card: ['#ffffff', '#f1f5f9'], cardText: '#0f172a',
            winner: ['#ffffff', '#bfdbfe'], winnerText: '#1e3a8a',
            confetti: ['#60a5fa', '#ffffff', '#facc15', '#1d4ed8'],
        },
        neon: {
            nama: 'Neon Malam',
            bg: ['#09001a', '#1a0033', '#000000'],
            accent: '#f0abfc', accent2: '#22d3ee', gold: '#fef08a',
            card: ['#14002b', '#220046'], cardText: '#f5d0fe',
            winner: ['#fae8ff', '#c026d3'], winnerText: '#13001f',
            confetti: ['#f0abfc', '#22d3ee', '#a3e635', '#fef08a'],
        },
    };

    const FONT_LOKAL = ['Bebas Neue', 'Montserrat', 'Inter', 'Orbitron'];

    function get(obj, path, def) {
        return path.split('.').reduce((o, k) => (o && o[k] !== undefined && o[k] !== null ? o[k] : undefined), obj) ?? def;
    }

    /**
     * Normalisasi konfigurasi preset (format lama & baru) menjadi opsi layar.
     */
    function opsi(config) {
        config = config || {};
        const temaKey = get(config, 'scene.theme', null);
        let pal;

        if (temaKey && TEMA[temaKey]) {
            pal = Object.assign({}, TEMA[temaKey]);
        } else {
            // Preset lama: turunkan palet dari kunci styling/background
            pal = Object.assign({}, TEMA.galaxy);
            const g = get(config, 'background.gradientColors', null);
            if (Array.isArray(g) && g.length) pal.bg = [g[0], g[1] || g[0], g[g.length - 1]];
            pal.accent = get(config, 'styling.borderColor', pal.accent);
            pal.accent2 = get(config, 'styling.glowColor', pal.accent2);
            const box = get(config, 'styling.boxBgColor', null);
            if (box) pal.card = [box, box];
            pal.cardText = get(config, 'typography.placeholderColor', pal.cardText);
        }

        const fx = get(config, 'animation.particleEffect', 'both');

        return {
            tema: temaKey || 'custom',
            palet: pal,
            fontJudul: get(config, 'typography.titleFont', 'Bebas Neue'),
            fontNama: get(config, 'typography.slotFont', 'Montserrat') === 'Orbitron' ? 'Orbitron' : get(config, 'typography.slotFont', 'Montserrat'),
            formatTampil: get(config, 'typography.displayFormat', 'nama'),
            placeholder: get(config, 'typography.placeholderText', '?'),
            kolom: parseInt(get(config, 'layout.gridCols', 0), 10) || 0,
            autoKolom: get(config, 'layout.autoGrid', true) !== false,
            rasioKotak: parseFloat(get(config, 'layout.boxAspect', 3.2)) || 3.2,
            efek: fx === 'none' ? 'none' : fx,
            jedaBuka: parseInt(get(config, 'animation.staggerDelay', 120), 10),
            countdown: get(config, 'animation.countdownEnabled', true) !== false,
            suara: get(config, 'sound.enabled', true) !== false,
            volume: Math.min(100, Math.max(0, parseInt(get(config, 'sound.volume', 70), 10))) / 100,
            sinar: get(config, 'scene.rays', true) !== false,
            bintang: get(config, 'scene.stars', true) !== false,
            intensitas: parseFloat(get(config, 'scene.intensity', 1)) || 1,
            tampilGambar: get(config, 'scene.showPrizeImage', true) !== false,
        };
    }

    global.UndianTema = { TEMA, FONT_LOKAL, opsi, get };
})(window);
