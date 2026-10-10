<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'pemenang') ?>
<?php $this->setVar('libs', ['sweetalert2']) ?>
<?php $this->setVar('breadcrumb', [
    ['label' => 'Dashboard', 'url' => base_url('dashboard')],
    ['label' => 'Pemenang', 'url' => base_url('pemenang')],
    ['label' => 'Ronde ' . $ronde['nama'], 'url' => null],
]) ?>

<?= $this->section('content') ?>
<?php
$hadiahCount = [];
foreach ($pemenang as $p) {
    $hadiahCount[$p['hadiah_nama']] = ($hadiahCount[$p['hadiah_nama']] ?? 0) + 1;
}
$uniqueHadiah = count($hadiahCount);
$jumlahPre    = count(array_filter($pemenang, static fn ($p) => $p['is_preselected']));
[$statusClass, $statusText] = [
    'open'   => ['badge-success', 'Aktif'],
    'closed' => ['badge-danger', 'Selesai'],
][$ronde['status']] ?? ['badge-secondary', 'Draft'];

$durasi = 'Berlangsung';
if ($ronde['started_at'] && $ronde['ended_at']) {
    $durasi = (new DateTime($ronde['started_at']))->diff(new DateTime($ronde['ended_at']))->format('%h jam %i menit');
}
?>
<div class="page-header">
    <div>
        <h2 class="page-title flex items-center gap-2">Ronde <?= esc($ronde['nama']) ?> <span class="badge <?= $statusClass ?>"><?= $statusText ?></span></h2>
        <p class="page-subtitle">Urutan #<?= esc($ronde['urutan']) ?> · durasi <?= esc($durasi) ?></p>
    </div>
    <div class="page-actions">
        <a href="<?= base_url('pemenang') ?>" class="btn btn-outline-secondary"><i class="fas fa-arrow-left"></i>Kembali</a>
        <a href="<?= base_url('pemenang/export-excel?ronde=' . $ronde['id']) ?>" class="btn btn-primary"><i class="fas fa-file-excel"></i>Export Excel</a>
        <a href="<?= base_url('pemenang/export-pdf?ronde=' . $ronde['id']) ?>" class="btn btn-outline-secondary"><i class="fas fa-file-pdf"></i>PDF</a>
    </div>
</div>

<div class="mb-5 grid grid-cols-2 gap-5 lg:grid-cols-4">
    <div class="report-box">
        <div class="report-box__icon bg-success/20 text-lime-700"><i class="fas fa-trophy"></i></div>
        <div class="report-box__value"><?= $total ?></div>
        <div class="report-box__label">Total Pemenang · <?= $jumlahPre ?> preselected</div>
    </div>
    <div class="report-box">
        <div class="report-box__icon bg-primary/10 text-primary"><i class="fas fa-gift"></i></div>
        <div class="report-box__value"><?= $uniqueHadiah ?></div>
        <div class="report-box__label">Jenis Hadiah</div>
    </div>
    <div class="report-box">
        <div class="report-box__icon bg-info/10 text-cyan-700"><i class="fas fa-calendar"></i></div>
        <div class="report-box__value text-xl"><?= $ronde['started_at'] ? date('d/m/Y', strtotime($ronde['started_at'])) : '-' ?></div>
        <div class="report-box__label">Tanggal Mulai</div>
    </div>
    <div class="report-box">
        <div class="report-box__icon bg-pending/15 text-orange-700"><i class="fas fa-clock"></i></div>
        <div class="report-box__value text-xl"><?= $ronde['ended_at'] ? date('d/m/Y', strtotime($ronde['ended_at'])) : 'Berlangsung' ?></div>
        <div class="report-box__label">Tanggal Selesai</div>
    </div>
</div>

