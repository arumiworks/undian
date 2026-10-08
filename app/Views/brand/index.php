<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'hadiah') ?>
<?php $this->setVar('libs', ['sweetalert2']) ?>
<?php $this->setVar('breadcrumb', [
    ['label' => 'Dashboard', 'url' => base_url('dashboard')],
    ['label' => 'Brand', 'url' => null],
]) ?>

<?= $this->section('content') ?>
<div class="page-header">
    <div>
        <h2 class="page-title">Data Brand</h2>
        <p class="page-subtitle">Kelola brand/merk untuk template hadiah</p>
    </div>
    <div class="page-actions">
        <a href="<?= base_url('hadiahtemplate') ?>" class="btn btn-outline-secondary"><i class="fas fa-clone"></i>Template Hadiah</a>
        <a href="<?= base_url('brand/tambah') ?>" class="btn btn-primary"><i class="fas fa-plus"></i>Tambah Brand</a>
    </div>
</div>

<?php if (empty($brands)): ?>
    <div class="box">
        <div class="empty-state">
            <i class="fas fa-tag"></i>
            <p class="empty-state__title">Belum Ada Brand</p>
            <p class="empty-state__text">Mulai dengan menambahkan brand untuk template hadiah</p>
            <a href="<?= base_url('brand/tambah') ?>" class="btn btn-primary mt-4"><i class="fas fa-plus"></i>Tambah Brand Pertama</a>
        </div>
    </div>
<?php else: ?>
    <div class="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        <?php foreach ($brands as $brand): ?>
            <div class="box flex flex-col">
                <div class="flex-1 p-5">
                    <span class="badge badge-primary"><?= esc($brand['code']) ?></span>
                    <h3 class="mt-3 text-base font-medium text-slate-800"><?= esc($brand['name']) ?></h3>
                    <?php if (! empty($brand['description'])): ?>
                        <p class="mt-1 text-sm text-slate-500"><?= esc($brand['description']) ?></p>
                    <?php endif; ?>
                    <dl class="mt-4 space-y-1 text-sm">
                        <div class="flex justify-between"><dt class="text-slate-500">Dipakai oleh</dt><dd class="font-medium text-slate-800"><?= (int) $brand['template_count'] ?> template</dd></div>
                        <div class="flex justify-between"><dt class="text-slate-500">Dibuat</dt><dd><?= $brand['created_at'] ? date('d/m/Y H:i', strtotime($brand['created_at'])) : '-' ?></dd></div>
                        <?php if ($brand['updated_at']): ?>
                            <div class="flex justify-between"><dt class="text-slate-500">Diubah</dt><dd><?= date('d/m/Y H:i', strtotime($brand['updated_at'])) ?></dd></div>
                        <?php endif; ?>
                    </dl>
                </div>
                <div class="flex items-center justify-between border-t border-slate-200/60 px-5 py-3">
                    <a href="<?= base_url('brand/edit/' . $brand['id']) ?>" class="action-link text-primary"><i class="fas fa-edit"></i>Edit</a>
                    <button onclick="hapusBrand(<?= $brand['id'] ?>, '<?= esc($brand['name'], 'js') ?>')" class="action-link text-danger"><i class="fas fa-trash"></i>Hapus</button>
                </div>
            </div>
        <?php endforeach; ?>
    </div>
<?php endif; ?>
<?= $this->endSection() ?>

<?= $this->section('scripts') ?>
<script>
    const baseUrl = '<?= rtrim(base_url(), "/") ?>';

    async function hapusBrand(id, nama) {
        if (!(await konfirmasi(`Hapus brand "${nama}"?`, { judul: 'Hapus brand', tombol: 'Hapus', bahaya: true }))) {
            return;
        }
        
        fetch(`${baseUrl}/brand/hapus/${id}`, {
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
                showToast(data.message || 'Gagal menghapus brand', 'error');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showToast('Terjadi kesalahan', 'error');
        });
    }
</script>
<?= $this->endSection() ?>
