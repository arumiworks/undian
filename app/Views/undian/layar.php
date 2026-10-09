<?php
/**
 * Layar undian fullscreen (Babylon.js) dengan panggung rasio tetap.
 *
 * @var array $acara
 * @var array $stage
 * @var array $hadiah
 * @var array $ronde
 * @var array $preset
 * @var int   $eligible
 * @var int   $praPemenang
 * @var bool  $preview     opsional — true dari halaman Preset (hadiah contoh, tanpa API)
 */
$preview  = ($preview ?? false) || (bool) service('request')->getGet('preview');
$jsonFlag = JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE;
$config   = [
    'preview'  => $preview,
    'stage'    => $stage,
    'acara'    => ['id' => (int) $acara['id'], 'nama' => $acara['nama'], 'kota' => $acara['kota'], 'tempat' => $acara['tempat']],
    'hadiah'   => [
        'id'         => (int) $hadiah['id'],
        'nama'       => $hadiah['nama'],
        'gambar'     => upload_url($hadiah['gambar_url']) ?: null,
        'jumlah'     => (int) $hadiah['jumlah_default'],
        'sisa'       => (int) $hadiah['sisa_kuota'],
    ],
    'ronde'       => ['id' => (int) $ronde['id'], 'nama' => $ronde['nama']],
    // Latar layar (R-20, K-19): latar hadiah → latar acara → null (gradien bawaan)
    'latar'       => upload_url(App\Models\AcaraModel::latarLayar($hadiah, $acara)) ?: null,
    'preset'      => ['id' => $preset['id'], 'nama' => $preset['name'], 'config' => $preset['config']],
    'eligible'    => $eligible,
    'praPemenang' => $praPemenang,
    'api'         => rtrim(base_url('undian'), '/'),
    'kembali'     => base_url('undian'),
    'sounds'      => base_url('assets/sounds/'),
    'base'        => base_url(), // + path relatif `uploads/kotak/…` = URL gambar kotak (sama dengan upload_url())
    'csrf'        => ['name' => csrf_token(), 'hash' => csrf_hash(), 'header' => config('Security')->headerName],
];
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= esc($hadiah['nama']) ?> — <?= esc($acara['nama']) ?></title>
    <link rel="stylesheet" href="<?= base_url('assets/fonts/fonts.css') ?>">
    <link rel="stylesheet" href="<?= base_url('assets/css/undian-stage.css') ?>">
    <link rel="stylesheet" href="<?= base_url('assets/css/undian-layar.css') ?>">
</head>
<body class="undian-body<?= $preview ? ' is-preview' : '' ?>">

<div class="stage-viewport" id="viewport">
    <div class="stage" id="stage">
        <canvas id="scene3d" class="stage-canvas"></canvas>

        <header class="stage-header" id="stageHeader">
            <?php if ($hadiah['gambar_url']): ?>
                <div class="prize-image"><img src="<?= esc(upload_url($hadiah['gambar_url'])) ?>" alt=""></div>
            <?php endif; ?>
            <div class="prize-text">
                <h1 class="prize-title" id="prizeTitle"><?= esc($hadiah['nama']) ?></h1>
            </div>
        </header>

        <?php // Panggung hanya berisi gambar & nama hadiah + kotak nama (R-04…R-06): tanpa jumlah pemenang,
        // ronde/acara/kota, atau teks status — status ada di panel operator (#opStatus). ?>
        <div class="countdown" id="countdown" hidden><span class="countdown-num" id="countdownNum"></span></div>
    </div>
</div>

<?php if (! $preview): ?>
<div class="operator" id="operator">
    <div class="op-info">
        <strong><?= esc($hadiah['nama']) ?></strong>
        <span><?= esc($ronde['nama']) ?></span>
        <span>Sisa kuota <b id="opSisa"><?= (int) $hadiah['sisa_kuota'] ?></b> · Eligible <b><?= (int) $eligible ?></b><?= $praPemenang ? ' · Pra-pemenang <b>' . (int) $praPemenang . '</b>' : '' ?> · Rasio <?= esc($stage['label']) ?></span>
    </div>
    <div class="op-status" id="opStatus" aria-live="polite"></div>
    <div class="op-buttons">
        <button class="op-btn primary" id="btnStart" title="Mulai (Spasi)"><span>▶</span> Mulai <kbd>Spasi</kbd></button>
        <button class="op-btn" id="btnOne" title="Buka satu (S)" disabled><span>➊</span> Buka 1 <kbd>S</kbd></button>
        <button class="op-btn" id="btnAll" title="Buka semua (A)" disabled><span>★</span> Buka semua <kbd>A</kbd></button>
        <button class="op-btn" id="btnCancel" title="Batalkan putaran (Esc)" disabled>✕ Batal <kbd>Esc</kbd></button>
        <button class="op-btn" id="btnAgain" hidden>↻ Undi lagi</button>
        <span class="op-sep"></span>
        <button class="op-btn icon" id="btnSound" title="Suara (M)">🔊</button>
        <button class="op-btn icon" id="btnFull" title="Layar penuh (F)">⛶</button>
        <button class="op-btn icon" id="btnHide" title="Sembunyikan panel (H)">👁</button>
        <a class="op-btn icon" href="<?= base_url('undian') ?>" id="btnBack" title="Kembali">←</a>
    </div>
</div>
<div class="toast" id="toast" hidden></div>
<?php endif; ?>

<div class="fatal" id="fatal" hidden></div>

<script>window.UNDIAN = <?= json_encode($config, $jsonFlag) ?>;</script>
<script src="<?= base_url('assets/vendor/gsap/gsap.min.js') ?>"></script>
<script src="<?= base_url('assets/vendor/howler/howler.min.js') ?>"></script>
<script src="<?= base_url('assets/vendor/babylon/babylon.js') ?>"></script>
<script src="<?= base_url('assets/js/undian/stage.js') ?>"></script>
<script src="<?= base_url('assets/js/undian/opsi-layar.js') ?>"></script>
<script src="<?= base_url('assets/js/undian/scene3d.js') ?>"></script>
<script src="<?= base_url('assets/js/undian/layar.js') ?>"></script>
</body>
</html>
