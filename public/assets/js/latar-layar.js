/*!
 * Latar layar undian (R-20/R-21): ukuran yang disarankan & cek rasio gambar
 * SEBELUM diunggah, untuk umpan balik cepat di form Acara & Hadiah.
 *
 * Server tetap memvalidasi ulang dengan aturan yang sama:
 *   saran()   = AcaraModel::ukuranLatarDisarankan()
 *   periksa() = UploadService::periksaLatar()   (pesan identik)
 *
 * Pemakaian:
 *   LatarLayar.pasang(inputFile, {
 *       saran: () => LatarLayar.saran({ rasioW, rasioH, pxW, pxH }) | objek saran dari server,
 *       pesan: elemenPesan, pratinjau: (url|null) => {...}, maksMb: 50,
 *   });
 */
(function (global) {
    'use strict';

    const TOLERANSI = 0.03;
    const SISI_PENDEK = 1080;
    // [minimal w, h, disarankan w, h] — sama dengan AcaraModel::UKURAN_LATAR
    const UKURAN = {
        '16:9': [1920, 1080, 3840, 2160],
        '16:10': [1728, 1080, 3840, 2400],
        '4:3': [1440, 1080, 2880, 2160],
        '21:9': [2520, 1080, 5040, 2160],
        '2:1': [2160, 1080, 4320, 2160],
        '3:1': [3240, 1080, 6480, 2160],
        '32:9': [3840, 1080, 7680, 2160],
        '4:1': [4320, 1080, 8640, 2160],
        '1:1': [1080, 1080, 2160, 2160],
        '9:16': [1080, 1920, 2160, 3840],
    };

    const gcd = (a, b) => (b ? gcd(b, a % b) : a);
    const angka = n => String(+(+n).toFixed(3));
    const labelRasio = (w, h) => angka(w) + ':' + angka(h);
    const ukuran = u => u[0] + '×' + u[1];

    /** Sama dengan AcaraModel::sederhanakan(). */
    function sederhanakan(w, h) {
        if (w <= 0 || h <= 0) return [16, 9];
        const r = w / h;
        for (let b = 1; b <= 32; b++) {
            const a = Math.round(r * b);
            if (a > 0 && a <= 64 && Math.abs(a / b - r) / r < 0.002) { const g = gcd(a, b); return [a / g, b / g]; }
        }
        return r >= 1 ? [+r.toFixed(3), 1] : [1, +(1 / r).toFixed(3)];
    }

    /** Ukuran latar yang disarankan (AcaraModel::ukuranLatarDisarankan). */
    function saran(o) {
        const w = +o.rasioW || 16, h = +o.rasioH || 9;
        const rasio = w / h;
        const hasil = { rasio: [w, h], label: labelRasio(w, h), nilai: rasio };
        const pxW = +o.pxW || 0, pxH = +o.pxH || 0;

        if (pxW > 0 && pxH > 0 && Math.abs(pxW / pxH / rasio - 1) <= TOLERANSI) {
            return Object.assign(hasil, { minimal: [pxW, pxH], disarankan: [pxW, pxH], sumber: o.sumber || 'piksel' });
        }
        let u = UKURAN[hasil.label];
        if (!u) {
            u = rasio >= 1
                ? [Math.round(SISI_PENDEK * rasio), SISI_PENDEK]
                : [SISI_PENDEK, Math.round(SISI_PENDEK / rasio)];
            u = u.concat([u[0] * 2, u[1] * 2]);
        }
        return Object.assign(hasil, { minimal: [u[0], u[1]], disarankan: [u[2], u[3]], sumber: 'rasio' });
    }

    /** Bandingkan w×h dengan saran → { status: 'ok'|'kecil'|'rasio', pesan } (UploadService::periksaLatar). */
    function periksa(w, h, s) {
        if (!(w > 0 && h > 0)) return { status: 'rasio', pesan: 'Ukuran gambar latar tidak dapat dibaca.' };
        const beda = s.disarankan[0] !== s.minimal[0] || s.disarankan[1] !== s.minimal[1];
        const saranTeks = beda ? ` (disarankan ${ukuran(s.disarankan)} px)` : '';

        if (Math.abs(w / h / s.nilai - 1) > TOLERANSI) {
            const r = sederhanakan(w, h);
            return { status: 'rasio', pesan: `Gambar ${w}×${h} (${labelRasio(r[0], r[1])}) tidak cocok untuk layar ${s.label}. Gunakan ${ukuran(s.minimal)} px atau lebih besar${saranTeks}.` };
        }
        if (w * 1.01 < s.minimal[0] || h * 1.01 < s.minimal[1]) {
            return { status: 'kecil', pesan: `Latar ${w}×${h} px lebih kecil dari minimal ${ukuran(s.minimal)} px untuk layar ${s.label} — gambar akan tampak buram${beda ? '. Disarankan ' + ukuran(s.disarankan) + ' px' : ''}.` };
        }
        return { status: 'ok', pesan: null };
    }

    /** Teks bantuan ukuran: "3840×2160 px (minimal 1920×1080 px)". */
    function teksSaran(s) {
        const beda = s.disarankan[0] !== s.minimal[0] || s.disarankan[1] !== s.minimal[1];
        return ukuran(s.disarankan) + ' px' + (beda ? ` (minimal ${ukuran(s.minimal)} px)` : ' (resolusi layar)');
    }

    /** Ukuran asli berkas gambar → Promise<{ w, h, url }> (url = object URL untuk pratinjau). */
    function ukurBerkas(file) {
        return new Promise((resolve, reject) => {
            const url = URL.createObjectURL(file);
            const img = new Image();
            img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight, url });
            img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Gambar tidak dapat dibaca.')); };
            img.src = url;
        });
    }

    function tampilPesan(el, status, teks) {
        if (!el) return;
        el.hidden = !teks;
        el.textContent = teks || '';
        el.className = el.className.replace(/\balert-(danger|warning|success)\b/g, '').trim()
            + (teks ? ' alert-' + (status === 'rasio' ? 'danger' : status === 'kecil' ? 'warning' : 'success') : '');
    }

    /**
     * Cek berkas yang dipilih di <input type=file>. Rasio salah → input dikosongkan
     * (tidak ikut terkirim) + pesan; terlalu kecil → peringatan; cocok → pratinjau.
     * Mengembalikan Promise<{ status, pesan, w, h, url } | null>.
     */
    async function cek(input, opsi) {
        const file = input.files && input.files[0];
        if (!file) { tampilPesan(opsi.pesan, null, ''); if (opsi.pratinjau) opsi.pratinjau(null); return null; }

        let hasil;
        if (!['image/jpeg', 'image/png'].includes(file.type)) {
            hasil = { status: 'rasio', pesan: 'Format latar harus JPG atau PNG.' };
        } else if (file.size > (opsi.maksMb || 50) * 1024 * 1024) {
            hasil = { status: 'rasio', pesan: `Ukuran Latar maksimal ${opsi.maksMb || 50} MB.` };
        } else {
            try {
                const u = await ukurBerkas(file);
                hasil = Object.assign(periksa(u.w, u.h, typeof opsi.saran === 'function' ? opsi.saran() : opsi.saran), u);
            } catch (e) {
                hasil = { status: 'rasio', pesan: e.message };
            }
        }

        if (hasil.status === 'rasio') {
            input.value = '';
            if (hasil.url) URL.revokeObjectURL(hasil.url);
            if (opsi.pratinjau) opsi.pratinjau(null);
        } else if (opsi.pratinjau) {
            opsi.pratinjau(hasil.url, hasil);
        }
        tampilPesan(opsi.pesan, hasil.status, hasil.pesan || (hasil.status === 'ok' ? `Ukuran ${hasil.w}×${hasil.h} px cocok untuk layar ini.` : ''));
        return hasil;
    }

    function pasang(input, opsi) {
        input.addEventListener('change', () => { cek(input, opsi); });
        return { cek: () => cek(input, opsi) };
    }

    global.LatarLayar = { saran, periksa, teksSaran, sederhanakan, labelRasio, ukurBerkas, cek, pasang, TOLERANSI };
})(window);
