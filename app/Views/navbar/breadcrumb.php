<?php
/**
 * Breadcrumb halaman admin.
 *
 * $items = [
 *     ['label' => 'Dashboard', 'url' => base_url('dashboard')],
 *     ['label' => 'Peserta', 'url' => base_url('peserta')],
 *     ['label' => 'Tambah', 'url' => null],
 * ];
 */
$items ??= [];
$last  = count($items) - 1;
?>
<nav class="mb-4 text-sm font-medium" aria-label="Breadcrumb">
    <ol class="inline-flex items-center gap-1 overflow-x-auto whitespace-nowrap md:gap-2">
        <?php foreach ($items as $index => $item): ?>
            <li class="inline-flex items-center">
                <?php if (! empty($item['url']) && $index < $last): ?>
                    <a href="<?= esc($item['url'], 'attr') ?>" class="text-slate-500 hover:text-primary"><?= esc($item['label']) ?></a>
                    <i class="fas fa-chevron-right mx-2 text-[10px] text-slate-400"></i>
                <?php else: ?>
                    <span class="text-slate-800" aria-current="page"><?= esc($item['label']) ?></span>
                <?php endif; ?>
            </li>
        <?php endforeach; ?>
    </ol>
</nav>
