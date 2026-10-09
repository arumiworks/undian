<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'acara') ?>
<?php $this->setVar('breadcrumb', [
    ['label' => 'Dashboard', 'url' => base_url('dashboard')],
    ['label' => 'Acara', 'url' => base_url('acara')],
    ['label' => empty($acara) ? 'Tambah' : 'Edit', 'url' => null],
]) ?>

<?= $this->section('content') ?>
<?php
$a      = $acara ?? [];
$val    = static fn (string $k, $default = '') => old($k, $a[$k] ?? $default);
$action = $acara ? base_url('acara/update/' . $acara['id']) : base_url('acara/simpan');
$latarUrl = upload_url($a['bg_layar_url'] ?? null);
$maksMb   = (int) ($latarProfil['max_kb'] / 1024);
?>

<div class="page-header">
    <div>
        <h2 class="page-title"><?= esc($title) ?></h2>
        <p class="page-subtitle">Isi tempat acara dan spesifikasi layar. Tampilan undian selalu mengikuti <strong>rasio</strong> layar ini, berapa pun resolusinya.</p>
    </div>
    <div class="page-actions">
        <a href="<?= base_url('acara') ?>" class="btn btn-outline-secondary"><i class="fas fa-arrow-left"></i>Kembali</a>
    </div>
</div>

