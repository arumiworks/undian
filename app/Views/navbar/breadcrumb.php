<!-- Location view/navbar -->


<!-- breadcrumb.php -->
<?php
// Contoh $items = [
//     ['label' => 'Dashboard', 'url' => base_url('dashboard')],
//     ['label' => 'Peserta', 'url' => base_url('peserta')],
//     ['label' => 'Tambah', 'url' => null]
// ];
?>
<nav class="text-sm font-medium my-4" style="margin-top:0;" aria-label="Breadcrumb">
    <ol class="inline-flex items-center space-x-1 md:space-x-2 overflow-x-auto whitespace-nowrap">
        <?php foreach($items as $index => $item): ?>
            <li class="inline-flex items-center">
                <?php if($item['url'] && $index < count($items)-1): ?>
                    <a href="<?= $item['url'] ?>" class="text-gray-500 hover:text-gray-900">
                        <?= $item['label'] ?>
                    </a>
                    <svg class="w-4 h-4 mx-1 text-gray-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd"/>
                    </svg>
                <?php else: ?>
                    <span class="text-gray-900"><?= $item['label'] ?></span>
                <?php endif; ?>
            </li>
        <?php endforeach; ?>
    </ol>
</nav>
