/*!
 * Halaman persiapan undian: pilih hadiah/ronde, atur tampilan, pratinjau
 * langsung (iframe layar undian mode pratinjau, rasio sama dengan layar acara).
 */
(function () {
    'use strict';

    const P = window.PERSIAPAN;
    const $ = id => document.getElementById(id);
    const state = { hadiah: null, ronde: null, preset: '', loadedSrc: null };

    // ------------------------------------------------------------------
    // Opsi tampilan (kontrol bersama dengan form Preset — opsi-tampilan.js)
    // ------------------------------------------------------------------
    const opsi = OpsiTampilan(changed);
    const override = () => opsi.ambil();

    function presetConfig() {
        const p = P.presets.find(x => String(x.id) === String(state.preset));
        return (p && p.config) || {};
    }

    function layarUrl(preview, gladi) {
        const q = new URLSearchParams();
        if (preview) q.set('preview', '1');
        if (gladi) q.set('gladi', '1'); // R-19: pemenang tampil tetapi tidak disimpan
        if (state.preset) q.set('preset', state.preset);
        q.set('tampilan', JSON.stringify(override()));
        return `${P.api}/layar/${state.hadiah}/${state.ronde}?${q}`;
    }

    // ------------------------------------------------------------------
    // Pratinjau
    // ------------------------------------------------------------------
    let debounce;
    function changed() {
        clearTimeout(debounce);
        debounce = setTimeout(refreshPreview, 250);
    }

    function refreshPreview(forceReload) {
        const ready = state.hadiah && state.ronde;
        $('btnStart').disabled = !ready;
        $('btnStartWindow').disabled = !ready;
        $('btnGladi').disabled = !ready;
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
        opsi.muat(presetConfig());
        refreshPreview(true);
    });

    $('btnStart').onclick = () => { location.href = layarUrl(false); };
    $('btnGladi').onclick = () => { location.href = layarUrl(false, true); };
    $('btnStartWindow').onclick = () => {
        const w = window.open(layarUrl(false), 'undian_layar', 'popup=yes,width=1280,height=720');
        if (!w) showToast('Pop-up diblokir browser. Izinkan pop-up untuk situs ini.', 'warning');
    };

    $('btnSavePreset').onclick = async () => {
        const name = $('presetName').value.trim();
        if (!name) { $('presetName').focus(); return; }
        const body = new FormData();
        body.append('name', name);
        body.append('preset_id', state.preset);
        body.append('config', JSON.stringify(override()));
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

    opsi.muat({});
    // Pilih otomatis bila hanya ada satu ronde
    const rondes = document.querySelectorAll('[data-ronde]');
    if (rondes.length === 1) rondes[0].click();
})();
