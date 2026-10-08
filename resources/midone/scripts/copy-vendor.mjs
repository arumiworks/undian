/**
 * Salin library pihak ketiga dari node_modules ke public/assets/vendor
 * agar panel admin & layar undian tidak bergantung pada CDN (versi dipin di
 * package.json).
 *
 *   npm run vendor
 */
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const nm = (p) => resolve(root, "node_modules", p);
const out = (p) => resolve(root, "../../public/assets/vendor", p);

const files = {
    "fontawesome/css/all.min.css": "@fortawesome/fontawesome-free/css/all.min.css",
    "fontawesome/webfonts": "@fortawesome/fontawesome-free/webfonts",
    "fontawesome/LICENSE.txt": "@fortawesome/fontawesome-free/LICENSE.txt",
    "sweetalert2/sweetalert2.all.min.js": "sweetalert2/dist/sweetalert2.all.min.js",
    "sweetalert2/LICENSE": "sweetalert2/LICENSE",
    "jquery/jquery.min.js": "jquery/dist/jquery.min.js",
    "jquery/LICENSE.txt": "jquery/LICENSE.txt",
    "select2/select2.min.css": "select2/dist/css/select2.min.css",
    "select2/select2.min.js": "select2/dist/js/select2.min.js",
    "select2/LICENSE.md": "select2/LICENSE.md",
    "flatpickr/flatpickr.min.css": "flatpickr/dist/flatpickr.min.css",
    "flatpickr/flatpickr.min.js": "flatpickr/dist/flatpickr.min.js",
    "flatpickr/l10n/id.js": "flatpickr/dist/l10n/id.js",
    "flatpickr/LICENSE.md": "flatpickr/LICENSE.md",
    "alpinejs/alpine.min.js": "alpinejs/dist/cdn.min.js",
    // Layar undian (Tahap 7; dulu disalin manual)
    "babylon/babylon.js": "babylonjs/babylon.js",
    "babylon/LICENSE.md": "babylonjs/license.md",
    "gsap/gsap.min.js": "gsap/dist/gsap.min.js",
    "howler/howler.min.js": "howler/dist/howler.core.min.js", // tanpa plugin spatial (tidak dipakai)
    "howler/LICENSE.md": "howler/LICENSE.md",
};

for (const dir of ["fontawesome", "sweetalert2", "jquery", "select2", "flatpickr", "alpinejs", "babylon", "gsap", "howler"]) {
    rmSync(out(dir), { recursive: true, force: true });
}

for (const [dest, src] of Object.entries(files)) {
    mkdirSync(dirname(out(dest)), { recursive: true });
    cpSync(nm(src), out(dest), { recursive: true });
    console.log(`vendor/${dest}`);
}

const babylon = JSON.parse(readFileSync(nm("babylonjs/package.json"), "utf8")).version;
writeFileSync(out("babylon/VERSION.txt"), `Babylon.js ${babylon} (npm: babylonjs@${babylon}) — UMD build, global BABYLON. Apache-2.0.\n`);
console.log("vendor/babylon/VERSION.txt");
