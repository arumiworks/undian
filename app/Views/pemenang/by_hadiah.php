<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'pemenang') ?>
<?php $this->setVar('libs', ['sweetalert2']) ?>
<?php $this->setVar('breadcrumb', [
    ['label' => 'Dashboard', 'url' => base_url('dashboard')],
    ['label' => 'Pemenang', 'url' => base_url('pemenang')],
    ['label' => $hadiah['nama'], 'url' => null],
]) ?>

<?= $this->section('content') ?>
<?php
$persen      = $kuota > 0 ? min(100, ($total / $kuota) * 100) : 0;
$jumlahPre   = count(array_filter($pemenang, static fn ($p) => $p['is_preselected']));
$jumlahAcak  = count($pemenang) - $jumlahPre;
?>
<div class="page-header">
    <div class="flex items-center gap-4">
        <div class="image-fit h-14 w-14 shrink-0 overflow-hidden rounded-md bg-linear-to-br from-theme-1 to-theme-2">
            <?php if ($hadiah['gambar_url']): ?>
                <img src="<?= esc(upload_url($hadiah['gambar_url']), 'attr') ?>" alt="<?= esc($hadiah['nama']) ?>">
            <?php else: ?>
                <div class="flex h-full items-center justify-center"><i class="fas fa-gift text-xl text-white/60"></i></div>
            <?php endif; ?>
        </div>
        <div>
            <h2 class="page-title"><?= esc($hadiah['nama']) ?></h2>
            <p class="page-subtitle"><?= esc($hadiah['deskripsi'] ?: 'Daftar pemenang hadiah ini') ?></p>
        </div>
    </div>
    <div class="page-actions">
        <a href="<?= base_url('pemenang') ?>" class="btn btn-outline-secondary"><i class="fas fa-arrow-left"></i>Kembali</a>
        <a href="<?= base_url('pemenang/export-excel?hadiah=' . $hadiah['id']) ?>" class="btn btn-outline-secondary"><i class="fas fa-file-excel"></i>Excel</a>
        <a href="<?= base_url('pemenang/export-pdf?hadiah=' . $hadiah['id']) ?>" class="btn btn-outline-secondary"><i class="fas fa-file-pdf"></i>PDF</a>
        <?php if ($total > 0): ?>
            <button type="button" class="btn btn-outline-primary" data-kartu-hasil="<?= esc(base_url('pemenang/hasil/' . $hadiah['id']), 'attr') ?>" data-rasio="1:1" title="Kartu hasil persegi untuk media sosial"><i class="fas fa-image"></i>PNG 1:1</button>
            <button type="button" class="btn btn-primary" data-kartu-hasil="<?= esc(base_url('pemenang/hasil/' . $hadiah['id']), 'attr') ?>" data-rasio="16:9" title="Kartu hasil 16:9"><i class="fas fa-image"></i>Unduh PNG</button>
        <?php endif; ?>
    </div>
</div>

<div class="mb-5 grid grid-cols-2 gap-5 lg:grid-cols-4">
    <div class="report-box">
        <div class="report-box__icon bg-success/20 text-lime-700"><i class="fas fa-trophy"></i></div>
        <div class="report-box__value"><?= $total ?></div>
        <div class="report-box__label">Total Pemenang</div>
    </div>
    <div class="report-box">
        <div class="report-box__icon bg-primary/10 text-primary"><i class="fas fa-box-open"></i></div>
        <div class="report-box__value"><?= $kuota ?></div>
        <div class="report-box__label">Kuota Hadiah · sisa <?= max(0, $kuota - $total) ?></div>
    </div>
    <div class="report-box">
        <div class="report-box__icon bg-info/10 text-cyan-700"><i class="fas fa-chart-pie"></i></div>
        <div class="report-box__value"><?= number_format($persen, 0) ?>%</div>
        <div class="mt-2 h-1.5 w-full rounded-full bg-slate-100"><div class="h-1.5 rounded-full bg-primary" style="width: <?= $persen ?>%"></div></div>
    </div>
    <div class="report-box">
        <div class="report-box__icon bg-warning/25 text-yellow-700"><i class="fas fa-star"></i></div>
        <div class="report-box__value"><?= $jumlahPre ?> <span class="text-base font-normal text-slate-400">/ <?= $jumlahAcak ?></span></div>
        <div class="report-box__label">Preselected / acak</div>
    </div>
