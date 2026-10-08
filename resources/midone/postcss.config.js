/**
 * Build CSS panel admin dengan Tailwind CSS 4 (@tailwindcss/postcss).
 * Konfigurasi tema ada di CSS (src/css/tailwind/theme.css) — tidak ada lagi
 * tailwind.config.js. @import, nesting, prefix vendor & minify ditangani
 * Tailwind (Lightning CSS), sehingga postcss-import/autoprefixer/cssnano
 * tidak diperlukan.
 */
module.exports = (ctx) => ({
    plugins: {
        "@tailwindcss/postcss": {
            optimize: ctx.env === "production" ? { minify: true } : false,
        },
    },
});