<form method="post" action="<?= $action ?>" id="formAcara" enctype="multipart/form-data" class="grid grid-cols-1 gap-5 lg:grid-cols-3">
    <?= csrf_field() ?>

    <div class="space-y-5 lg:col-span-2">
        <section class="box space-y-5 p-5">
            <h3 class="section-title"><i class="fas fa-map-marker-alt text-primary"></i>Tempat Acara</h3>
            <div class="min-w-0"><label class="form-label">Nama acara *</label><input class="form-control" name="nama" required minlength="3" value="<?= esc($val('nama')) ?>" placeholder="Gathering Pelanggan Semarang 2026"></div>
            <div class="grid gap-5 md:grid-cols-2">
                <div class="min-w-0"><label class="form-label">Kota</label><input class="form-control" name="kota" value="<?= esc($val('kota')) ?>" placeholder="Semarang" list="daftarKota"></div>
                <div class="min-w-0"><label class="form-label">Tempat / venue</label><input class="form-control" name="tempat" value="<?= esc($val('tempat')) ?>" placeholder="Hotel Grand Candi, Ballroom"></div>
            </div>
            <div class="min-w-0"><label class="form-label">Alamat</label><input class="form-control" name="alamat" value="<?= esc($val('alamat')) ?>"></div>
            <div class="grid gap-5 md:grid-cols-3">
                <div class="min-w-0"><label class="form-label">Tanggal mulai</label><input class="form-control" type="date" name="tanggal_mulai" value="<?= esc($val('tanggal_mulai')) ?>"></div>
                <div class="min-w-0"><label class="form-label">Tanggal selesai</label><input class="form-control" type="date" name="tanggal_selesai" value="<?= esc($val('tanggal_selesai')) ?>"></div>
                <div class="min-w-0"><label class="form-label">Status</label>
                    <select class="form-select" name="status">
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

        <section class="box space-y-5 p-5">
            <h3 class="section-title"><i class="fas fa-tv text-primary"></i>Spesifikasi Layar</h3>
            <div class="grid gap-5 md:grid-cols-2">
                <div class="min-w-0"><label class="form-label">Jenis layar</label>
                    <select class="form-select" name="layar_jenis">
                        <?php foreach ($jenisLayar as $k => $l): ?>
                            <option value="<?= $k ?>" <?= $val('layar_jenis', 'monitor') === $k ? 'selected' : '' ?>><?= esc($l) ?></option>
                        <?php endforeach; ?>
                    </select>
                </div>
                <div class="min-w-0"><label class="form-label">Rasio layar</label>
                    <select class="form-select" name="layar_rasio" id="layarRasio">
                        <?php foreach ($rasio as $k => [$w, $h, $ket]): ?>
                            <option value="<?= $k ?>" data-w="<?= $w ?>" data-h="<?= $h ?>" <?= $val('layar_rasio', '16:9') === $k ? 'selected' : '' ?>><?= $k === 'custom' ? 'Custom' : $k ?> — <?= esc($ket) ?></option>
                        <?php endforeach; ?>
                    </select>
                </div>
            </div>

            <div class="grid gap-5 md:grid-cols-2">
                <div class="min-w-0"><label class="form-label">Resolusi input layar (piksel)</label>
                    <div class="flex items-center gap-2">
                        <input class="form-control" type="number" min="1" name="layar_lebar_px" id="pxW" value="<?= esc($val('layar_lebar_px')) ?>" placeholder="lebar">
                        <span class="text-slate-400">×</span>
                        <input class="form-control" type="number" min="1" name="layar_tinggi_px" id="pxH" value="<?= esc($val('layar_tinggi_px')) ?>" placeholder="tinggi">
                    </div>
                    <small class="form-help block">Dari spesifikasi processor LED / output laptop. Contoh videotron 8×3 m P3.9: 2048×768.</small>
                </div>
                <div class="min-w-0"><label class="form-label">Ukuran fisik (meter) &amp; pixel pitch</label>
                    <div class="flex items-center gap-2">
                        <input class="form-control" type="number" step="0.01" min="0" name="layar_lebar_m" id="mW" value="<?= esc($val('layar_lebar_m')) ?>" placeholder="lebar m">
                        <span class="text-slate-400">×</span>
                        <input class="form-control" type="number" step="0.01" min="0" name="layar_tinggi_m" id="mH" value="<?= esc($val('layar_tinggi_m')) ?>" placeholder="tinggi m">
                        <input class="form-control" type="number" step="0.01" min="0" name="pixel_pitch_mm" id="pitch" value="<?= esc($val('pixel_pitch_mm')) ?>" placeholder="P (mm)">
                    </div>
                    <small class="form-help block">Bila resolusi kosong, dihitung otomatis: meter × 1000 ÷ pitch.</small>
                </div>
            </div>

            <div class="grid gap-5 md:grid-cols-3" id="customRatio">
                <div class="min-w-0"><label class="form-label">Rasio custom (W)</label><input class="form-control" type="number" step="0.001" min="0.1" name="layar_rasio_w" id="rW" value="<?= esc($val('layar_rasio_w', 16)) ?>"></div>
                <div class="min-w-0"><label class="form-label">Rasio custom (H)</label><input class="form-control" type="number" step="0.001" min="0.1" name="layar_rasio_h" id="rH" value="<?= esc($val('layar_rasio_h', 9)) ?>"></div>
                <div class="min-w-0"><label class="form-label">Margin aman tepi (%)</label><input class="form-control" type="number" min="0" max="20" name="safe_area_pct" id="safe" value="<?= esc($val('safe_area_pct', 4)) ?>"></div>
            </div>
            <small class="form-help -mt-2 block">Rasio custom hanya dipakai bila pilihan "Custom" dan resolusi/ukuran fisik kosong.</small>

            <div class="min-w-0"><label class="form-label">Catatan teknis layar</label><textarea class="form-control" name="layar_catatan" rows="2" placeholder="Mis. kabel HDMI dari laptop operator, scaling processor: 1:1, layar kiri-kanan panggung"><?= esc($val('layar_catatan')) ?></textarea></div>

            <div class="min-w-0"><label class="form-label">Preset tampilan default</label>
                <select class="form-select" name="preset_id">
                    <option value="">— default sistem —</option>
                    <?php foreach ($presets as $p): ?>
                        <option value="<?= $p['id'] ?>" <?= (string) $val('preset_id') === (string) $p['id'] ? 'selected' : '' ?>><?= esc($p['name']) ?></option>
                    <?php endforeach; ?>
                </select>
            </div>
        </section>
        <section class="box space-y-5 p-5" id="bagianLatar">
            <h3 class="section-title"><i class="fas fa-image text-primary"></i>Latar Layar</h3>
            <p class="-mt-2 text-sm text-slate-600">Gambar latar layar undian acara ini. Hadiah yang punya latar sendiri memakai latarnya; tanpa latar, layar memakai gradien gelap bawaan.</p>

            <?php if (($latarCek['status'] ?? null) === 'rasio'): ?>
                <div class="alert alert-warning" id="latarTidakCocokServer"><i class="fas fa-triangle-exclamation mt-0.5"></i><div><p class="font-medium">Latar tidak cocok dengan rasio layar sekarang</p><p class="mt-1"><?= esc($latarCek['pesan']) ?> Unggah latar baru atau hapus latar.</p></div></div>
            <?php endif; ?>
            <div class="alert alert-warning" id="latarTidakCocok" hidden><i class="fas fa-triangle-exclamation mt-0.5"></i><div><p class="font-medium">Latar tidak cocok dengan rasio baru</p><p class="mt-1" id="latarTidakCocokTeks"></p></div></div>

            <div class="grid gap-5 md:grid-cols-2">
                <div class="min-w-0">
                    <span class="form-label">Pratinjau latar</span>
                    <div class="flex h-44 items-center justify-center rounded-md bg-slate-900 p-3">
                        <div id="latarThumb" class="relative flex max-h-full max-w-full items-center justify-center overflow-hidden rounded-xs bg-slate-700 bg-cover bg-center px-2 text-center text-xs text-white/60" style="aspect-ratio:16/9;width:100%">
                            <span id="latarKosong"<?= $latarUrl ? ' hidden' : '' ?>>Belum ada latar — gradien bawaan</span>
                            <div id="latarSafeThumb" class="absolute border border-dashed border-white/70" style="inset:4%"></div>
                        </div>
                    </div>
                    <p class="form-help" id="latarInfo"><?= $latarCek ? esc('Latar sekarang: ' . $latarCek['lebar'] . '×' . $latarCek['tinggi'] . ' px') : '' ?></p>
                </div>
                <div class="min-w-0 space-y-3">
                    <div>
                        <label class="form-label" for="latar"><?= $latarUrl ? 'Ganti latar' : 'Unggah latar' ?></label>
                        <input class="form-control" type="file" name="latar" id="latar" accept="image/jpeg,image/png">
                    </div>
                    <div class="rounded-md bg-slate-50 p-3 text-sm text-slate-600">
                        Ukuran disarankan untuk layar <strong id="latarRasio"><?= esc($latarSaran['label']) ?></strong>:
                        <strong class="text-slate-800" id="latarSaran"><?= esc($latarSaran['disarankan'][0] . '×' . $latarSaran['disarankan'][1]) ?> px</strong>
                        <ul class="form-help mt-2 list-inside list-disc space-y-0.5">
                            <li>JPG atau PNG, maks. <?= $maksMb ?> MB, maks. <?= number_format($latarProfil['max_px'], 0, ',', '.') ?> px per sisi.</li>
                            <li>Rasio gambar harus sama dengan layar (toleransi 3%); lebih kecil dari minimal tetap diterima tetapi tampak buram.</li>
                            <li>Area aman <span id="latarSafe">4</span>% di tepi (safe area) jangan berisi teks/logo penting.</li>
                        </ul>
                    </div>
                    <div class="alert mb-0" id="latarPesan" role="status" hidden></div>
                    <?php if ($latarUrl): ?>
                        <label class="flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" class="form-check" name="hapus_latar" value="1" id="hapusLatar"> Hapus latar (kembali ke gradien bawaan)</label>
                    <?php endif; ?>
                </div>
            </div>
        </section>
    </div>

    <aside class="space-y-5">
        <div class="box sticky top-4 p-5">
            <h3 class="section-title mb-3">Pratinjau Rasio</h3>
            <div class="bg-slate-900 rounded-md p-3 flex items-center justify-center" style="height: 220px">
                <div id="prevStage" class="relative bg-linear-to-br from-indigo-700 via-purple-700 to-fuchsia-600 rounded-sm overflow-hidden" style="aspect-ratio:16/9;width:100%">
                    <div id="prevSafe" class="absolute border border-dashed border-white/60" style="inset:4%"></div>
                    <div id="prevGrid" class="absolute grid gap-1" style="inset:22% 8% 10% 8%"></div>
                    <div class="absolute top-[7%] left-0 right-0 text-center text-white font-bold" style="font-size: 3cqh">HADIAH</div>
                </div>
            </div>
            <dl class="mt-4 text-sm space-y-1">
                <div class="flex justify-between"><dt class="text-slate-500">Rasio akhir</dt><dd id="outRatio" class="font-semibold">16:9</dd></div>
                <div class="flex justify-between"><dt class="text-slate-500">Desimal</dt><dd id="outDec" class="font-semibold">1.778</dd></div>
                <div class="flex justify-between"><dt class="text-slate-500">Panggung logis</dt><dd id="outStage" class="font-semibold">1920×1080</dd></div>
                <div class="flex justify-between"><dt class="text-slate-500">Resolusi</dt><dd id="outPx" class="font-semibold">—</dd></div>
            </dl>
            <p class="text-xs text-slate-500 mt-3">Layar undian dirender pada "panggung logis" ini lalu diskalakan pas ke layar sebenarnya (letterbox bila rasio monitor operator berbeda).</p>

            <label class="mt-4 flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" class="form-check" name="jadikan_aktif" value="1" <?= $acara ? '' : 'checked' ?>> Jadikan acara aktif setelah disimpan</label>
            <button class="btn btn-primary btn-lg mt-4 w-full"><i class="fas fa-save"></i>Simpan</button>
        </div>
    </aside>