</div>

<?php if (empty($pemenang)): ?>
    <div class="box">
        <div class="empty-state">
            <i class="fas fa-inbox"></i>
            <p class="empty-state__title">Belum ada pemenang untuk hadiah ini</p>
            <a href="<?= base_url('undian') ?>" class="btn btn-primary mt-4"><i class="fas fa-play"></i>Mulai Undian</a>
        </div>
    </div>
<?php else: ?>
    <div class="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        <?php foreach ($pemenang as $index => $p): ?>
            <div class="winner-card box p-5">
                <div class="flex items-start gap-4">
                    <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-semibold text-primary">
                        <?= esc(mb_strtoupper(mb_substr($p['peserta_nama'], 0, 1))) ?>
                    </div>
                    <div class="min-w-0 flex-1">
                        <div class="flex items-center gap-1.5">
                            <h3 class="truncate font-medium text-slate-800"><?= esc($p['peserta_nama']) ?></h3>
                            <?php if ($p['is_preselected']): ?>
                                <i class="fas fa-star text-xs text-yellow-500" title="Preselected"></i>
                            <?php endif; ?>
                        </div>
                        <p class="truncate text-sm text-slate-500"><?= esc($p['kontak'] ?? 'Tidak ada kontak') ?></p>
                    </div>
                    <?php $medali = ['bg-warning text-slate-900', 'bg-slate-300 text-slate-800', 'bg-pending text-white'][$index] ?? null; ?>
                    <span class="badge <?= $medali ?? 'badge-secondary' ?>">#<?= $index + 1 ?></span>
                </div>
                <dl class="mt-4 divide-y divide-slate-200/60 border-t border-slate-200/60 text-sm">
                    <div class="flex justify-between py-2"><dt class="text-slate-500">Token</dt><dd><code class="rounded-sm bg-slate-100 px-2 py-0.5 text-xs"><?= esc($p['display_token']) ?></code></dd></div>
                    <div class="flex justify-between py-2"><dt class="text-slate-500">Ronde</dt><dd class="font-medium"><?= esc($p['ronde_nama'] ?? '-') ?></dd></div>
                    <div class="flex justify-between py-2"><dt class="text-slate-500">Waktu</dt><dd><?= date('d/m/Y H:i', strtotime($p['created_at'])) ?></dd></div>
                </dl>
                <div class="mt-3 flex justify-end gap-1 border-t border-slate-200/60 pt-3">
                    <button onclick="verifikasiPemenang(<?= $p['id'] ?>)" class="action-link text-primary" title="Verifikasi"><i class="fas fa-check-circle"></i>Verifikasi</button>
                    <button onclick="batalkanPemenang(<?= $p['id'] ?>, '<?= esc($p['peserta_nama'], 'js') ?>')" class="action-link text-danger" title="Batalkan"><i class="fas fa-times-circle"></i>Batalkan</button>
                </div>
            </div>
        <?php endforeach; ?>
    </div>
<?php endif; ?>

<!-- Modal verifikasi -->
<div id="verificationModal" class="modal-backdrop hidden">
    <div class="modal-box max-w-2xl">
        <div class="modal-header">
            <h3 class="section-title"><i class="fas fa-check-circle text-primary"></i>Verifikasi Pemenang</h3>
            <button type="button" onclick="closeVerificationModal()" class="text-slate-400 hover:text-slate-600" aria-label="Tutup"><i class="fas fa-xmark"></i></button>
        </div>
        <div class="modal-body">
            <div id="verificationContent" class="space-y-3"></div>
        </div>
        <div class="modal-footer">
            <button onclick="closeVerificationModal()" class="btn btn-outline-secondary">Tutup</button>
        </div>
    </div>
</div>
<?= $this->endSection() ?>

