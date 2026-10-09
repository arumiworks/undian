<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'undian') ?>
<?php $this->setVar('libs', ['sweetalert2']) ?>
<?php $this->setVar('breadcrumb', [
    ['label' => 'Dashboard', 'url' => base_url('dashboard')],
    ['label' => 'Preset Tampilan', 'url' => null],
]) ?>

<?php
/**
 * @var list<array<string, mixed>> $presets  (config sudah array, + jumlah_hadiah/acara/undian)
 */
$format = ['nama' => 'Nama', 'kupon' => 'Nomor kupon', 'both' => 'Nama (kupon)', 'external' => 'Nama']; // external = nilai lama (R-02)
$efek   = ['both' => 'Confetti + kembang api', 'confetti' => 'Confetti', 'fireworks' => 'Kembang api', 'none' => 'Tanpa efek'];
?>

<?= $this->section('content') ?>
<div class="page-header">
    <div>
        <h2 class="page-title">Preset Tampilan</h2>
        <p class="page-subtitle">Tema, kartu & efek layar undian yang bisa dipakai ulang di semua acara</p>
    </div>
    <div class="page-actions">
        <a href="<?= base_url('undian') ?>" class="btn btn-outline-secondary"><i class="fas fa-play"></i>Persiapan Undian</a>
        <a href="<?= base_url('preset/tambah') ?>" class="btn btn-primary"><i class="fas fa-plus"></i>Tambah Preset</a>
    </div>
</div>

<div class="alert alert-info">
    <i class="fas fa-circle-info mt-0.5"></i>
    <span>Layar undian memakai preset dengan urutan: pilihan di Persiapan Undian → preset hadiah → preset acara →
        preset <b>default</b> → tampilan bawaan.</span>
</div>

<?php if (empty($presets)): ?>
    <div class="box">
        <div class="empty-state">
            <i class="fas fa-palette"></i>
            <p class="empty-state__title">Belum Ada Preset</p>
            <p class="empty-state__text">Layar undian memakai tampilan bawaan. Buat preset untuk menyimpan tema & tata letak favorit.</p>
            <a href="<?= base_url('preset/tambah') ?>" class="btn btn-primary mt-4"><i class="fas fa-plus"></i>Tambah Preset Pertama</a>
        </div>
    </div>
