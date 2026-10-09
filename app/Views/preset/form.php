<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'undian') ?>
<?php $this->setVar('breadcrumb', [
    ['label' => 'Dashboard', 'url' => base_url('dashboard')],
    ['label' => 'Preset Tampilan', 'url' => base_url('preset')],
    ['label' => $preset ? 'Edit' : 'Tambah', 'url' => null],
]) ?>

<?php
/**
 * Form tambah/edit preset.
 *
 * @var array|null           $preset
 * @var array<string, mixed> $config  config preset (atau bawaan untuk preset baru)
 * @var array                $stage   spesifikasi layar acara aktif (rasio pratinjau)
 */
$jsonFlag = JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE;
$action   = $preset ? base_url('preset/update/' . $preset['id']) : base_url('preset/simpan');
// Gagal validasi → pilihan tampilan yang sudah diatur tidak hilang
$lama   = json_decode((string) old('config', '', false), true);
$config = is_array($lama) ? array_replace_recursive($config, $lama) : $config;
?>

<?= $this->section('content') ?>
<div class="page-header">
    <div>
        <h2 class="page-title"><?= $preset ? 'Edit Preset: ' . esc($preset['name']) : 'Tambah Preset' ?></h2>
        <p class="page-subtitle">Atur tampilan layar undian; pratinjau di samping memakai rasio layar acara aktif.</p>
    </div>
    <div class="page-actions">
        <a href="<?= base_url('preset') ?>" class="btn btn-outline-secondary"><i class="fas fa-arrow-left"></i>Kembali</a>
    </div>
</div>

<form id="presetForm" action="<?= $action ?>" method="post" class="grid grid-cols-1 gap-5 xl:grid-cols-5">
    <div class="space-y-5 xl:col-span-3">
        <section class="box p-5">
            <div>
                <label for="name" class="form-label">Nama preset <span class="text-danger">*</span></label>
                <input type="text" name="name" id="name" maxlength="191" required class="form-control"
                    value="<?= esc(old('name', $preset['name'] ?? '', false), 'attr') ?>" placeholder="Contoh: Gala Emas — videotron">
            </div>
            <label class="mt-4 flex items-center gap-2 text-sm text-slate-600">
                <input type="checkbox" name="is_default" value="1" class="form-check" <?= old('is_default', $preset['is_default'] ?? 0) ? 'checked' : '' ?>>
                Jadikan preset default (dipakai bila hadiah & acara tidak memilih preset)
            </label>
        </section>

        <section class="box p-5">
            <h3 class="section-title mb-4"><i class="fas fa-palette text-primary"></i>Tampilan Layar</h3>
            <?= view('undian/_opsi_tampilan') ?>
        </section>

        <input type="hidden" name="config" id="config" value="<?= esc(json_encode($config, $jsonFlag), 'attr') ?>">
        <div class="form-actions">
            <a href="<?= base_url('preset') ?>" class="btn btn-outline-secondary">Batal</a>
            <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i><?= $preset ? 'Simpan Perubahan' : 'Simpan Preset' ?></button>
        </div>
    </div>

    <aside class="xl:col-span-2">
        <div class="box sticky top-4 space-y-3 p-5">
            <div class="flex items-center justify-between gap-2">
                <h3 class="section-title">Pratinjau (<?= esc($stage['label']) ?>)</h3>
                <span class="text-xs text-slate-500">hadiah contoh</span>
            </div>
            <div class="preview-frame" style="aspect-ratio: <?= $stage['ratioW'] ?> / <?= $stage['ratioH'] ?>; <?= $stage['ratio'] < 1 ? 'max-height: 70vh; width:auto; margin:0 auto;' : '' ?>">
                <iframe id="preview" title="Pratinjau layar undian"></iframe>
            </div>
        </div>
    </aside>
    <?= csrf_field() ?>
</form>
<?= $this->endSection() ?>

<?= $this->section('scripts') ?>
<script src="<?= base_url('assets/js/undian/opsi-layar.js') ?>"></script>
<script src="<?= base_url('assets/js/undian/opsi-tampilan.js') ?>"></script>
<script>
    (function () {
        const config = document.getElementById('config');
        const frame = document.getElementById('preview');
        let jeda;

        const opsi = OpsiTampilan(() => {
            clearTimeout(jeda);
            jeda = setTimeout(() => frame.contentWindow && frame.contentWindow.postMessage({ type: 'undian:tampilan', override: opsi.ambil() }, location.origin), 250);
        });
        opsi.muat(JSON.parse(config.value || '{}'));

        const q = new URLSearchParams({ tampilan: JSON.stringify(opsi.ambil()) });
        <?php if ($preset): ?>q.set('preset', '<?= (int) $preset['id'] ?>');<?php endif; ?>
        frame.src = '<?= base_url('preset/pratinjau') ?>?' + q;

        // Server hanya mengambil kunci yang diatur di form (PresetModel::OPSI_UI)
        document.getElementById('presetForm').addEventListener('submit', () => {
            config.value = JSON.stringify(opsi.ambil());
        });
    })();
</script>
<?= $this->endSection() ?>
