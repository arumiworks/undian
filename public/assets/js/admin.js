/**
 * Interaksi kecil panel admin (tanpa dependensi):
 * - menu mobile bergaya Midone (panel geser + overlay)
 * - dropdown <details class="top-dropdown"> / .acara-switcher menutup
 *   saat klik di luar atau tekan Escape
 * - window.showToast(pesan, tipe) — notifikasi kecil gaya Midone;
 *   tipe: 'success' | 'error' | 'warning' | 'info' (boolean true = 'error')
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
})();
