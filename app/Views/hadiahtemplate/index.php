<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'hadiah') ?>
<?php $this->setVar('breadcrumb', [
    ['label' => 'Dashboard', 'url' => base_url('dashboard')],
    ['label' => 'Template Hadiah', 'url' => null],
]) ?>

<?= $this->section('styles') ?>
<meta name="csrf-name" content="<?= csrf_token() ?>">
<meta name="csrf-hash" content="<?= csrf_hash() ?>">
<?= $this->endSection() ?>

<?= $this->section('content') ?>
<div class="page-header">
    <div>
        <h2 class="page-title">Template Hadiah</h2>
        <p class="page-subtitle">Kelola template yang dipakai saat membuat hadiah</p>
    </div>
    <div class="page-actions">
        <a href="<?= base_url('brand') ?>" class="btn btn-outline-secondary"><i class="fas fa-tag"></i>Brand</a>
        <a href="<?= base_url('hadiahtemplate/tambah') ?>" class="btn btn-primary"><i class="fas fa-plus"></i>Tambah Template</a>
    </div>
</div>

<?php if (empty($templates)): ?>
    <div class="box">
        <div class="empty-state">
            <i class="fas fa-clone"></i>
            <p class="empty-state__title">Belum Ada Template Hadiah</p>
            <p class="empty-state__text">Mulai dengan menambahkan template untuk hadiah</p>
            <a href="<?= base_url('hadiahtemplate/tambah') ?>" class="btn btn-primary mt-4"><i class="fas fa-plus"></i>Tambah Template Pertama</a>
        </div>
    </div>
<?php else: ?>
    <div class="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        <?php foreach ($templates as $template): ?>
            <div class="box overflow-hidden">
                <div class="h-44 bg-gradient-to-br from-theme-1 to-theme-2">
                    <?php if (! empty($template['image_url'])): ?>
                        <div class="image-fit h-full"><img src="<?= esc($template['image_url'], 'attr') ?>" alt="<?= esc($template['name']) ?>"></div>
                    <?php else: ?>
                        <div class="flex h-full items-center justify-center"><i class="fas fa-clone text-6xl text-white/40"></i></div>
                    <?php endif; ?>
                </div>
                <div class="p-5">
                    <h3 class="truncate text-base font-medium text-slate-800"><?= esc($template['name']) ?></h3>
                    <?php if (! empty($template['description'])): ?>
                        <p class="mt-1 line-clamp-2 text-sm text-slate-500"><?= esc($template['description']) ?></p>
                    <?php endif; ?>
                    <dl class="mt-4 space-y-2 text-sm">
                        <div class="flex justify-between"><dt class="text-slate-500">Jumlah default</dt><dd class="font-medium text-slate-800"><?= esc($template['jumlah_default']) ?></dd></div>
                        <?php if (! empty($template['brand_name'])): ?>
                            <div class="flex justify-between"><dt class="text-slate-500">Brand</dt><dd><span class="badge badge-primary"><?= esc($template['brand_name']) ?></span></dd></div>
                        <?php endif; ?>
                    </dl>
                </div>
                <div class="flex items-center border-t border-slate-200/60 px-5 py-3">
                    <a href="<?= base_url('hadiahtemplate/edit/' . $template['id']) ?>" class="action-link text-primary" title="Edit"><i class="fas fa-edit"></i>Edit</a>
                    <button onclick="hapusTemplate(<?= $template['id'] ?>, '<?= esc($template['name'], 'js') ?>')" class="action-link text-danger" title="Hapus"><i class="fas fa-trash"></i>Hapus</button>
                    <a href="<?= base_url('hadiah/tambah?template=' . $template['id']) ?>" class="action-link ml-auto text-lime-700">Gunakan <i class="fas fa-arrow-right"></i></a>
                </div>
            </div>
        <?php endforeach; ?>
    </div>
<?php endif; ?>
<?= $this->endSection() ?>

<?= $this->section('scripts') ?>
<script>
    const baseUrl = '<?= rtrim(base_url(), "/") ?>';

    function hapusTemplate(id, nama) {
        if (!confirm(`Apakah Anda yakin ingin menghapus template \"${nama}\"?`)) {
            return;
        }
        
        fetch(`${baseUrl}/hadiahtemplate/hapus/${id}`, {
            method: 'DELETE',
            headers: {
                'X-Requested-With': 'XMLHttpRequest',
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `${document.querySelector('meta[name="csrf-name"]')?.getAttribute('content') || ''}=${document.querySelector('meta[name="csrf-hash"]')?.getAttribute('content') || ''}`
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                location.reload();
            } else {
                alert(data.message || 'Gagal menghapus template');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Terjadi kesalahan');
        });
    }
</script>
<?= $this->endSection() ?>
