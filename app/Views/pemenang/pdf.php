<?php
/**
 * Template PDF daftar pemenang (dompdf, A4 portrait) — dipakai `Pemenang::exportPdf()`.
 *
 * Aturan dompdf proyek ini: tanpa URL/remote (gambar = path berkas di dalam public/),
 * font bawaan DejaVu Sans, nomor halaman ditambahkan `RekapHasilService::pdf()`.
 *
 * @var array<string, mixed>|null                    $acara
 * @var string                                       $keterangan
 * @var list<array{hadiah: array, pemenang: list}>   $grup
 * @var int                                          $total
 * @var string                                       $filterTeks
 * @var bool                                         $kontakLengkap
 * @var App\Services\RekapHasilService               $rekap
 * @var string|null                                  $logo   data URI (RekapHasilService::gambarPdf)
 * @var string                                       $dicetak
 * @var string                                       $oleh
 */

use App\Services\UploadService;

$namaAcara = (string) ($acara['nama'] ?? 'Acara');
?>
<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<title>Daftar Pemenang — <?= esc($namaAcara) ?></title>
<style>
    @page { margin: 16mm 14mm 18mm 14mm; }
    * { box-sizing: border-box; }
    body { font-family: 'DejaVu Sans', sans-serif; font-size: 8.5pt; color: #1e293b; line-height: 1.35; }
    .footer { position: fixed; left: 0; right: 0; bottom: -10mm; height: 6mm; font-size: 7.5pt; color: #64748b; border-top: 0.5pt solid #cbd5e1; padding-top: 1.5mm; }
    .kop { width: 100%; border-collapse: collapse; border-bottom: 2pt solid #1e3a8a; margin-bottom: 4mm; }
    .kop td { vertical-align: middle; padding: 0 0 3mm 0; }
    .kop .logo { width: 17mm; }
    .kop .logo img { width: 14mm; height: 14mm; }
    .kop .label { font-size: 7.5pt; letter-spacing: 1.5pt; color: #1e40af; font-weight: bold; }
    .kop .acara { font-size: 15pt; font-weight: bold; color: #0f172a; margin: 0.5mm 0; }
    .kop .ket { font-size: 8.5pt; color: #475569; }
    .kop .ringkas { text-align: right; width: 42mm; font-size: 8pt; color: #475569; }
    .kop .ringkas b { font-size: 13pt; color: #1e3a8a; display: block; }
    .info { font-size: 7.5pt; color: #64748b; margin-bottom: 4mm; }
    .info .tanda { color: #b45309; }
    table.daftar { width: 100%; border-collapse: collapse; margin-bottom: 6mm; }
    table.daftar > thead > tr > th, table.daftar > thead > tr > td, table.daftar > tbody > tr > td { padding: 1.5mm 1.5mm; text-align: left; vertical-align: top; }
    table.daftar > thead > tr.hadiah > td { background: #eff6ff; border-left: 3pt solid #1e40af; padding: 2mm 2.5mm; }
    table.judul-hadiah { border-collapse: collapse; }
    table.judul-hadiah td { padding: 0; vertical-align: middle; background: transparent; border: 0; }
    table.judul-hadiah td.gambar { width: 13mm; }
    table.judul-hadiah img { width: 10mm; height: 10mm; }
    .hadiah-nama { font-size: 11pt; font-weight: bold; color: #0f172a; }
    .hadiah-sub { font-size: 7.5pt; color: #475569; }
    table.daftar > thead > tr.kolom > th { background: #1e3a8a; color: #ffffff; font-size: 7.5pt; font-weight: bold; text-transform: uppercase; letter-spacing: 0.3pt; }
    table.daftar > tbody > tr > td { border-bottom: 0.5pt solid #e2e8f0; }
    table.daftar > tbody > tr:nth-child(even) > td { background: #f8fafc; }
    table.daftar > tbody > tr { page-break-inside: avoid; }
    table.daftar.utuh { page-break-inside: avoid; }
    .no { width: 6mm; color: #64748b; text-align: right; }
    .kupon { width: 20mm; font-family: 'DejaVu Sans Mono', monospace; font-size: 7.5pt; }
    .nama { font-weight: bold; }
    .kontak { width: 22mm; }
    .ronde { width: 18mm; }
    .waktu { width: 23mm; white-space: nowrap; font-size: 7.5pt; }
    .status { width: 20mm; font-size: 7pt; }
    .ok { color: #3f6212; font-weight: bold; }
    .belum { color: #64748b; }
    .kosong { padding: 10mm; text-align: center; color: #64748b; border: 0.5pt dashed #cbd5e1; }
    table.ttd { width: 100%; margin-top: 8mm; page-break-inside: avoid; border-collapse: collapse; }
    table.ttd td { width: 33%; text-align: center; font-size: 8pt; color: #334155; vertical-align: top; }
    table.ttd .garis { margin: 16mm 6mm 0 6mm; border-top: 0.5pt solid #334155; padding-top: 1mm; color: #64748b; }
</style>
</head>
<body>

<div class="footer">
    Sistem Undian · <?= esc($namaAcara) ?> · dicetak <?= esc($dicetak) ?><?= $oleh !== '' ? ' oleh ' . esc($oleh) : '' ?>
</div>

<table class="kop">
    <tr>
        <?php if ($logo): ?>
            <td class="logo"><img src="<?= esc($logo, 'attr') ?>" alt=""></td>
        <?php endif; ?>
        <td>
            <div class="label">DAFTAR PEMENANG UNDIAN</div>
            <div class="acara"><?= esc($namaAcara) ?></div>
            <?php if ($keterangan !== ''): ?>
                <div class="ket"><?= esc($keterangan) ?></div>
            <?php endif; ?>
        </td>
        <td class="ringkas">
            <b><?= number_format($total, 0, ',', '.') ?></b>
            pemenang · <?= count($grup) ?> hadiah
        </td>
    </tr>
</table>

<div class="info">
    <?= $filterTeks !== '' ? 'Filter: ' . esc($filterTeks) . ' · ' : '' ?>Hanya pemenang aktif (yang dibatalkan tidak dicantumkan) · <span class="tanda"><?= $kontakLengkap ? 'kontak lengkap — hanya untuk arsip panitia' : 'kontak disamarkan' ?></span>
</div>

<?php if ($grup === []): ?>
    <div class="kosong">Belum ada pemenang yang sesuai filter.</div>
<?php endif; ?>

<?php foreach ($grup as $g): ?>
    <?php
    $h       = $g['hadiah'];
    $gambar  = $rekap->gambarPdf(UploadService::relatifkan($h['gambar']), 96);
    $jumlah  = count($g['pemenang']);
    ?>
    <table class="daftar<?= $jumlah <= 15 ? ' utuh' : '' ?>">
        <thead>
            <tr class="hadiah">
                <td colspan="7">
                    <table class="judul-hadiah">
                        <tr>
                            <?php if ($gambar): ?>
                                <td class="gambar"><img src="<?= esc($gambar, 'attr') ?>" alt=""></td>
                            <?php endif; ?>
                            <td>
                                <span class="hadiah-nama"><?= esc($h['nama']) ?></span>
                                <span class="hadiah-sub">&nbsp;·&nbsp;<?= $jumlah ?> pemenang<?= $h['brand'] ? ' · ' . esc($h['brand']) : '' ?></span>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
            <tr class="kolom">
                <th class="no">No</th>
                <th class="kupon">Kupon</th>
                <th>Nama</th>
                <th class="kontak">Kontak</th>
                <th class="ronde">Ronde</th>
                <th class="waktu">Waktu Menang</th>
                <th class="status">Verifikasi</th>
            </tr>
        </thead>
        <tbody>
            <?php foreach ($g['pemenang'] as $i => $p): ?>
                <?php $kupon = $p['kupon_undian'] ?: ($p['external_code'] ?? ''); ?>
                <tr>
                    <td class="no"><?= $i + 1 ?></td>
                    <td class="kupon"><?= esc($kupon !== '' && $kupon !== null ? $kupon : '-') ?></td>
                    <td class="nama"><?= esc($p['peserta_nama']) ?></td>
                    <td class="kontak"><?= esc($kontakLengkap ? (trim((string) $p['kontak']) ?: '-') : $rekap->samarkanKontak($p['kontak'])) ?></td>
                    <td class="ronde"><?= esc($p['ronde_nama'] ?? '-') ?></td>
                    <td class="waktu"><?= esc(date('d/m/Y H:i', strtotime((string) $p['created_at']))) ?></td>
                    <td class="status">
                        <?php if (! empty($p['verified_at'])): ?>
                            <span class="ok">Terverifikasi</span><br><?= esc(date('d/m/y H:i', strtotime((string) $p['verified_at']))) ?>
                        <?php else: ?>
                            <span class="belum">Belum</span>
                        <?php endif; ?>
                    </td>
                </tr>
            <?php endforeach; ?>
        </tbody>
    </table>
<?php endforeach; ?>

<?php if ($grup !== []): ?>
    <table class="ttd">
        <tr>
            <td>Panitia<div class="garis">Nama &amp; tanda tangan</div></td>
            <td>Saksi<div class="garis">Nama &amp; tanda tangan</div></td>
            <td>Saksi<div class="garis">Nama &amp; tanda tangan</div></td>
        </tr>
    </table>
<?php endif; ?>

</body>
</html>
