<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'undian') ?>
<?php $this->setVar('libs', ['sweetalert2']) ?>
<?php $this->setVar('breadcrumb', [
    ['label' => 'Dashboard', 'url' => base_url('dashboard')],
    ['label' => 'Persiapan Undian', 'url' => null],
]) ?>

<?= $this->section('styles') ?>
<style>
    .step-num { width: 1.75rem; height: 1.75rem; border-radius: 9999px; display: inline-grid; place-items: center; font-size: .8rem; font-weight: 600; background: rgb(var(--color-primary)); color: #fff; flex: none; }
    .pick { cursor: pointer; border-color: rgb(226 232 240); transition: border-color .15s, box-shadow .15s, transform .1s; }
    .pick:hover { border-color: rgb(var(--color-primary) / .4); }
    .pick.is-selected { border-color: rgb(var(--color-primary)); box-shadow: 0 0 0 4px rgb(var(--color-primary) / .15); }
    .pick.is-disabled { opacity: .5; cursor: not-allowed; }
    .swatch { width: 100%; aspect-ratio: 16 / 9; border-radius: .5rem; display: grid; place-items: center; font-size: .7rem; font-weight: 700; color: #fff; }
    .preview-frame { position: relative; width: 100%; background: #000; border-radius: .75rem; overflow: hidden; }
    .preview-frame iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
</style>
<?= $this->endSection() ?>

<?= $this->section('content') ?>
<?php
$tempat = trim(($acara['tempat'] ?? '') . ', ' . ($acara['kota'] ?? ''), ', ');
?>

<div class="page-header">
    <div>
        <h2 class="page-title">Persiapan Undian</h2>
        <p class="page-subtitle">Periksa tempat &amp; layar, pilih hadiah dan ronde, atur tampilan, lalu mulai.</p>
    </div>
</div>

<?php if (! empty($lock['locked'])): ?>
    <div class="alert alert-warning flex-wrap items-center justify-between">
        <span><i class="fas fa-lock mr-2"></i>Undian sedang berjalan di acara ini<?= ! empty($lock['locked_by_nama']) ? ' oleh <b>' . esc($lock['locked_by_nama']) . '</b>' : '' ?> sejak <?= esc($lock['locked_at']) ?>.</span>
        <button type="button" id="btnForceUnlock" class="btn btn-warning btn-sm">Lepas kunci (bila layar undian sudah ditutup)</button>
    </div>
<?php endif; ?>

<div class="grid grid-cols-1 gap-5 xl:grid-cols-5">
    <div class="space-y-5 xl:col-span-3">

        <!-- 1. Acara & layar -->
        <section class="box p-5">
            <h3 class="section-title mb-4"><span class="step-num">1</span>Tempat Acara &amp; Layar</h3>
            <div class="flex flex-wrap items-center gap-6">
                <div class="flex h-24 w-40 shrink-0 items-center justify-center rounded-md bg-slate-900">
                    <div class="flex items-center justify-center rounded-sm bg-gradient-to-br from-theme-1 to-blue-500 text-xs font-bold text-white"
                         style="aspect-ratio: <?= $stage['ratioW'] ?> / <?= $stage['ratioH'] ?>; <?= $stage['ratio'] >= 1.6 ? 'width:90%' : 'height:85%' ?>"><?= esc($stage['label']) ?></div>
                </div>
                <div class="flex-1 min-w-[16rem]">
                    <div class="text-base font-medium text-slate-800"><?= esc($acara['nama']) ?></div>
                    <div class="text-sm text-slate-600"><i class="fas fa-map-marker-alt mr-1 text-slate-400"></i><?= esc($tempat ?: 'Tempat belum diisi') ?></div>
                    <div class="text-sm text-slate-500 mt-1">
                        <?= esc($jenisLayar[$acara['layar_jenis']] ?? $acara['layar_jenis']) ?> ·
                        rasio <b><?= esc($stage['label']) ?></b>
                        <?= $acara['layar_lebar_px'] ? ' · ' . esc($acara['layar_lebar_px'] . '×' . $acara['layar_tinggi_px']) . ' px' : '' ?>
                        <?= $acara['layar_lebar_m'] ? ' · ' . esc((float) $acara['layar_lebar_m'] . '×' . (float) $acara['layar_tinggi_m']) . ' m' : '' ?>
                        · panggung <?= $stage['baseWidth'] ?>×<?= $stage['baseHeight'] ?>
                    </div>
                    <?php if (! empty($acara['layar_catatan'])): ?><div class="text-xs text-slate-500 mt-1"><i class="far fa-sticky-note mr-1"></i><?= esc($acara['layar_catatan']) ?></div><?php endif; ?>
                </div>
                <div class="flex flex-col gap-2">
                    <a href="<?= base_url('acara/edit/' . $acara['id']) ?>" class="btn btn-outline-secondary btn-sm justify-start"><i class="fas fa-edit"></i>Ubah tempat/layar</a>
                    <a href="<?= base_url('acara/uji-layar/' . $acara['id']) ?>" target="_blank" class="btn btn-outline-secondary btn-sm justify-start"><i class="fas fa-desktop"></i>Uji layar</a>
                    <a href="<?= base_url('acara') ?>" class="btn btn-outline-secondary btn-sm justify-start"><i class="fas fa-exchange-alt"></i>Ganti acara</a>
                </div>
            </div>
        </section>

        <!-- 2. Hadiah -->
        <section class="box p-5">
            <h3 class="section-title mb-4"><span class="step-num">2</span>Pilih Hadiah</h3>
            <?php if (empty($hadiah)): ?>
                <p class="text-slate-500">Belum ada hadiah di acara ini. <a class="text-primary underline" href="<?= base_url('hadiah/tambah') ?>">Tambah hadiah</a>.</p>
            <?php else: ?>
                <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-3" id="listHadiah">
                    <?php foreach ($hadiah as $h): $penuh = $h['sisa_kuota'] <= 0; ?>
                        <button type="button" class="pick flex items-center gap-3 rounded-md border-2 p-3 text-left <?= $penuh ? 'is-disabled' : '' ?>"
                                data-hadiah="<?= $h['id'] ?>" data-preset="<?= esc((string) $h['preset_id']) ?>" <?= $penuh ? 'disabled' : '' ?>>
                            <div class="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md bg-slate-100">
                                <?php if ($h['gambar_url']): ?><img src="<?= esc(upload_url($h['gambar_url'])) ?>" class="w-full h-full object-contain" alt=""><?php else: ?><i class="fas fa-gift text-xl text-slate-400"></i><?php endif; ?>
                            </div>
                            <div class="min-w-0">
                                <div class="truncate font-medium text-slate-800"><?= esc($h['nama']) ?></div>
                                <div class="text-xs text-slate-500"><?= (int) $h['total_pemenang'] ?>/<?= (int) $h['jumlah_default'] ?> pemenang</div>
                                <div class="text-xs font-semibold <?= $penuh ? 'text-slate-400' : 'text-lime-700' ?>"><?= $penuh ? 'Kuota penuh' : 'Sisa ' . $h['sisa_kuota'] ?></div>
                            </div>
                        </button>
                    <?php endforeach; ?>
                </div>
                <p class="text-xs text-slate-500 mt-3"><i class="fas fa-info-circle mr-1"></i>Kuota penuh? Batalkan pemenang yang tidak hadir di menu <a class="underline" href="<?= base_url('pemenang') ?>">Pemenang</a>, lalu hadiah bisa diundi ulang untuk slot yang kosong.</p>
            <?php endif; ?>
        </section>

        <!-- 3. Ronde -->
        <section class="box p-5">
            <h3 class="section-title mb-4"><span class="step-num">3</span>Pilih Ronde</h3>
            <?php if (empty($ronde)): ?>
                <p class="text-slate-500">Belum ada ronde terbuka. <a class="text-primary underline" href="<?= base_url('ronde/tambah') ?>">Tambah ronde</a>.</p>
            <?php else: ?>
                <div class="flex flex-wrap gap-3" id="listRonde">
                    <?php foreach ($ronde as $r): ?>
                        <button type="button" class="pick rounded-md border-2 px-4 py-2" data-ronde="<?= $r['id'] ?>">
                            <span class="font-medium text-slate-800"><?= esc($r['nama']) ?></span>
                            <span class="text-xs ml-1 <?= $r['status'] === 'open' ? 'text-lime-700' : 'text-yellow-700' ?>"><?= esc($r['status']) ?></span>
                        </button>
                    <?php endforeach; ?>
                </div>
            <?php endif; ?>
            <div id="infoUndian" class="hidden mt-4 grid grid-cols-3 gap-3 text-center">
                <div class="rounded-md bg-slate-50 p-3"><div class="text-2xl font-medium text-slate-800" id="infoSisa">–</div><div class="text-xs text-slate-500">slot diundi</div></div>
                <div class="rounded-md bg-slate-50 p-3"><div class="text-2xl font-medium text-slate-800" id="infoEligible">–</div><div class="text-xs text-slate-500">peserta memenuhi syarat</div></div>
                <div class="rounded-md bg-slate-50 p-3"><div class="text-2xl font-medium text-slate-800" id="infoPra">–</div><div class="text-xs text-slate-500">pra-pemenang</div></div>
            </div>
        </section>

        <!-- 4. Tampilan -->
        <section class="box p-5">
            <h3 class="section-title mb-4"><span class="step-num">4</span>Tampilan Layar</h3>

            <div class="grid md:grid-cols-2 gap-4">
                <div>
                    <label class="form-label">Preset dasar</label>
                    <select id="optPreset" class="form-select">
                        <option value="">Otomatis (preset hadiah → acara → default)</option>
                        <?php foreach ($presets as $p): ?><option value="<?= $p['id'] ?>"><?= esc($p['name']) ?><?= $p['is_default'] ? ' (default)' : '' ?></option><?php endforeach; ?>
                    </select>
                </div>
                <div>
                    <label class="form-label">Format nama di kartu</label>
                    <select id="optFormat" class="form-select">
                        <option value="nama">Nama (kupon kecil di bawah)</option>
                        <option value="kupon">Nomor kupon</option>
                        <option value="both">Nama (kupon)</option>
                        <option value="external">Kode eksternal</option>
                    </select>
                </div>
            </div>

            <div class="mt-4">
                <label class="form-label">Tema warna</label>
                <div class="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-1" id="optTema"></div>
            </div>

            <div class="grid sm:grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                <div><label class="form-label">Font nama</label>
                    <select id="optFont" class="form-select"><option>Montserrat</option><option>Inter</option><option>Orbitron</option><option>Bebas Neue</option></select></div>
                <div><label class="form-label">Efek perayaan</label>
                    <select id="optEfek" class="form-select"><option value="both">Confetti + kembang api</option><option value="confetti">Confetti 3D</option><option value="fireworks">Kembang api</option><option value="none">Tanpa efek</option></select></div>
                <div><label class="form-label">Kolom kartu</label>
                    <select id="optKolom" class="form-select"><option value="0">Otomatis (ikut rasio)</option><?php for ($i = 1; $i <= 12; $i++): ?><option value="<?= $i ?>"><?= $i ?> kolom</option><?php endfor; ?></select></div>
                <div><label class="form-label">Bentuk kartu <span id="lblAspect" class="text-slate-400"></span></label>
                    <input type="range" id="optAspect" min="1.6" max="5" step="0.1" value="3.2" class="mt-2 w-full accent-primary"></div>
            </div>

            <div class="flex flex-wrap gap-x-6 gap-y-2 mt-4 text-sm">
                <label class="flex items-center gap-2 text-slate-600"><input type="checkbox" id="optCountdown" class="form-check" checked> Hitung mundur 3-2-1</label>
                <label class="flex items-center gap-2 text-slate-600"><input type="checkbox" id="optSound" class="form-check" checked> Suara</label>
                <label class="flex items-center gap-2 text-slate-600"><input type="checkbox" id="optRays" class="form-check" checked> Sinar panggung</label>
                <label class="flex items-center gap-2 text-slate-600"><input type="checkbox" id="optStars" class="form-check" checked> Partikel bintang</label>
                <label class="flex items-center gap-2 text-slate-600"><input type="checkbox" id="optImage" class="form-check" checked> Gambar hadiah</label>
                <label class="flex items-center gap-2 text-slate-600">Intensitas efek <input type="range" id="optIntensity" min="0.3" max="1.5" step="0.1" value="1" class="accent-primary"></label>
            </div>

            <div class="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-200/60 pt-4">
                <input id="presetName" class="form-control min-w-[12rem] flex-1" placeholder="Nama preset baru (opsional)">
                <button type="button" id="btnSavePreset" class="btn btn-outline-secondary"><i class="fas fa-save"></i>Simpan sebagai preset</button>
            </div>
        </section>
    </div>

    <!-- Pratinjau + mulai -->
    <aside class="xl:col-span-2">
        <div class="box sticky top-4 space-y-4 p-5">
            <div class="flex items-center justify-between">
                <h3 class="section-title">Pratinjau layar (<?= esc($stage['label']) ?>)</h3>
                <span class="text-xs text-slate-500">rasio sama dengan layar acara</span>
            </div>
            <div class="preview-frame" style="aspect-ratio: <?= $stage['ratioW'] ?> / <?= $stage['ratioH'] ?>; <?= $stage['ratio'] < 1 ? 'max-height: 70vh; width:auto; margin:0 auto;' : '' ?>">
                <iframe id="preview" title="Pratinjau layar undian" loading="lazy"></iframe>
                <div id="previewEmpty" class="absolute inset-0 flex items-center justify-center text-slate-400 text-sm text-center p-4">Pilih hadiah &amp; ronde untuk melihat pratinjau</div>
            </div>

            <div class="space-y-2">
                <button type="button" id="btnStart" disabled class="btn btn-primary btn-lg w-full">
                    <i class="fas fa-play"></i>Buka layar undian
                </button>
                <button type="button" id="btnStartWindow" disabled class="btn btn-outline-secondary w-full">
                    <i class="fas fa-external-link-alt"></i>Buka di jendela baru (geser ke videotron)
                </button>
                <p class="text-xs text-slate-500">Di layar undian: <b>F</b> layar penuh · <b>Spasi</b> mulai · <b>S</b> buka satu · <b>A</b> buka semua · <b>Esc</b> batal · <b>H</b> sembunyikan panel.</p>
            </div>
        </div>
    </aside>
</div>

<?= $this->endSection() ?>

<?= $this->section('scripts') ?>
<script src="<?= base_url('assets/js/undian/tema.js') ?>"></script>
<script>
    window.PERSIAPAN = <?= json_encode([
        'api'      => rtrim(base_url('undian'), '/'),
        'acaraId'  => (int) $acara['id'],
        'csrf'     => ['name' => csrf_token(), 'hash' => csrf_hash()],
        'presets'  => array_map(static fn ($p) => ['id' => (int) $p['id'], 'config' => json_decode($p['config'] ?? '{}', true)], $presets),
    ], JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE) ?>;
</script>
<script src="<?= base_url('assets/js/undian/persiapan.js') ?>"></script>

<?= $this->endSection() ?>
