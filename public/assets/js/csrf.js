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

    const fetchAsli = window.fetch.bind(window);
    window.fetch = function (input, init) {
        const req = input instanceof Request ? input : null;
        const opsi = Object.assign({}, init);
        const metode = String(opsi.method || (req && req.method) || 'GET').toUpperCase();
        const url = req ? req.url : String(input);

        if (!METODE_AMAN.includes(metode) && originSendiri(url) && csrf.hash) {
            const headers = new Headers(opsi.headers || (req && req.headers) || {});
            if (!headers.has(csrf.header)) headers.set(csrf.header, csrf.hash);
            opsi.headers = headers;
        }

        return fetchAsli(input, opsi);
    };
})();