<?= $this->section('scripts') ?>
<script src="<?= base_url('assets/js/kartu-hasil.js') . '?v=' . @filemtime(FCPATH . 'assets/js/kartu-hasil.js') ?>"></script>
<script>
    async function batalkanPemenang(id, nama) {
        const alasan = await mintaTeks(`Batalkan kemenangan "${nama}"?`, {
            pesan: 'Pemenang akan ditandai dibatalkan. Alasan (opsional):',
            placeholder: 'mis. tidak hadir',
            tombol: 'Batalkan pemenang',
            bahaya: true,
        });
        if (alasan === null) {
            return;
        }
        
        fetch(`<?= base_url('pemenang/batalkan') ?>/${id}`, {
            method: 'POST',
            headers: {
                'X-Requested-With': 'XMLHttpRequest',
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `<?= csrf_token() ?>=<?= csrf_hash() ?>&alasan=${encodeURIComponent(alasan || '')}`
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showToast('Pemenang berhasil dibatalkan', 'success');
                setTimeout(() => location.reload(), 800);
            } else {
                showToast(data.message || 'Gagal membatalkan pemenang', 'error');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showToast('Terjadi kesalahan', 'error');
        });
    }
    
    function verifikasiPemenang(id) {
        fetch(`<?= base_url('pemenang/verifikasi') ?>/${id}`, {
            headers: {
                'X-Requested-With': 'XMLHttpRequest'
            }
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showVerificationDetails(data);
            } else {
                showToast(data.message || 'Gagal memuat data verifikasi', 'error');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showToast('Terjadi kesalahan', 'error');
        });
    }
    
    function showVerificationDetails(data) {
        const content = document.getElementById('verificationContent');
        const d = data.data;
        const v = data.verifikasi;
        
        let html = `
            <div class="bg-slate-50 rounded-lg p-4">
                <h4 class="font-semibold text-slate-800 mb-2">Informasi Pemenang</h4>
                <dl class="grid grid-cols-2 gap-2 text-sm">
                    <dt class="text-slate-600">Nama:</dt>
                    <dd class="font-medium">${escHtml(d.peserta_nama)}</dd>
                    <dt class="text-slate-600">Hadiah:</dt>
                    <dd class="font-medium">${escHtml(d.hadiah_nama)}</dd>
                    <dt class="text-slate-600">Ronde:</dt>
                    <dd class="font-medium">${escHtml(d.ronde_nama || '-')}</dd>
                    <dt class="text-slate-600">Token:</dt>
                    <dd class="font-mono bg-slate-100 px-2 py-1 rounded-sm">${escHtml(d.display_token)}</dd>
                    <dt class="text-slate-600">Waktu Undian:</dt>
                    <dd>${new Date(d.created_at).toLocaleString('id-ID')}</dd>
                </dl>
            </div>
            
            <div class="bg-blue-50 rounded-lg p-4">
                <h4 class="font-semibold text-blue-800 mb-2">Status Verifikasi</h4>
                <ul class="space-y-2 text-sm">
                    <li class="flex items-center">
                        <i class="fas ${v.peserta_aktif ? 'fa-check text-green-600' : 'fa-times text-red-600'} mr-2"></i>
                        Peserta ${v.peserta_aktif ? 'Aktif' : 'Tidak Aktif'}
                    </li>
                    <li class="flex items-center">
                        <i class="fas ${v.is_preselected_db ? 'fa-star text-yellow-500' : 'fa-dice text-blue-600'} mr-2"></i>
                        ${v.is_preselected_db ? 'Preselected Winner' : 'Random Selection'}
                    </li>
                    <li class="flex items-center">
                        <i class="fas ${!v.dibatalkan ? 'fa-check text-green-600' : 'fa-times text-red-600'} mr-2"></i>
                        Status: ${v.dibatalkan ? 'Dibatalkan' : 'Valid'}
                    </li>
                </ul>
            </div>
        `;
        
        if (data.audit_trail && data.audit_trail.length > 0) {
            html += `
                <div class="bg-yellow-50 rounded-lg p-4">
                    <h4 class="font-semibold text-yellow-800 mb-2">Audit Trail</h4>
                    <ul class="space-y-1 text-xs text-slate-600">
            `;
            data.audit_trail.forEach(audit => {
                html += `<li>${escHtml(audit.aksi)} - ${new Date(audit.created_at).toLocaleString('id-ID')}</li>`;
            });
            html += `</ul></div>`;
        }
        
        content.innerHTML = html;
        document.getElementById('verificationModal').classList.remove('hidden');
    }
    
    function closeVerificationModal() {
        document.getElementById('verificationModal').classList.add('hidden');
    }
    
    // Winner card animation on load
    window.addEventListener('load', () => {
        const cards = document.querySelectorAll('.winner-card');
        cards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            setTimeout(() => {
                card.style.transition = 'all 0.5s ease';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
        });
    });
</script>
<?= $this->endSection() ?>