<?php if (! empty($hadiahCount)): ?>
    <div class="box mb-5">
        <div class="box-header"><h3 class="section-title"><i class="fas fa-chart-pie text-primary"></i>Distribusi Hadiah</h3></div>
        <div class="box-body grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            <?php foreach ($hadiahCount as $namaHadiah => $count): ?>
                <div class="rounded-md bg-slate-50 p-4">
                    <span class="badge badge-primary max-w-full truncate"><?= esc($namaHadiah) ?></span>
                    <p class="mt-2 text-2xl font-medium text-slate-800"><?= $count ?></p>
                    <p class="text-xs text-slate-500">pemenang</p>
                </div>
            <?php endforeach; ?>
        </div>
    </div>
<?php endif; ?>

<div class="box">
    <div class="box-header"><h3 class="section-title"><i class="fas fa-stream text-primary"></i>Timeline Pemenang</h3></div>

    <?php if (empty($pemenang)): ?>
        <div class="empty-state">
            <i class="fas fa-hourglass-half"></i>
            <p class="empty-state__title">Belum ada pemenang di ronde ini</p>
            <?php if ($ronde['status'] == 'open'): ?>
                <a href="<?= base_url('undian') ?>" class="btn btn-primary mt-4"><i class="fas fa-play"></i>Mulai Undian</a>
            <?php endif; ?>
        </div>
    <?php else: ?>
        <?php
        $groupedByTime = [];
        foreach ($pemenang as $p) {
            $groupedByTime[date('H:i', strtotime($p['created_at']))][] = $p;
        }
        ?>
        <div class="box-body">
            <ol class="relative ml-2 border-l-2 border-slate-200">
                <?php foreach ($groupedByTime as $time => $group): ?>
                    <li class="timeline-item mb-6 ml-6 last:mb-0">
                        <span class="absolute -left-[9px] mt-1 h-4 w-4 rounded-full border-2 border-white bg-primary shadow-sm"></span>
                        <div class="mb-3 flex items-center justify-between">
                            <span class="font-medium text-slate-800"><i class="fas fa-clock mr-1 text-slate-400"></i><?= $time ?></span>
                            <span class="text-sm text-slate-500"><?= count($group) ?> pemenang</span>
                        </div>
                        <div class="space-y-2">
                            <?php foreach ($group as $p): ?>
                                <div class="rounded-md border border-slate-200/70 p-3 transition hover:bg-slate-50">
                                    <div class="flex flex-wrap items-start justify-between gap-2">
                                        <div>
                                            <div class="font-medium text-slate-800">
                                                <?= esc($p['peserta_nama']) ?>
                                                <?php if ($p['is_preselected']): ?>
                                                    <i class="fas fa-star ml-1 text-xs text-yellow-500" title="Preselected"></i>
                                                <?php endif; ?>
                                            </div>
                                            <div class="text-xs text-slate-500"><?= esc($p['kontak'] ?? 'Tidak ada kontak') ?></div>
                                        </div>
                                        <div class="text-right">
                                            <span class="badge badge-primary"><?= esc($p['hadiah_nama']) ?></span>
                                            <div class="mt-1 text-xs text-slate-500">Token: <code><?= esc($p['display_token']) ?></code></div>
                                        </div>
                                    </div>
                                    <div class="mt-2 flex gap-1">
                                        <button onclick="verifikasiPemenang(<?= $p['id'] ?>)" class="action-link text-xs text-primary"><i class="fas fa-check-circle"></i>Verifikasi</button>
                                        <button onclick="batalkanPemenang(<?= $p['id'] ?>, '<?= esc($p['peserta_nama'], 'js') ?>')" class="action-link text-xs text-danger"><i class="fas fa-times-circle"></i>Batalkan</button>
                                    </div>
                                </div>
                            <?php endforeach; ?>
                        </div>
                    </li>
                <?php endforeach; ?>
            </ol>
        </div>
    <?php endif; ?>
</div>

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
    
    // Animate timeline on scroll
    window.addEventListener('scroll', () => {
        const timelineItems = document.querySelectorAll('.timeline-item');
        timelineItems.forEach(item => {
            const rect = item.getBoundingClientRect();
            if (rect.top < window.innerHeight && rect.bottom > 0) {
                item.classList.add('animate-fade-in');
            }
        });
    });
</script>
<?= $this->endSection() ?>
