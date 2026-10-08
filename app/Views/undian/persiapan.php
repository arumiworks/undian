<?= view('acara/_head', ['title' => $title, 'activePage' => 'undian']) ?>
<?php
use App\Models\AcaraModel;

$tempat = trim(($acara['tempat'] ?? '') . ', ' . ($acara['kota'] ?? ''), ', ');
?>
<style>
    .step-num { width: 2rem; height: 2rem; border-radius: 9999px; display: inline-grid; place-items: center; font-weight: 700; background: #4f46e5; color: #fff; flex: none; }
    .pick { cursor: pointer; transition: border-color .15s, box-shadow .15s, transform .1s; }
    .pick:hover { border-color: #a5b4fc; }
    .pick.is-selected { border-color: #4f46e5; box-shadow: 0 0 0 3px rgba(79, 70, 229, .25); }
    .pick.is-disabled { opacity: .5; cursor: not-allowed; }
    .swatch { width: 100%; aspect-ratio: 16 / 9; border-radius: .5rem; display: grid; place-items: center; font-size: .7rem; font-weight: 700; color: #fff; }
    .preview-frame { position: relative; width: 100%; background: #000; border-radius: .75rem; overflow: hidden; }
    .preview-frame iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
    .opt label { font-size: .8rem; color: #4b5563; font-weight: 500; }
    .opt select, .opt input[type=number] { width: 100%; border: 1px solid #d1d5db; border-radius: .5rem; padding: .45rem .6rem; font-size: .875rem; }
</style>

<div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
        <h1 class="text-3xl font-bold text-gray-900">Persiapan Undian</h1>
        <p class="text-gray-600">Periksa tempat &amp; layar, pilih hadiah dan ronde, atur tampilan, lalu mulai.</p>
    </div>
</div>

<?php if (! empty($lock['locked'])): ?>
    <div class="mb-6 bg-amber-50 border-l-4 border-amber-500 p-4 rounded-lg flex flex-wrap items-center justify-between gap-3">
        <span class="text-amber-800"><i class="fas fa-lock mr-2"></i>Undian sedang berjalan di acara ini<?= ! empty($lock['locked_by_nama']) ? ' oleh <b>' . esc($lock['locked_by_nama']) . '</b>' : '' ?> sejak <?= esc($lock['locked_at']) ?>.</span>
        <button type="button" id="btnForceUnlock" class="px-3 py-2 rounded-lg bg-amber-600 text-white text-sm">Lepas kunci (bila layar undian sudah ditutup)</button>
    </div>
<?php endif; ?>

<div class="grid grid-cols-1 xl:grid-cols-5 gap-6">
    <div class="xl:col-span-3 space-y-6">

        <!-- 1. Acara & layar -->
        <section class="bg-white rounded-xl shadow p-6">
            <h2 class="flex items-center gap-3 text-lg font-semibold mb-4"><span class="step-num">1</span>Tempat Acara &amp; Layar</h2>
            <div class="flex flex-wrap items-center gap-6">
                <div class="w-40 h-24 bg-gray-900 rounded-lg flex items-center justify-center shrink-0">
                    <div class="bg-gradient-to-br from-indigo-500 to-fuchsia-500 rounded-sm text-white text-xs font-bold flex items-center justify-center"
                         style="aspect-ratio: <?= $stage['ratioW'] ?> / <?= $stage['ratioH'] ?>; <?= $stage['ratio'] >= 1.6 ? 'width:90%' : 'height:85%' ?>"><?= esc($stage['label']) ?></div>
                </div>
                <div class="flex-1 min-w-[16rem]">
                    <div class="text-xl font-bold text-gray-900"><?= esc($acara['nama']) ?></div>
                    <div class="text-gray-600"><i class="fas fa-map-marker-alt text-red-500 mr-1"></i><?= esc($tempat ?: 'Tempat belum diisi') ?></div>
                    <div class="text-sm text-gray-500 mt-1">
                        <?= esc($jenisLayar[$acara['layar_jenis']] ?? $acara['layar_jenis']) ?> ·
                        rasio <b><?= esc($stage['label']) ?></b>
                        <?= $acara['layar_lebar_px'] ? ' · ' . esc($acara['layar_lebar_px'] . '×' . $acara['layar_tinggi_px']) . ' px' : '' ?>
                        <?= $acara['layar_lebar_m'] ? ' · ' . esc((float) $acara['layar_lebar_m'] . '×' . (float) $acara['layar_tinggi_m']) . ' m' : '' ?>
                        · panggung <?= $stage['baseWidth'] ?>×<?= $stage['baseHeight'] ?>
                    </div>
                    <?php if (! empty($acara['layar_catatan'])): ?><div class="text-xs text-gray-500 mt-1"><i class="far fa-sticky-note mr-1"></i><?= esc($acara['layar_catatan']) ?></div><?php endif; ?>
                </div>
                <div class="flex flex-col gap-2 text-sm">
                    <a href="<?= base_url('acara/edit/' . $acara['id']) ?>" class="px-3 py-2 rounded-lg border hover:bg-gray-50"><i class="fas fa-edit mr-1"></i>Ubah tempat/layar</a>
                    <a href="<?= base_url('acara/uji-layar/' . $acara['id']) ?>" target="_blank" class="px-3 py-2 rounded-lg border hover:bg-gray-50"><i class="fas fa-desktop mr-1"></i>Uji layar</a>
                    <a href="<?= base_url('acara') ?>" class="px-3 py-2 rounded-lg border hover:bg-gray-50"><i class="fas fa-exchange-alt mr-1"></i>Ganti acara</a>
                </div>
            </div>
        </section>

        <!-- 2. Hadiah -->
        <section class="bg-white rounded-xl shadow p-6">
            <h2 class="flex items-center gap-3 text-lg font-semibold mb-4"><span class="step-num">2</span>Pilih Hadiah</h2>
            <?php if (empty($hadiah)): ?>
                <p class="text-gray-500">Belum ada hadiah di acara ini. <a class="text-indigo-600 underline" href="<?= base_url('hadiah/tambah') ?>">Tambah hadiah</a>.</p>
            <?php else: ?>
                <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-3" id="listHadiah">
                    <?php foreach ($hadiah as $h): $penuh = $h['sisa_kuota'] <= 0; ?>
                        <button type="button" class="pick text-left border-2 rounded-xl p-3 flex gap-3 items-center <?= $penuh ? 'is-disabled' : '' ?>"
                                data-hadiah="<?= $h['id'] ?>" data-preset="<?= esc((string) $h['preset_id']) ?>" <?= $penuh ? 'disabled' : '' ?>>
                            <div class="w-14 h-14 rounded-lg bg-gray-100 overflow-hidden shrink-0 flex items-center justify-center">
                                <?php if ($h['gambar_url']): ?><img src="<?= esc($h['gambar_url']) ?>" class="w-full h-full object-contain" alt=""><?php else: ?><i class="fas fa-gift text-gray-400 text-xl"></i><?php endif; ?>
                            </div>
                            <div class="min-w-0">
                                <div class="font-semibold text-gray-900 truncate"><?= esc($h['nama']) ?></div>
                                <div class="text-xs text-gray-500"><?= (int) $h['total_pemenang'] ?>/<?= (int) $h['jumlah_default'] ?> pemenang</div>
                                <div class="text-xs font-semibold <?= $penuh ? 'text-gray-400' : 'text-emerald-600' ?>"><?= $penuh ? 'Kuota penuh' : 'Sisa ' . $h['sisa_kuota'] ?></div>
                            </div>
                        </button>
                    <?php endforeach; ?>
                </div>
                <p class="text-xs text-gray-500 mt-3"><i class="fas fa-info-circle mr-1"></i>Kuota penuh? Batalkan pemenang yang tidak hadir di menu <a class="underline" href="<?= base_url('pemenang') ?>">Pemenang</a>, lalu hadiah bisa diundi ulang untuk slot yang kosong.</p>
            <?php endif; ?>
        </section>

        <!-- 3. Ronde -->
        <section class="bg-white rounded-xl shadow p-6">
            <h2 class="flex items-center gap-3 text-lg font-semibold mb-4"><span class="step-num">3</span>Pilih Ronde</h2>
            <?php if (empty($ronde)): ?>
                <p class="text-gray-500">Belum ada ronde terbuka. <a class="text-indigo-600 underline" href="<?= base_url('ronde/tambah') ?>">Tambah ronde</a>.</p>
            <?php else: ?>
                <div class="flex flex-wrap gap-3" id="listRonde">
                    <?php foreach ($ronde as $r): ?>
                        <button type="button" class="pick border-2 rounded-xl px-4 py-2" data-ronde="<?= $r['id'] ?>">
                            <span class="font-semibold"><?= esc($r['nama']) ?></span>
                            <span class="text-xs ml-1 <?= $r['status'] === 'open' ? 'text-emerald-600' : 'text-amber-600' ?>"><?= esc($r['status']) ?></span>
                        </button>
                    <?php endforeach; ?>
                </div>
            <?php endif; ?>
            <div id="infoUndian" class="hidden mt-4 grid grid-cols-3 gap-3 text-center">
                <div class="bg-gray-50 rounded-lg p-3"><div class="text-2xl font-bold" id="infoSisa">–</div><div class="text-xs text-gray-500">slot diundi</div></div>
                <div class="bg-gray-50 rounded-lg p-3"><div class="text-2xl font-bold" id="infoEligible">–</div><div class="text-xs text-gray-500">peserta memenuhi syarat</div></div>
                <div class="bg-gray-50 rounded-lg p-3"><div class="text-2xl font-bold" id="infoPra">–</div><div class="text-xs text-gray-500">pra-pemenang</div></div>
            </div>
        </section>

        <!-- 4. Tampilan -->
        <section class="bg-white rounded-xl shadow p-6">
            <h2 class="flex items-center gap-3 text-lg font-semibold mb-4"><span class="step-num">4</span>Tampilan Layar</h2>

            <div class="grid md:grid-cols-2 gap-4 opt">
                <div>
                    <label>Preset dasar</label>
                    <select id="optPreset">
                        <option value="">Otomatis (preset hadiah → acara → default)</option>
                        <?php foreach ($presets as $p): ?><option value="<?= $p['id'] ?>"><?= esc($p['name']) ?><?= $p['is_default'] ? ' (default)' : '' ?></option><?php endforeach; ?>
                    </select>
                </div>
                <div>
                    <label>Format nama di kartu</label>
                    <select id="optFormat">
                        <option value="nama">Nama (kupon kecil di bawah)</option>
                        <option value="kupon">Nomor kupon</option>
                        <option value="both">Nama (kupon)</option>
                        <option value="external">Kode eksternal</option>
                    </select>
                </div>
            </div>

            <div class="mt-4 opt">
                <label>Tema warna</label>
                <div class="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-1" id="optTema"></div>
            </div>

            <div class="grid sm:grid-cols-2 md:grid-cols-4 gap-4 mt-4 opt">
                <div><label>Font nama</label>
                    <select id="optFont"><option>Montserrat</option><option>Inter</option><option>Orbitron</option><option>Bebas Neue</option></select></div>
                <div><label>Efek perayaan</label>
                    <select id="optEfek"><option value="both">Confetti + kembang api</option><option value="confetti">Confetti 3D</option><option value="fireworks">Kembang api</option><option value="none">Tanpa efek</option></select></div>
                <div><label>Kolom kartu</label>
                    <select id="optKolom"><option value="0">Otomatis (ikut rasio)</option><?php for ($i = 1; $i <= 12; $i++): ?><option value="<?= $i ?>"><?= $i ?> kolom</option><?php endfor; ?></select></div>
                <div><label>Bentuk kartu <span id="lblAspect" class="text-gray-400"></span></label>
                    <input type="range" id="optAspect" min="1.6" max="5" step="0.1" value="3.2" class="w-full mt-2"></div>
            </div>

            <div class="flex flex-wrap gap-x-6 gap-y-2 mt-4 text-sm">
                <label class="flex items-center gap-2"><input type="checkbox" id="optCountdown" checked> Hitung mundur 3-2-1</label>
                <label class="flex items-center gap-2"><input type="checkbox" id="optSound" checked> Suara</label>
                <label class="flex items-center gap-2"><input type="checkbox" id="optRays" checked> Sinar panggung</label>
                <label class="flex items-center gap-2"><input type="checkbox" id="optStars" checked> Partikel bintang</label>
                <label class="flex items-center gap-2"><input type="checkbox" id="optImage" checked> Gambar hadiah</label>
                <label class="flex items-center gap-2">Intensitas efek <input type="range" id="optIntensity" min="0.3" max="1.5" step="0.1" value="1"></label>
            </div>

            <div class="flex flex-wrap items-center gap-2 mt-5 pt-4 border-t">
                <input id="presetName" class="border rounded-lg px-3 py-2 text-sm flex-1 min-w-[12rem]" placeholder="Nama preset baru (opsional)">
                <button type="button" id="btnSavePreset" class="px-4 py-2 rounded-lg border text-sm hover:bg-gray-50"><i class="fas fa-save mr-1"></i>Simpan sebagai preset</button>
            </div>
        </section>
    </div>

    <!-- Pratinjau + mulai -->
    <aside class="xl:col-span-2">
        <div class="bg-white rounded-xl shadow p-4 sticky top-4 space-y-4">
            <div class="flex items-center justify-between">
                <h3 class="font-semibold">Pratinjau layar (<?= esc($stage['label']) ?>)</h3>
                <span class="text-xs text-gray-500">rasio sama dengan layar acara</span>
            </div>
            <div class="preview-frame" style="aspect-ratio: <?= $stage['ratioW'] ?> / <?= $stage['ratioH'] ?>; <?= $stage['ratio'] < 1 ? 'max-height: 70vh; width:auto; margin:0 auto;' : '' ?>">
                <iframe id="preview" title="Pratinjau layar undian" loading="lazy"></iframe>
                <div id="previewEmpty" class="absolute inset-0 flex items-center justify-center text-gray-400 text-sm text-center p-4">Pilih hadiah &amp; ronde untuk melihat pratinjau</div>
            </div>

            <div class="space-y-2">
                <button type="button" id="btnStart" disabled class="w-full py-3 rounded-xl text-white font-semibold bg-gradient-to-r from-violet-600 to-pink-600 disabled:opacity-40 disabled:cursor-not-allowed">
                    <i class="fas fa-play mr-2"></i>Buka layar undian
                </button>
                <button type="button" id="btnStartWindow" disabled class="w-full py-2 rounded-xl border font-medium disabled:opacity-40 disabled:cursor-not-allowed">
                    <i class="fas fa-external-link-alt mr-2"></i>Buka di jendela baru (geser ke videotron)
                </button>
                <p class="text-xs text-gray-500">Di layar undian: <b>F</b> layar penuh · <b>Spasi</b> mulai · <b>S</b> buka satu · <b>A</b> buka semua · <b>Esc</b> batal · <b>H</b> sembunyikan panel.</p>
            </div>
        </div>
    </aside>
</div>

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

<?= view('acara/_foot') ?>
