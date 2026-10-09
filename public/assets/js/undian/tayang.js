/*!
 * Layar publik read-only (layar kedua) — mengikuti undian tanpa kendali.
 *
 * Status dari server (GET /tayang/{token}/status, polling ±1 dtk + ETag/304):
 *   menunggu → siap (hadiah berikutnya) → mengundi (teks nama berganti)
 *   → pemenang (hanya yang sudah dibuka operator) | batal
 * Pemenang hanya ada di respons setelah server menyimpannya (aturan domain #1).
 *
 * Berdiri sendiri: DOM + GSAP + kanvas 2D (confetti/kembang api). Hanya
 * memakai UndianStage (stage.js) untuk panggung rasio acara (aturan #5);
 * tidak bergantung pada scene3d.js/opsi-layar.js layar operator. Opsi tampilan
 * (`tampilan`) sudah dinormalkan server (SiaranService::configTampilan).
 */
(function () {
    'use strict';

    const CFG = window.TAYANG;
    const $ = id => document.getElementById(id);
    const stageEl = $('stage');
    const spec = CFG.stage;
    const gsap = window.gsap;

    let stage = null;
    let opsi = { font: 'Montserrat', kolom: 0, rasioKotak: 3.2, gambar: true, efek: 'both', redup: 30 };
    let kotak = [];        // [{ el, nama, sub, state: 'tanya'|'acak'|'menang' }]
    let sampel = ['?'];
    let etag = CFG.etag || null;
    let gagal = 0;
    let cur = { kunci: null, status: null, dibuka: 0, rayakan: false };

    // ------------------------------------------------------------------
    // Tata letak (unit panggung)
    // ------------------------------------------------------------------
    function areaKotak() {
        const ratio = spec.baseWidth / spec.baseHeight;
        const portrait = ratio < 1;
        stageEl.classList.toggle('is-portrait', portrait);

        const headerH = Math.round(spec.baseHeight * (portrait ? 0.16 : ratio >= 2.5 ? 0.24 : 0.19));
        stageEl.style.setProperty('--header-h', headerH + 'px');
        stageEl.style.setProperty('--title-size', Math.round(headerH * (portrait ? 0.32 : 0.5)) + 'px');

        const box = stage.contentBox();
        const gapTop = Math.round(spec.baseHeight * 0.03);
        const footer = Math.round(spec.baseHeight * 0.07);
        return { x: box.x, y: box.y + headerH + gapTop, width: box.width, height: box.height - headerH - gapTop - footer };
    }

    /** Grid dengan kotak terbesar untuk n kotak (kolom tetap bila opsi.kolom > 0). */
    function grid(n, w, h, aspect, kolomTetap) {
        const gap = Math.round(Math.min(w, h) * 0.025);
        const ukur = cols => {
            const rows = Math.ceil(n / cols);
            const cellW = (w - gap * (cols - 1)) / cols;
            const cellH = (h - gap * (rows - 1)) / rows;
            const bw = Math.min(cellW, cellH * aspect);
            // Boleh sedikit lebih tinggi dari rasio ideal bila ruang vertikal berlebih
            return { cols, rows, gap, bw: Math.floor(bw), bh: Math.floor(Math.min(cellH, (bw / aspect) * 1.3)) };
        };
        if (kolomTetap > 0) return ukur(Math.min(kolomTetap, n));
        let best = ukur(1);
        for (let c = 2; c <= n; c++) {
            const m = ukur(c);
            if (m.bw * m.bh > best.bw * best.bh + 0.5) best = m;
        }
        return best;
    }

    function bangunKotak(n) {
        const lapisan = $('kartu');
        lapisan.textContent = '';
        kotak = [];
        if (!n) return;

        const a = areaKotak();
        const g = grid(n, a.width, a.height, opsi.rasioKotak, opsi.kolom);
        const gw = g.cols * g.bw + (g.cols - 1) * g.gap;
        const gh = g.rows * g.bh + (g.rows - 1) * g.gap;
        const x0 = a.x + (a.width - gw) / 2;
        const y0 = a.y + (a.height - gh) / 2;

        for (let i = 0; i < n; i++) {
            const row = Math.floor(i / g.cols);
            const diBaris = row === g.rows - 1 ? n - row * g.cols : g.cols;
            const col = (i % g.cols) + (g.cols - diBaris) / 2;
            const el = document.createElement('div');
            el.className = 'kotak is-tanya';
            el.style.cssText = `left:${x0 + col * (g.bw + g.gap)}px;top:${y0 + row * (g.bh + g.gap)}px;width:${g.bw}px;height:${g.bh}px;--h:${g.bh}px;--font:"${opsi.font}"`;
            el.innerHTML = '<div class="kotak-nama">?</div><div class="kotak-sub"></div>';
            lapisan.appendChild(el);
            kotak.push({ el, nama: el.firstChild, sub: el.lastChild, state: 'tanya' });
        }
        if (gsap) gsap.from(lapisan.children, { opacity: 0, y: 30, duration: 0.6, stagger: Math.min(0.05, 0.6 / n), ease: 'power2.out' });
    }

    function setKotak(k, state, nama, sub) {
        k.state = state;
        k.el.className = 'kotak is-' + state;
        k.nama.textContent = nama;
        k.sub.textContent = sub || '';
    }

    // ------------------------------------------------------------------
    // Latar (R-20): gambar latar hadiah → acara, cover + penggelap
    // ------------------------------------------------------------------
    let latarAktif = null;
    function latar(url) {
        const el = $('latarGambar');
        el.style.setProperty('--redup', Math.max(0, Math.min(80, +opsi.redup || 0)) / 100);
        url = url || null; // path dari akar situs (Tayang::tanpaHost)
        if (url === latarAktif) return;
        latarAktif = url;
        if (!url) { el.classList.remove('is-ada'); return; }
        // Muat dulu; gagal dimuat → tetap gradien bawaan
        const img = new Image();
        img.onload = () => {
            if (latarAktif !== url) return;
            el.style.backgroundImage = `url("${url.replace(/["\\]/g, '\\$&')}")`;
            el.classList.add('is-ada');
        };
        img.onerror = () => { if (latarAktif === url) el.classList.remove('is-ada'); };
        img.src = url;
    }

    // ------------------------------------------------------------------
    // Header, status
    // ------------------------------------------------------------------
    function setStatus(text) { $('status').textContent = text || ''; }

    function header(s) {
        const h = s.hadiah;
        $('header').hidden = !h;
        $('idle').hidden = !!h;
        document.title = (h ? h.nama + ' — ' : '') + s.acara.nama + ' — Layar Publik';
        if (!h) {
            $('idleTitle').textContent = s.acara.nama;
            $('idleEyebrow').textContent = [s.acara.tempat, s.acara.kota].filter(Boolean).join(' · ') || 'Undian';
            return;
        }
        $('eyebrow').textContent = [s.ronde && s.ronde.nama, s.acara.nama, s.acara.kota].filter(Boolean).join(' · ');
        $('judul').textContent = h.nama;
        $('jumlahNum').textContent = s.slot || s.total || '';

        const ada = !!(h.gambar && opsi.gambar);
        $('gambar').hidden = !ada;
        $('header').classList.toggle('ada-gambar', ada);
        const img = $('gambar').querySelector('img');
        if (ada && img.getAttribute('src') !== h.gambar) img.src = h.gambar;
    }

    // ------------------------------------------------------------------
    // Terapkan status server
    // ------------------------------------------------------------------
    function terapkan(s) {
        if (s.tampilan) opsi = Object.assign(opsi, s.tampilan);
        latar(s.latar);
        header(s);

        // Putaran/hadiah/tampilan baru → kotak dibangun ulang
        const n = s.hadiah ? Math.max(1, s.slot || s.total || 1) : 0;
        const kunci = JSON.stringify([s.putaran, n, s.tampilan]);
        if (kunci !== cur.kunci) {
            bangunKotak(n);
            efek.stop();
            cur = { kunci, status: null, dibuka: 0, rayakan: false };
        }
        if (s.sampel && s.sampel.length) sampel = s.sampel;

        switch (s.status) {
            case 'siap':
                setStatus('Bersiap — undian segera dimulai');
                break;
            case 'mengundi':
                acak();
                setStatus('Mengundi…');
                break;
            case 'pemenang':
                if (s.dibuka < s.total) acak();
                buka(s);
                break;
            case 'batal':
                kotak.forEach(k => setKotak(k, 'tanya', '?'));
                setStatus(s.pesan || 'Putaran dibatalkan — belum ada pemenang');
                break;
            default: // menunggu
                setStatus('');
        }
        cur.status = s.status;
    }

    function acak() {
        kotak.forEach(k => { if (k.state === 'tanya') setKotak(k, 'acak', pilihNama()); });
    }

    function pilihNama() { return sampel[Math.floor(Math.random() * sampel.length)]; }

    // Satu timer untuk semua kotak yang sedang mengacak (kotak diam, teks berganti)
    setInterval(() => kotak.forEach(k => { if (k.state === 'acak') k.nama.textContent = pilihNama(); }), 70);

    function buka(s) {
        const baru = s.pemenang.slice(cur.dibuka);
        const kunci = cur.kunci;
        if (!baru.length) return selesai(s);

        cur.dibuka = s.pemenang.length;
        const banyak = baru.length > 1;
        const jeda = banyak ? Math.max(60, Math.min(250, 2400 / baru.length)) : 0;
        setStatus(s.dibuka < s.total ? `Pemenang ${s.dibuka} dari ${s.total}` : 'Selamat kepada para pemenang!');

        baru.forEach((w, i) => setTimeout(() => {
            if (cur.kunci !== kunci) return;
            const k = kotak[w.slot - 1];
            if (!k) return;
            setKotak(k, 'menang', w.display, w.sub);
            if (gsap) gsap.fromTo(k.el, { scale: 1.18 }, { scale: 1, duration: banyak ? 0.45 : 0.8, ease: 'elastic.out(1, 0.5)' });
            if (!banyak) efek.percik(k.el);
        }, i * jeda));
        setTimeout(() => { if (cur.kunci === kunci) selesai(s); }, baru.length * jeda + 600);
    }

    function selesai(s) {
        if (cur.rayakan || s.dibuka < s.total) return;
        cur.rayakan = true;
        // Kotak tanpa pemenang (peserta eligible < kuota) kembali kosong
        kotak.slice(s.total).forEach(k => setKotak(k, 'tanya', '?'));
        efek.rayakan(opsi.efek);
        setStatus(s.total ? `Selamat kepada ${s.total} pemenang ${s.hadiah.nama}!` : '');
    }

    // ------------------------------------------------------------------
    // Efek: confetti dari 4 sisi & kembang api (kanvas 2D)
    // ------------------------------------------------------------------
    const efek = (function () {
        const cv = $('efek');
        const ctx = cv.getContext('2d');
        const W = spec.baseWidth, H = spec.baseHeight;
        const WARNA = ['#fbbf24', '#fde68a', '#ffffff', '#a78bfa', '#f472b6', '#67e8f9', '#4ade80'];
        let p = [];
        let raf = 0;
        let k = 1;

        function ukuran() {
            k = Math.min(1, Math.max(0.3, stage ? stage.deviceScale : 1));
            cv.width = Math.round(W * k);
            cv.height = Math.round(H * k);
        }

        const acakAntara = (a, b) => a + Math.random() * (b - a);
        const warna = () => WARNA[Math.floor(Math.random() * WARNA.length)];

        function confetti(x, y, sudut, n, kuat) {
            for (let i = 0; i < n; i++) {
                const a = sudut + acakAntara(-0.5, 0.5);
                const v = acakAntara(0.4, 1) * kuat;
                p.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: H * 0.0006, s: acakAntara(H * 0.006, H * 0.013),
                    r: Math.random() * 6, vr: acakAntara(-0.3, 0.3), c: warna(), umur: acakAntara(150, 260), jenis: 'kertas' });
            }
        }

        function kembangApi(x, y) {
            const c = warna();
            const n = 70;
            for (let i = 0; i < n; i++) {
                const a = (i / n) * Math.PI * 2;
                const v = acakAntara(0.5, 1) * H * 0.009;
                p.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: H * 0.00012, s: H * 0.004, c, umur: acakAntara(60, 95), jenis: 'api' });
            }
        }

        function loop() {
            ctx.setTransform(k, 0, 0, k, 0, 0);
            ctx.clearRect(0, 0, W, H);
            p = p.filter(o => (o.umur -= 1) > 0 && o.y < H * 1.1);
            for (const o of p) {
                o.vy += o.g;
                o.vx *= o.jenis === 'api' ? 0.97 : 0.99;
                o.vy *= o.jenis === 'api' ? 0.97 : 0.995;
                o.x += o.vx;
                o.y += o.vy;
                ctx.globalAlpha = Math.min(1, o.umur / 40);
                ctx.fillStyle = o.c;
                if (o.jenis === 'api') {
                    ctx.beginPath();
                    ctx.arc(o.x, o.y, o.s, 0, Math.PI * 2);
                    ctx.fill();
                } else {
                    o.r += o.vr;
                    ctx.save();
                    ctx.translate(o.x, o.y);
                    ctx.rotate(o.r);
                    ctx.fillRect(-o.s / 2, -o.s / 4, o.s, o.s / 2);
                    ctx.restore();
                }
            }
            raf = p.length ? requestAnimationFrame(loop) : 0;
            if (!raf) ctx.clearRect(0, 0, W, H);
        }
        const jalan = () => { if (!raf) raf = requestAnimationFrame(loop); };

        return {
            ukuran,
            stop() { p = []; },
            percik(el) {
                const x = el.offsetLeft + el.offsetWidth / 2, y = el.offsetTop + el.offsetHeight / 2;
                confetti(x, y, -Math.PI / 2, 40, H * 0.012);
                jalan();
            },
            rayakan(jenis) {
                if (jenis === 'none') return;
                const v = H * 0.022;
                for (let t = 0; t < 4; t++) {
                    setTimeout(() => {
                        if (jenis !== 'fireworks') {
                            confetti(0, H * 0.6, -Math.PI / 4, 45, v);          // kiri
                            confetti(W, H * 0.6, -Math.PI * 3 / 4, 45, v);      // kanan
                            confetti(acakAntara(0, W), -10, Math.PI / 2, 35, v * 0.3); // atas
                            confetti(acakAntara(W * 0.2, W * 0.8), H, -Math.PI / 2, 35, v * 1.1); // bawah
                        }
                        if (jenis !== 'confetti') {
                            kembangApi(acakAntara(W * 0.15, W * 0.85), acakAntara(H * 0.15, H * 0.5));
                            kembangApi(acakAntara(W * 0.15, W * 0.85), acakAntara(H * 0.15, H * 0.5));
                        }
                        jalan();
                    }, t * 700);
                }
            },
        };
    })();

    // ------------------------------------------------------------------
    // Polling + indikator koneksi
    // ------------------------------------------------------------------
    function koneksi(teks, mati) {
        const el = $('koneksi');
        el.hidden = !teks;
        el.textContent = teks || '';
        el.classList.toggle('is-mati', !!mati);
    }

    async function poll() {
        let jeda = CFG.interval;
        try {
            const headers = { Accept: 'application/json' };
            if (etag) headers['If-None-Match'] = etag;
            // no-store + If-None-Match manual: server menjawab 304 tanpa isi bila tidak berubah
            const res = await fetch(CFG.status, { cache: 'no-store', credentials: 'omit', headers });

            if (res.status === 404) {
                koneksi('Layar publik dinonaktifkan — minta URL baru ke operator', true);
                jeda = 30000;
            } else if (res.status === 304) {
                koneksi('');
            } else if (!res.ok) {
                throw new Error('HTTP ' + res.status);
            } else {
                const s = await res.json();
                etag = res.headers.get('ETag');
                koneksi('');
                try { terapkan(s); } catch (e) { console.error(e); }
            }
            gagal = 0;
        } catch (e) {
            gagal++;
            // Satu kegagalan sesaat tidak perlu ditampilkan
            if (gagal >= 2) koneksi('Koneksi terputus — mencoba lagi…');
            jeda = Math.min(10000, 1000 * 2 ** Math.min(gagal - 1, 4));
        }
        if (document.hidden) jeda = Math.max(jeda, 5000);
        setTimeout(poll, jeda);
    }

    // ------------------------------------------------------------------
    // Layar penuh & kursor
    // ------------------------------------------------------------------
    function toggleFullscreen() {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen().catch(() => {});
    }

    function bindUi() {
        document.addEventListener('dblclick', toggleFullscreen);
        document.addEventListener('keydown', e => { if (e.key.toLowerCase() === 'f') toggleFullscreen(); });
        let idle;
        const wake = () => {
            document.body.classList.remove('hide-cursor');
            clearTimeout(idle);
            idle = setTimeout(() => document.body.classList.add('hide-cursor'), 3000);
        };
        document.addEventListener('mousemove', wake);
        wake();
    }

    async function boot() {
        stage = new UndianStage.Stage($('viewport'), stageEl, spec);
        efek.ukuran();
        stage.onResize(efek.ukuran);
        if (document.fonts && document.fonts.load) {
            await Promise.race([
                Promise.all(['Bebas Neue', 'Montserrat', 'Inter', opsi.font].map(f => document.fonts.load(`800 64px "${f}"`))),
                new Promise(r => setTimeout(r, 2500)),
            ]);
        }
        try { terapkan(CFG.awal); } catch (e) { console.error(e); }
        bindUi();
        setTimeout(poll, CFG.interval);
    }

    boot();
})();
