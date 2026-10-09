/*!
 * Controller layar undian.
 *
 * Tahap (R-16, Dokumen 5 §3) — `state` → atribut `data-tahap` panggung:
 *   intro  (1 INTRO)  gambar & nama hadiah besar di tengah        Spasi → siap
 *   siap   (2 SIAP)   judul ke kiri atas, kotak kosong + "?" 3D  Spasi → mulai
 *   starting/countdown (3 HITUNG MUNDUR) POST /undian/start dikirim di AWAL
 *                     tahap ini; gagal → kembali ke siap + toast
 *   spinning (4 ACAK) S stop 1 · O otomatis 1-1 · A semua · Esc batal
 *   drawing → revealing (5 BUKA) → done (6 RAYAKAN)   R = undi lagi → siap
 * Opsi preset: `animation.intro` mati → mulai di siap; `countdownEnabled` mati →
 * tahap 3 dilewati; `animation.stopMode` (manual|otomatis|semua) = perilaku tombol
 * Stop/Spasi; `animation.autoStopDelay` = jeda stop otomatis; `sound.tickUlang`.
 *
 *  - Server menentukan SEMUA pemenang pada stop pertama (POST /undian/stop
 *    sekali, aturan domain 1); S/O/A hanya mengatur cara layar membukanya.
 *  - Batal   : POST /undian/release-lock → putaran dibatalkan tanpa pemenang
 *  - Layar publik (/tayang/{token}) mengikuti lewat server: start/stop/batal
 *    disiarkan oleh UndianService; layar ini menambah POST /undian/tayang
 *    (aksi=siap saat layar hadiah dibuka / undi lagi, aksi=buka tiap pemenang
 *    ke-n tampil — juga pada stop otomatis).
 *  - Gladi (?gladi=1, R-19): POST /undian/gladi sekali di awal → sampel nama +
 *    pemenang yang TIDAK disimpan (tanpa lock/token); tanpa siaran.
 *
 * Panggung hanya berisi hadiah + kotak nama; status ("Pemenang 2 dari 5")
 * tampil di panel operator (#opStatus, disembunyikan bersama panel dengan H).
 *
 * Mode pratinjau (?preview=1): tanpa panel & API, memutar tahap 1→6 otomatis
 * (K-27) dan menerima konfigurasi baru via postMessage dari halaman
 * persiapan/preset; hasil tata letak dikirim balik (`undian:tata-letak`).
 */
