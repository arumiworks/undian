/*!
 * Halaman persiapan undian: pilih hadiah/ronde, atur tampilan, pratinjau
 * langsung (iframe layar undian mode pratinjau, rasio sama dengan layar acara).
 */
(function () {
    'use strict';

    const P = window.PERSIAPAN;
    const $ = id => document.getElementById(id);
    const state = { hadiah: null, ronde: null, preset: '', tema: 'galaxy', loadedSrc: null };

    const deepMerge = (target, src) => {
        Object.keys(src || {}).forEach(k => {
            const v = src[k];
            if (v && typeof v === 'object' && !Array.isArray(v)) target[k] = deepMerge(target[k] && typeof target[k] === 'object' ? target[k] : {}, v);
            else target[k] = v;
        });
        return target;
    };

    // ------------------------------------------------------------------
    // Tema
    // ------------------------------------------------------------------
    const temaBox = $('optTema');
    Object.entries(UndianTema.TEMA).forEach(([key, t]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'pick border-2 rounded-lg p-1';
        b.dataset.tema = key;
        b.innerHTML = `<div class="swatch" style="background:linear-gradient(135deg,${t.bg[0]},${t.bg[1]})"><span style="background:linear-gradient(${t.winner[0]},${t.winner[1]});color:${t.winnerText};padding:2px 6px;border-radius:4px">Aa</span></div><div class="text-[11px] mt-1 text-gray-600 text-center">${t.nama}</div>`;
        b.onclick = () => { state.tema = key; markTema(); changed(); };
        temaBox.appendChild(b);
    });
    const markTema = () => temaBox.querySelectorAll('[data-tema]').forEach(b => b.classList.toggle('is-selected', b.dataset.tema === state.tema));

    // ------------------------------------------------------------------
    // Opsi tampilan ↔ konfigurasi
    // ------------------------------------------------------------------
    function presetConfig() {
        const p = P.presets.find(x => String(x.id) === String(state.preset));
        return (p && p.config) || {};
    }

    function loadControls(config) {
        const o = UndianTema.opsi(config);
        state.tema = UndianTema.TEMA[o.tema] ? o.tema : 'galaxy';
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
        markTema();
        $('lblAspect').textContent = '(' + Number($('optAspect').value).toFixed(1) + ':1)';
    }

    function override() {
        const kolom = parseInt($('optKolom').value, 10) || 0;
        return {
            scene: {
                theme: state.tema,
                rays: $('optRays').checked,
                stars: $('optStars').checked,
                intensity: parseFloat($('optIntensity').value),
                showPrizeImage: $('optImage').checked,
            },
            typography: { slotFont: $('optFont').value, displayFormat: $('optFormat').value },
            animation: { particleEffect: $('optEfek').value, countdownEnabled: $('optCountdown').checked },
            layout: { autoGrid: kolom === 0, gridCols: kolom || 3, boxAspect: parseFloat($('optAspect').value) },
            sound: { enabled: $('optSound').checked },
        };
    }

    function layarUrl(preview) {
        const q = new URLSearchParams();
        if (preview) q.set('preview', '1');
        if (state.preset) q.set('preset', state.preset);
        q.set('tampilan', JSON.stringify(override()));
        return `${P.api}/layar/${state.hadiah}/${state.ronde}?${q}`;
    }

    // ------------------------------------------------------------------
    // Pratinjau
    // ------------------------------------------------------------------
    let debounce;
    function changed() {
        $('lblAspect').textContent = '(' + Number($('optAspect').value).toFixed(1) + ':1)';
        clearTimeout(debounce);
        debounce = setTimeout(refreshPreview, 250);
    }

    function refreshPreview(forceReload) {
        const ready = state.hadiah && state.ronde;
        $('btnStart').disabled = !ready;
        $('btnStartWindow').disabled = !ready;
        $('previewEmpty').classList.toggle('hidden', !!ready);
        if (!ready) return;

        const frame = $('preview');
        const key = `${state.hadiah}/${state.ronde}/${state.preset}`;
        if (!forceReload && state.loadedSrc === key && frame.contentWindow) {
            frame.contentWindow.postMessage({ type: 'undian:tampilan', override: override() }, location.origin);
            return;
        }
        state.loadedSrc = key;
        frame.src = layarUrl(true);
    }

    async function refreshInfo() {
        if (!state.hadiah) return;
        const q = new URLSearchParams({ hadiah_id: state.hadiah, ronde_id: state.ronde || '' });
        try {
            const res = await fetch(`${P.api}/info?${q}`, { headers: { 'X-Requested-With': 'XMLHttpRequest' } }).then(r => r.json());
            if (!res.success) return;
            $('infoUndian').classList.remove('hidden');
            $('infoSisa').textContent = res.sisa_kuota;
            $('infoEligible').textContent = res.eligible;
            $('infoPra').textContent = res.praPemenang;
            $('infoEligible').classList.toggle('text-red-600', res.eligible < res.sisa_kuota);
        } catch (e) { /* abaikan */ }
    }

    // ------------------------------------------------------------------
    // Event
    // ------------------------------------------------------------------
    document.querySelectorAll('[data-hadiah]').forEach(b => b.addEventListener('click', () => {
        if (b.disabled) return;
        document.querySelectorAll('[data-hadiah]').forEach(x => x.classList.toggle('is-selected', x === b));
        state.hadiah = b.dataset.hadiah;
        refreshInfo();
        refreshPreview();
    }));
    document.querySelectorAll('[data-ronde]').forEach(b => b.addEventListener('click', () => {
        document.querySelectorAll('[data-ronde]').forEach(x => x.classList.toggle('is-selected', x === b));
        state.ronde = b.dataset.ronde;
        refreshInfo();
        refreshPreview();
    }));

    $('optPreset').addEventListener('change', e => {
        state.preset = e.target.value;
        loadControls(presetConfig());
        refreshPreview(true);
    });
    ['optFormat', 'optFont', 'optEfek', 'optKolom', 'optAspect', 'optCountdown', 'optSound', 'optRays', 'optStars', 'optImage', 'optIntensity']
        .forEach(id => $(id).addEventListener('input', changed));

    $('btnStart').onclick = () => { location.href = layarUrl(false); };
    $('btnStartWindow').onclick = () => {
        const w = window.open(layarUrl(false), 'undian_layar', 'popup=yes,width=1280,height=720');
        if (!w) showToast('Pop-up diblokir browser. Izinkan pop-up untuk situs ini.', 'warning');
    };

    $('btnSavePreset').onclick = async () => {
        const name = $('presetName').value.trim();
        if (!name) { $('presetName').focus(); return; }
        const body = new FormData();
        body.append('name', name);
        body.append('config', JSON.stringify(deepMerge(JSON.parse(JSON.stringify(presetConfig())), override())));
        body.append(P.csrf.name, P.csrf.hash);
        const res = await fetch(`${P.api}/save-preset`, { method: 'POST', body, headers: { 'X-Requested-With': 'XMLHttpRequest' } }).then(r => r.json()).catch(() => ({}));
        showToast(res.message || 'Gagal menyimpan preset', res.success ? 'success' : 'error');
        if (res.success) setTimeout(() => location.reload(), 800);
    };

    const unlock = $('btnForceUnlock');
    if (unlock) unlock.onclick = async () => {
        if (!(await konfirmasi('Lakukan hanya bila layar undian yang sedang berjalan sudah ditutup.', { judul: 'Lepas kunci undian?', tombol: 'Lepas kunci', bahaya: true }))) return;
        const body = new FormData();
        body.append('force', '1');
        body.append(P.csrf.name, P.csrf.hash);
        await fetch(`${P.api}/release-lock`, { method: 'POST', body, headers: { 'X-Requested-With': 'XMLHttpRequest' } });
        location.reload();
    };

    loadControls({});
    // Pilih otomatis bila hanya ada satu ronde
    const rondes = document.querySelectorAll('[data-ronde]');
    if (rondes.length === 1) rondes[0].click();
})();
