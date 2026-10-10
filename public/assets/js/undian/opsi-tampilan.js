/*!
 * Kontrol opsi tampilan layar undian (partial undian/_opsi_tampilan.php).
 * Dipakai halaman Persiapan Undian & form Preset. Butuh UndianOpsi (opsi-layar.js).
 *
 *   const opsi = OpsiTampilan(() => { ... });  // dipanggil tiap kontrol berubah
 *   opsi.muat(config);                         // isi kontrol dari config preset
 *   opsi.ambil();                              // → override config (lihat PresetModel::OPSI_UI)
 *
 * Pratinjau (iframe layar undian, mode preview) mengirim balik ukuran kotak
 * sebenarnya (`undian:tata-letak`) → saran ukuran gambar kotak & peringatan
 * "kotak diperkecil agar muat" pada mode manual.
 */
(function (global) {
    'use strict';

    const INPUT = ['optFormat', 'optFont', 'optTextEffect', 'optTextLoop', 'optEfek', 'optKolom',
        'optTitleFont', 'optTitleStyle', 'optTitleColor', 'optTitleScale',
        'optBgColor', 'optTextColor', 'optWinnerColor',
        'optCountdown', 'optSound', 'optRays', 'optStars', 'optImage', 'optIntensity', 'optVolume', 'optBgDim',
        'optIntro', 'optStopMode', 'optAutoDelay', 'optTickUlang'];
    /** Slider + kotak angka yang saling mengikuti. */
    const PASANGAN = ['optBoxW', 'optBoxH', 'optGapX', 'optGapY', 'optRadius'];
    const MAKS_KB = 5120;
    const MAKS_PX = 4000;

    function OpsiTampilan(onChange) {
        const $ = id => document.getElementById(id);
        const root = $('opsiTampilan');
        const O = global.UndianOpsi;
        let gambar = '';      // box.bgImage (path relatif uploads/kotak/…)
        let laporan = null;   // ukuran kotak terakhir dari pratinjau

        const radio = name => (document.querySelector(`input[name="${name}"]:checked`) || {}).value;
        const setRadio = (name, v) => document.querySelectorAll(`input[name="${name}"]`).forEach(r => { r.checked = r.value === v; });
        const nilai = id => parseInt($(id).value, 10) || 0;
        const setPasangan = (id, v) => { $(id).value = v; $(id + 'Num').value = v; };

        const mode = () => radio('optSizeMode') || 'auto';
        const batas = id => [Number($(id).min), Number($(id).max)];
        const jepit = (v, [min, max]) => Math.min(max, Math.max(min, Math.round(v)));

        /**
         * Mode rasio: lebar & tinggi terkunci pada rasio bentuk. `dari` = kontrol yang
         * diubah pengguna ('w' | 'h' | 'rasio'); sisi lain dihitung ulang. Bila sisi
         * hasil terpotong batas, sisi asal ikut disesuaikan agar rasio tetap tepat.
         */
        function kunciRasio(dari) {
            if (mode() !== 'rasio') return;
            const r = parseFloat($('optAspect').value) || 3.2;
            let w = nilai('optBoxW'), h = nilai('optBoxH');
            if (dari === 'h') {
                w = jepit(h * r, batas('optBoxW'));
                h = jepit(w / r, batas('optBoxH'));
            } else {
                h = jepit(w / r, batas('optBoxH'));
                w = jepit(h * r, batas('optBoxW'));
            }
            setPasangan('optBoxW', w);
            setPasangan('optBoxH', h);
        }

        function tampilkanBagian() {
            const latar = radio('optBgType') || 'polos';
            root.querySelectorAll('[data-mode]').forEach(el => el.classList.toggle('hidden', !el.dataset.mode.split(' ').includes(mode())));
            root.querySelectorAll('[data-judul]').forEach(el => el.classList.toggle('hidden', el.dataset.judul !== $('optTitleStyle').value));
            root.querySelectorAll('[data-latar]').forEach(el => el.classList.toggle('hidden', el.dataset.latar !== latar));

            const thumb = $('optKotakThumb');
            thumb.classList.toggle('hidden', !gambar);
            $('optKotakKosong').classList.toggle('hidden', !!gambar);
            if (gambar && thumb.getAttribute('src') !== root.dataset.base + gambar) thumb.src = root.dataset.base + gambar;
            $('btnKotakHapus').classList.toggle('hidden', !gambar);
        }

        function label() {
            const r = Number($('optAspect').value);
            $('lblAspect').textContent = '(' + r.toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ':1)';
            const preset = Array.from($('optAspectPreset').options).find(o => o.value && Math.abs(Number(o.value) - r) < 0.02);
            $('optAspectPreset').value = preset ? preset.value : '';
            $('lblTitleScale').textContent = '(' + $('optTitleScale').value + '%)';
            $('lblVolume').textContent = $('optVolume').value + '%';
            $('lblBgDim').textContent = $('optBgDim').value + '%';
            $('lblAutoDelay').textContent = '(' + Number($('optAutoDelay').value).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' detik)';
        }

        /** Ukuran kotak acuan: manual = lebar×tinggi; otomatis = hasil pratinjau. */
        function ukuranKotak() {
            if (mode() !== 'auto') return { w: nilai('optBoxW'), h: nilai('optBoxH') };
            return laporan && laporan.mode === 'auto' ? { w: laporan.boxW, h: laporan.boxH } : null;
        }

        function saran() {
            const u = ukuranKotak();
            let teks = 'JPG/PNG, maks. 5 MB. Gambar mengisi kotak & dipotong di tengah (cover) bila rasionya berbeda.';
            if (u && u.w && u.h) {
                const k = Math.min(2, MAKS_PX / Math.max(u.w, u.h));
                teks = `Ukuran disarankan ${Math.round(u.w * k)} × ${Math.round(u.h * k)} px (rasio sama dengan kotak ${u.w} × ${u.h}, 2× agar tajam di layar 4K), minimal ${u.w} × ${u.h} px. ` + teks;
                if (mode() === 'auto') teks += ' Mode otomatis: ukuran kotak mengikuti jumlah pemenang — angka ini dari pratinjau.';
            }
            $('saranKotak').textContent = teks;

            const info = $('infoSkala');
            const kecil = laporan && laporan.mode !== 'auto' && laporan.mode === mode() && laporan.skala < 0.999;
            info.classList.toggle('hidden', !kecil);
            if (kecil) info.querySelector('span').textContent = `Kotak diperkecil menjadi ${Math.round(laporan.skala * 100)}% agar muat di layar (pratinjau ${laporan.cols} kolom × ${laporan.rows} baris). Kurangi ukuran/jarak atau tambah kolom.`;
        }

        const changed = () => { label(); tampilkanBagian(); saran(); if (onChange) onChange(); };

        INPUT.forEach(id => $(id).addEventListener('input', changed));
        document.querySelectorAll('input[name="optBgType"]').forEach(r => r.addEventListener('change', changed));
        document.querySelectorAll('input[name="optSizeMode"]').forEach(r => r.addEventListener('change', () => { kunciRasio('w'); changed(); }));
        $('optAspect').addEventListener('input', () => { kunciRasio('rasio'); changed(); });
        $('optAspectPreset').addEventListener('change', () => {
            if (!$('optAspectPreset').value) return;
            $('optAspect').value = $('optAspectPreset').value;
            kunciRasio('rasio');
            changed();
        });
        const sisi = { optBoxW: 'w', optBoxH: 'h' };
        PASANGAN.forEach(id => {
            $(id).addEventListener('input', () => { $(id + 'Num').value = $(id).value; if (sisi[id]) kunciRasio(sisi[id]); changed(); });
            $(id + 'Num').addEventListener('change', () => {
                const el = $(id + 'Num');
                const v = Math.min(Number(el.max), Math.max(Number(el.min), parseInt(el.value, 10) || Number(el.min)));
                setPasangan(id, v);
                if (sisi[id]) kunciRasio(sisi[id]);
                changed();
            });
        });

        // Unggah gambar latar kotak (UploadService profil `kotak`, POST preset/upload-kotak)
        $('btnKotakPilih').addEventListener('click', () => $('optKotakFile').click());
        $('optKotakFile').addEventListener('change', async e => {
            const file = e.target.files && e.target.files[0];
            e.target.value = '';
            if (!file) return;
            const toast = global.showToast || (() => {});
            if (!['image/jpeg', 'image/png'].includes(file.type)) { toast('Format gambar harus JPG atau PNG.', 'error'); return; }
            if (file.size > MAKS_KB * 1024) { toast('Ukuran gambar kotak maksimal 5 MB.', 'error'); return; }

            const body = new FormData();
            body.append('gambar', file);
            if (global.csrf) body.append(global.csrf.name, global.csrf.hash);
            const tombol = $('btnKotakPilih');
            tombol.disabled = true;
            try {
                const res = await fetch(root.dataset.upload, { method: 'POST', body, headers: { 'X-Requested-With': 'XMLHttpRequest' } }).then(r => r.json());
                if (!res.success) throw new Error(res.message || 'Gagal mengunggah gambar');
                gambar = res.path;
                setRadio('optBgType', 'gambar');
                toast('Gambar kotak diunggah — simpan preset agar tersimpan.', 'success');
                changed();
            } catch (err) {
                toast(err.message || 'Gagal mengunggah gambar', 'error');
            } finally {
                tombol.disabled = false;
            }
        });
        $('btnKotakHapus').addEventListener('click', () => {
            gambar = '';
            setRadio('optBgType', 'polos');
            changed();
        });

        global.addEventListener('message', e => {
            if (e.origin !== location.origin || !e.data || e.data.type !== 'undian:tata-letak') return;
            laporan = e.data;
            saran();
        });

        function muat(config) {
            const o = O.baca(config);
            const tl = o.tataLetak, k = o.kotak;
            $('optFormat').value = o.formatTampil;
            $('optFont').value = o.fontNama;
            $('optTextEffect').value = o.efekTeks;
            $('optTextLoop').value = o.efekUlang;
            $('optTitleFont').value = o.fontJudul;
            $('optTitleStyle').value = o.judul.gaya;
            $('optTitleColor').value = o.judul.warna;
            $('optTitleScale').value = o.judul.skala;
            $('optEfek').value = o.efek;
            setRadio('optSizeMode', tl.mode);
            $('optKolom').value = String(tl.kolom);
            $('optAspect').value = tl.rasioKotak;
            setPasangan('optBoxW', tl.lebar);
            setPasangan('optBoxH', tl.tinggi);
            setPasangan('optGapX', tl.jarakX);
            setPasangan('optGapY', tl.jarakY);
            setPasangan('optRadius', k.radius);
            gambar = k.gambar;
            setRadio('optBgType', k.latar);
            $('optBgColor').value = k.warna;
            $('optTextColor').value = k.warnaTeks;
            $('optWinnerColor').value = k.warnaPemenang;
            $('optCountdown').checked = o.countdown;
            $('optSound').checked = o.suara;
            $('optRays').checked = o.sinar;
            $('optStars').checked = o.bintang;
            $('optImage').checked = o.tampilGambar;
            $('optIntensity').value = o.intensitas;
            $('optVolume').value = Math.round(o.volume * 100);
            $('optBgDim').value = o.redupLatar;
            $('optIntro').checked = o.intro;
            $('optStopMode').value = o.stopMode;
            $('optAutoDelay').value = o.jedaOtomatis;
            $('optTickUlang').checked = o.tickUlang;
            laporan = null;
            label();
            tampilkanBagian();
            saran();
        }

        function ambil() {
            const o = {
                scene: {
                    rays: $('optRays').checked,
                    stars: $('optStars').checked,
                    intensity: parseFloat($('optIntensity').value),
                    showPrizeImage: $('optImage').checked,
                    bgDim: parseInt($('optBgDim').value, 10),
                },
                typography: {
                    slotFont: $('optFont').value, displayFormat: $('optFormat').value,
                    titleFont: $('optTitleFont').value, titleStyle: $('optTitleStyle').value,
                    titleColor: $('optTitleColor').value, titleScale: parseInt($('optTitleScale').value, 10),
                },
                animation: {
                    particleEffect: $('optEfek').value, countdownEnabled: $('optCountdown').checked,
                    textEffect: $('optTextEffect').value, textLoop: $('optTextLoop').value,
                },
                layout: {
                    sizeMode: radio('optSizeMode') || 'auto',
                    gridCols: parseInt($('optKolom').value, 10) || 0,
                    boxAspect: parseFloat($('optAspect').value),
                    boxW: nilai('optBoxW'), boxH: nilai('optBoxH'),
                    gapX: nilai('optGapX'), gapY: nilai('optGapY'),
                },
                box: {
                    bgType: radio('optBgType') || 'polos',
                    bgColor: $('optBgColor').value,
                    textColor: $('optTextColor').value,
                    winnerColor: $('optWinnerColor').value,
                    bgImage: gambar,
                    radius: nilai('optRadius'),
                },
                sound: { enabled: $('optSound').checked, volume: parseInt($('optVolume').value, 10) },
            };
            // Alur layar (R-16, R-18, K-24)
            Object.assign(o.animation, {
                intro: $('optIntro').checked,
                stopMode: $('optStopMode').value,
                autoStopDelay: parseFloat($('optAutoDelay').value),
            });
            o.sound.tickUlang = $('optTickUlang').checked;
            return o;
        }

        return { muat, ambil };
    }

    global.OpsiTampilan = OpsiTampilan;
})(window);
