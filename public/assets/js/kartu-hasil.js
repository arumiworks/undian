/**
 * Kartu hasil undian (PNG) per hadiah — digambar di browser dengan <canvas> 2D.
 *
 * Data: GET pemenang/hasil/<id hadiah>[?ronde=<id>] (JSON, acara aktif saja).
 * Tanpa library & tanpa internet: font Inter/Montserrat lokal dari
 * assets/fonts/fonts.css (dimuat layout admin), gambar hadiah diambil lewat
 * fetch() same-origin → blob, sehingga canvas tidak "tainted" dan toBlob() aman.
 *
 * Pemakaian di halaman:
 *   <button data-kartu-hasil="<?= base_url('pemenang/hasil/3') ?>" data-rasio="16:9">PNG</button>
 *   (tanpa data-rasio → nilai <select id="kartu-rasio">, default 16:9)
 *   atau dari JS: await KartuHasil.unduh(url, '1:1')
 *
 * Banyak pemenang: grid kolom dengan ukuran huruf terbesar yang masih muat;
 * di atas MAKS_PER_HALAMAN pemenang dibagi ke beberapa PNG (hasil-<hadiah>-1.png, -2, …).
 */
(function (global) {
    'use strict';

    const UKURAN = { '16:9': [1920, 1080], '1:1': [1080, 1080] };
    const MAKS_PER_HALAMAN = { '16:9': 100, '1:1': 60 };
    /** 16:9 dengan pemenang sebanyak ini atau kurang memakai panel gambar besar di kiri. */
    const BATAS_PANEL = 24;

    const WARNA = {
        latar1: '#0b1a45',
        latar2: '#1e3a8a',
        aksen: '#facc15',
        teks: '#ffffff',
        redup: '#cbd5e1',
        samar: 'rgba(203, 213, 225, 0.75)',
        panel: 'rgba(255, 255, 255, 0.07)',
        garis: 'rgba(255, 255, 255, 0.16)',
        primer: '#1e3a8a',
    };
    const JUDUL = 'Montserrat, Inter, sans-serif';
    const TEKS = 'Inter, sans-serif';

    // ---------------------------------------------------------------- util

    function slug(teks) {
        return String(teks || 'hadiah')
            .toLowerCase()
            .normalize('NFKD').replace(/[̀-ͯ]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '') || 'hadiah';
    }

    function font(berat, ukuran, keluarga) {
        return `${berat} ${Math.round(ukuran * 10) / 10}px ${keluarga}`;
    }

    /** Potong teks dengan "…" agar lebarnya ≤ maks (font sudah di-set di ctx). */
    function potong(ctx, teks, maks) {
        teks = String(teks);
        if (ctx.measureText(teks).width <= maks) {
            return teks;
        }
        let lo = 0;
        let hi = teks.length;
        while (lo < hi) {
            const mid = Math.ceil((lo + hi) / 2);
            if (ctx.measureText(teks.slice(0, mid).trimEnd() + '…').width <= maks) {
                lo = mid;
            } else {
                hi = mid - 1;
            }
        }
        return teks.slice(0, lo).trimEnd() + '…';
    }

    /** Pecah teks menjadi ≤ maksBaris baris selebar ≤ maks (baris terakhir dipotong "…"). */
    function bungkus(ctx, teks, maks, maksBaris) {
        const kata = String(teks).split(/\s+/).filter(Boolean);
        const baris = [];
        let kini = '';
        for (let i = 0; i < kata.length; i++) {
            const coba = kini ? kini + ' ' + kata[i] : kata[i];
            if (ctx.measureText(coba).width <= maks || !kini) {
                kini = coba;
                continue;
            }
            baris.push(kini);
            kini = kata[i];
            if (baris.length === maksBaris - 1) {
                kini = kata.slice(i).join(' ');
                break;
            }
        }
        if (kini) {
            baris.push(kini);
        }
        return baris.slice(0, maksBaris).map((b) => potong(ctx, b, maks));
    }

    /** Ukuran huruf terbesar (≤ maks, ≥ min) agar teks muat selebar `lebar`. */
    function pasUkuran(ctx, teks, berat, keluarga, maks, min, lebar) {
        ctx.font = font(berat, 100, keluarga);
        const per100 = ctx.measureText(String(teks)).width || 1;
        return Math.max(min, Math.min(maks, (lebar / per100) * 100));
    }

    function kotakBulat(ctx, x, y, w, h, r) {
        r = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
    }

    /** Bagi n pemenang ke halaman yang isinya rata (mis. 130 → 65 + 65). */
    function bagiHalaman(n, maks) {
        const jumlah = Math.max(1, Math.ceil(n / maks));
        const per = Math.ceil(n / jumlah);
        const hasil = [];
        for (let i = 0; i < jumlah; i++) {
            hasil.push([i * per, Math.min(n, (i + 1) * per)]);
        }
        return hasil;
    }

    /**
     * Tata letak grid nama (urut ke bawah per kolom).
     * Mencoba 1..maksKolom kolom dan dua gaya kupon (di bawah nama / sebaris),
     * memilih yang memberi huruf nama terbesar.
     *
     * @returns {{kolom:number, baris:number, ukuran:number, tinggiBaris:number, lebarKolom:number, sebaris:boolean, lebarNomor:number}}
     */
    function aturGrid(ctx, daftar, w, h, opsi) {
        const n = daftar.length;
        const adaKupon = daftar.some((d) => d.kupon);
        const jarak = opsi.jarakKolom;

        ctx.font = font(700, 100, TEKS);
        const namaTerpanjang = Math.max(1, ...daftar.map((d) => ctx.measureText(d.nama).width)) / 100;
        ctx.font = font(500, 100, TEKS);
        const kuponTerpanjang = adaKupon ? Math.max(...daftar.map((d) => ctx.measureText(d.kupon || '').width)) / 100 : 0;
        ctx.font = font(700, 100, TEKS);
        const nomor = (ctx.measureText(String(opsi.nomorAkhir) + '.').width / 100) + 0.45;

        let terbaik = null;
        const gaya = adaKupon ? [false, true] : [false];

        for (let kolom = 1; kolom <= Math.min(opsi.maksKolom, n); kolom++) {
            const baris = Math.ceil(n / kolom);
            const lebarKolom = (w - (kolom - 1) * jarak) / kolom;

            for (const sebaris of gaya) {
                // tinggi satu baris relatif ukuran huruf nama
                const faktorTinggi = (sebaris || !adaKupon ? 1.25 : 1.25 + 0.6 * 1.3) + 0.45;
                const lebarRel = nomor + (sebaris ? namaTerpanjang + 0.5 + kuponTerpanjang * 0.62 : Math.max(namaTerpanjang, kuponTerpanjang * 0.6));
                const batasTinggi = h / baris / faktorTinggi;
                const batasLebar = lebarKolom / lebarRel;
                // nama panjang boleh dipotong "…" bila huruf sudah di batas minimum
                const ukuran = Math.min(opsi.maksHuruf, batasTinggi, Math.max(batasLebar, Math.min(opsi.minHuruf, batasTinggi)));

                if (!terbaik || ukuran > terbaik.ukuran + 0.25) {
                    terbaik = { kolom, baris, ukuran, lebarKolom, sebaris, faktorTinggi, lebarNomor: nomor * ukuran };
                }
            }
        }

        terbaik.tinggiBaris = Math.min(h / terbaik.baris, terbaik.ukuran * (terbaik.faktorTinggi + 0.35));
        terbaik.lebarNomor = nomor * terbaik.ukuran;
        return terbaik;
    }

    // ------------------------------------------------------------- gambar

    async function muatGambar(url) {
        if (!url || typeof createImageBitmap !== 'function') {
            return null;
        }
        const kandidat = [];
        try {
            const u = new URL(url, location.href);
            if (u.origin !== location.origin) {
                // baseURL berbeda host (mis. localhost vs 127.0.0.1): coba path yang sama di origin ini
                kandidat.push(location.origin + u.pathname);
            }
            kandidat.push(u.href);
        } catch (e) {
            return null;
        }
        for (const src of kandidat) {
            try {
                const res = await fetch(src, { credentials: 'same-origin' });
                if (!res.ok) {
                    continue;
                }
                return await createImageBitmap(await res.blob());
            } catch (e) {
                // lanjut kandidat berikutnya
            }
        }
        return null;
    }

    async function muatFont() {
        if (!document.fonts || !document.fonts.load) {
            return;
        }
        try {
            await Promise.all([
                document.fonts.load(font(800, 40, 'Montserrat')),
                document.fonts.load(font(400, 40, 'Inter')),
                document.fonts.load(font(500, 40, 'Inter')),
                document.fonts.load(font(700, 40, 'Inter')),
            ]);
        } catch (e) {
            // font cadangan sistem tetap dipakai
        }
    }

    // ---------------------------------------------------------- menggambar

    function latar(ctx, W, H) {
        const g = ctx.createLinearGradient(0, 0, W, H);
        g.addColorStop(0, WARNA.latar1);
        g.addColorStop(1, WARNA.latar2);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        // ornamen lingkaran lembut
        ctx.save();
        ctx.globalAlpha = 0.07;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(W * 0.95, H * 0.08, H * 0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(W * 0.02, H * 1.02, H * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.fillStyle = WARNA.aksen;
        ctx.fillRect(0, 0, W, Math.round(H * 0.008));
    }

    /** Kop: label, nama acara, keterangan; kembalikan y garis bawah kop. */
    function kop(ctx, data, x, y, lebar, s) {
        ctx.textBaseline = 'alphabetic';
        ctx.textAlign = 'left';

        ctx.fillStyle = WARNA.aksen;
        ctx.font = font(700, 22 * s, TEKS);
        if ('letterSpacing' in ctx) {
            ctx.letterSpacing = `${4 * s}px`;
        }
        ctx.fillText('HASIL UNDIAN', x, y + 22 * s);
        if ('letterSpacing' in ctx) {
            ctx.letterSpacing = '0px';
        }

        const ukuranAcara = pasUkuran(ctx, data.acara.nama || 'Acara', 800, JUDUL, 52 * s, 30 * s, lebar);
        ctx.fillStyle = WARNA.teks;
        ctx.font = font(800, ukuranAcara, JUDUL);
        ctx.fillText(potong(ctx, data.acara.nama || 'Acara', lebar), x, y + 22 * s + 14 * s + ukuranAcara);

        let bawah = y + 22 * s + 14 * s + ukuranAcara;
        if (data.acara.keterangan) {
            ctx.fillStyle = WARNA.redup;
            ctx.font = font(400, 24 * s, TEKS);
            ctx.fillText(potong(ctx, data.acara.keterangan, lebar), x, bawah + 38 * s);
            bawah += 38 * s;
        }

        bawah += 26 * s;
        ctx.fillStyle = WARNA.garis;
        ctx.fillRect(x, bawah, lebar, Math.max(1, 2 * s));
        return bawah;
    }

    /** Kartu putih berisi gambar hadiah (contain) atau inisial bila tanpa gambar. */
    function kartuGambar(ctx, gambar, nama, x, y, w, h, r) {
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
        ctx.shadowBlur = r;
        ctx.shadowOffsetY = r / 3;
        ctx.fillStyle = '#ffffff';
        kotakBulat(ctx, x, y, w, h, r);
        ctx.fill();
        ctx.restore();

        const pad = Math.min(w, h) * 0.08;
        if (gambar) {
            const skala = Math.min((w - pad * 2) / gambar.width, (h - pad * 2) / gambar.height);
            const gw = gambar.width * skala;
            const gh = gambar.height * skala;
            ctx.drawImage(gambar, x + (w - gw) / 2, y + (h - gh) / 2, gw, gh);
        } else {
            ctx.fillStyle = WARNA.primer;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.font = font(800, Math.min(w, h) * 0.42, JUDUL);
            ctx.fillText((String(nama).trim()[0] || '?').toUpperCase(), x + w / 2, y + h / 2);
            ctx.textAlign = 'left';
            ctx.textBaseline = 'alphabetic';
        }
    }

    /** Teks info hadiah (nama, brand/ronde, jumlah) mulai di (x, y); kembalikan y akhir. */
    function infoHadiah(ctx, data, x, y, lebar, s, maksBarisNama, ukuranNama) {
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = WARNA.teks;
        ctx.font = font(800, ukuranNama, JUDUL);
        const baris = bungkus(ctx, data.hadiah.nama, lebar, maksBarisNama);
        for (const b of baris) {
            y += ukuranNama * 1.12;
            ctx.fillText(b, x, y);
        }

        const sub = [data.hadiah.brand, data.ronde.length ? 'Ronde: ' + data.ronde.join(', ') : ''].filter(Boolean).join(' · ');
        if (sub) {
            ctx.fillStyle = WARNA.redup;
            ctx.font = font(500, 24 * s, TEKS);
            for (const b of bungkus(ctx, sub, lebar, 2)) {
                y += 34 * s;
                ctx.fillText(b, x, y);
            }
        }

        y += 58 * s;
        ctx.fillStyle = WARNA.aksen;
        ctx.font = font(800, 40 * s, JUDUL);
        const angka = String(data.pemenang.length);
        ctx.fillText(angka, x, y);
        const lebarAngka = ctx.measureText(angka + ' ').width;
        ctx.fillStyle = WARNA.redup;
        ctx.font = font(500, 26 * s, TEKS);
        ctx.fillText('pemenang', x + lebarAngka, y);
        return y;
    }

    /** Grid nama pemenang di dalam kotak (x, y, w, h). */
    function gridPemenang(ctx, daftar, mulai, x, y, w, h, s) {
        const opsi = {
            maksKolom: 6,
            jarakKolom: 36 * s,
            maksHuruf: 64 * s,
            minHuruf: 15 * s,
            nomorAkhir: mulai + daftar.length,
        };
        const g = aturGrid(ctx, daftar, w, h, opsi);
        const tinggiGrid = g.tinggiBaris * g.baris;
        const y0 = y + Math.max(0, (h - tinggiGrid) / 2);
        const ukuranKupon = g.ukuran * 0.6;

        ctx.textBaseline = 'alphabetic';
        daftar.forEach((d, i) => {
            const kol = Math.floor(i / g.baris);
            const brs = i % g.baris;
            const cx = x + kol * (g.lebarKolom + opsi.jarakKolom);
            const tinggiIsi = g.ukuran * (g.sebaris || !d.kupon ? 1.0 : 1.0 + 0.6 * 1.3);
            const cy = y0 + brs * g.tinggiBaris + (g.tinggiBaris - tinggiIsi) / 2 + g.ukuran * 0.86;

            // garis pemisah tipis antar baris
            if (brs > 0) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
                ctx.fillRect(cx, y0 + brs * g.tinggiBaris, g.lebarKolom, Math.max(1, s));
            }

            ctx.textAlign = 'right';
            ctx.fillStyle = WARNA.aksen;
            ctx.font = font(700, g.ukuran * 0.8, TEKS);
            ctx.fillText(String(mulai + i + 1) + '.', cx + g.lebarNomor - g.ukuran * 0.35, cy);

            ctx.textAlign = 'left';
            const xNama = cx + g.lebarNomor;
            const lebarNama = g.lebarKolom - g.lebarNomor;
            ctx.fillStyle = WARNA.teks;
            ctx.font = font(700, g.ukuran, TEKS);

            if (d.kupon && g.sebaris) {
                ctx.font = font(500, ukuranKupon, TEKS);
                const lebarKupon = Math.min(ctx.measureText(d.kupon).width, lebarNama * 0.45);
                ctx.font = font(700, g.ukuran, TEKS);
                const nama = potong(ctx, d.nama, lebarNama - lebarKupon - g.ukuran * 0.5);
                ctx.fillText(nama, xNama, cy);
                const akhirNama = xNama + ctx.measureText(nama).width + g.ukuran * 0.5;
                ctx.fillStyle = WARNA.samar;
                ctx.font = font(500, ukuranKupon, TEKS);
                ctx.fillText(potong(ctx, d.kupon, lebarKupon + 1), akhirNama, cy);
            } else {
                ctx.fillText(potong(ctx, d.nama, lebarNama), xNama, cy);
                if (d.kupon) {
                    ctx.fillStyle = WARNA.samar;
                    ctx.font = font(500, ukuranKupon, TEKS);
                    ctx.fillText(potong(ctx, d.kupon, lebarNama), xNama, cy + ukuranKupon * 1.45);
                }
            }
        });
    }

    function kaki(ctx, data, W, H, pad, s, halaman, totalHalaman) {
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = WARNA.samar;
        ctx.font = font(400, 20 * s, TEKS);
        ctx.textAlign = 'left';
        ctx.fillText('Dibuat ' + data.dibuat + ' · Sistem Undian', pad, H - pad * 0.55);
        if (totalHalaman > 1) {
            ctx.textAlign = 'right';
            ctx.fillText(`Halaman ${halaman} dari ${totalHalaman}`, W - pad, H - pad * 0.55);
            ctx.textAlign = 'left';
        }
    }

    /**
     * Gambar satu halaman kartu ke canvas baru.
     * @returns {HTMLCanvasElement}
     */
    function gambarHalaman(data, gambar, rasio, potongan, halaman, totalHalaman) {
        const [W, H] = UKURAN[rasio] || UKURAN['16:9'];
        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');
        const s = H / 1080;
        const pad = rasio === '1:1' ? 64 : 80;
        const daftar = data.pemenang.slice(potongan[0], potongan[1]);

        latar(ctx, W, H);
        const bawahKop = kop(ctx, data, pad, pad * 0.75, W - pad * 2, s);
        const atasIsi = bawahKop + 40 * s;
        const bawahIsi = H - pad * 1.25;

        if (rasio !== '1:1' && data.pemenang.length <= BATAS_PANEL) {
            // 16:9 — panel kiri (gambar besar + info), grid di kanan
            const lebarPanel = 600;
            const tinggiGambar = Math.min(400, (bawahIsi - atasIsi) * 0.55);
            kartuGambar(ctx, gambar, data.hadiah.nama, pad, atasIsi, lebarPanel, tinggiGambar, 28);
            infoHadiah(ctx, data, pad, atasIsi + tinggiGambar + 20, lebarPanel, s, 2, 50);

            const xGrid = pad + lebarPanel + 80;
            judulGrid(ctx, xGrid, atasIsi, s);
            gridPemenang(ctx, daftar, potongan[0], xGrid, atasIsi + 56, W - pad - xGrid, bawahIsi - atasIsi - 56, s);
        } else {
            // Strip hadiah (gambar kecil + info) lalu grid selebar kartu
            const sisi = rasio === '1:1' ? 168 : 150;
            kartuGambar(ctx, gambar, data.hadiah.nama, pad, atasIsi, sisi, sisi, 20);
            const xInfo = pad + sisi + 36;
            const lebarInfo = W - pad - xInfo;
            const yAkhir = infoHadiah(ctx, data, xInfo, atasIsi - 8 * s, lebarInfo, s, rasio === '1:1' ? 2 : 1, (rasio === '1:1' ? 42 : 46) * s);

            const atasGrid = Math.max(atasIsi + sisi, yAkhir) + 44 * s;
            judulGrid(ctx, pad, atasGrid, s);
            gridPemenang(ctx, daftar, potongan[0], pad, atasGrid + 52 * s, W - pad * 2, bawahIsi - atasGrid - 52 * s, s);
        }

        kaki(ctx, data, W, H, pad, s, halaman, totalHalaman);
        return canvas;
    }

    function judulGrid(ctx, x, y, s) {
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = WARNA.aksen;
        ctx.font = font(700, 22 * s, TEKS);
        if ('letterSpacing' in ctx) {
            ctx.letterSpacing = `${4 * s}px`;
        }
        ctx.fillText('DAFTAR PEMENANG', x, y + 24 * s);
        if ('letterSpacing' in ctx) {
            ctx.letterSpacing = '0px';
        }
    }

    function keBlob(canvas) {
        return new Promise((resolve, reject) => {
            canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Gagal membuat PNG'))), 'image/png');
        });
    }

    function simpan(blob, nama) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = nama;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
    }

    // ---------------------------------------------------------------- API

    /**
     * Buat kartu dari data JSON (tanpa mengunduh) — dipakai `unduh()` dan pratinjau.
     * @returns {Promise<{nama:string, blob:Blob}[]>}
     */
    async function buat(data, rasio) {
        rasio = UKURAN[rasio] ? rasio : '16:9';
        await muatFont();
        const gambar = await muatGambar(data.hadiah.gambar);
        const halaman = bagiHalaman(data.pemenang.length, MAKS_PER_HALAMAN[rasio]);
        const dasar = 'hasil-' + slug(data.hadiah.nama) + (rasio === '1:1' ? '-1x1' : '');
        const hasil = [];
        for (let i = 0; i < halaman.length; i++) {
            const canvas = gambarHalaman(data, gambar, rasio, halaman[i], i + 1, halaman.length);
            hasil.push({
                nama: dasar + (halaman.length > 1 ? '-' + (i + 1) : '') + '.png',
                blob: await keBlob(canvas),
            });
        }
        return hasil;
    }

    async function ambil(url) {
        const res = await fetch(url, { headers: { 'X-Requested-With': 'XMLHttpRequest', Accept: 'application/json' } });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data || !data.success) {
            throw new Error((data && data.message) || 'Data hasil tidak dapat dimuat');
        }
        return data;
    }

    async function unduh(url, rasio) {
        const data = await ambil(url);
        if (!data.pemenang.length) {
            throw new Error('Belum ada pemenang aktif untuk hadiah ini');
        }
        const berkas = await buat(data, rasio);
        for (const b of berkas) {
            simpan(b.blob, b.nama);
        }
        return berkas.length;
    }

    function beriTahu(pesan, jenis) {
        if (typeof global.showToast === 'function') {
            global.showToast(pesan, jenis);
        }
    }

    document.addEventListener('click', async (e) => {
        const tombol = e.target.closest('[data-kartu-hasil]');
        if (!tombol || tombol.disabled) {
            return;
        }
        e.preventDefault();

        const pilihan = document.getElementById('kartu-rasio');
        const rasio = tombol.dataset.rasio || (pilihan && pilihan.value) || '16:9';
        const isiAsli = tombol.innerHTML;
        tombol.disabled = true;
        tombol.innerHTML = '<i class="fas fa-spinner fa-spin"></i>Membuat…';

        try {
            const jumlah = await unduh(tombol.dataset.kartuHasil, rasio);
            beriTahu(jumlah > 1 ? `${jumlah} gambar PNG diunduh (pemenang dibagi per halaman)` : 'Gambar PNG diunduh', 'success');
        } catch (err) {
            console.error(err);
            beriTahu(err.message || 'Gagal membuat gambar', 'error');
        } finally {
            tombol.disabled = false;
            tombol.innerHTML = isiAsli;
        }
    });

    global.KartuHasil = { unduh, buat, ambil, aturGrid, bagiHalaman };
})(window);
