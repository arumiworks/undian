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
 * @var bool  $gladi       opsional — gladi (?gladi=1, R-19): pemenang tampil tetapi tidak disimpan
 */
$preview  = ($preview ?? false) || (bool) service('request')->getGet('preview');
$gladi    = ! $preview && ($gladi ?? false);
$jsonFlag = JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE;
$config   = [
    'preview'  => $preview,
    'gladi'    => $gladi,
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
<body class="undian-body<?= $preview ? ' is-preview' : '' ?><?= $gladi ? ' is-gladi' : '' ?>">

<div class="stage-viewport" id="viewport">
    <div class="stage" id="stage" data-tahap="siap">
        <canvas id="scene3d" class="stage-canvas"></canvas>

        <header class="stage-header" id="stageHeader">
            <?php if ($hadiah['gambar_url']): ?>
                <div class="prize-image" id="prizeImage"><img src="<?= esc(upload_url($hadiah['gambar_url'])) ?>" alt=""></div>
            <?php endif; ?>
            <div class="prize-text">
                <?php if (! empty($hadiah['judul_gambar_url'])): // gambar judul menggantikan teks sepenuhnya ?>
                    <h1 class="sr-only"><?= esc($hadiah['nama']) ?></h1>
                    <img class="prize-title-img" id="prizeTitle" src="<?= esc(upload_url($hadiah['judul_gambar_url']), 'attr') ?>" alt="">
                <?php else: ?>
                    <h1 class="prize-title" id="prizeTitle"><?= esc($hadiah['nama']) ?></h1>
                <?php endif; ?>
            </div>
        </header>

        <?php // Panggung hanya berisi gambar & nama hadiah + kotak nama (R-04…R-06): tanpa jumlah pemenang,
        // ronde/acara/kota, atau teks status — status ada di panel operator (#opStatus). ?>
        <div class="countdown" id="countdown" hidden><span class="countdown-num" id="countdownNum"></span></div>
        <?php if ($gladi): // K-25: penanda kecil agar penonton tidak mengira hasil resmi ?>
            <div class="gladi-badge" id="gladiBadge">Gladi</div>
        <?php endif; ?>
    </div>
</div>

<?php if (! $preview): ?>
<div class="operator<?= $gladi ? ' is-gladi' : '' ?>" id="operator">
    <?php if ($gladi): ?><div class="op-gladi">GLADI — hasil tidak disimpan</div><?php endif; ?>
    <div class="op-info">
        <strong><?= esc($hadiah['nama']) ?></strong>
        <span><?= esc($ronde['nama']) ?></span>
        <span>Sisa kuota <b id="opSisa"><?= (int) $hadiah['sisa_kuota'] ?></b> · Eligible <b><?= (int) $eligible ?></b><?= $praPemenang ? ' · Pra-pemenang <b>' . (int) $praPemenang . '</b>' : '' ?> · Rasio <?= esc($stage['label']) ?></span>
    </div>
    <div class="op-status" id="opStatus" aria-live="polite"></div>
    <div class="op-buttons">
        <?php // Tombol utama mengikuti tahap (R-16): Tampilkan kotak → Mulai → Stop → Jeda/Lanjut → Undi lagi ?>
        <button class="op-btn primary" id="btnMain" title="Maju satu tahap (Spasi)"><span>▶</span> <b id="btnMainLabel">Mulai</b> <kbd>Spasi</kbd></button>
        <button class="op-btn" id="btnOne" title="Stop satu (S)" disabled><span>➊</span> Stop 1 <kbd>S</kbd></button>
        <button class="op-btn" id="btnAuto" title="Stop otomatis satu per satu (O)" disabled><span>⏵</span> Otomatis <kbd>O</kbd></button>
        <button class="op-btn" id="btnAll" title="Buka semua (A)" disabled><span>★</span> Semua <kbd>A</kbd></button>
        <button class="op-btn" id="btnCancel" title="Batalkan putaran (Esc)" disabled>✕ Batal <kbd>Esc</kbd></button>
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
