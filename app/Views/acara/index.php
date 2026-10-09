<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'acara') ?>
<?php $this->setVar('breadcrumb', [
    ['label' => 'Dashboard', 'url' => base_url('dashboard')],
    ['label' => 'Acara', 'url' => null],
]) ?>

<?= $this->section('content') ?>
<?php use App\Models\AcaraModel; ?>

<div class="page-header">
    <div>
        <h2 class="page-title">Acara &amp; Layar</h2>
        <p class="page-subtitle">Setiap acara punya tempat, spesifikasi layar/videotron, dan data peserta-hadiah-ronde sendiri.</p>
    </div>
    <div class="page-actions">
        <a href="<?= base_url('acara/tambah') ?>" class="btn btn-primary"><i class="fas fa-plus"></i>Tambah Acara</a>
    </div>
</div>

<div class="grid grid-cols-1 gap-5 lg:grid-cols-2">
<?php foreach ($acara as $a):
    $stage   = AcaraModel::stageSpec($a);
    $isAktif = (int) $a['id'] === (int) $aktifId;
    $badge   = ['aktif' => 'badge-success', 'draft' => 'badge-warning', 'selesai' => 'badge-secondary'][$a['status']] ?? 'badge-secondary';
?>
    <div class="box p-5 <?= $isAktif ? 'border-primary ring-4 ring-primary/10' : '' ?>">
        <div class="flex items-start justify-between gap-4">
            <div>
                <div class="flex items-center gap-2">
                    <h3 class="text-base font-medium text-slate-800"><?= esc($a['nama']) ?></h3>
                    <span class="badge <?= $badge ?>"><?= esc($a['status']) ?></span>
                    <?php if ($isAktif): ?><span class="badge bg-primary text-white">acara aktif</span><?php endif; ?>
                </div>
                <p class="mt-1 text-sm text-slate-600"><i class="fas fa-map-marker-alt mr-1 text-slate-400"></i><?= esc(trim(($a['tempat'] ?? '') . ', ' . ($a['kota'] ?? ''), ', ') ?: 'Tempat belum diisi') ?></p>
                <?php if ($a['tanggal_mulai']): ?>
                    <p class="text-sm text-slate-500"><i class="far fa-calendar mr-1"></i><?= esc(date('d M Y', strtotime($a['tanggal_mulai']))) ?><?= $a['tanggal_selesai'] && $a['tanggal_selesai'] !== $a['tanggal_mulai'] ? ' – ' . esc(date('d M Y', strtotime($a['tanggal_selesai']))) : '' ?></p>
                <?php endif; ?>
            </div>
            <!-- Miniatur rasio layar (+ latar layar bila ada) -->
            <?php $latarA = $latar[(int) $a['id']] ?? null; $latarUrlA = upload_url($a['bg_layar_url'] ?? null); ?>
            <div class="flex shrink-0 flex-col items-end gap-1">
                <div class="flex h-20 w-32 items-center justify-center rounded-md bg-slate-900" title="<?= $latarUrlA ? 'Rasio layar & latar' : 'Rasio layar' ?>">
                    <div class="flex items-center justify-center rounded-xs bg-linear-to-br from-theme-1 to-blue-500 bg-cover bg-center text-xs font-bold text-white"
                         style="aspect-ratio: <?= $stage['ratioW'] ?> / <?= $stage['ratioH'] ?>; <?= $stage['ratio'] >= 1.6 ? 'width:90%' : 'height:85%' ?>;<?= $latarUrlA ? ' background-image:url(&quot;' . esc($latarUrlA, 'attr') . '&quot;)' : '' ?>">
                        <?= esc($stage['label']) ?>
                    </div>
                </div>
                <?php if (($latarA['status'] ?? null) === 'rasio'): ?>
                    <span class="badge badge-warning" title="<?= esc($latarA['pesan'], 'attr') ?>"><i class="fas fa-triangle-exclamation mr-1"></i>Latar tidak cocok</span>
                <?php endif; ?>
            </div>
        </div>

        <dl class="mt-4 grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
            <div><dt class="text-slate-400">Layar</dt><dd class="font-medium"><?= esc(AcaraModel::JENIS_LAYAR[$a['layar_jenis']] ?? $a['layar_jenis']) ?></dd></div>
            <div><dt class="text-slate-400">Resolusi</dt><dd class="font-medium"><?= $a['layar_lebar_px'] ? esc($a['layar_lebar_px'] . '×' . $a['layar_tinggi_px']) : '—' ?></dd></div>
            <div><dt class="text-slate-400">Ukuran</dt><dd class="font-medium"><?= $a['layar_lebar_m'] ? esc(rtrim(rtrim($a['layar_lebar_m'], '0'), '.') . '×' . rtrim(rtrim((string) $a['layar_tinggi_m'], '0'), '.') . ' m') : '—' ?></dd></div>
            <div><dt class="text-slate-400">Panggung</dt><dd class="font-medium"><?= $stage['baseWidth'] ?>×<?= $stage['baseHeight'] ?></dd></div>
        </dl>

        <div class="mt-4 grid grid-cols-4 gap-2 text-center">
            <div class="rounded-md bg-slate-50 p-2"><div class="text-lg font-medium text-slate-800"><?= (int) $a['total_peserta'] ?></div><div class="text-xs text-slate-500">peserta</div></div>
            <div class="rounded-md bg-slate-50 p-2"><div class="text-lg font-medium text-slate-800"><?= (int) $a['total_hadiah'] ?></div><div class="text-xs text-slate-500">hadiah</div></div>
            <div class="rounded-md bg-slate-50 p-2"><div class="text-lg font-medium text-slate-800"><?= (int) $a['total_ronde'] ?></div><div class="text-xs text-slate-500">ronde</div></div>
            <div class="rounded-md bg-slate-50 p-2"><div class="text-lg font-medium text-slate-800"><?= (int) $a['total_pemenang'] ?></div><div class="text-xs text-slate-500">pemenang</div></div>
        </div>

        <div class="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-200/60 pt-4">
            <?php if (! $isAktif): ?>
                <form method="post" action="<?= base_url('acara/pilih/' . $a['id']) ?>"><?= csrf_field() ?>
                    <button class="btn btn-primary btn-sm"><i class="fas fa-check"></i>Jadikan aktif</button>
                </form>
            <?php endif; ?>
            <a href="<?= base_url('acara/edit/' . $a['id']) ?>" class="btn btn-outline-secondary btn-sm"><i class="fas fa-edit"></i>Edit</a>
            <a href="<?= base_url('acara/uji-layar/' . $a['id']) ?>" target="_blank" class="btn btn-outline-secondary btn-sm"><i class="fas fa-desktop"></i>Uji layar</a>

            <details class="top-dropdown ml-auto">
                <summary class="btn btn-outline-danger btn-sm"><i class="fas fa-trash-restore"></i>Reset / Hapus</summary>
                <div class="top-dropdown__content bottom-10 w-80 space-y-3 p-4">
                    <form method="post" action="<?= base_url('acara/reset/' . $a['id']) ?>" class="space-y-2"><?= csrf_field() ?>
                        <p class="text-sm font-medium text-slate-800">Reset data acara ini</p>
                        <select name="scope" class="form-select">
                            <option value="hasil">Hasil undian saja (pemenang)</option>
                            <option value="data">Semua data acara (peserta, hadiah, ronde, pemenang)</option>
                        </select>
                        <input name="konfirmasi" class="form-control" placeholder="Ketik: <?= esc($a['nama']) ?>" autocomplete="off">
                        <button class="btn btn-pending w-full">Reset (backup otomatis)</button>
                    </form>
                    <form method="post" action="<?= base_url('acara/hapus/' . $a['id']) ?>" class="space-y-2 border-t border-slate-200/60 pt-3"><?= csrf_field() ?>
                        <p class="text-sm font-medium text-danger">Hapus acara beserta datanya</p>
                        <input name="konfirmasi" class="form-control" placeholder="Ketik: <?= esc($a['nama']) ?>" autocomplete="off">
                        <button class="btn btn-danger w-full">Hapus acara</button>
                    </form>
                </div>
            </details>
        </div>
    </div>
<?php endforeach; ?>
</div>

<?= $this->endSection() ?>
