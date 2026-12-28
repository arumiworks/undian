<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'dashboard') ?>
<?php $this->setVar('libs', ['alpine']) ?>

<?= $this->section('styles') ?>
<style>[x-cloak] { display: none !important; }</style>
<?= $this->endSection() ?>

<?= $this->section('content') ?>
<div class="page-header">
    <div>
        <h2 class="page-title">Beranda</h2>
        <p class="page-subtitle">Ringkasan acara aktif — peserta, hadiah, ronde, dan pemenang</p>
    </div>
    <?php // Tombol "Mulai Undian" sudah ada di menu atas & Aksi Cepat — tidak diulang di sini ?>
</div>

<!-- Statistik -->
<div class="mb-5 grid grid-cols-2 gap-5 lg:grid-cols-4">
    <div class="report-box">
        <div class="report-box__icon bg-primary/10 text-primary"><i class="fas fa-users"></i></div>
        <div class="report-box__value"><?= number_format($statistik['total_peserta']) ?></div>
        <div class="report-box__label">Total Peserta · <?= number_format($statistik['peserta_aktif']) ?> aktif</div>
    </div>
    <div class="report-box">
        <div class="report-box__icon bg-pending/15 text-orange-700"><i class="fas fa-gift"></i></div>
        <div class="report-box__value"><?= number_format($statistik['total_hadiah']) ?></div>
        <div class="report-box__label">Total Hadiah · kuota <?= number_format($statistik['total_kuota']) ?></div>
    </div>
    <div class="report-box">
        <div class="report-box__icon bg-success/20 text-lime-700"><i class="fas fa-trophy"></i></div>
        <div class="report-box__value"><?= number_format($statistik['sudah_diundi']) ?></div>
        <div class="report-box__label">Sudah Diundi · sisa <?= number_format($statistik['sisa_kuota']) ?></div>
    </div>
    <div class="report-box">
        <div class="report-box__icon bg-info/10 text-cyan-700"><i class="fas fa-sync"></i></div>
        <div class="report-box__value"><?= number_format($statistik['ronde_aktif']) ?></div>
        <div class="report-box__label">Ronde Aktif · <?= number_format($statistik['preselected_aktif']) ?> pra-pemenang</div>
    </div>
</div>

