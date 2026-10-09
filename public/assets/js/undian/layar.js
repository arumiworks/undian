/*!
 * Controller layar undian.
 *
 * Status: idle → starting → (countdown) → spinning → drawing → revealing → done
 *  - Mulai   : POST /undian/start  → token + sampel nama untuk animasi
 *  - Buka 1  : POST /undian/stop (mode=one) sekali → semua pemenang
 *              ditentukan server, layar membuka satu per satu tiap tombol S
 *  - Buka semua: POST /undian/stop (mode=all) bila belum, lalu buka sisanya
 *  - Batal   : POST /undian/release-lock → putaran dibatalkan tanpa pemenang
 *  - Layar publik (/tayang/{token}) mengikuti lewat server: start/stop/batal
 *    disiarkan oleh UndianService; layar ini menambah POST /undian/tayang
 *    (aksi=siap saat dibuka, aksi=buka tiap pemenang dibuka satu per satu).
 *
 * Panggung hanya berisi hadiah + kotak nama; status ("Pemenang 2 dari 5")
 * tampil di panel operator (#opStatus, disembunyikan bersama panel dengan H).
 *
 * Mode pratinjau (?preview=1): tanpa panel & API, menampilkan demo dan
 * menerima konfigurasi baru via postMessage dari halaman persiapan/preset;
 * hasil tata letak dikirim balik (`undian:tata-letak`) untuk saran ukuran.
 */
