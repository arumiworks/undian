/*!
 * Cek gambar judul hadiah sebelum diunggah — cermin UploadService::JUDUL /
 * periksaJudul() (pesan sama). Dipakai form tambah & edit hadiah.
 *
 *   const hasil = await JudulHadiah.periksa(file); // {status: 'ok'|'kecil'|'rasio', pesan}
 */
(function (global) {
    'use strict';

    const JUDUL = { rasioMin: 1.5, rasioMaks: 10, lebarMin: 1200, disarankan: [2400, 600], maksMb: 5 };
    const SARAN = `Disarankan ${JUDUL.disarankan[0]}×${JUDUL.disarankan[1]} px (4:1), PNG berlatar transparan.`;

    function ukur(file) {
        return new Promise((resolve, reject) => {
            const url = URL.createObjectURL(file);
            const img = new Image();
            img.onload = () => { URL.revokeObjectURL(url); resolve({ w: img.naturalWidth, h: img.naturalHeight }); };
            img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Gambar judul tidak dapat dibaca.')); };
            img.src = url;
        });
    }

    function periksaUkuran(w, h) {
        if (!w || !h) return { status: 'rasio', pesan: 'Ukuran gambar judul tidak dapat dibaca.' };
        const r = w / h;
        if (r < JUDUL.rasioMin || r > JUDUL.rasioMaks) {
            return { status: 'rasio', pesan: `Gambar judul ${w}×${h} (rasio ${r.toFixed(2).replace('.', ',')}:1) harus mendatar, rasio antara 1,5:1 dan 10:1. ${SARAN}` };
        }
        if (w < JUDUL.lebarMin) {
            return { status: 'kecil', pesan: `Gambar judul ${w}×${h} px lebih kecil dari lebar minimal ${JUDUL.lebarMin} px — bisa tampak buram di layar besar. ${SARAN}` };
        }
        return { status: 'ok', pesan: null };
    }

    async function periksa(file) {
        if (!['image/jpeg', 'image/png'].includes(file.type)) return { status: 'rasio', pesan: 'Format gambar judul harus JPG atau PNG.' };
        if (file.size > JUDUL.maksMb * 1024 * 1024) return { status: 'rasio', pesan: `Ukuran gambar judul maksimal ${JUDUL.maksMb} MB.` };
        try {
            const u = await ukur(file);
            return periksaUkuran(u.w, u.h);
        } catch (e) {
            return { status: 'rasio', pesan: e.message };
        }
    }

    global.JudulHadiah = { JUDUL, SARAN, periksa, periksaUkuran };
})(window);
