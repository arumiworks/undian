<?php
/**
 * Template PDF daftar pemenang (mPDF, A4 portrait) — dipakai `Pemenang::exportPdf()`.
 *
 * Aturan PDF proyek ini: tanpa URL/remote (gambar = data URI dari `gambarPdf()`),
 * font DejaVu Sans (bawaan mPDF), kaki halaman + "Halaman X dari Y" lewat
 * `<htmlpagefooter>` ({PAGENO}/{nbpg}). CSS sederhana (kelas, tanpa selektor `>`):
 * mPDF hanya mendukung sebagian CSS; `<thead>` diulang otomatis di halaman berikutnya.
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
// Data URI dari gambarPdf() ditulis apa adanya: mPDF tidak menerjemahkan entitas HTML di `src`,
// jadi esc() akan merusaknya. Aman karena polanya dicek (hanya karakter base64).
$dataUri = static fn (?string $uri): ?string => $uri !== null && preg_match('#^data:image/png;base64,[A-Za-z0-9+/]+=*$#', $uri) ? $uri : null;
$logo    = $dataUri($logo);
?>
<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<title>Daftar Pemenang — <?= esc($namaAcara) ?></title>
<style>
    @page { margin: 14mm 14mm 20mm 14mm; footer: html_kaki; }
    body { font-family: dejavusans, sans-serif; font-size: 8.5pt; color: #1e293b; line-height: 1.35; }
    table.kaki { width: 100%; border-top: 0.5pt solid #cbd5e1; font-size: 7.5pt; color: #64748b; }
    table.kaki td { padding-top: 1.5mm; }
    table.kop { width: 100%; border-collapse: collapse; border-bottom: 2pt solid #1e3a8a; margin-bottom: 4mm; }
    table.kop td { vertical-align: middle; padding: 0 0 3mm 0; }
    td.logo { width: 17mm; }
    .label { font-size: 7.5pt; letter-spacing: 1.5pt; color: #1e40af; font-weight: bold; }
    .acara { font-size: 15pt; font-weight: bold; color: #0f172a; }
    .ket { font-size: 8.5pt; color: #475569; }
    td.ringkas { text-align: right; width: 42mm; font-size: 8pt; color: #475569; }
    .angka { font-size: 14pt; font-weight: bold; color: #1e3a8a; }
    .info { font-size: 7.5pt; color: #64748b; margin-bottom: 4mm; }
    .tanda { color: #b45309; }
    table.daftar { width: 100%; border-collapse: collapse; margin-bottom: 6mm; }
    table.daftar th, table.daftar td { padding: 1.6mm 1.6mm; text-align: left; vertical-align: top; }
    td.hadiah { background-color: #eff6ff; border-left: 3pt solid #1e40af; padding: 2mm 2.5mm; vertical-align: middle; }
    .hadiah-nama { font-size: 11pt; font-weight: bold; color: #0f172a; }
    .hadiah-sub { font-size: 7.5pt; color: #475569; }
    th.kolom { background-color: #1e3a8a; color: #ffffff; font-size: 7.5pt; font-weight: bold; text-transform: uppercase; }
    td.sel { border-bottom: 0.5pt solid #e2e8f0; }
    tr.genap td { background-color: #f8fafc; }
    .no { width: 7mm; color: #64748b; text-align: right; }
    .kupon { width: 22mm; font-family: dejavusansmono, monospace; font-size: 7.5pt; }
    .nama { font-weight: bold; }
    .kontak { width: 24mm; }
    .ronde { width: 18mm; }
    .waktu { width: 27mm; font-size: 7.5pt; white-space: nowrap; }
    .status { width: 20mm; font-size: 7pt; }
    .ok { color: #3f6212; font-weight: bold; }
    .belum { color: #64748b; }
    .kosong { padding: 10mm; text-align: center; color: #64748b; border: 0.5pt dashed #cbd5e1; }
    table.ttd { width: 100%; margin-top: 8mm; border-collapse: separate; border-spacing: 8mm 0; page-break-inside: avoid; }
    table.ttd td { width: 33%; text-align: center; font-size: 8pt; color: #334155; vertical-align: top; }
    table.ttd td.ruang { height: 18mm; }
    table.ttd td.garis { border-top: 0.5pt solid #334155; padding-top: 1mm; color: #64748b; }
</style>
</head>
<body>

<htmlpagefooter name="kaki">
    <table class="kaki"><tr>
        <td>Sistem Undian · <?= esc($namaAcara) ?> · dicetak <?= esc($dicetak) ?><?= $oleh !== '' ? ' oleh ' . esc($oleh) : '' ?></td>
        <td style="text-align:right">Halaman {PAGENO} dari {nbpg}</td>
    </tr></table>
</htmlpagefooter>

<table class="kop">
    <tr>
        <?php if ($logo): ?>
            <td class="logo"><img src="<?= $logo ?>" alt="" style="width:14mm;height:14mm"></td>
        <?php endif; ?>
        <td>
            <div class="label">DAFTAR PEMENANG UNDIAN</div>
            <div class="acara"><?= esc($namaAcara) ?></div>
            <?php if ($keterangan !== ''): ?>
                <div class="ket"><?= esc($keterangan) ?></div>
            <?php endif; ?>
        </td>
        <td class="ringkas">
            <span class="angka"><?= number_format($total, 0, ',', '.') ?></span><br>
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
    $gambar  = $dataUri($rekap->gambarPdf(UploadService::relatifkan($h['gambar']), 96));
    $jumlah  = count($g['pemenang']);
    ?>
    <table class="daftar"<?= $jumlah <= 15 ? ' style="page-break-inside: avoid"' : '' ?>>
        <thead>
            <tr>
                <td class="hadiah" colspan="7">
                    <?php if ($gambar): ?><img src="<?= $gambar ?>" alt="" style="width:10mm;height:10mm;vertical-align:middle">&nbsp;&nbsp;<?php endif; ?>
                    <span class="hadiah-nama"><?= esc($h['nama']) ?></span>
                    <span class="hadiah-sub">&nbsp;·&nbsp;<?= $jumlah ?> pemenang<?= $h['brand'] ? ' · ' . esc($h['brand']) : '' ?></span>
                </td>
            </tr>
            <tr>
                <th class="kolom no">No</th>
                <th class="kolom kupon">Kupon</th>
                <th class="kolom">Nama</th>
                <th class="kolom kontak">Kontak</th>
                <th class="kolom ronde">Ronde</th>
                <th class="kolom waktu">Waktu Menang</th>
                <th class="kolom status">Verifikasi</th>
            </tr>
        </thead>
        <tbody>
            <?php foreach ($g['pemenang'] as $i => $p): ?>
                <?php $kupon = (string) ($p['kupon_undian'] ?? ''); ?>
                <tr<?= $i % 2 === 1 ? ' class="genap"' : '' ?>>
                    <td class="sel no"><?= $i + 1 ?></td>
                    <td class="sel kupon"><?= esc($kupon !== '' ? $kupon : '-') ?></td>
                    <td class="sel nama"><?= esc($p['peserta_nama']) ?></td>
                    <td class="sel kontak"><?= esc($kontakLengkap ? (trim((string) $p['kontak']) ?: '-') : $rekap->samarkanKontak($p['kontak'])) ?></td>
                    <td class="sel ronde"><?= esc($p['ronde_nama'] ?? '-') ?></td>
                    <td class="sel waktu"><?= esc(date('d/m/Y H:i', strtotime((string) $p['created_at']))) ?></td>
                    <td class="sel status">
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
        <tr><td>Panitia</td><td>Saksi</td><td>Saksi</td></tr>
        <tr><td class="ruang"></td><td class="ruang"></td><td class="ruang"></td></tr>
        <tr><td class="garis">Nama &amp; tanda tangan</td><td class="garis">Nama &amp; tanda tangan</td><td class="garis">Nama &amp; tanda tangan</td></tr>
    </table>
<?php endif; ?>

</body>
</html>
