<?php
/**
 * Layar publik read-only (layar kedua): mengikuti undian acara tanpa kendali.
 * Di luar layout admin, tanpa sesi/CSRF, tanpa request eksternal.
 *
 * Tampilan 2D (DOM + GSAP + kanvas 2D untuk confetti) yang berdiri sendiri:
 * tidak memakai scene3d.js/opsi-layar.js layar operator, hanya stage.js (panggung
 * rasio acara, aturan domain #5). Ringan untuk laptop/PC layar kedua.
 *
 * Semua URL ditulis dari akar situs (tanpa host baseURL) agar halaman tetap
 * jalan bila dibuka lewat host lain, mis. IP LAN laptop operator.
 *
 * @var array  $acara
 * @var array  $stage
 * @var string $awal     JSON status awal (sama dengan /tayang/{token}/status)
 * @var string $etag
 * @var string $token
 * @var int    $interval
 */
$akar     = rtrim((string) parse_url(base_url(), PHP_URL_PATH), '/');
$aset     = static fn (string $path): string => esc($akar . '/assets/' . $path, 'attr');
$jsonFlag = JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES;
$config   = [
    'stage'    => $stage,
    'status'   => $akar . '/tayang/' . $token . '/status',
    'interval' => $interval,
    'etag'     => $etag,
    'awal'     => json_decode($awal, true),
];
$tempat = trim(($acara['tempat'] ?? '') . ' · ' . ($acara['kota'] ?? ''), ' ·');
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="noindex, nofollow">
    <meta name="referrer" content="no-referrer">
    <title><?= esc($acara['nama']) ?> — Layar Publik</title>
    <link rel="stylesheet" href="<?= $aset('fonts/fonts.css') ?>">
    <link rel="stylesheet" href="<?= $aset('css/undian-stage.css') ?>">
    <link rel="stylesheet" href="<?= $aset('css/undian-tayang.css') ?>">
</head>
<body class="undian-body is-tayang">

<div class="stage-viewport" id="viewport">
    <div class="stage tayang-stage" id="stage">
        <div class="tayang-bg" id="latarGambar" aria-hidden="true"></div>
        <div class="tayang-latar" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
        <div class="tayang-kartu" id="kartu"></div>
        <canvas class="tayang-efek" id="efek" aria-hidden="true"></canvas>

        <header class="tayang-header" id="header" hidden>
            <div class="tayang-gambar" id="gambar" hidden><img alt=""></div>
            <div class="tayang-judul">
                <div class="tayang-eyebrow" id="eyebrow"></div>
                <h1 class="tayang-title" id="judul"></h1>
            </div>
            <div class="tayang-jumlah" id="jumlah">
                <span class="tayang-jumlah-num" id="jumlahNum"></span>
                <span class="tayang-jumlah-label">pemenang</span>
            </div>
        </header>

        <section class="tayang-idle" id="idle">
            <div class="idle-eyebrow" id="idleEyebrow"><?= esc($tempat ?: 'Undian') ?></div>
            <h1 class="idle-title" id="idleTitle"><?= esc($acara['nama']) ?></h1>
            <div class="idle-text">Menunggu undian berikutnya<span class="idle-dots"><i></i><i></i><i></i></span></div>
        </section>

        <div class="tayang-status" id="status"></div>
    </div>
</div>

<div class="koneksi" id="koneksi" role="status" aria-live="polite" hidden></div>

<script>window.TAYANG = <?= json_encode($config, $jsonFlag) ?>;</script>
<script src="<?= $aset('vendor/gsap/gsap.min.js') ?>"></script>
<script src="<?= $aset('js/undian/stage.js') ?>"></script>
<script src="<?= $aset('js/undian/tayang.js') ?>"></script>
</body>
</html>
