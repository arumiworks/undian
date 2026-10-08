<?= view('acara/_head', ['title' => $title, 'activePage' => $activePage]) ?>
<?php use App\Models\AcaraModel; ?>

<div class="mb-6 flex flex-wrap items-center justify-between gap-4">
    <div>
        <h1 class="text-3xl font-bold text-gray-900">Acara &amp; Layar</h1>
        <p class="mt-1 text-gray-600">Setiap acara punya tempat, spesifikasi layar/videotron, dan data peserta-hadiah-ronde sendiri.</p>
    </div>
    <a href="<?= base_url('acara/tambah') ?>" class="bg-indigo-600 text-white px-5 py-3 rounded-lg hover:bg-indigo-700"><i class="fas fa-plus mr-2"></i>Tambah Acara</a>
</div>

<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
<?php foreach ($acara as $a):
    $stage   = AcaraModel::stageSpec($a);
    $isAktif = (int) $a['id'] === (int) $aktifId;
    $badge   = ['aktif' => 'bg-green-100 text-green-800', 'draft' => 'bg-yellow-100 text-yellow-800', 'selesai' => 'bg-gray-200 text-gray-700'][$a['status']] ?? 'bg-gray-100';
?>
    <div class="bg-white rounded-xl shadow p-6 border <?= $isAktif ? 'border-indigo-500 ring-2 ring-indigo-200' : 'border-gray-100' ?>">
        <div class="flex items-start justify-between gap-4">
            <div>
                <div class="flex items-center gap-2">
                    <h2 class="text-xl font-bold text-gray-900"><?= esc($a['nama']) ?></h2>
                    <span class="text-xs px-2 py-0.5 rounded-full <?= $badge ?>"><?= esc($a['status']) ?></span>
                    <?php if ($isAktif): ?><span class="text-xs px-2 py-0.5 rounded-full bg-indigo-600 text-white">acara aktif</span><?php endif; ?>
                </div>
                <p class="text-gray-600 mt-1"><i class="fas fa-map-marker-alt mr-1 text-red-500"></i><?= esc(trim(($a['tempat'] ?? '') . ', ' . ($a['kota'] ?? ''), ', ') ?: 'Tempat belum diisi') ?></p>
                <?php if ($a['tanggal_mulai']): ?>
                    <p class="text-gray-500 text-sm"><i class="far fa-calendar mr-1"></i><?= esc(date('d M Y', strtotime($a['tanggal_mulai']))) ?><?= $a['tanggal_selesai'] && $a['tanggal_selesai'] !== $a['tanggal_mulai'] ? ' – ' . esc(date('d M Y', strtotime($a['tanggal_selesai']))) : '' ?></p>
                <?php endif; ?>
            </div>
            <!-- Miniatur rasio layar -->
            <div class="shrink-0 w-32 h-20 flex items-center justify-center bg-gray-900 rounded-lg" title="Rasio layar">
                <div class="bg-gradient-to-br from-indigo-500 to-fuchsia-500 rounded-sm flex items-center justify-center text-white text-xs font-bold"
                     style="aspect-ratio: <?= $stage['ratioW'] ?> / <?= $stage['ratioH'] ?>; <?= $stage['ratio'] >= 1.6 ? 'width:90%' : 'height:85%' ?>">
                    <?= esc($stage['label']) ?>
                </div>
            </div>
        </div>

        <dl class="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4 text-sm">
            <div><dt class="text-gray-400">Layar</dt><dd class="font-medium"><?= esc(AcaraModel::JENIS_LAYAR[$a['layar_jenis']] ?? $a['layar_jenis']) ?></dd></div>
            <div><dt class="text-gray-400">Resolusi</dt><dd class="font-medium"><?= $a['layar_lebar_px'] ? esc($a['layar_lebar_px'] . '×' . $a['layar_tinggi_px']) : '—' ?></dd></div>
            <div><dt class="text-gray-400">Ukuran</dt><dd class="font-medium"><?= $a['layar_lebar_m'] ? esc(rtrim(rtrim($a['layar_lebar_m'], '0'), '.') . '×' . rtrim(rtrim((string) $a['layar_tinggi_m'], '0'), '.') . ' m') : '—' ?></dd></div>
            <div><dt class="text-gray-400">Panggung</dt><dd class="font-medium"><?= $stage['baseWidth'] ?>×<?= $stage['baseHeight'] ?></dd></div>
        </dl>

        <div class="grid grid-cols-4 gap-2 mt-4 text-center">
            <div class="bg-gray-50 rounded-lg p-2"><div class="text-lg font-bold"><?= (int) $a['total_peserta'] ?></div><div class="text-xs text-gray-500">peserta</div></div>
            <div class="bg-gray-50 rounded-lg p-2"><div class="text-lg font-bold"><?= (int) $a['total_hadiah'] ?></div><div class="text-xs text-gray-500">hadiah</div></div>
            <div class="bg-gray-50 rounded-lg p-2"><div class="text-lg font-bold"><?= (int) $a['total_ronde'] ?></div><div class="text-xs text-gray-500">ronde</div></div>
            <div class="bg-gray-50 rounded-lg p-2"><div class="text-lg font-bold"><?= (int) $a['total_pemenang'] ?></div><div class="text-xs text-gray-500">pemenang</div></div>
        </div>

        <div class="flex flex-wrap items-center gap-2 mt-5 pt-4 border-t">
            <?php if (! $isAktif): ?>
                <form method="post" action="<?= base_url('acara/pilih/' . $a['id']) ?>"><?= csrf_field() ?>
                    <button class="px-3 py-2 rounded-lg bg-indigo-600 text-white text-sm hover:bg-indigo-700"><i class="fas fa-check mr-1"></i>Jadikan aktif</button>
                </form>
            <?php endif; ?>
            <a href="<?= base_url('acara/edit/' . $a['id']) ?>" class="px-3 py-2 rounded-lg border text-sm hover:bg-gray-50"><i class="fas fa-edit mr-1"></i>Edit</a>
            <a href="<?= base_url('acara/uji-layar/' . $a['id']) ?>" target="_blank" class="px-3 py-2 rounded-lg border text-sm hover:bg-gray-50"><i class="fas fa-desktop mr-1"></i>Uji layar</a>

            <details class="relative ml-auto">
                <summary class="list-none cursor-pointer px-3 py-2 rounded-lg border border-red-200 text-red-700 text-sm hover:bg-red-50"><i class="fas fa-trash-restore mr-1"></i>Reset / Hapus</summary>
                <div class="absolute right-0 bottom-12 w-80 bg-white rounded-xl shadow-xl border p-4 z-20 space-y-3">
                    <form method="post" action="<?= base_url('acara/reset/' . $a['id']) ?>" class="space-y-2"><?= csrf_field() ?>
                        <p class="text-sm font-semibold">Reset data acara ini</p>
                        <select name="scope" class="w-full border rounded-lg p-2 text-sm">
                            <option value="hasil">Hasil undian saja (pemenang)</option>
                            <option value="data">Semua data acara (peserta, hadiah, ronde, pemenang)</option>
                        </select>
                        <input name="konfirmasi" class="w-full border rounded-lg p-2 text-sm" placeholder="Ketik: <?= esc($a['nama']) ?>" autocomplete="off">
                        <button class="w-full px-3 py-2 rounded-lg bg-orange-600 text-white text-sm">Reset (backup otomatis)</button>
                    </form>
                    <form method="post" action="<?= base_url('acara/hapus/' . $a['id']) ?>" class="space-y-2 pt-3 border-t"><?= csrf_field() ?>
                        <p class="text-sm font-semibold text-red-700">Hapus acara beserta datanya</p>
                        <input name="konfirmasi" class="w-full border rounded-lg p-2 text-sm" placeholder="Ketik: <?= esc($a['nama']) ?>" autocomplete="off">
                        <button class="w-full px-3 py-2 rounded-lg bg-red-600 text-white text-sm">Hapus acara</button>
                    </form>
                </div>
            </details>
        </div>
    </div>
<?php endforeach; ?>
</div>

<?= view('acara/_foot') ?>