<?php else: ?>
    <div class="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        <?php foreach ($presets as $p): ?>
            <?php
            $c      = $p['config'];
            $layout = $c['layout'] ?? [];
            $dipakai = array_filter([
                (int) $p['jumlah_hadiah'] ? $p['jumlah_hadiah'] . ' hadiah' : null,
                (int) $p['jumlah_acara'] ? $p['jumlah_acara'] . ' acara' : null,
            ]);
            ?>
            <div class="box flex flex-col">
                <div class="swatch aspect-auto h-28 rounded-b-none text-sm" data-tema="<?= esc($c['scene']['theme'] ?? '', 'attr') ?>" style="background:#1e293b">
                    <span class="rounded-sm px-2 py-0.5" data-tema-kartu><?= esc($p['name']) ?></span>
                </div>
                <div class="flex-1 p-5">
                    <div class="flex items-start justify-between gap-2">
                        <h3 class="min-w-0 break-words text-base font-medium text-slate-800"><?= esc($p['name']) ?></h3>
                        <?php if ($p['is_default']): ?><span class="badge badge-success shrink-0">Default</span><?php endif; ?>
                    </div>
                    <p class="mt-1 text-sm text-slate-500" data-tema-nama></p>
                    <dl class="mt-4 space-y-1 text-sm">
                        <div class="flex justify-between gap-3"><dt class="text-slate-500">Format</dt><dd class="text-right"><?= esc($format[$c['typography']['displayFormat'] ?? 'nama'] ?? '-') ?></dd></div>
                        <div class="flex justify-between gap-3"><dt class="text-slate-500">Kolom kartu</dt><dd class="text-right"><?= ($layout['autoGrid'] ?? true) ? 'Otomatis' : (int) ($layout['gridCols'] ?? 3) . ' kolom' ?></dd></div>
                        <div class="flex justify-between gap-3"><dt class="text-slate-500">Efek</dt><dd class="text-right"><?= esc($efek[$c['animation']['particleEffect'] ?? 'both'] ?? '-') ?></dd></div>
                        <div class="flex justify-between gap-3"><dt class="text-slate-500">Dipasang di</dt><dd class="text-right"><?= $dipakai ? esc(implode(' · ', $dipakai)) : '-' ?></dd></div>
                        <div class="flex justify-between gap-3"><dt class="text-slate-500">Dipakai mengundi</dt><dd class="text-right"><?= (int) $p['jumlah_undian'] ?>×</dd></div>
                        <div class="flex justify-between gap-3"><dt class="text-slate-500">Diubah</dt><dd class="text-right"><?= ($p['updated_at'] ?? $p['created_at']) ? date('d/m/Y H:i', strtotime($p['updated_at'] ?? $p['created_at'])) : '-' ?><?= $p['author_nama'] ? ' · ' . esc($p['author_nama']) : '' ?></dd></div>
                    </dl>
                </div>
                <div class="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-slate-200/60 px-5 py-3">
                    <a href="<?= base_url('preset/edit/' . $p['id']) ?>" class="action-link text-primary"><i class="fas fa-edit"></i>Edit</a>
                    <form action="<?= base_url('preset/duplikat/' . $p['id']) ?>" method="post" class="inline">
                        <button type="submit" class="action-link text-slate-600"><i class="fas fa-copy"></i>Duplikat</button>
                        <?= csrf_field() ?>
                    </form>
                    <form action="<?= base_url('preset/default/' . $p['id']) ?>" method="post" class="inline">
                        <button type="submit" class="action-link text-slate-600"><i class="fas <?= $p['is_default'] ? 'fa-star-half-stroke' : 'fa-star' ?>"></i><?= $p['is_default'] ? 'Lepas default' : 'Jadikan default' ?></button>
                        <?= csrf_field() ?>
                    </form>
                    <button type="button" class="action-link ml-auto text-danger" data-hapus="<?= $p['id'] ?>"
                        data-nama="<?= esc($p['name'], 'attr') ?>" data-dipakai="<?= esc(implode(' & ', $dipakai), 'attr') ?>"><i class="fas fa-trash"></i>Hapus</button>
                </div>
            </div>
        <?php endforeach; ?>
    </div>
<?php endif; ?>
<?= $this->endSection() ?>

<?= $this->section('scripts') ?>
<script src="<?= base_url('assets/js/undian/tema.js') ?>"></script>
<script>
    // Warna kartu dari palet tema layar (tema.js) — sama dengan pilihan di form
    document.querySelectorAll('[data-tema]').forEach(el => {
        const t = UndianTema.TEMA[el.dataset.tema];
        const box = el.closest('.box');
        if (!t) { box.querySelector('[data-tema-nama]').textContent = 'Tema kustom (preset lama)'; return; }
        el.style.background = `linear-gradient(135deg, ${t.bg[0]}, ${t.bg[1]})`;
        const kartu = el.querySelector('[data-tema-kartu]');
        kartu.style.background = `linear-gradient(${t.winner[0]}, ${t.winner[1]})`;
        kartu.style.color = t.winnerText;
        box.querySelector('[data-tema-nama]').textContent = 'Tema ' + t.nama;
    });

    document.querySelectorAll('[data-hapus]').forEach(btn => btn.addEventListener('click', async () => {
        const dipakai = btn.dataset.dipakai
            ? `Preset ini dipasang di ${btn.dataset.dipakai}; tampilannya kembali otomatis (preset default/bawaan). `
            : '';
        const ok = await konfirmasi(`${dipakai}Riwayat pemakaiannya ikut terhapus.`, { judul: `Hapus preset "${btn.dataset.nama}"?`, tombol: 'Hapus', bahaya: true });
        if (!ok) return;

        try {
            const res = await fetch(`<?= rtrim(base_url('preset/hapus'), '/') ?>/${btn.dataset.hapus}`, {
                method: 'DELETE',
                headers: { 'X-Requested-With': 'XMLHttpRequest' },
            }).then(r => r.json());
            if (res.success) location.reload();
            else showToast(res.message || 'Gagal menghapus preset', 'error');
        } catch (e) {
            showToast('Terjadi kesalahan', 'error');
        }
    }));
</script>
<?= $this->endSection() ?>
