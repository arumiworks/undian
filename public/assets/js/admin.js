/**
 * Interaksi kecil panel admin (tanpa dependensi):
 * - menu mobile bergaya Midone (panel geser + overlay)
 * - dropdown <details class="top-dropdown"> / .acara-switcher menutup
 *   saat klik di luar atau tekan Escape
 * - window.showToast(pesan, tipe) — notifikasi kecil gaya Midone;
 *   tipe: 'success' | 'error' | 'warning' | 'info' (boolean true = 'error')
 * - window.konfirmasi(pesan, opsi) → Promise<boolean> — pengganti confirm()
 *   opsi: { judul, tombol, bahaya } (bahaya = tombol merah)
 * - window.mintaTeks(judul, opsi) → Promise<string|null> — pengganti prompt();
 *   null = dibatalkan. opsi: { pesan, placeholder, wajib, tombol, bahaya }
 *   Keduanya memakai SweetAlert2 → halaman wajib memuat lib 'sweetalert2'.
 * - window.escHtml(nilai) → string aman untuk innerHTML / template literal;
 *   WAJIB untuk setiap data dari server (nama peserta hasil import, dll.).
 */
(function () {
    'use strict';

    var menu = document.querySelector('[data-mobile-menu]');

    function setMenu(open) {
        if (!menu) return;
        menu.classList.toggle('mobile-menu--active', open);
        document.documentElement.classList.toggle('overflow-hidden', open);
        document.querySelectorAll('[data-mobile-menu-toggle]').forEach(function (btn) {
            btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
    }

    document.addEventListener('click', function (e) {
        var toggle = e.target.closest('[data-mobile-menu-toggle]');
        if (toggle) {
            e.preventDefault();
            setMenu(!menu.classList.contains('mobile-menu--active'));
            return;
        }
        if (e.target.closest('[data-mobile-menu-close]')) {
            setMenu(false);
        }

        document.querySelectorAll('details.top-dropdown[open], details.acara-switcher[open]').forEach(function (d) {
            if (!d.contains(e.target)) d.removeAttribute('open');
        });
    });

    document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        setMenu(false);
        document.querySelectorAll('details.top-dropdown[open], details.acara-switcher[open]').forEach(function (d) {
            d.removeAttribute('open');
        });
    });

    var toastStyle = {
        success: ['fa-circle-check', 'text-lime-600'],
        error: ['fa-circle-exclamation', 'text-danger'],
        warning: ['fa-triangle-exclamation', 'text-yellow-600'],
        info: ['fa-circle-info', 'text-info'],
    };

    window.escHtml = function (nilai) {
        return String(nilai == null ? '' : nilai).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    };

    window.showToast = function (message, type) {
        if (type === true) type = 'error';
        if (!toastStyle[type]) type = 'success';

        var stack = document.getElementById('toast-stack');
        if (!stack) {
            stack = document.createElement('div');
            stack.id = 'toast-stack';
            stack.className = 'fixed right-4 top-4 z-[90] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2';
            stack.setAttribute('aria-live', 'polite');
            document.body.appendChild(stack);
        }

        var el = document.createElement('div');
        el.className = 'box flex items-start gap-3 px-4 py-3 text-sm shadow-lg transition duration-300';
        el.setAttribute('role', type === 'error' ? 'alert' : 'status');
        el.innerHTML = '<i class="fas ' + toastStyle[type][0] + ' ' + toastStyle[type][1] + ' mt-0.5"></i>'
            + '<div class="flex-1 text-slate-700"></div>'
            + '<button type="button" class="text-slate-400 hover:text-slate-600" aria-label="Tutup"><i class="fas fa-xmark"></i></button>';
        el.querySelector('div').textContent = message;

        var remove = function () {
            el.style.opacity = '0';
            setTimeout(function () { el.remove(); }, 300);
        };
        el.querySelector('button').addEventListener('click', remove);
        stack.appendChild(el);
        setTimeout(remove, type === 'error' ? 6000 : 3500);
    };

    function swal() {
        if (window.Swal) return window.Swal;
        console.error("SweetAlert2 belum dimuat: tambahkan 'sweetalert2' ke \$libs halaman ini.");
        return null;
    }

    function dialog(opsi) {
        return {
            buttonsStyling: false,
            reverseButtons: true,
            focusCancel: !!opsi.bahaya,
            showCancelButton: true,
            cancelButtonText: 'Batal',
            confirmButtonText: opsi.tombol || 'Ya, lanjutkan',
            customClass: {
                confirmButton: 'btn ' + (opsi.bahaya ? 'btn-danger' : 'btn-primary'),
                cancelButton: 'btn btn-outline-secondary',
                actions: 'gap-2',
            },
        };
    }

    window.konfirmasi = function (pesan, opsi) {
        opsi = opsi || {};
        var S = swal();
        if (!S) return Promise.resolve(window.confirm(pesan));

        return S.fire(Object.assign(dialog(opsi), {
            icon: opsi.bahaya ? 'warning' : 'question',
            titleText: opsi.judul || 'Konfirmasi',
            text: pesan,
        })).then(function (r) { return r.isConfirmed; });
    };

    window.mintaTeks = function (judul, opsi) {
        opsi = opsi || {};
        var S = swal();
        if (!S) return Promise.resolve(window.prompt(judul));

        return S.fire(Object.assign(dialog(opsi), {
            titleText: judul,
            text: opsi.pesan || undefined,
            input: 'text',
            inputPlaceholder: opsi.placeholder || '',
            inputAttributes: { maxlength: '255' },
            inputValidator: function (v) {
                if (opsi.wajib && !String(v || '').trim()) return opsi.wajib === true ? 'Wajib diisi' : opsi.wajib;
            },
        })).then(function (r) { return r.isConfirmed ? String(r.value || '').trim() : null; });
    };
})();
