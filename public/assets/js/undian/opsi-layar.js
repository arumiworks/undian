/*!
 * UndianOpsi — pembacaan config preset menjadi opsi layar undian, plus satu
 * palet efek bawaan (pengganti tema warna yang dihapus, R-13).
 * Dipakai layar undian (layar.js / scene3d.js) dan kontrol tampilan
 * (opsi-tampilan.js) di Persiapan Undian & form Preset.
 *
 * Nilai sah & bawaan sama dengan PresetModel::OPSI_UI / getDefaultConfig().
 * Ukuran tata letak dalam unit panggung (sisi pendek layar = 1080).
 */
(function (global) {
    'use strict';

    /** Palet netral-elegan untuk latar, sinar, partikel, confetti & kembang api. */
    const PALET = {
        bg: ['#0f1424', '#1b2134', '#06080f'],       // latar gradien (cadangan bila tanpa gambar latar)
        sinar: ['#fff3d6', '#ffe6b0', '#fffaf0'],    // sinar panggung putih-hangat
        sinarAksen: ['#f5c451', '#93c5fd'],          // lampu aksen (tiap lampu ke-3), R-22
        emas: '#f5c451',
        putih: '#ffffff',
        bintang: ['#fff3d6', '#f5c451'],
        confetti: ['#f5c451', '#ffffff', '#f87171', '#60a5fa', '#34d399', '#c084fc', '#fb923c'],
        kembangApi: ['#f5c451', '#ffffff', '#fde68a', '#f87171', '#60a5fa', '#34d399'],
    };

    const FONT_LOKAL = ['Bebas Neue', 'Montserrat', 'Inter', 'Orbitron'];
    /** Font judul hadiah (sama dengan PresetModel::FONT_JUDUL, berkas di assets/fonts/). */
    const FONT_JUDUL = ['Bebas Neue', 'Anton', 'Oswald', 'Montserrat', 'Poppins', 'Inter', 'Orbitron', 'Playfair Display', 'Cinzel'];
    const FORMAT = ['nama', 'kupon', 'both'];
    const EFEK_TEKS = ['punch', 'shine', 'fade'];
    /** Animasi nama pemenang yang terus berjalan setelah efek tampil (animation.textLoop). */
    const EFEK_ULANG = ['none', 'denyut', 'kilau', 'melayang', 'pendar'];
    const EFEK = ['both', 'confetti', 'fireworks', 'koin', 'airmancur', 'mega', 'none'];
    const MODE_UKURAN = ['auto', 'manual', 'rasio']; // rasio = lebar menentukan tinggi (boxAspect terkunci)
    const MODE_STOP = ['manual', 'otomatis', 'semua']; // animation.stopMode (R-18)

    /** Bawaan kotak & tata letak (sama dengan PresetModel::getDefaultConfig()). */
    const BAWAAN = {
        layout: { sizeMode: 'auto', gridCols: 0, boxAspect: 3.2, boxW: 600, boxH: 140, gapX: 24, gapY: 24 },
        box: { bgType: 'polos', bgColor: '#ffffff', textColor: '#111827', winnerColor: '#b45309', bgImage: '', radius: 12 },
    };

    /** Batas nilai (sama dengan OPSI_UI). */
    const BATAS = {
        boxW: [120, 2400], boxH: [40, 600], gapX: [0, 200], gapY: [0, 200],
        gridCols: [0, 12], boxAspect: [1, 6], radius: [0, 60], titleScale: [50, 200],
    };

    const POLA_GAMBAR = /^uploads\/kotak\/[A-Za-z0-9_-]+\.(jpe?g|png)$/i;

    function get(obj, path, def) {
        return path.split('.').reduce((o, k) => (o && o[k] !== undefined && o[k] !== null ? o[k] : undefined), obj) ?? def;
    }

    function angka(v, [min, max], def) {
        const n = parseFloat(v);
        return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
    }

    function hex(v, def) {
        return typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : def;
    }

    function pilih(v, daftar, def) {
        return daftar.includes(v) ? v : def;
    }

    /** gridCols 0 = otomatis; preset lama: layout.autoGrid true juga otomatis. */
    function kolom(config) {
        const auto = get(config, 'layout.autoGrid', false);
        if (auto === true || auto === 1 || auto === '1') return 0;
        return Math.round(angka(get(config, 'layout.gridCols', 0), BATAS.gridCols, 0));
    }

    /**
     * Normalisasi config preset (format lama & baru) menjadi opsi layar.
     * @param {object} config
     * @param {{base?: string}} [o] base = base_url() untuk URL gambar kotak
     */
    function baca(config, o) {
        config = config || {};
        o = o || {};
        const L = BAWAAN.layout, K = BAWAAN.box;
        const gambar = String(get(config, 'box.bgImage', '') || '');
        const gambarSah = POLA_GAMBAR.test(gambar) ? gambar : '';
        const latar = get(config, 'box.bgType', K.bgType) === 'gambar' && gambarSah ? 'gambar' : 'polos';
        const fx = get(config, 'animation.particleEffect', 'both');

        const mode = pilih(get(config, 'layout.sizeMode', L.sizeMode), MODE_UKURAN, 'auto');
        const rasioKotak = angka(get(config, 'layout.boxAspect', L.boxAspect), BATAS.boxAspect, L.boxAspect);
        const lebar = Math.round(angka(get(config, 'layout.boxW', L.boxW), BATAS.boxW, L.boxW));

        return {
            palet: PALET,
            fontJudul: pilih(get(config, 'typography.titleFont', 'Bebas Neue'), FONT_JUDUL, 'Bebas Neue'),
            judul: {
                gaya: get(config, 'typography.titleStyle', 'gradien') === 'polos' ? 'polos' : 'gradien',
                warna: hex(get(config, 'typography.titleColor', '#ffffff'), '#ffffff'),
                skala: Math.round(angka(get(config, 'typography.titleScale', 100), BATAS.titleScale, 100)),
            },
            fontNama: pilih(get(config, 'typography.slotFont', 'Montserrat'), FONT_LOKAL, 'Montserrat'),
            formatTampil: pilih(get(config, 'typography.displayFormat', 'nama'), FORMAT, 'nama'),
            placeholder: String(get(config, 'typography.placeholderText', '?') || '?'),
            tataLetak: {
                mode,
                kolom: kolom(config),
                rasioKotak,
                lebar,
                // Mode rasio: tinggi selalu dari lebar ÷ rasio (terkunci), bukan boxH tersimpan
                tinggi: mode === 'rasio'
                    ? Math.round(angka(lebar / rasioKotak, BATAS.boxH, L.boxH))
                    : Math.round(angka(get(config, 'layout.boxH', L.boxH), BATAS.boxH, L.boxH)),
                jarakX: Math.round(angka(get(config, 'layout.gapX', L.gapX), BATAS.gapX, L.gapX)),
                jarakY: Math.round(angka(get(config, 'layout.gapY', L.gapY), BATAS.gapY, L.gapY)),
            },
            kotak: {
                latar,                                   // 'polos' | 'gambar'
                gambar: gambarSah,                       // path relatif (disimpan meski latar polos)
                gambarUrl: latar === 'gambar' ? (o.base || '') + gambarSah : '',
                warna: hex(get(config, 'box.bgColor', K.bgColor), K.bgColor),
                warnaTeks: hex(get(config, 'box.textColor', K.textColor), K.textColor),
                warnaPemenang: hex(get(config, 'box.winnerColor', K.winnerColor), K.winnerColor),
                radius: Math.round(angka(get(config, 'box.radius', K.radius), BATAS.radius, K.radius)),
            },
            efekTeks: pilih(get(config, 'animation.textEffect', 'punch'), EFEK_TEKS, 'punch'),
            efekUlang: pilih(get(config, 'animation.textLoop', 'none'), EFEK_ULANG, 'none'),
            efek: pilih(fx, EFEK, 'both'),
            jedaBuka: parseInt(get(config, 'animation.staggerDelay', 120), 10) || 120,
            countdown: get(config, 'animation.countdownEnabled', true) !== false,
            suara: get(config, 'sound.enabled', true) !== false,
            volume: Math.min(100, Math.max(0, parseInt(get(config, 'sound.volume', 70), 10) || 0)) / 100,
            // Alur layar (R-16, R-18, K-24)
            intro: get(config, 'animation.intro', true) !== false,
            stopMode: pilih(get(config, 'animation.stopMode', 'manual'), MODE_STOP, 'manual'),
            jedaOtomatis: angka(get(config, 'animation.autoStopDelay', 1.5), [0.5, 10], 1.5), // detik
            tickUlang: get(config, 'sound.tickUlang', true) !== false,
            sinar: get(config, 'scene.rays', true) !== false,
            bintang: get(config, 'scene.stars', true) !== false,
            intensitas: angka(get(config, 'scene.intensity', 1), [0.3, 1.5], 1),
            redupLatar: Math.round(angka(get(config, 'scene.bgDim', 30), [0, 80], 30)), // % penggelap gambar latar (R-20; scene3d gambarLatar())
            tampilGambar: get(config, 'scene.showPrizeImage', true) !== false,
        };
    }

    global.UndianOpsi = { PALET, FONT_LOKAL, FONT_JUDUL, FORMAT, EFEK_TEKS, EFEK_ULANG, EFEK, MODE_STOP, MODE_UKURAN, BAWAAN, BATAS, POLA_GAMBAR, baca, get };
})(window);