(function () {
    'use strict';

    const CFG = window.UNDIAN;
    const $ = id => document.getElementById(id);
    const stageEl = $('stage');

    const bacaOpsi = config => UndianOpsi.baca(config, { base: CFG.base });
    let opsi = bacaOpsi(CFG.preset.config);
    let stage, scene;
    let state = 'idle';
    let token = null;
    let winners = null;
    let revealed = 0;
    let soundOn = opsi.suara;
    let tickTimer = null;
    let tickResumeTimer = null;
    const DEMO_NAMES = ['Budi Santoso', 'Siti Rahayu', 'Agus Pratama', 'Dewi Lestari', 'Rina Kusuma', 'Joko Nugroho', 'Ani Wijaya', 'Eko Saputra', 'Putri Halim', 'Rudi Setiawan', 'Maya Utami', 'Fajar Hidayat', 'Indah Purnama', 'Yoga Siregar', 'Sari Gunawan', 'Dimas Prakoso'];

    function deepMerge(target, src) {
        Object.keys(src).forEach(k => {
            const v = src[k];
            if (v && typeof v === 'object' && !Array.isArray(v)) target[k] = deepMerge(target[k] && typeof target[k] === 'object' ? target[k] : {}, v);
            else target[k] = v;
        });
        return target;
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

    /** Mode 1-1 (K-24): tick berbunyi lagi untuk kotak yang masih mengacak setelah suara reveal (±0,6 s). */
    function lanjutkanTickNanti() {
        clearTimeout(tickResumeTimer);
        tickResumeTimer = setTimeout(() => {
            tickResumeTimer = null;
            if (state === 'revealing' && scene.cards.some(c => c.state === 'spinning')) startTicks();
        }, 600);
    }

    // ------------------------------------------------------------------
    // Tata letak panggung
    // ------------------------------------------------------------------
    function applyStage() {
        stageEl.style.setProperty('--gold', opsi.palet.emas);
        stageEl.style.setProperty('--title-font', `"${opsi.fontJudul}"`);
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
        stageEl.style.setProperty('--header-h', headerH + 'px');
        stageEl.style.setProperty('--title-size', Math.round(headerH * (portrait ? 0.32 : 0.5)) + 'px');

        const box = stage.contentBox();
        const gapTop = Math.round(spec.baseHeight * 0.025);
        const footer = Math.round(spec.baseHeight * 0.04);
        return { x: box.x, y: box.y + headerH + gapTop, width: box.width, height: box.height - headerH - gapTop - footer };
    }

    function slotCount() {
        if (CFG.preview) return Math.max(1, CFG.hadiah.sisa || CFG.hadiah.jumlah || 6);
        return Math.max(1, CFG.hadiah.sisa);
    }

    /** Status untuk operator saja (panel), tidak tampil di panggung (R-06). */
    function setStatus(text) {
        const el = $('opStatus');
        if (el) el.textContent = text || '';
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
    // Bangun scene
    // ------------------------------------------------------------------
    function build() {
        applyStage();
        if (scene) scene.dispose();
        scene = new UndianScene3D($('scene3d'), stage, opsi);
        const layout = scene.buildCards(slotCount(), cardArea());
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
            if (document.fonts && document.fonts.load) {
                await Promise.race([
                    Promise.all([opsi.fontNama, opsi.fontJudul, 'Inter'].map(f => document.fonts.load(`800 64px "${f}"`))),
                    new Promise(r => setTimeout(r, 2500)),
                ]);
            }
            await UndianScene3D.muatLatar(CFG.latar); // gambar latar siap sebelum scene dibangun (R-20)
            build();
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
                build();
                runDemo();
            });
            return;
        }

        initSounds();
        bindUi();
        siarkan({ aksi: 'siap', hadiah_id: CFG.hadiah.id, ronde_id: CFG.ronde.id, preset_id: CFG.preset.id || '', tampilan: JSON.stringify(CFG.preset.config || {}) });
        setStatus(CFG.hadiah.sisa > 0 ? 'Siap diundi' : 'Kuota hadiah sudah penuh');
        updateButtons();
    }

    // ------------------------------------------------------------------
    // Demo pratinjau
    // ------------------------------------------------------------------
    let demoRun = 0;
    function demoTeks(i) {
        const nama = DEMO_NAMES[i % DEMO_NAMES.length];
        const kupon = 'KUPON-' + String(1001 + i);
        return opsi.formatTampil === 'kupon' ? kupon : opsi.formatTampil === 'both' ? `${nama} (${kupon})` : nama;
    }

    async function runDemo() {
        const run = ++demoRun;
        const wait = ms => new Promise(r => setTimeout(r, ms));
        const nama = DEMO_NAMES.map((_, i) => demoTeks(i));
        while (run === demoRun) {
            await wait(1000);
            if (run !== demoRun) return;
            await countdown(() => run !== demoRun);
            if (run !== demoRun) return;
            scene.spinAll(nama);
            await wait(2000);
            for (let i = 0; i < scene.cards.length && run === demoRun; i++) {
                scene.reveal(i, { display: nama[i % nama.length] });
                await wait(Math.min(300, 1800 / scene.cards.length));
            }
            if (run !== demoRun) return;
            await wait(900);
            scene.celebrate();
            await wait(5000);
            if (run !== demoRun) return;
            scene.resetCards();
        }
    }

    // ------------------------------------------------------------------
    // API
    // ------------------------------------------------------------------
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

    /**
     * Hitung mundur 3-2-1 (R-15): lapisan gelap + blur memudar masuk, angka
     * beranimasi, lalu lapisan memudar keluar — promise selesai saat lapisan
     * mulai memudar sehingga tahap acak dimulai tanpa jeda.
     * @param {() => boolean} [batal] untuk demo pratinjau yang dihentikan
     */
    function countdown(batal) {
        if (!opsi.countdown || !window.gsap) return Promise.resolve();
        const el = $('countdown');
        const num = $('countdownNum');
        gsap.killTweensOf([el, num]);
        el.hidden = false;
        return new Promise(resolve => {
            const tl = gsap.timeline();
            tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power1.out' });
            ['3', '2', '1'].forEach(n => {
                tl.add(() => {
                    if (batal && batal()) { tl.kill(); el.hidden = true; resolve(); return; }
                    num.textContent = n;
                    play('tick');
                })
                  .fromTo(num, { scale: 2.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2)' })
                  .to(num, { scale: 0.6, opacity: 0, duration: 0.4, ease: 'power2.in' }, '+=0.15');
            });
            tl.add(resolve)
              .to(el, { opacity: 0, duration: 0.25, ease: 'power1.in', onComplete: () => { el.hidden = true; } });
        });
    }

    async function start() {
        if (state !== 'idle' || CFG.hadiah.sisa <= 0) return;
        state = 'starting';
        updateButtons();
        try {
            const res = await api('/start', { hadiah_id: CFG.hadiah.id, ronde_id: CFG.ronde.id, preset_id: CFG.preset.id || '', tampilan: JSON.stringify(CFG.preset.config || {}) });
            if (!res.success) throw new Error(res.message || 'Gagal memulai undian');
            token = res.token;
            winners = null;
            revealed = 0;
            await countdown();
            play('start');
            scene.spinAll(res.candidates && res.candidates.length ? res.candidates : DEMO_NAMES);
            startTicks();
            state = 'spinning';
            setStatus('Mengundi…');
        } catch (e) {
            state = 'idle';
            toast(e.message, 'error', 6000);
        }
        updateButtons();
    }

    async function fetchWinners(mode) {
        if (winners) return true;
        state = 'drawing';
        updateButtons();
        try {
            const res = await api('/stop', { token, mode });
            if (!res.success) throw new Error(res.message || 'Gagal menentukan pemenang');
            // Satu baris teks sesuai format tampil (R-07) — tanpa nomor & teks kedua
            winners = res.winners.map(w => ({ display: w.display, urutan: w.urutan, slot: w.slot }));
            CFG.hadiah.sisa = res.summary ? res.summary.sisa_kuota : 0;
            $('opSisa') && ($('opSisa').textContent = CFG.hadiah.sisa);
            state = 'revealing';
            return true;
        } catch (e) {
            toast(e.message, 'error', 8000);
            state = 'spinning';
            updateButtons();
            return false;
        }
    }

    async function revealOne() {
        if (!['spinning', 'revealing'].includes(state)) return;
        if (!(await fetchWinners('one'))) return;
        if (revealed >= winners.length) return;
        const i = revealed++;
        const sisa = revealed < winners.length;
        siarkan({ aksi: 'buka', dibuka: revealed });
        updateButtons();
        setStatus(`Pemenang ${i + 1} dari ${winners.length}`);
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

    async function revealAll() {
        if (!['spinning', 'revealing'].includes(state)) return;
        if (!(await fetchWinners('all'))) return;
        const start = revealed;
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

    function finish() {
        hentikanSuaraPutaran();
        state = 'done';
        // Kotak yang tidak terisi (peserta eligible < kuota) dikembalikan kosong
        for (let i = winners.length; i < scene.cards.length; i++) scene.kosongkan(i);
        play('win');
        setTimeout(() => play('fanfare'), 600);
        scene.celebrate();
        setStatus(`Selesai — ${winners.length} pemenang ${CFG.hadiah.nama}`);
        if (winners.length < scene.cards.length) {
            toast(`Hanya ${winners.length} peserta yang memenuhi syarat dari ${scene.cards.length} kuota.`, 'error', 8000);
        }
        token = null;
        updateButtons();
    }

    async function cancel() {
        if (state !== 'spinning' || winners) return;
        hentikanSuaraPutaran();
        try { await api('/release-lock', { token }); } catch (e) { /* abaikan */ }
        token = null;
        state = 'idle';
        scene.resetCards();
        setStatus('Putaran dibatalkan — belum ada pemenang');
        updateButtons();
    }

    // ------------------------------------------------------------------
    // UI operator
    // ------------------------------------------------------------------
    function updateButtons() {
        const set = (id, on) => { const b = $(id); if (b) b.disabled = !on; };
        set('btnStart', state === 'idle' && CFG.hadiah.sisa > 0);
        set('btnOne', state === 'spinning' || (state === 'revealing' && winners && revealed < winners.length));
        set('btnAll', state === 'spinning' || (state === 'revealing' && winners && revealed < winners.length));
        set('btnCancel', state === 'spinning' && !winners);
        const again = $('btnAgain');
        if (again) again.hidden = !(state === 'done' && CFG.hadiah.sisa > 0);
        $('btnStart') && ($('btnStart').hidden = state === 'done');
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
        $('btnStart').onclick = start;
        $('btnOne').onclick = revealOne;
        $('btnAll').onclick = revealAll;
        $('btnCancel').onclick = cancel;
        $('btnAgain').onclick = () => location.reload();
        $('btnSound').onclick = toggleSound;
        $('btnFull').onclick = toggleFullscreen;
        $('btnHide').onclick = () => $('operator').classList.toggle('is-hidden');
        $('btnSound').textContent = soundOn ? '🔊' : '🔇';

        document.addEventListener('keydown', e => {
            if (e.target.closest && e.target.closest('input, textarea, select')) return;
            const k = e.key.toLowerCase();
            if (k === ' ' || k === 'enter') { e.preventDefault(); state === 'idle' ? start() : revealOne(); }
            else if (k === 's' || k === 'arrowright') revealOne();
            else if (k === 'a') revealAll();
            else if (k === 'escape') cancel();
            else if (k === 'm') toggleSound();
            else if (k === 'f') toggleFullscreen();
            else if (k === 'h') $('operator').classList.toggle('is-hidden');
            else if (k === 'r' && state === 'done' && CFG.hadiah.sisa > 0) location.reload();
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

        // Lepas kunci bila tab ditutup saat putaran berjalan (belum ada pemenang)
        window.addEventListener('beforeunload', e => {
            if (state === 'spinning' && token && !winners) {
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
