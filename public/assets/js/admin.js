/**
 * Interaksi kecil panel admin (tanpa dependensi):
 * - menu mobile bergaya Midone (panel geser + overlay)
 * - dropdown <details class="top-dropdown"> / .acara-switcher menutup
 *   saat klik di luar atau tekan Escape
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
})();