</form>
<?= $this->endSection() ?>

<?= $this->section('scripts') ?>
<script src="<?= base_url('assets/js/undian/stage.js') ?>"></script>
<script src="<?= base_url('assets/js/latar-layar.js') ?>"></script>
<script>
(() => {
    // Latar tersimpan: { url, w, h } (ukuran dibaca server dari berkas)
    const LATAR = <?= json_encode($latarUrl ? ['url' => $latarUrl, 'w' => $latarCek['lebar'] ?? 0, 'h' => $latarCek['tinggi'] ?? 0] : null, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_SLASHES) ?>;
    let latarBaru = null;   // object URL berkas yang dipilih (lolos cek rasio)
    let saranSkrg = null;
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
        grid.innerHTML = Array.from({ length: n }, () => '<div class="bg-white/80 rounded-xs"></div>').join('');

        latarRasio(r, pxW, pxH, ratio);
    }

    // --- Latar layar (R-20/R-21) -------------------------------------------
    function latarRasio(r, pxW, pxH, ratio) {
        saranSkrg = LatarLayar.saran({ rasioW: r[0], rasioH: r[1], pxW, pxH });
        $('latarRasio').textContent = saranSkrg.label;
        $('latarSaran').textContent = LatarLayar.teksSaran(saranSkrg);
        const safe = +$('safe').value || 0;
        $('latarSafe').textContent = safe;
        $('latarSafeThumb').style.inset = `${safe}%`;

        const thumb = $('latarThumb');
        thumb.style.aspectRatio = `${r[0]} / ${r[1]}`;
        thumb.style.width = ratio >= 1.25 ? '100%' : 'auto';
        thumb.style.height = ratio >= 1.25 ? 'auto' : '100%';

        // Latar tersimpan tidak cocok lagi dengan rasio yang sedang diisi
        const hapus = $('hapusLatar') && $('hapusLatar').checked;
        const cek = LATAR && LATAR.w && !latarBaru && !hapus ? LatarLayar.periksa(LATAR.w, LATAR.h, saranSkrg) : null;
        const tidakCocok = !!cek && cek.status === 'rasio';
        $('latarTidakCocok').hidden = !tidakCocok || !!$('latarTidakCocokServer');
        $('latarTidakCocokTeks').textContent = tidakCocok ? cek.pesan + ' Unggah latar baru atau hapus latar.' : '';
        if ($('latarTidakCocokServer')) $('latarTidakCocokServer').hidden = !tidakCocok;
        tampilLatar();
    }

    function tampilLatar() {
        const hapus = $('hapusLatar') && $('hapusLatar').checked;
        const url = latarBaru || (!hapus && LATAR ? LATAR.url : null);
        const bg = url ? `url("${url.replace(/["\\]/g, '\\$&')}")` : '';
        $('latarThumb').style.backgroundImage = bg;
        $('latarKosong').hidden = !!url;
        const stage = $('prevStage');
        stage.style.backgroundImage = bg;
        stage.style.backgroundSize = url ? 'cover' : '';
        stage.style.backgroundPosition = url ? 'center' : '';
    }

    LatarLayar.pasang($('latar'), {
        saran: () => saranSkrg,
        maksMb: <?= $maksMb ?>,
        pesan: $('latarPesan'),
        pratinjau: url => {
            if (latarBaru) URL.revokeObjectURL(latarBaru);
            latarBaru = url;
            compute();
        },
    });

    document.querySelectorAll('#formAcara input:not([type=file]), #formAcara select').forEach(el => el.addEventListener('input', compute));
    if ($('hapusLatar')) $('hapusLatar').addEventListener('change', compute);
    compute();
})();
</script>
<?= $this->endSection() ?>
