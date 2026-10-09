/**
 * CSRF untuk semua permintaan AJAX panel admin (S-01).
 *
 * Token dibaca dari <meta name="csrf-hash"> (layout/head_assets.php) dan
 * dikirim sebagai header X-CSRF-TOKEN pada setiap fetch() non-GET ke origin
 * sendiri — halaman tidak perlu menyisipkan token sendiri. Dimuat tanpa
 * `defer` di <head> agar sudah aktif sebelum skrip halaman berjalan.
 *
 *   window.csrf.name / .hash / .header   → untuk FormData atau <form> buatan JS
 *   window.csrf.headers({...})           → objek header berisi token
 *
 * XMLHttpRequest TIDAK ditambal: sertakan token sendiri di body
 * (formData.append(csrf.name, csrf.hash)) atau pakai fetch().
 *
 * Sesi habis: setiap fetch() se-origin juga diberi `X-Requested-With: XMLHttpRequest`
 * agar server menjawab 401 JSON `{sesiHabis: true}` (AuthFilter / CsrfAplikasi), bukan
 * redirect 302 ke halaman login. Jawaban itu memunculkan pemberitahuan lalu membuka
 * halaman login — halaman tidak perlu menanganinya sendiri.
 */
(function () {
    'use strict';

    const meta = (name) => document.querySelector(`meta[name="${name}"]`)?.getAttribute('content') || '';
    const METODE_AMAN = ['GET', 'HEAD', 'OPTIONS'];

    const csrf = {
        get name() { return meta('csrf-name'); },
        get hash() { return meta('csrf-hash'); },
        get header() { return meta('csrf-header') || 'X-CSRF-TOKEN'; },
        headers(extra) { return Object.assign({ [this.header]: this.hash }, extra || {}); },
    };
    window.csrf = csrf;

    const originSendiri = (url) => {
        try { return new URL(url, window.location.href).origin === window.location.origin; } catch (e) { return false; }
    };

    let sesiHabisDitangani = false;
    function sesiHabis(data) {
        if (sesiHabisDitangani) return;
        sesiHabisDitangani = true;
        const pesan = (data && data.message) || 'Sesi telah berakhir, silakan login kembali.';
        if (typeof window.showToast === 'function') window.showToast(pesan + ' Membuka halaman login…', 'warning');
        setTimeout(() => { window.location.href = (data && data.login) || '/login'; }, 2500);
    }

    const fetchAsli = window.fetch.bind(window);
    window.fetch = function (input, init) {
        const req = input instanceof Request ? input : null;
        const opsi = Object.assign({}, init);
        const metode = String(opsi.method || (req && req.method) || 'GET').toUpperCase();
        const url = req ? req.url : String(input);
        const sendiri = originSendiri(url);

        if (sendiri) {
            const headers = new Headers(opsi.headers || (req && req.headers) || {});
            if (!headers.has('X-Requested-With')) headers.set('X-Requested-With', 'XMLHttpRequest');
            if (!METODE_AMAN.includes(metode) && csrf.hash && !headers.has(csrf.header)) headers.set(csrf.header, csrf.hash);
            opsi.headers = headers;
        }

        const janji = fetchAsli(input, opsi);
        if (!sendiri) return janji;

        return janji.then((res) => {
            if (res.status === 401) {
                res.clone().json().then((data) => { if (data && data.sesiHabis) sesiHabis(data); }).catch(() => {});
            }
            return res;
        });
    };
})();
