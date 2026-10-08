<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Uji Layar — <?= esc($acara['nama']) ?></title>
    <link rel="stylesheet" href="<?= base_url('assets/css/undian-stage.css') ?>">
    <style>
        .cal-grid { position:absolute; inset:0; background-image:
            linear-gradient(rgba(255,255,255,.12) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,.12) 1px, transparent 1px);
            background-size: calc(var(--su) * 10) calc(var(--su) * 10); }
        .cal-safe { position:absolute; inset: var(--safe); border: calc(var(--su) * .25) dashed #facc15; }
        .cal-circle { position:absolute; top:50%; width:calc(var(--su) * 40); aspect-ratio:1; border:calc(var(--su) * .4) solid #22d3ee; border-radius:50%; transform:translate(-50%,-50%); }
        .cal-corner { position:absolute; width:calc(var(--su) * 6); aspect-ratio:1; background:#ef4444; }
        .cal-info { position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); text-align:center; font-size:calc(var(--su) * 4); line-height:1.3; text-shadow:0 0 calc(var(--su)) #000; }
        .cal-info small { display:block; font-size:calc(var(--su) * 2.2); opacity:.8; }
        .cal-bars { position:absolute; left:var(--safe); right:var(--safe); bottom:calc(var(--safe) + var(--su) * 2); height:calc(var(--su) * 5); display:flex; }
        .cal-bars i { flex:1; }
    </style>
</head>
<body class="undian-body">
<div class="stage-viewport" id="viewport">
    <div class="stage" id="stage" style="background:#111827">
        <div class="cal-grid"></div>
        <div class="cal-safe"></div>
        <div class="cal-circle" style="left:25%"></div>
        <div class="cal-circle" style="left:75%"></div>
        <div class="cal-corner" style="left:0;top:0"></div>
        <div class="cal-corner" style="right:0;top:0"></div>
        <div class="cal-corner" style="left:0;bottom:0"></div>
        <div class="cal-corner" style="right:0;bottom:0"></div>
        <div class="cal-bars">
            <?php foreach (['#fff', '#ff0', '#0ff', '#0f0', '#f0f', '#f00', '#00f', '#000'] as $c): ?><i style="background:<?= $c ?>"></i><?php endforeach; ?>
        </div>
        <div class="cal-info">
            <strong><?= esc($acara['nama']) ?></strong>
            <small><?= esc(trim(($acara['tempat'] ?? '') . ', ' . ($acara['kota'] ?? ''), ', ')) ?></small>
            <small>Rasio <?= esc($stage['label']) ?> · panggung <?= $stage['baseWidth'] ?>×<?= $stage['baseHeight'] ?><?= $stage['pxWidth'] ? ' · target ' . $stage['pxWidth'] . '×' . $stage['pxHeight'] . ' px' : '' ?></small>
            <small id="realSize"></small>
            <small>Lingkaran harus bulat sempurna &amp; 4 kotak merah tepat di sudut. Tekan F = fullscreen.</small>
        </div>
    </div>
</div>
<script src="<?= base_url('assets/js/undian/stage.js') ?>"></script>
<script>
    const stage = new UndianStage.Stage(document.getElementById('viewport'), document.getElementById('stage'), <?= json_encode($stage, JSON_HEX_TAG | JSON_HEX_AMP) ?>);
    const info = () => document.getElementById('realSize').textContent =
        `Jendela ${innerWidth}×${innerHeight} · DPR ${devicePixelRatio} · skala ${stage.scale.toFixed(3)} · tampil ${Math.round(<?= $stage['baseWidth'] ?> * stage.deviceScale)}×${Math.round(<?= $stage['baseHeight'] ?> * stage.deviceScale)} px`;
    stage.onResize(info); info();
    document.addEventListener('keydown', e => {
        if (e.key.toLowerCase() === 'f') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    });
</script>
</body>
</html>
