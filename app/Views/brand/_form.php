<?php
/**
 * Form brand (dipakai brand/tambah & brand/edit).
 * Variabel: $action (URL), $brand (array|null), $submitLabel.
 */
$brand ??= null;
?>
<div class="box max-w-3xl p-5">
    <form id="brandForm" action="<?= $action ?>" method="post" class="space-y-5">
        <div>
            <label for="code" class="form-label">Kode merek <span class="text-danger">*</span></label>
            <input type="text" name="code" id="code" value="<?= old('code', $brand['code'] ?? '') ?>" required class="form-control" placeholder="Contoh: ELEC" oninput="this.value = this.value.toUpperCase()">
            <p class="form-help">Kode unik untuk brand (huruf besar, tanpa spasi)</p>
        </div>
        <div>
            <label for="name" class="form-label">Nama merek <span class="text-danger">*</span></label>
            <input type="text" name="name" id="name" value="<?= old('name', $brand['name'] ?? '') ?>" required class="form-control" placeholder="Contoh: Elektronik">
        </div>
        <div>
            <label for="description" class="form-label">Deskripsi</label>
            <textarea name="description" id="description" rows="3" class="form-control" placeholder="Deskripsi singkat brand (opsional)"><?= old('description', $brand['description'] ?? '') ?></textarea>
        </div>
        <div class="form-actions">
            <a href="<?= base_url('merek') ?>" class="btn btn-outline-secondary">Batal</a>
            <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i><?= esc($submitLabel) ?></button>
        </div>
        <?= csrf_field() ?>
    </form>
</div>

<script>
    document.getElementById('brandForm').addEventListener('submit', function (e) {
        const code = document.getElementById('code').value.trim();
        const name = document.getElementById('name').value.trim();
        const pesan = code.length < 2 ? 'Kode brand minimal 2 karakter'
            : (name.length < 3 ? 'Nama brand minimal 3 karakter' : '');
        if (pesan) {
            e.preventDefault();
            showToast(pesan, 'error');
        }
    });
</script>
