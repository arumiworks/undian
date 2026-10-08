<?php
/**
 * Pemilih acara aktif di navbar. Semua menu (peserta, hadiah, ronde,
 * pra-pemenang, pemenang, undian) bekerja pada acara yang dipilih di sini.
 */
$acaraAktif  = acara_aktif();
$daftarAcara = model(\App\Models\AcaraModel::class)->orderBy('status', 'ASC')->orderBy('id', 'DESC')->findAll(30);
?>
<details class="acara-switcher relative min-w-0">
    <summary class="list-none cursor-pointer flex items-center gap-2 px-3 py-2 rounded-lg border border-white/20 bg-white/10 text-white text-sm hover:bg-white/20" title="Acara aktif">
        <i class="fas fa-map-marker-alt"></i>
        <span class="font-semibold max-w-[9rem] xl:max-w-[14rem] truncate"><?= esc($acaraAktif['nama'] ?? 'Pilih acara') ?></span>
        <?php if (! empty($acaraAktif['kota'])): ?>
            <span class="hidden 2xl:inline text-white/70">· <?= esc($acaraAktif['kota']) ?></span>
        <?php endif; ?>
        <?php if ($acaraAktif): ?>
            <span class="hidden xl:inline text-xs px-1.5 py-0.5 rounded-sm bg-white/15 border border-white/20"><?= esc(\App\Models\AcaraModel::labelRasio((float) $acaraAktif['layar_rasio_w'], (float) $acaraAktif['layar_rasio_h'])) ?></span>
        <?php endif; ?>
        <i class="fas fa-chevron-down text-xs"></i>
    </summary>
    <div class="absolute left-0 mt-2 w-80 max-w-[85vw] text-slate-700 bg-white rounded-xl shadow-xl border border-gray-200 z-50 p-2">
        <p class="px-2 py-1 text-xs uppercase tracking-wide text-gray-400">Ganti acara aktif</p>
        <?php foreach ($daftarAcara as $a): ?>
            <form method="post" action="<?= base_url('acara/pilih/' . $a['id']) ?>">
                <?= csrf_field() ?>
                <button type="submit" class="w-full text-left px-2 py-2 rounded-lg hover:bg-slate-100 flex items-center justify-between <?= ($acaraAktif['id'] ?? null) == $a['id'] ? 'bg-primary/5' : '' ?>">
                    <span>
                        <span class="block text-sm font-medium text-gray-800"><?= esc($a['nama']) ?></span>
                        <span class="block text-xs text-gray-500"><?= esc(trim(($a['tempat'] ?? '') . ', ' . ($a['kota'] ?? ''), ', ')) ?: '—' ?></span>
                    </span>
                    <span class="text-xs text-gray-400"><?= esc($a['status']) ?></span>
                </button>
            </form>
        <?php endforeach; ?>
        <a href="<?= base_url('acara') ?>" class="block mt-1 px-2 py-2 text-sm text-primary hover:bg-primary/5 rounded-lg border-t border-gray-100">
            <i class="fas fa-cog mr-1"></i>Kelola acara &amp; layar
        </a>
    </div>
</details>
