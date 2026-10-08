<?= view('acara/_head', ['title' => $title, 'activePage' => $activePage]) ?>
<?php
$a      = $acara ?? [];
$val    = static fn (string $k, $default = '') => old($k, $a[$k] ?? $default);
$action = $acara ? base_url('acara/update/' . $acara['id']) : base_url('acara/simpan');
?>

<div class="mb-6">
    <a href="<?= base_url('acara') ?>" class="text-sm text-gray-500 hover:text-gray-800"><i class="fas fa-arrow-left mr-1"></i>Kembali</a>
    <h1 class="text-3xl font-bold text-gray-900 mt-2"><?= esc($title) ?></h1>
    <p class="text-gray-600">Isi tempat acara dan spesifikasi layar. Tampilan undian akan selalu mengikuti <strong>rasio</strong> layar ini, berapa pun resolusinya.</p>
</div>

<form method="post" action="<?= $action ?>" id="formAcara" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
    <?= csrf_field() ?>

    <div class="lg:col-span-2 space-y-6">
        <section class="bg-white rounded-xl shadow p-6 space-y-4">
            <h2 class="text-lg font-semibold"><i class="fas fa-map-marker-alt text-red-500 mr-2"></i>Tempat Acara</h2>
            <div class="field"><label>Nama acara *</label><input name="nama" required minlength="3" value="<?= esc($val('nama')) ?>" placeholder="Gathering Pelanggan Semarang 2026"></div>
            <div class="grid md:grid-cols-2 gap-4">
                <div class="field"><label>Kota</label><input name="kota" value="<?= esc($val('kota')) ?>" placeholder="Semarang" list="daftarKota"></div>
                <div class="field"><label>Tempat / venue</label><input name="tempat" value="<?= esc($val('tempat')) ?>" placeholder="Hotel Grand Candi, Ballroom"></div>
            </div>
            <div class="field"><label>Alamat</label><input name="alamat" value="<?= esc($val('alamat')) ?>"></div>
            <div class="grid md:grid-cols-3 gap-4">
                <div class="field"><label>Tanggal mulai</label><input type="date" name="tanggal_mulai" value="<?= esc($val('tanggal_mulai')) ?>"></div>
                <div class="field"><label>Tanggal selesai</label><input type="date" name="tanggal_selesai" value="<?= esc($val('tanggal_selesai')) ?>"></div>
                <div class="field"><label>Status</label>
                    <select name="status">
                        <?php foreach (['aktif' => 'Aktif', 'draft' => 'Draft / persiapan', 'selesai' => 'Selesai'] as $k => $l): ?>
                            <option value="<?= $k ?>" <?= $val('status', 'aktif') === $k ? 'selected' : '' ?>><?= $l ?></option>
                        <?php endforeach; ?>
                    </select>
                </div>
            </div>
            <datalist id="daftarKota">
                <?php foreach (['Semarang', 'Jakarta', 'Surabaya', 'Bandung', 'Yogyakarta', 'Solo', 'Medan', 'Makassar', 'Denpasar', 'Malang', 'Palembang', 'Balikpapan'] as $k): ?><option value="<?= $k ?>"><?php endforeach; ?>
            </datalist>
        </section>

        <section class="bg-white rounded-xl shadow p-6 space-y-4">
            <h2 class="text-lg font-semibold"><i class="fas fa-tv text-indigo-500 mr-2"></i>Spesifikasi Layar</h2>
            <div class="grid md:grid-cols-2 gap-4">
                <div class="field"><label>Jenis layar</label>
                    <select name="layar_jenis">
                        <?php foreach ($jenisLayar as $k => $l): ?>
                            <option value="<?= $k ?>" <?= $val('layar_jenis', 'monitor') === $k ? 'selected' : '' ?>><?= esc($l) ?></option>
                        <?php endforeach; ?>
                    </select>
                </div>
                <div class="field"><label>Rasio layar</label>
                    <select name="layar_rasio" id="layarRasio">
                        <?php foreach ($rasio as $k => [$w, $h, $ket]): ?>
                            <option value="<?= $k ?>" data-w="<?= $w ?>" data-h="<?= $h ?>" <?= $val('layar_rasio', '16:9') === $k ? 'selected' : '' ?>><?= $k === 'custom' ? 'Custom' : $k ?> — <?= esc($ket) ?></option>
                        <?php endforeach; ?>
                    </select>
                </div>
            </div>

            <div class="grid md:grid-cols-2 gap-4">
                <div class="field"><label>Resolusi input layar (piksel)</label>
                    <div class="flex items-center gap-2">
                        <input type="number" min="1" name="layar_lebar_px" id="pxW" value="<?= esc($val('layar_lebar_px')) ?>" placeholder="lebar">
                        <span>×</span>
                        <input type="number" min="1" name="layar_tinggi_px" id="pxH" value="<?= esc($val('layar_tinggi_px')) ?>" placeholder="tinggi">
                    </div>
                    <small>Dari spesifikasi processor LED / output laptop. Contoh videotron 8×3 m P3.9: 2048×768.</small>
                </div>
                <div class="field"><label>Ukuran fisik (meter) &amp; pixel pitch</label>
                    <div class="flex items-center gap-2">
                        <input type="number" step="0.01" min="0" name="layar_lebar_m" id="mW" value="<?= esc($val('layar_lebar_m')) ?>" placeholder="lebar m">
                        <span>×</span>
                        <input type="number" step="0.01" min="0" name="layar_tinggi_m" id="mH" value="<?= esc($val('layar_tinggi_m')) ?>" placeholder="tinggi m">
                        <input type="number" step="0.01" min="0" name="pixel_pitch_mm" id="pitch" value="<?= esc($val('pixel_pitch_mm')) ?>" placeholder="P (mm)" class="w-24">
                    </div>
                    <small>Bila resolusi kosong, dihitung otomatis: meter × 1000 ÷ pitch.</small>
                </div>
            </div>

            <div class="grid md:grid-cols-3 gap-4" id="customRatio">
                <div class="field"><label>Rasio custom (W)</label><input type="number" step="0.001" min="0.1" name="layar_rasio_w" id="rW" value="<?= esc($val('layar_rasio_w', 16)) ?>"></div>
                <div class="field"><label>Rasio custom (H)</label><input type="number" step="0.001" min="0.1" name="layar_rasio_h" id="rH" value="<?= esc($val('layar_rasio_h', 9)) ?>"></div>
                <div class="field"><label>Margin aman tepi (%)</label><input type="number" min="0" max="20" name="safe_area_pct" id="safe" value="<?= esc($val('safe_area_pct', 4)) ?>"></div>
            </div>
            <small class="block text-gray-500 -mt-2">Rasio custom hanya dipakai bila pilihan "Custom" dan resolusi/ukuran fisik kosong.</small>

            <div class="field"><label>Catatan teknis layar</label><textarea name="layar_catatan" rows="2" placeholder="Mis. kabel HDMI dari laptop operator, scaling processor: 1:1, layar kiri-kanan panggung"><?= esc($val('layar_catatan')) ?></textarea></div>

            <div class="field"><label>Preset tampilan default</label>
                <select name="preset_id">
                    <option value="">— default sistem —</option>
                    <?php foreach ($presets as $p): ?>
                        <option value="<?= $p['id'] ?>" <?= (string) $val('preset_id') === (string) $p['id'] ? 'selected' : '' ?>><?= esc($p['name']) ?></option>
                    <?php endforeach; ?>
                </select>
            </div>
        </section>
    </div>

    <aside class="space-y-4">
        <div class="bg-white rounded-xl shadow p-6 sticky top-4">
            <h3 class="font-semibold mb-3">Pratinjau rasio</h3>
            <div class="bg-gray-900 rounded-lg p-3 flex items-center justify-center" style="height: 220px">
                <div id="prevStage" class="relative bg-gradient-to-br from-indigo-700 via-purple-700 to-fuchsia-600 rounded overflow-hidden" style="aspect-ratio:16/9;width:100%">
                    <div id="prevSafe" class="absolute border border-dashed border-white/60" style="inset:4%"></div>
                    <div id="prevGrid" class="absolute grid gap-1" style="inset:22% 8% 10% 8%"></div>
                    <div class="absolute top-[7%] left-0 right-0 text-center text-white font-bold" style="font-size: 3cqh">HADIAH</div>
                </div>
            </div>
            <dl class="mt-4 text-sm space-y-1">
                <div class="flex justify-between"><dt class="text-gray-500">Rasio akhir</dt><dd id="outRatio" class="font-semibold">16:9</dd></div>
                <div class="flex justify-between"><dt class="text-gray-500">Desimal</dt><dd id="outDec" class="font-semibold">1.778</dd></div>
                <div class="flex justify-between"><dt class="text-gray-500">Panggung logis</dt><dd id="outStage" class="font-semibold">1920×1080</dd></div>
                <div class="flex justify-between"><dt class="text-gray-500">Resolusi</dt><dd id="outPx" class="font-semibold">—</dd></div>
            </dl>
            <p class="text-xs text-gray-500 mt-3">Layar undian dirender pada "panggung logis" ini lalu diskalakan pas ke layar sebenarnya (letterbox bila rasio monitor operator berbeda).</p>

            <label class="flex items-center gap-2 mt-4 text-sm"><input type="checkbox" name="jadikan_aktif" value="1" <?= $acara ? '' : 'checked' ?>> Jadikan acara aktif setelah disimpan</label>
            <button class="w-full mt-4 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700"><i class="fas fa-save mr-2"></i>Simpan</button>
        </div>
    </aside>