(function () {
    'use strict';

    const CFG = window.UNDIAN;
    const $ = id => document.getElementById(id);
    const stageEl = $('stage');

    const bacaOpsi = config => UndianOpsi.baca(config, { base: CFG.base });
    let opsi = bacaOpsi(CFG.preset.config);
    let stage, scene;
    let state = opsi.intro ? 'intro' : 'siap';
    let token = null;
    let winners = null;
    let hasilGladi = null;
    let revealed = 0;
    let soundOn = opsi.suara;
    let tickTimer = null;
    let tickResumeTimer = null;
    const otomatis = { aktif: false, jeda: false, timer: null };
    const DEMO_NAMES = ['Budi Santoso', 'Siti Rahayu', 'Agus Pratama', 'Dewi Lestari', 'Rina Kusuma', 'Joko Nugroho', 'Ani Wijaya', 'Eko Saputra', 'Putri Halim', 'Rudi Setiawan', 'Maya Utami', 'Fajar Hidayat', 'Indah Purnama', 'Yoga Siregar', 'Sari Gunawan', 'Dimas Prakoso'];

    /** state → nama tahap di atribut `data-tahap` panggung (CSS hanya membedakan `intro`). */
    const TAHAP = { intro: 'intro', siap: 'siap', starting: 'hitung', countdown: 'hitung', spinning: 'acak', drawing: 'acak', revealing: 'buka', done: 'rayakan' };

    function deepMerge(target, src) {
        Object.keys(src).forEach(k => {
            const v = src[k];
            if (v && typeof v === 'object' && !Array.isArray(v)) target[k] = deepMerge(target[k] && typeof target[k] === 'object' ? target[k] : {}, v);
            else target[k] = v;
        });
        return target;
    }

    function setState(s) {
        state = s;
        stageEl.dataset.tahap = TAHAP[s] || s;
        updateButtons();
    }

    // ------------------------------------------------------------------
    // Suara (Howler, file lokal)
    // ------------------------------------------------------------------
    const sounds = {};
    function initSounds() {
        if (!window.Howl || CFG.preview) return;
        ['start', 'tick', 'reveal', 'win', 'fanfare'].forEach(n => {
            sounds[n] = new Howl({ src: [CFG.sounds + n + '.mp3'], volume: opsi.volume * (n === 'tick' ? 0.35 : 1), preload: true });
        });
    }
    const play = n => { if (soundOn && sounds[n]) sounds[n].play(); };
    function startTicks() {
        stopTicks();
        tickTimer = setInterval(() => play('tick'), 140);
    }
    function stopTicks() { clearInterval(tickTimer); tickTimer = null; }

    /**
     * Hentikan suara putaran SEKETIKA (R-14): tick berulang + suara start.
     * Dipanggil pada frame yang sama dengan berhentinya pergantian nama
     * (scene.reveal → onStop), saat batal (Esc) dan saat tab ditutup.
     * Tidak menunggu berkas audio apa pun.
     */
    function hentikanSuaraPutaran() {
        stopTicks();
        clearTimeout(tickResumeTimer);
        tickResumeTimer = null;
        if (sounds.tick) sounds.tick.stop();
        if (sounds.start) sounds.start.stop();
    }

    /**
     * Mode 1-1 (K-24): tick berbunyi lagi untuk kotak yang masih mengacak setelah
     * suara reveal (±0,6 s). Bisa dimatikan lewat preset `sound.tickUlang`.
     */
    function lanjutkanTickNanti() {
        clearTimeout(tickResumeTimer);
        if (!opsi.tickUlang) return;
        tickResumeTimer = setTimeout(() => {
            tickResumeTimer = null;
            if (state === 'revealing' && scene.cards.some(c => c.state === 'spinning')) startTicks();
        }, 600);
    }

    // ------------------------------------------------------------------
    // Tata letak panggung
    // ------------------------------------------------------------------
    /** Ketebalan judul per font: font display satu ketebalan (Bebas, Anton) tetap 400. */
    const TEBAL_JUDUL = { 'Bebas Neue': 400, Anton: 400, Oswald: 700 };

    function applyStage() {
        stageEl.style.setProperty('--gold', opsi.palet.emas);
        stageEl.style.setProperty('--title-font', `"${opsi.fontJudul}"`);
        stageEl.style.setProperty('--title-weight', TEBAL_JUDUL[opsi.fontJudul] || 800);
        stageEl.style.setProperty('--title-color', opsi.judul.warna);
        stageEl.style.setProperty('--title-scale', opsi.judul.skala / 100);
        stageEl.classList.toggle('judul-warna', opsi.judul.gaya === 'polos');
        stageEl.style.background = opsi.palet.bg[2];
        const img = document.querySelector('.prize-image');
        if (img) img.style.display = opsi.tampilGambar ? '' : 'none';
    }

    function cardArea() {
        const spec = CFG.stage;
        const ratio = spec.baseWidth / spec.baseHeight;
        const portrait = ratio < 1;
        stageEl.classList.toggle('is-portrait', portrait);

        const headerH = Math.round(spec.baseHeight * (portrait ? 0.16 : ratio >= 2.5 ? 0.24 : 0.19));
        // Header (gambar + judul) sedikit turun dari tepi atas; kotak nama ikut bergeser sejauh itu
        const turun = Math.round(Math.min(spec.baseWidth, spec.baseHeight) * 0.022);
        stageEl.style.setProperty('--header-h', headerH + 'px');
        stageEl.style.setProperty('--header-turun', turun + 'px');
        stageEl.style.setProperty('--title-size', Math.round(headerH * (portrait ? 0.32 : 0.5)) + 'px');
        // Judul tahap intro (R-16): besar, tetap satu baris di layar sempit
        stageEl.style.setProperty('--title-size-intro', Math.round(Math.min(spec.baseHeight * 0.16, spec.baseWidth * 0.08)) + 'px');

        const box = stage.contentBox();
        const gapTop = Math.round(spec.baseHeight * 0.025);
        const footer = Math.round(spec.baseHeight * 0.04);
        return { x: box.x, y: box.y + turun + headerH + gapTop, width: box.width, height: box.height - turun - headerH - gapTop - footer };
    }

    /** Boleh mengundi: gladi selalu boleh (tidak memakai kuota), selain itu butuh sisa kuota. */
    const bolehUndi = () => !!CFG.gladi || CFG.hadiah.sisa > 0;

    function slotCount() {
        if (CFG.preview) return Math.max(1, CFG.hadiah.sisa || CFG.hadiah.jumlah || 6);
        // Gladi memakai jumlah hadiah (bukan sisa kuota) — sama dengan UndianService::gladi()
        if (CFG.gladi) return Math.max(1, CFG.hadiah.jumlah);
        return Math.max(1, CFG.hadiah.sisa);
    }

    /** Status untuk operator saja (panel), tidak tampil di panggung (R-06). */
    function setStatus(text) {
        const el = $('opStatus');
        if (el) el.textContent = (CFG.gladi && text ? 'Gladi · ' : '') + (text || '');
    }

    function toast(msg, type = 'info', ms = 4000) {
        const t = $('toast');
        if (!t) return;
        t.textContent = msg;
        t.className = 'toast ' + type;
        t.hidden = false;
        clearTimeout(toast.timer);
        toast.timer = setTimeout(() => { t.hidden = true; }, ms);
    }

    function fatal(msg) {
        const f = $('fatal');
        f.innerHTML = '<div><h2>Layar undian tidak dapat dimuat</h2><p></p><p style="opacity:.7">Pastikan browser mendukung WebGL (Chrome/Edge terbaru) dan "Use hardware acceleration" aktif.</p></div>';
        f.querySelector('p').textContent = msg;
        f.hidden = false;
    }

    // ------------------------------------------------------------------
    // Tahap 1 ↔ 2: header hadiah (FLIP dengan GSAP, unit panggung)
    // ------------------------------------------------------------------

    /** Kotak elemen dalam unit panggung (getBoundingClientRect ikut skala panggung). */
    function rectPanggung(el) {
        const r = el.getBoundingClientRect();
        const k = stage.scale || 1;
        return { x: r.left / k, y: r.top / k, h: r.height / k };
    }

    /**
     * Ubah tata letak header (lewat `ubah()`, mis. ganti data-tahap) lalu
     * animasikan gambar & judul dari posisi lama ke posisi baru (First-Last-
     * Invert-Play): translate + skala dalam unit panggung, tanpa reflow per frame.
     */
    function flipHeader(ubah, durasi) {
        const els = [$('prizeImage'), $('prizeTitle')].filter(el => el && el.getClientRects().length);
        const awal = els.map(rectPanggung);
        if (window.gsap) gsap.killTweensOf(els);
        els.forEach(el => { el.style.transform = ''; });
        ubah();
        if (!window.gsap || !durasi) return;
        els.forEach((el, i) => {
            const akhir = rectPanggung(el);
            const a = awal[i];
            gsap.fromTo(el,
                { x: a.x - akhir.x, y: a.y - akhir.y, scale: akhir.h ? a.h / akhir.h : 1 },
                { x: 0, y: 0, scale: 1, duration: durasi, ease: 'power3.inOut', clearProps: 'transform' });
        });
    }

    /** Tahap 1 INTRO: kotak tersembunyi, gambar & nama hadiah besar di tengah (fade + skala halus). */
    function masukIntro() {
        const header = $('stageHeader');
        flipHeader(() => setState('intro'), 0);
        scene.sembunyikanKotak();
        if (window.gsap && header) gsap.fromTo(header, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 1, ease: 'power2.out', clearProps: 'opacity,transform' });
        setStatus('Intro hadiah — Spasi untuk menampilkan kotak');
    }

    /** Tahap 2 SIAP: gambar & judul bergeser ke kiri atas, kotak kosong muncul (fade) berisi "?". */
    function keSiap(animasi = true) {
        const dariIntro = state === 'intro';
        flipHeader(() => setState('siap'), animasi && dariIntro ? 0.9 : 0);
        if (dariIntro) scene.tampilkanKotak(animasi ? 0.6 : 0, animasi ? 0.35 : 0);
        setStatus(bolehUndi() ? 'Siap diundi' : 'Kuota hadiah sudah penuh');
    }

    // ------------------------------------------------------------------
    // Bangun scene
    // ------------------------------------------------------------------
    function build() {
        applyStage();
        if (scene) scene.dispose();
        scene = new UndianScene3D($('scene3d'), stage, opsi);
        const layout = scene.buildCards(slotCount(), cardArea(), { sembunyi: state === 'intro' });
        window.undianScene = scene; // untuk diagnosa via console
        laporTataLetak(layout);
    }

    /** Pratinjau di iframe: kirim ukuran kotak sebenarnya ke kontrol tampilan (saran ukuran gambar, peringatan skala). */
    function laporTataLetak(l) {
        if (!CFG.preview || window.parent === window) return;
        window.parent.postMessage({
            type: 'undian:tata-letak',
            boxW: l.boxW, boxH: l.boxH, cols: l.cols, rows: l.rows,
            skala: Math.round(l.skala * 1000) / 1000, mode: opsi.tataLetak.mode,
        }, location.origin);
    }

    async function boot() {
        try {
            stage = new UndianStage.Stage($('viewport'), stageEl, CFG.stage);
            stageEl.dataset.tahap = TAHAP[state];
            if (document.fonts && document.fonts.load) {
                await Promise.race([
                    Promise.all([opsi.fontNama, opsi.fontJudul, 'Inter'].map(f => document.fonts.load(`800 64px "${f}"`))),
                    new Promise(r => setTimeout(r, 2500)),
                ]);
            }
            await UndianScene3D.muatLatar(CFG.latar); // gambar latar siap sebelum scene dibangun (R-20)
            build();
            jagaSesi();
        } catch (e) {
            console.error(e);
            fatal(e.message || String(e));
            return;
        }

        if (CFG.preview) {
            runDemo();
            window.addEventListener('message', e => {
                if (e.origin !== location.origin || !e.data || e.data.type !== 'undian:tampilan') return;
                CFG.preset.config = deepMerge(CFG.preset.config || {}, e.data.override || {});
                opsi = bacaOpsi(CFG.preset.config);
                demoRun++;
                hentikanCountdown();
                setState(opsi.intro ? 'intro' : 'siap');
                build();
                runDemo();
            });
            return;
        }

        initSounds();
        bindUi();
        siarkan({ aksi: 'siap', hadiah_id: CFG.hadiah.id, ronde_id: CFG.ronde.id, preset_id: CFG.preset.id || '', tampilan: JSON.stringify(CFG.preset.config || {}) });
        if (state === 'intro') masukIntro();
        else keSiap(true);
        if (!bolehUndi()) setStatus('Kuota hadiah sudah penuh');
        updateButtons();
    }

    // ------------------------------------------------------------------
    // Demo pratinjau (K-27: memutar tahap 1→6 otomatis)
    // ------------------------------------------------------------------
    let demoRun = 0;
    function demoTeks(i) {
        const nama = DEMO_NAMES[i % DEMO_NAMES.length];
        const kupon = 'KUPON-' + String(1001 + i);
        return opsi.formatTampil === 'kupon' ? kupon : opsi.formatTampil === 'both' ? `${nama} (${kupon})` : nama;
    }

    /** Jeda antar pemenang di demo, mengikuti mode stop preset. */
    function jedaDemo(n) {
        if (opsi.stopMode === 'semua') return Math.min(300, 1800 / n);
        if (opsi.stopMode === 'otomatis') return Math.max(250, Math.min(opsi.jedaOtomatis * 1000, 6000 / n));
        return Math.max(200, Math.min(700, 3000 / n));
    }

    async function runDemo() {
        const run = ++demoRun;
        const batal = () => run !== demoRun;
        const wait = ms => new Promise(r => setTimeout(r, ms));
        const nama = DEMO_NAMES.map((_, i) => demoTeks(i));
        while (!batal()) {
            if (opsi.intro) {
                masukIntro();
                await wait(2200);
                if (batal()) return;
                keSiap(true);
                await wait(1600);
            } else {
                setState('siap');
                await wait(1000);
            }
            if (batal()) return;
            setState('countdown');
            await countdown();
            if (batal()) return;
            setState('spinning');
            scene.spinAll(nama);
            await wait(2000);
            setState('revealing');
            const jeda = jedaDemo(scene.cards.length);
            for (let i = 0; i < scene.cards.length && !batal(); i++) {
                scene.reveal(i, { display: nama[i % nama.length] });
                await wait(jeda);
            }
            if (batal()) return;
            await wait(900);
            setState('done');
            scene.celebrate();
            await wait(5000);
            if (batal()) return;
            scene.resetCards();
        }
    }

    // ------------------------------------------------------------------
    // API
    // ------------------------------------------------------------------

    /**
     * Selama layar undian terbuka, sesi admin dijaga tetap hidup (GET ringan tiap
     * 5 menit) — tanpa ini operator yang menunggu lama di intro/siap (> batas
     * `undian.sessionTimeout`) mendapati Mulai gagal di depan penonton.
     */
    function jagaSesi() {
        if (CFG.preview) return;
        setInterval(() => {
            fetch(CFG.api + '/status', { credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' } }).catch(() => {});
        }, 5 * 60 * 1000);
    }
    async function api(path, data) {
        const body = new FormData();
        Object.entries(data || {}).forEach(([k, v]) => v !== undefined && v !== null && body.append(k, v));
        body.append(CFG.csrf.name, CFG.csrf.hash);
        const res = await fetch(CFG.api + path, {
            method: 'POST',
            body,
            credentials: 'same-origin',
            headers: { 'X-Requested-With': 'XMLHttpRequest', [CFG.csrf.header]: CFG.csrf.hash },
        });
        if (res.status === 401 || res.status === 403) {
            // Sesi habis / token tidak berlaku (AuthFilter, CsrfAplikasi → JSON): beri tahu operator dengan jelas
            const data = await res.json().catch(() => null);
            // Layar ini tampil di depan penonton: jangan pindah ke halaman login otomatis —
            // operator login ulang di tab lain, lalu muat ulang layar (F5).
            if (data && data.sesiHabis) {
                throw new Error('Sesi admin berakhir. Login ulang di tab lain, lalu muat ulang layar ini (F5).');
            }
            throw new Error((data && data.message) || 'Server error ' + res.status);
        }
        if (!res.ok) throw new Error('Server error ' + res.status);
        return res.json();
    }

    /**
     * Siaran ke layar publik (/tayang/{token}) — pelengkap, kegagalannya diabaikan.
     * Kontrak: aksi=siap saat layar hadiah dibuka; aksi=buka&dibuka=n setiap kali
     * pemenang ke-n tampil (start/stop/batal sudah disiarkan server). Bukan untuk
     * pratinjau/gladi (hasilnya tidak resmi).
     */
    function siarkan(data) {
        if (CFG.preview || CFG.gladi) return;
        api('/tayang', data).catch(() => {});
    }

    // ------------------------------------------------------------------
    // Alur undian
    // ------------------------------------------------------------------

    let cd = null; // hitung mundur berjalan: { tl, resolve }

    /**
     * Hitung mundur 3-2-1 (R-15): lapisan gelap + blur memudar masuk, angka
     * beranimasi, lalu lapisan memudar keluar — promise selesai saat lapisan
     * mulai memudar sehingga tahap acak dimulai tanpa jeda.
     */
    function countdown() {
        if (!opsi.countdown || !window.gsap) return Promise.resolve();
        hentikanCountdown();
        const el = $('countdown');
        const num = $('countdownNum');
        gsap.killTweensOf([el, num]);
        el.hidden = false;
        return new Promise(resolve => {
            const tl = gsap.timeline();
            cd = { tl, resolve };
            tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power1.out' });
            ['3', '2', '1'].forEach(n => {
                tl.add(() => {
                    num.textContent = n;
                    play('tick');
                })
                  .fromTo(num, { scale: 2.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2)' })
                  .to(num, { scale: 0.6, opacity: 0, duration: 0.4, ease: 'power2.in' }, '+=0.15');
            });
            tl.add(() => { cd = null; resolve(); })
              .to(el, { opacity: 0, duration: 0.25, ease: 'power1.in', onComplete: () => { el.hidden = true; } });
        });
    }

    /** Hentikan hitung mundur yang berjalan (start gagal / pratinjau diulang): lapisan memudar cepat. */
    function hentikanCountdown() {
        if (!cd) return;
        const { tl, resolve } = cd;
        cd = null;
        tl.kill();
        const el = $('countdown');
        gsap.to([el, $('countdownNum')], { opacity: 0, duration: 0.2, onComplete: () => { el.hidden = true; } });
        resolve();
    }

    /**
     * Tahap 3: POST /undian/start (atau /gladi) dikirim di AWAL hitung mundur,
     * bersamaan dengan animasinya. Gagal → hitung mundur dihentikan, kembali ke
     * tahap 2 dengan toast. Berhasil → setelah "1" langsung mengacak (tahap 4).
     */
    async function start() {
        if (state !== 'siap' || !bolehUndi()) return;
        winners = null;
        hasilGladi = null;
        revealed = 0;
        token = null;
        hentikanOtomatis();
        setState(opsi.countdown ? 'countdown' : 'starting');
        setStatus('Memulai…');

        const data = { hadiah_id: CFG.hadiah.id, ronde_id: CFG.ronde.id, preset_id: CFG.preset.id || '', tampilan: JSON.stringify(CFG.preset.config || {}) };
        const hitung = countdown();
        let res;
        try {
            res = await api(CFG.gladi ? '/gladi' : '/start', data);
            if (!res.success) throw new Error(res.message || 'Gagal memulai undian');
        } catch (e) {
            hentikanCountdown();
            setState('siap');
            setStatus(bolehUndi() ? 'Siap diundi' : 'Kuota hadiah sudah penuh');
            toast(e.message, 'error', 6000);
            return;
        }
        token = res.token || null;
        hasilGladi = CFG.gladi ? res.winners || [] : null;
        await hitung;

        play('start');
        scene.spinAll(res.candidates && res.candidates.length ? res.candidates : DEMO_NAMES);
        startTicks();
        setState('spinning');
        setStatus('Mengundi… (S stop 1 · O otomatis · A semua · Esc batal)');
    }

    async function fetchWinners(mode) {
        if (winners) return true;
        if (CFG.gladi) {
            // Pemenang gladi sudah dipilih server saat mulai — tidak ada yang disimpan
            winners = (hasilGladi || []).map(w => ({ display: w.display, slot: w.slot }));
            setState('revealing');
            return true;
        }
        setState('drawing');
        try {
            const res = await api('/stop', { token, mode });
            if (!res.success) throw new Error(res.message || 'Gagal menentukan pemenang');
            // Satu baris teks sesuai format tampil (R-07) — tanpa nomor & teks kedua
            winners = res.winners.map(w => ({ display: w.display, urutan: w.urutan, slot: w.slot }));
            CFG.hadiah.sisa = res.summary ? res.summary.sisa_kuota : 0;
            $('opSisa') && ($('opSisa').textContent = CFG.hadiah.sisa);
            setState('revealing');
            return true;
        } catch (e) {
            toast(e.message, 'error', 8000);
            hentikanOtomatis();
            setState('spinning');
            return false;
        }
    }

    const sisaBuka = () => (winners ? winners.length - revealed : scene.cards.length);

    /** Buka satu pemenang berikutnya (S, atau satu langkah stop otomatis). */
    async function bukaSatu() {
        if (!['spinning', 'revealing'].includes(state)) return;
        if (!(await fetchWinners('one'))) return;
        if (revealed >= winners.length) return;
        const i = revealed++;
        const sisa = revealed < winners.length;
        siarkan({ aksi: 'buka', dibuka: revealed });
        if (otomatis.aktif) jadwalkanOtomatis();
        updateButtons();
        setStatus(`Pemenang ${i + 1} dari ${winners.length}` + (otomatis.aktif ? (otomatis.jeda ? ' — otomatis dijeda (P)' : ' — otomatis') : ''));
        await scene.reveal(i, winners[i], {
            onStop: () => {
                hentikanSuaraPutaran();
                play('reveal');
                if (sisa) lanjutkanTickNanti();
            },
        });
        if (revealed >= winners.length) finish();
        else updateButtons();
    }

    // --- Stop otomatis satu per satu (R-18) ----------------------------

    /** O: sekali tekan → POST /undian/stop sekali (mode one), lalu kotak dibuka satu per satu berjeda. */
    function mulaiOtomatis() {
        if (!['spinning', 'revealing'].includes(state) || otomatis.aktif || sisaBuka() <= 0) return;
        otomatis.aktif = true;
        otomatis.jeda = false;
        bukaSatu(); // pemenang pertama langsung; berikutnya dijadwalkan bukaSatu()
        updateButtons();
    }

    function jadwalkanOtomatis() {
        clearTimeout(otomatis.timer);
        otomatis.timer = null;
        if (!otomatis.aktif || otomatis.jeda || sisaBuka() <= 0) return;
        otomatis.timer = setTimeout(() => { otomatis.timer = null; bukaSatu(); }, opsi.jedaOtomatis * 1000);
    }

    /** Spasi/P selama otomatis: jeda / lanjut. */
    function jedaOtomatis() {
        if (!otomatis.aktif || sisaBuka() <= 0) return;
        otomatis.jeda = !otomatis.jeda;
        if (otomatis.jeda) {
            clearTimeout(otomatis.timer);
            otomatis.timer = null;
            setStatus(`Otomatis dijeda — ${revealed} dari ${winners ? winners.length : scene.cards.length} terbuka (Spasi/P lanjut)`);
        } else {
            setStatus(`Otomatis dilanjutkan — ${revealed} dari ${winners ? winners.length : scene.cards.length} terbuka`);
            jadwalkanOtomatis();
        }
        updateButtons();
    }

    function hentikanOtomatis() {
        clearTimeout(otomatis.timer);
        otomatis.timer = null;
        otomatis.aktif = false;
        otomatis.jeda = false;
    }

    async function revealAll() {
        if (!['spinning', 'revealing'].includes(state)) return;
        hentikanOtomatis();
        if (!(await fetchWinners('all'))) return;
        const start = revealed;
        if (start >= winners.length) return;
        revealed = winners.length;
        siarkan({ aksi: 'buka', dibuka: revealed }); // mode=all: server sudah mencatat semua dibuka (diabaikan)
        updateButtons();
        setStatus('Membuka semua pemenang…');
        const step = Math.max(40, Math.min(opsi.jedaBuka, 2400 / Math.max(1, winners.length - start)));
        const jobs = [];
        for (let i = start; i < winners.length; i++) {
            // Suara putaran berhenti pada frame kotak pertama berhenti
            jobs.push(new Promise(r => setTimeout(() => scene.reveal(i, winners[i], { onStop: () => { hentikanSuaraPutaran(); play('reveal'); } }).then(r), (i - start) * step)));
        }
        await Promise.all(jobs);
        finish();
    }

    /** Tombol Stop / Spasi saat mengacak — sesuai `animation.stopMode` preset. */
    function stopUtama() {
        if (opsi.stopMode === 'otomatis') mulaiOtomatis();
        else if (opsi.stopMode === 'semua') revealAll();
        else bukaSatu();
    }

    function finish() {
        if (state === 'done') return; // S/O/A bisa selesai bersamaan
        hentikanOtomatis();
        hentikanSuaraPutaran();
        setState('done');
        // Kotak yang tidak terisi (peserta eligible < kuota) dikembalikan kosong (statis)
        for (let i = winners.length; i < scene.cards.length; i++) scene.kosongkan(i, { statis: true });
        play('win');
        setTimeout(() => play('fanfare'), 600);
        scene.celebrate();
        setStatus(`Selesai — ${winners.length} pemenang ${CFG.hadiah.nama}` + (CFG.gladi ? ' (tidak disimpan)' : ''));
        if (winners.length < scene.cards.length) {
            toast(`Hanya ${winners.length} peserta yang memenuhi syarat dari ${scene.cards.length} kuota.`, 'error', 8000);
        }
        token = null;
        updateButtons();
    }

    async function cancel() {
        if (state !== 'spinning' || winners) return;
        hentikanSuaraPutaran();
        if (!CFG.gladi) {
            try { await api('/release-lock', { token }); } catch (e) { /* abaikan */ }
        }
        token = null;
        hasilGladi = null;
        scene.resetCards();
        setState('siap');
        setStatus('Putaran dibatalkan — belum ada pemenang');
    }

    /** R / "Undi lagi": kembali ke tahap 2 (bukan intro — hadiahnya sama) dengan kotak sejumlah sisa kuota. */
    function undiLagi() {
        if (state !== 'done' || !bolehUndi()) return;
        hentikanSuaraPutaran();
        winners = null;
        hasilGladi = null;
        revealed = 0;
        token = null;
        scene.buildCards(slotCount(), cardArea());
        setState('siap');
        siarkan({ aksi: 'siap', hadiah_id: CFG.hadiah.id, ronde_id: CFG.ronde.id, preset_id: CFG.preset.id || '', tampilan: JSON.stringify(CFG.preset.config || {}) });
        setStatus('Siap diundi lagi');
    }

    /** Spasi / Enter / tombol utama: maju satu tahap. */
    function aksiUtama() {
        if (state === 'intro') keSiap(true);
        else if (state === 'siap') start();
        else if (state === 'spinning') stopUtama();
        else if (state === 'revealing') {
            if (otomatis.aktif) jedaOtomatis();
            else if (opsi.stopMode === 'semua') revealAll();
            else bukaSatu();
        } else if (state === 'done') undiLagi();
    }

    // ------------------------------------------------------------------
    // UI operator
    // ------------------------------------------------------------------
    function labelUtama() {
        switch (state) {
            case 'intro': return ['Tampilkan kotak', true];
            case 'siap': return [CFG.gladi ? 'Mulai gladi' : 'Mulai', bolehUndi()];
            case 'starting':
            case 'countdown': return ['Memulai…', false];
            case 'drawing': return ['Menentukan…', false];
            case 'spinning': return [{ otomatis: 'Stop otomatis', semua: 'Buka semua' }[opsi.stopMode] || 'Stop 1', true];
            case 'revealing':
                if (otomatis.aktif) return [otomatis.jeda ? 'Lanjut' : 'Jeda', sisaBuka() > 0];
                return [opsi.stopMode === 'semua' ? 'Buka semua' : 'Stop berikutnya', sisaBuka() > 0];
            case 'done': return bolehUndi() ? ['Undi lagi', true] : ['Selesai', false];
            default: return ['Mulai', false];
        }
    }

    function updateButtons() {
        const main = $('btnMain');
        if (!main) return; // pratinjau: tanpa panel
        const set = (id, on) => { const b = $(id); if (b) b.disabled = !on; };
        const [label, aktif] = labelUtama();
        $('btnMainLabel').textContent = label;
        main.disabled = !aktif;
        const bisaStop = state === 'spinning' || (state === 'revealing' && sisaBuka() > 0);
        set('btnOne', bisaStop);
        set('btnAuto', bisaStop && !otomatis.aktif);
        set('btnAll', bisaStop);
        set('btnCancel', state === 'spinning' && !winners);
    }

    function toggleFullscreen() {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen().catch(() => toast('Browser menolak mode layar penuh', 'error'));
    }

    function toggleSound() {
        soundOn = !soundOn;
        $('btnSound').textContent = soundOn ? '🔊' : '🔇';
        if (!soundOn) Object.values(sounds).forEach(s => s.stop());
    }

    function bindUi() {
        $('btnMain').onclick = aksiUtama;
        $('btnOne').onclick = bukaSatu;
        $('btnAuto').onclick = mulaiOtomatis;
        $('btnAll').onclick = revealAll;
        $('btnCancel').onclick = cancel;
        $('btnSound').onclick = toggleSound;
        $('btnFull').onclick = toggleFullscreen;
        $('btnHide').onclick = () => $('operator').classList.toggle('is-hidden');
        $('btnSound').textContent = soundOn ? '🔊' : '🔇';

        document.addEventListener('keydown', e => {
            if (e.target.closest && e.target.closest('input, textarea, select')) return;
            if (e.repeat) return;
            const k = e.key.toLowerCase();
            if (k === ' ' || k === 'enter') { e.preventDefault(); aksiUtama(); }
            else if (k === 's' || k === 'arrowright') bukaSatu();
            else if (k === 'o') mulaiOtomatis();
            else if (k === 'p') jedaOtomatis();
            else if (k === 'a') revealAll();
            else if (k === 'escape') cancel();
            else if (k === 'r') undiLagi();
            else if (k === 'm') toggleSound();
            else if (k === 'f') toggleFullscreen();
            else if (k === 'h') $('operator').classList.toggle('is-hidden');
        });

        // Panel & kursor memudar saat tidak ada gerakan mouse
        let idleTimer;
        const wake = () => {
            $('operator').classList.remove('is-idle');
            document.body.classList.remove('hide-cursor');
            clearTimeout(idleTimer);
            idleTimer = setTimeout(() => {
                $('operator').classList.add('is-idle');
                document.body.classList.add('hide-cursor');
            }, 3000);
        };
        document.addEventListener('mousemove', wake);
        wake();

        // Lepas kunci bila tab ditutup saat putaran berjalan (belum ada pemenang).
        // Gladi tidak memegang kunci & tidak menyimpan apa pun → tanpa peringatan.
        window.addEventListener('beforeunload', e => {
            if (CFG.gladi) return;
            if (['countdown', 'starting', 'spinning'].includes(state) && token && !winners) {
                hentikanSuaraPutaran();
                const fd = new FormData();
                fd.append('token', token);
                fd.append(CFG.csrf.name, CFG.csrf.hash);
                navigator.sendBeacon(CFG.api + '/release-lock', fd);
            }
            if (state === 'drawing' || (state === 'revealing' && winners && revealed < winners.length)) {
                e.preventDefault();
                e.returnValue = '';
            }
        });
    }

    boot();
})();
