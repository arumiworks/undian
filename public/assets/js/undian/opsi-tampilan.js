/*!
 * Kontrol opsi tampilan layar undian (partial undian/_opsi_tampilan.php).
 * Dipakai halaman Persiapan Undian & form Preset. Butuh UndianTema (tema.js).
 *
 *   const opsi = OpsiTampilan(() => { ... });  // dipanggil tiap kontrol berubah
 *   opsi.muat(config);                         // isi kontrol dari config preset
 *   opsi.ambil();                              // → override config (lihat PresetModel::OPSI_UI)
 */
(function (global) {
    'use strict';

    const INPUT = ['optFormat', 'optFont', 'optEfek', 'optKolom', 'optAspect', 'optCountdown', 'optSound', 'optRays', 'optStars', 'optImage', 'optIntensity', 'optVolume'];

    function OpsiTampilan(onChange) {
        const $ = id => document.getElementById(id);
        const temaBox = $('optTema');
        let tema = 'galaxy';

        const markTema = () => temaBox.querySelectorAll('[data-tema]').forEach(b => b.classList.toggle('is-selected', b.dataset.tema === tema));
        const label = () => {
            $('lblAspect').textContent = '(' + Number($('optAspect').value).toFixed(1) + ':1)';
            $('lblVolume').textContent = $('optVolume').value + '%';
        };
        const changed = () => { label(); if (onChange) onChange(); };

        Object.entries(UndianTema.TEMA).forEach(([key, t]) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'pick border-2 rounded-lg p-1';
            b.dataset.tema = key;
            b.title = t.nama;
            b.innerHTML = `<div class="swatch" style="background:linear-gradient(135deg,${t.bg[0]},${t.bg[1]})"><span style="background:linear-gradient(${t.winner[0]},${t.winner[1]});color:${t.winnerText};padding:2px 6px;border-radius:4px">Aa</span></div><div class="text-[11px] mt-1 text-slate-600 text-center">${t.nama}</div>`;
            b.onclick = () => { tema = key; markTema(); changed(); };
            temaBox.appendChild(b);
        });
        INPUT.forEach(id => $(id).addEventListener('input', changed));

        function muat(config) {
            const o = UndianTema.opsi(config);
            tema = UndianTema.TEMA[o.tema] ? o.tema : 'galaxy';
            $('optFormat').value = ['nama', 'kupon', 'both', 'external'].includes(o.formatTampil) ? o.formatTampil : 'nama';
            $('optFont').value = UndianTema.FONT_LOKAL.includes(o.fontNama) ? o.fontNama : 'Montserrat';
            $('optEfek').value = o.efek;
            $('optKolom').value = o.autoKolom ? '0' : String(o.kolom || 0);
            $('optAspect').value = o.rasioKotak;
            $('optCountdown').checked = o.countdown;
            $('optSound').checked = o.suara;
            $('optRays').checked = o.sinar;
            $('optStars').checked = o.bintang;
            $('optImage').checked = o.tampilGambar;
            $('optIntensity').value = o.intensitas;
            $('optVolume').value = Math.round(o.volume * 100);
            markTema();
            label();
        }

        function ambil() {
            const kolom = parseInt($('optKolom').value, 10) || 0;
            return {
                scene: {
                    theme: tema,
                    rays: $('optRays').checked,
                    stars: $('optStars').checked,
                    intensity: parseFloat($('optIntensity').value),
                    showPrizeImage: $('optImage').checked,
                },
                typography: { slotFont: $('optFont').value, displayFormat: $('optFormat').value },
                animation: { particleEffect: $('optEfek').value, countdownEnabled: $('optCountdown').checked },
                layout: { autoGrid: kolom === 0, gridCols: kolom || 3, boxAspect: parseFloat($('optAspect').value) },
                sound: { enabled: $('optSound').checked, volume: parseInt($('optVolume').value, 10) },
            };
        }

        return { muat, ambil };
    }

    global.OpsiTampilan = OpsiTampilan;
})(window);
