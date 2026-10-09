<?php
/**
 * Kontrol opsi tampilan layar undian — dipakai undian/persiapan & preset/form.
 * Diisi & dibaca oleh public/assets/js/undian/opsi-tampilan.js (OpsiTampilan),
 * yang butuh assets/js/undian/opsi-layar.js. Nilai yang sah: PresetModel::OPSI_UI.
 * Ukuran kotak dalam unit panggung (sisi pendek layar = 1080), bukan piksel layar.
 */
$rentang = static fn (string $id, int $min, int $max, int $step = 1): string => '<div class="flex items-center gap-2">'
    . '<input type="range" id="' . $id . '" min="' . $min . '" max="' . $max . '" step="' . $step . '" class="min-w-0 flex-1 accent-primary">'
    . '<input type="number" id="' . $id . 'Num" min="' . $min . '" max="' . $max . '" step="' . $step . '" class="form-control w-24" aria-label="Nilai">'
    . '</div>';
?>
<div id="opsiTampilan" data-upload="<?= esc(base_url('preset/upload-kotak'), 'attr') ?>" data-base="<?= esc(base_url(), 'attr') ?>">

<div class="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
    <div><label for="optFormat" class="form-label">Teks di kotak</label>
        <select id="optFormat" class="form-select">
            <option value="nama">Nama</option>
            <option value="kupon">Nomor kupon</option>
            <option value="both">Nama (kupon)</option>
        </select></div>
    <div><label for="optFont" class="form-label">Font nama</label>
        <select id="optFont" class="form-select"><option>Montserrat</option><option>Inter</option><option>Orbitron</option><option>Bebas Neue</option></select></div>
    <div><label for="optTextEffect" class="form-label">Efek nama pemenang</label>
        <select id="optTextEffect" class="form-select"><option value="punch">Membesar (punch)</option><option value="shine">Kilau (shine)</option><option value="fade">Muncul pelan (fade)</option></select></div>
    <div><label for="optEfek" class="form-label">Efek perayaan</label>
        <select id="optEfek" class="form-select">
            <option value="both">Confetti + kembang api</option>
            <option value="confetti">Confetti 3D</option>
            <option value="fireworks">Kembang api</option>
            <option value="koin">Hujan koin emas 3D</option>
            <option value="airmancur">Air mancur partikel (GPU)</option>
            <option value="mega">Mega — semua efek</option>
            <option value="none">Tanpa efek</option>
        </select></div>
    <div class="sm:col-span-2"><label for="optTextLoop" class="form-label">Animasi nama setelah tampil</label>
        <select id="optTextLoop" class="form-select">
            <option value="none">Berhenti setelah efek (bawaan)</option>
            <option value="denyut">Berdenyut terus (membesar-mengecil)</option>
            <option value="kilau">Kilau berulang (sapuan cahaya)</option>
            <option value="melayang">Melayang naik-turun</option>
            <option value="pendar">Berpendar (glow bernapas)</option>
        </select>
        <p class="form-help">Animasi berjalan terus pada semua nama pemenang sampai undi lagi.</p></div>
</div>

<!-- Judul hadiah di layar -->
<div class="mt-5 border-t border-slate-200/60 pt-4">
    <span class="form-label">Judul hadiah di layar <span class="text-slate-400">— bila hadiah punya gambar judul, gambar itu yang tampil (atur di form hadiah)</span></span>
    <div class="mt-1 grid gap-4 sm:grid-cols-2 md:grid-cols-4">
        <div><label for="optTitleFont" class="form-label">Jenis font</label>
            <select id="optTitleFont" class="form-select"><?php foreach (App\Models\PresetModel::FONT_JUDUL as $f): ?><option style="font-family:'<?= esc($f, 'attr') ?>'"><?= esc($f) ?></option><?php endforeach; ?></select></div>
        <div><label for="optTitleStyle" class="form-label">Warna teks</label>
            <select id="optTitleStyle" class="form-select"><option value="gradien">Gradien emas (bawaan)</option><option value="polos">Warna pilihan</option></select></div>
        <div data-judul="polos"><label for="optTitleColor" class="form-label">Warna judul</label>
            <input type="color" id="optTitleColor" class="form-control h-10 p-1"></div>
        <div><label for="optTitleScale" class="form-label">Ukuran <span id="lblTitleScale" class="text-slate-400"></span></label>
            <input type="range" id="optTitleScale" min="50" max="200" step="5" class="mt-2 w-full accent-primary"></div>
    </div>