<div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
    <div class="space-y-5 lg:col-span-2">
        <!-- Status hadiah -->
        <div class="box">
            <div class="box-header">
                <h3 class="section-title mr-auto">Status Hadiah</h3>
                <a href="<?= base_url('hadiah') ?>" class="action-link text-primary">Lihat semua <i class="fas fa-arrow-right"></i></a>
            </div>
            <?php if (empty($hadiah_list)): ?>
                <div class="empty-state">
                    <i class="fas fa-gift"></i>
                    <p class="empty-state__title">Belum ada hadiah</p>
                    <p class="empty-state__text">Tambahkan lewat tombol <b>Tambah Hadiah</b> di Aksi Cepat.</p>
                </div>
            <?php else: ?>
                <ul class="divide-y divide-slate-200/60">
                    <?php foreach ($hadiah_list as $hadiah): ?>
                        <?php
                        $terpilih = (int) ($hadiah['total_pemenang'] ?? 0);
                        $pct      = $hadiah['jumlah_default'] > 0 ? min(100, round($terpilih / $hadiah['jumlah_default'] * 100)) : 0;
                        ?>
                        <li class="flex items-center gap-4 px-5 py-4">
                            <button type="button"
                                class="open-image-btn image-fit h-14 w-14 shrink-0 overflow-hidden rounded-md bg-linear-to-br from-theme-1 to-theme-2"
                                data-src="<?= esc(upload_url($hadiah['gambar_url'] ?? null), 'attr') ?>"
                                data-title="<?= esc($hadiah['nama'], 'attr') ?>"
                                <?= empty($hadiah['gambar_url']) ? 'disabled' : '' ?>
                                aria-label="Lihat gambar <?= esc($hadiah['nama'], 'attr') ?>">
                                <?php if (! empty($hadiah['gambar_url'])): ?>
                                    <img src="<?= esc(upload_url($hadiah['gambar_url']), 'attr') ?>" alt="" loading="lazy">
                                <?php else: ?>
                                    <span class="flex h-full items-center justify-center"><i class="fas fa-gift text-white/50"></i></span>
                                <?php endif; ?>
                            </button>
                            <div class="min-w-0 flex-1">
                                <div class="flex items-center gap-2">
                                    <span class="truncate font-medium text-slate-800"><?= esc($hadiah['nama']) ?></span>
                                    <?php if (! empty($hadiah['bg_image_url'])): ?>
                                        <button type="button" class="open-image-btn badge badge-secondary" data-src="<?= esc(upload_url($hadiah['bg_image_url']), 'attr') ?>" data-title="<?= esc('Latar ' . $hadiah['nama'], 'attr') ?>"><i class="fas fa-image"></i>BG</button>
                                    <?php endif; ?>
                                </div>
                                <div class="mt-2 flex items-center gap-3">
                                    <div class="h-1.5 flex-1 rounded-full bg-slate-100">
                                        <div class="h-1.5 rounded-full <?= $pct >= 100 ? 'bg-success' : 'bg-primary' ?>" style="width: <?= $pct ?>%"></div>
                                    </div>
                                    <span class="w-10 text-right text-xs text-slate-500"><?= $pct ?>%</span>
                                </div>
                            </div>
                            <div class="text-right">
                                <div class="text-lg font-medium text-slate-800"><?= $terpilih ?><span class="text-sm font-normal text-slate-400">/<?= esc($hadiah['jumlah_default']) ?></span></div>
                                <div class="text-xs text-slate-500">terpilih</div>
                            </div>
                        </li>
                    <?php endforeach; ?>
                </ul>
            <?php endif; ?>
        </div>

        <!-- Pemenang terbaru -->
        <div class="box">
            <div class="box-header">
                <h3 class="section-title mr-auto">Pemenang Terbaru</h3>
                <a href="<?= base_url('pemenang') ?>" class="action-link text-primary">Lihat semua <i class="fas fa-arrow-right"></i></a>
            </div>
            <?php if (empty($pemenang_terbaru)): ?>
                <div class="empty-state">
                    <i class="fas fa-trophy"></i>
                    <p class="empty-state__title">Belum ada pemenang</p>
                </div>
            <?php else: ?>
                <div class="table-wrap">
                    <table class="table table-hover">
                        <thead>
                            <tr><th>Peserta</th><th>Hadiah</th><th>Ronde</th><th>Waktu</th></tr>
                        </thead>
                        <tbody>
                            <?php foreach ($pemenang_terbaru as $pemenang): ?>
                                <tr>
                                    <td>
                                        <div class="font-medium text-slate-800"><?= esc($pemenang['peserta_nama']) ?></div>
                                        <div class="text-xs text-slate-500"><?= esc($pemenang['kontak']) ?></div>
                                    </td>
                                    <td><span class="badge badge-primary"><?= esc($pemenang['hadiah_nama']) ?></span></td>
                                    <td class="text-slate-600"><?= esc($pemenang['ronde_nama'] ?? '-') ?></td>
                                    <td class="whitespace-nowrap text-slate-500"><?= date('d/m H:i', strtotime($pemenang['created_at'])) ?></td>
                                </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
            <?php endif; ?>
        </div>
    </div>

    <div class="space-y-5">
        <!-- Aksi cepat -->
        <div class="box p-5">
            <h3 class="section-title mb-4">Aksi Cepat</h3>
            <div class="flex flex-col gap-2">
                <a href="<?= base_url('undian') ?>" class="btn btn-primary w-full"><i class="fas fa-play"></i>Mulai Undian</a>
                <a href="<?= base_url('peserta/tambah') ?>" class="btn btn-outline-secondary w-full"><i class="fas fa-user-plus"></i>Tambah Peserta</a>
                <a href="<?= base_url('hadiah/tambah') ?>" class="btn btn-outline-secondary w-full"><i class="fas fa-gift"></i>Tambah Hadiah</a>
                <a href="<?= base_url('pra-pemenang') ?>" class="btn btn-outline-secondary w-full"><i class="fas fa-star"></i>Atur Pra-Pemenang</a>
            </div>
        </div>

        <!-- Ronde aktif -->
        <div class="box p-5">
            <h3 class="section-title mb-4">Ronde Aktif</h3>
            <?php if (empty($ronde_aktif)): ?>
                <div class="py-4 text-center text-sm text-slate-500">
                    <i class="fas fa-clock mb-2 text-3xl text-slate-300"></i>
                    <p>Tidak ada ronde aktif</p>
                    <a href="<?= base_url('ronde') ?>" class="action-link mt-2 text-primary">Kelola Ronde</a>
                </div>
            <?php else: ?>
                <ul class="space-y-2">
                    <?php foreach ($ronde_aktif as $ronde): ?>
                        <li class="flex items-center justify-between rounded-md border border-slate-200/70 px-3 py-2">
                            <div>
                                <div class="font-medium text-slate-800"><?= esc($ronde['nama']) ?></div>
                                <?php if ($ronde['started_at']): ?>
                                    <div class="text-xs text-slate-500">Dimulai <?= date('d/m H:i', strtotime($ronde['started_at'])) ?></div>
                                <?php endif; ?>
                            </div>
                            <span class="badge badge-success">Aktif</span>
                        </li>
                    <?php endforeach; ?>
                </ul>
            <?php endif; ?>
        </div>

        <!-- Aktivitas terbaru -->
        <div class="box p-5">
            <h3 class="section-title mb-4">Aktivitas Terbaru</h3>
            <?php if (empty($audit_terbaru)): ?>
                <p class="text-sm text-slate-500">Belum ada aktivitas</p>
            <?php else: ?>
                <ul class="space-y-3 text-sm">
                    <?php foreach ($audit_terbaru as $audit): ?>
                        <?php
                        [$icon, $warna] = match (true) {
                            str_contains($audit['aksi'], 'LOGIN')  => ['fa-sign-in-alt', 'bg-primary/10 text-primary'],
                            str_contains($audit['aksi'], 'UNDIAN') => ['fa-dice', 'bg-success/20 text-lime-700'],
                            str_contains($audit['aksi'], 'HAPUS')  => ['fa-trash', 'bg-danger/10 text-danger'],
                            default                                 => ['fa-circle', 'bg-slate-100 text-slate-400'],
                        };
                        ?>
                        <li class="flex items-start gap-3">
                            <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs <?= $warna ?>"><i class="fas <?= $icon ?>"></i></span>
                            <div class="min-w-0 flex-1">
                                <p class="truncate text-slate-700"><span class="font-medium"><?= esc($audit['admin_nama'] ?? 'Sistem') ?></span> <span class="text-slate-500"><?= esc(match ($audit['aksi']) {
                                    'LOGIN_BERHASIL' => 'masuk',
                                    'LOGIN_GAGAL' => 'gagal masuk',
                                    'LOGOUT' => 'keluar',
                                    'ADMIN_DIBUAT' => 'membuat admin',
                                    default => strtolower(str_replace('_', ' ', (string) $audit['aksi'])),
                                }) ?></span></p>
                                <p class="text-xs text-slate-400"><?= date('d/m H:i', strtotime($audit['created_at'])) ?></p>
                            </div>
                        </li>
                    <?php endforeach; ?>
                </ul>
            <?php endif; ?>
        </div>
    </div>
