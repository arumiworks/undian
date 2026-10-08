/**
 * Konfigurasi Tailwind panel admin.
 *
 * Diturunkan dari template Midone (LEFT4CODE, tema "Enigma"), dibersihkan:
 * - hanya token warna & utilitas yang dipakai aplikasi ini;
 * - font Roboto dari Google Fonts diganti Inter lokal (public/assets/fonts);
 * - plugin @tailwindcss/forms memakai strategi "class" agar halaman lama
 *   yang sudah ditata manual tidak berubah.
 */
const plugin = require("tailwindcss/plugin");
const colors = require("tailwindcss/colors");
const { parseColor } = require("tailwindcss/lib/util/color");

const toRGB = (value) => parseColor(value).color.join(" ");

/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "../../app/Views/**/*.php",
        "../../app/Helpers/**/*.php",
        "../../public/assets/js/**/*.js",
        "./src/js/**/*.js",
    ],
    // Kelas yang dirangkai di JavaScript (hadiah/edit.php → updateBadge()).
    safelist: [
        { pattern: /^(bg|text)-(blue|purple)-(100|700)$/ },
    ],
    darkMode: "class",
    theme: {
        extend: {
            colors: {
                theme: {
                    1: "rgb(var(--color-theme-1) / <alpha-value>)",
                    2: "rgb(var(--color-theme-2) / <alpha-value>)",
                },
                primary: "rgb(var(--color-primary) / <alpha-value>)",
                secondary: "rgb(var(--color-secondary) / <alpha-value>)",
                success: "rgb(var(--color-success) / <alpha-value>)",
                info: "rgb(var(--color-info) / <alpha-value>)",
                warning: "rgb(var(--color-warning) / <alpha-value>)",
                pending: "rgb(var(--color-pending) / <alpha-value>)",
                danger: "rgb(var(--color-danger) / <alpha-value>)",
                light: "rgb(var(--color-light) / <alpha-value>)",
                dark: "rgb(var(--color-dark) / <alpha-value>)",
            },
            fontFamily: {
                sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
            },
        },
    },
    plugins: [
        require("@tailwindcss/forms")({ strategy: "class" }),
        plugin(function ({ addBase }) {
            addBase({
                // Tema Enigma default (biru). Ganti di sini untuk mengubah
                // warna seluruh panel admin.
                ":root": {
                    "--color-theme-1": toRGB(colors.blue["800"]),
                    "--color-theme-2": toRGB(colors.blue["900"]),
                    "--color-primary": toRGB(colors.blue["900"]),
                    "--color-secondary": toRGB(colors.slate["200"]),
                    "--color-success": toRGB(colors.lime["500"]),
                    "--color-info": toRGB(colors.cyan["500"]),
                    "--color-warning": toRGB(colors.yellow["400"]),
                    "--color-pending": toRGB(colors.orange["500"]),
                    "--color-danger": toRGB(colors.red["600"]),
                    "--color-light": toRGB(colors.slate["100"]),
                    "--color-dark": toRGB(colors.slate["800"]),
                },
            });
        }),
    ],
};