</div>

<!-- Ukuran & jarak kotak (R-11) -->
<div class="mt-5 border-t border-slate-200/60 pt-4">
    <span class="form-label">Ukuran &amp; jarak kotak nama <span class="text-slate-400">— unit panggung (sisi pendek layar = 1080)</span></span>
    <div class="mt-1 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
        <label class="flex items-center gap-2"><input type="radio" name="optSizeMode" value="auto" class="form-check"> Otomatis (sebesar yang muat)</label>
        <label class="flex items-center gap-2"><input type="radio" name="optSizeMode" value="manual" class="form-check"> Manual (lebar &amp; tinggi tetap)</label>
        <label class="flex items-center gap-2"><input type="radio" name="optSizeMode" value="rasio" class="form-check"> Rasio terkunci (lebar &amp; tinggi mengikuti bentuk)</label>
    </div>
    <div class="mt-3 grid gap-4 sm:grid-cols-2">
        <div data-mode="auto rasio"><label for="optAspect" class="form-label">Bentuk kotak <span id="lblAspect" class="text-slate-400"></span></label>
            <div class="flex items-center gap-2">
                <select id="optAspectPreset" class="form-select w-40 shrink-0" aria-label="Pilihan bentuk">
                    <option value="">Kustom</option>
                    <option value="1">1:1 persegi</option>
                    <option value="1.333">4:3</option>
                    <option value="1.5">3:2</option>
                    <option value="1.778">16:9</option>
                    <option value="2">2:1</option>
                    <option value="2.5">5:2</option>
                    <option value="3">3:1</option>
                    <option value="3.2">3,2:1 (bawaan)</option>
                    <option value="4">4:1</option>
                    <option value="5">5:1</option>
                    <option value="6">6:1</option>
                </select>
                <input type="range" id="optAspect" min="1" max="6" step="0.05" class="min-w-0 flex-1 accent-primary" aria-label="Rasio lebar : tinggi">
            </div></div>
        <div data-mode="manual rasio"><label for="optBoxW" class="form-label">Lebar kotak</label><?= $rentang('optBoxW', 120, 2400, 10) ?></div>
        <div data-mode="manual rasio"><label for="optBoxH" class="form-label">Tinggi kotak <i data-mode="rasio" class="fas fa-lock text-xs text-slate-400" title="Terkunci pada rasio bentuk"></i></label><?= $rentang('optBoxH', 40, 600, 5) ?></div>
        <div><label for="optKolom" class="form-label">Kolom</label>
            <select id="optKolom" class="form-select"><option value="0">Otomatis</option><?php for ($i = 1; $i <= 12; $i++): ?><option value="<?= $i ?>"><?= $i ?> kolom</option><?php endfor; ?></select></div>
        <div><label for="optRadius" class="form-label">Sudut membulat</label><?= $rentang('optRadius', 0, 60) ?></div>
        <div><label for="optGapX" class="form-label">Jarak mendatar</label><?= $rentang('optGapX', 0, 200) ?></div>
        <div><label for="optGapY" class="form-label">Jarak menurun</label><?= $rentang('optGapY', 0, 200) ?></div>
    </div>
    <p id="infoSkala" class="form-help hidden text-pending"><i class="fas fa-triangle-exclamation"></i> <span></span></p>
</div>