</div>

<!-- Modal pratinjau gambar (Alpine) -->
<div x-data="{ open: false, src: '', title: '' }"
    @open-image-modal.window="src = $event?.detail?.src || ''; title = $event?.detail?.title || ''; open = !!src"
    @keydown.escape.window="open = false"
    x-cloak>
    <div x-show="open" x-transition.opacity class="modal-backdrop" @click="open = false">
        <div class="modal-box max-w-4xl" @click.stop>
            <div class="modal-header">
                <h3 class="section-title" x-text="title || 'Pratinjau'"></h3>
                <button @click="open = false" class="text-slate-400 hover:text-slate-600" aria-label="Tutup"><i class="fas fa-xmark"></i></button>
            </div>
            <div class="flex justify-center bg-slate-50 p-4">
                <img :src="src" alt="" class="max-h-[70vh] w-full object-contain">
            </div>
        </div>
    </div>
</div>
<?= $this->endSection() ?>

<?= $this->section('scripts') ?>
<script>
    document.addEventListener('click', function (e) {
        const btn = e.target.closest('.open-image-btn');
        if (!btn || btn.disabled || !btn.dataset.src) return;
        window.dispatchEvent(new CustomEvent('open-image-modal', {
            detail: { src: btn.dataset.src, title: btn.dataset.title || '' }
        }));
    });
</script>
<?= $this->endSection() ?>