</form>

<script src="<?= base_url('assets/js/undian/stage.js') ?>"></script>
<script>
(() => {
    const $ = id => document.getElementById(id);
    const sel = $('layarRasio');
    const gcd = (a, b) => b ? gcd(b, a % b) : a;
    // Sama dengan AcaraModel::sederhanakan()
    const simplify = (w, h) => {
        if (w <= 0 || h <= 0) return [16, 9];
        const r = w / h;
        for (let b = 1; b <= 32; b++) {
            const a = Math.round(r * b);
            if (a > 0 && a <= 64 && Math.abs(a / b - r) / r < 0.002) { const g = gcd(a, b); return [a / g, b / g]; }
        }
        return r >= 1 ? [+r.toFixed(3), 1] : [1, +(1 / r).toFixed(3)];
    };

    function compute() {
        const opt = sel.selectedOptions[0];
        let pxW = +$('pxW').value, pxH = +$('pxH').value;
        const mW = +$('mW').value, mH = +$('mH').value, pitch = +$('pitch').value;
        if ((!pxW || !pxH) && mW && mH && pitch) { pxW = Math.round(mW * 1000 / pitch); pxH = Math.round(mH * 1000 / pitch); }

        let r;
        if (sel.value !== 'custom') r = [+opt.dataset.w, +opt.dataset.h];
        else if (pxW && pxH) r = simplify(pxW, pxH);
        else if (mW && mH) r = simplify(mW * 1000, mH * 1000);
        else r = [+$('rW').value || 16, +$('rH').value || 9];

        $('customRatio').style.opacity = sel.value === 'custom' ? 1 : .5;
        const ratio = r[0] / r[1];
        const base = ratio >= 1 ? [Math.round(1080 * ratio), 1080] : [1080, Math.round(1080 / ratio)];

        $('outRatio').textContent = `${r[0]}:${r[1]}`;
        $('outDec').textContent = ratio.toFixed(3);
        $('outStage').textContent = `${base[0]}×${base[1]}`;
        $('outPx').textContent = pxW && pxH ? `${pxW}×${pxH}` + (Math.abs(pxW / pxH - ratio) > 0.02 ? ' ⚠ beda rasio' : '') : '—';

        const stage = $('prevStage');
        stage.style.aspectRatio = `${r[0]} / ${r[1]}`;
        stage.style.width = ratio >= 1.25 ? '100%' : 'auto';
        stage.style.height = ratio >= 1.25 ? 'auto' : '100%';
        $('prevSafe').style.inset = `${+$('safe').value || 0}%`;

        // Grid contoh 12 kotak dengan algoritme yang sama seperti layar undian
        const n = 12, g = UndianStage.bestGrid(n, base[0] * 0.84, base[1] * 0.68, 3.2);
        const grid = $('prevGrid');
        grid.style.gridTemplateColumns = `repeat(${g.cols}, 1fr)`;
        grid.innerHTML = Array.from({ length: n }, () => '<div class="bg-white/80 rounded-sm"></div>').join('');
    }

    document.querySelectorAll('#formAcara input, #formAcara select').forEach(el => el.addEventListener('input', compute));
    compute();
})();
</script>

<?= view('acara/_foot') ?>