<!-- Latar & warna kotak (R-12) -->
<div class="mt-5 border-t border-slate-200/60 pt-4">
    <span class="form-label">Latar kotak nama</span>
    <div class="mt-1 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
        <label class="flex items-center gap-2"><input type="radio" name="optBgType" value="polos" class="form-check"> Warna polos</label>
        <label class="flex items-center gap-2"><input type="radio" name="optBgType" value="gambar" class="form-check"> Gambar</label>
    </div>
    <div class="mt-3 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        <div data-latar="polos"><label for="optBgColor" class="form-label">Warna latar</label>
            <input type="color" id="optBgColor" class="form-control h-10 p-1"></div>
        <div><label for="optTextColor" class="form-label">Warna teks saat mengacak</label>
            <input type="color" id="optTextColor" class="form-control h-10 p-1"></div>
        <div><label for="optWinnerColor" class="form-label">Warna nama pemenang</label>
            <input type="color" id="optWinnerColor" class="form-control h-10 p-1"></div>
    </div>
    <div data-latar="gambar" class="mt-3">
        <div class="flex flex-wrap items-center gap-3">
            <div class="flex h-14 w-24 shrink-0 items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-slate-100">
                <img id="optKotakThumb" class="hidden h-full w-full object-cover" alt="Gambar latar kotak">
                <i id="optKotakKosong" class="far fa-image text-slate-400"></i>
            </div>
            <input type="file" id="optKotakFile" accept="image/jpeg,image/png" class="hidden">
            <button type="button" id="btnKotakPilih" class="btn btn-outline-secondary btn-sm"><i class="fas fa-upload"></i>Unggah gambar</button>
            <button type="button" id="btnKotakHapus" class="btn btn-outline-danger btn-sm hidden"><i class="fas fa-trash"></i>Lepas gambar</button>
        </div>
        <p id="saranKotak" class="form-help"></p>
    </div>
</div>

<!-- Alur layar (R-16, R-18, K-24) -->
<div class="mt-5 border-t border-slate-200/60 pt-4">
    <span class="form-label">Alur layar undian</span>
    <div class="mt-1 grid gap-4 sm:grid-cols-2">
        <div><label for="optStopMode" class="form-label">Tombol Stop (Spasi)</label>
            <select id="optStopMode" class="form-select">
                <option value="manual">Satu per satu — tekan tiap pemenang</option>
                <option value="otomatis">Otomatis satu per satu</option>
                <option value="semua">Buka semua sekaligus</option>
            </select>
            <p class="form-help">Di layar tetap bisa: <b>S</b> stop satu · <b>O</b> otomatis · <b>A</b> semua. Pemenang selalu ditentukan server sekali pada stop pertama.</p></div>
        <div><label for="optAutoDelay" class="form-label">Jeda stop otomatis <span id="lblAutoDelay" class="text-slate-400"></span></label>
            <input type="range" id="optAutoDelay" min="0.5" max="10" step="0.5" class="mt-2 w-full accent-primary"></div>
    </div>
    <div class="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <label class="flex items-center gap-2 text-slate-600"><input type="checkbox" id="optIntro" class="form-check" checked> Intro hadiah (gambar &amp; nama besar di tengah)</label>
        <label class="flex items-center gap-2 text-slate-600"><input type="checkbox" id="optTickUlang" class="form-check" checked> Tick lagi untuk kotak yang masih mengacak</label>
    </div>
</div>

<div class="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-200/60 pt-4 text-sm">
    <label class="flex items-center gap-2 text-slate-600"><input type="checkbox" id="optCountdown" class="form-check" checked> Hitung mundur 3-2-1</label>
    <label class="flex items-center gap-2 text-slate-600"><input type="checkbox" id="optSound" class="form-check" checked> Suara</label>
    <label class="flex items-center gap-2 text-slate-600"><input type="checkbox" id="optRays" class="form-check" checked> Sinar panggung</label>
    <label class="flex items-center gap-2 text-slate-600"><input type="checkbox" id="optStars" class="form-check" checked> Partikel bintang</label>
    <label class="flex items-center gap-2 text-slate-600"><input type="checkbox" id="optImage" class="form-check" checked> Gambar hadiah</label>
</div>

<div class="mt-4 grid gap-4 text-sm sm:grid-cols-2">
    <label class="flex items-center gap-2 text-slate-600">Intensitas efek <input type="range" id="optIntensity" min="0.3" max="1.5" step="0.1" value="1" class="min-w-0 flex-1 accent-primary"></label>
    <label class="flex items-center gap-2 text-slate-600">Volume suara <input type="range" id="optVolume" min="0" max="100" step="5" value="70" class="min-w-0 flex-1 accent-primary"><span id="lblVolume" class="w-10 text-right text-slate-400"></span></label>
    <label class="flex items-center gap-2 text-slate-600">Redupkan latar <input type="range" id="optBgDim" min="0" max="80" step="5" value="30" class="min-w-0 flex-1 accent-primary"><span id="lblBgDim" class="w-10 text-right text-slate-400"></span></label>
</div>

</div>
