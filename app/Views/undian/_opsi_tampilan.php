<?php
/**
 * Kontrol opsi tampilan layar undian — dipakai undian/persiapan & preset/form.
 * Diisi & dibaca oleh public/assets/js/undian/opsi-tampilan.js (OpsiTampilan),
 * yang butuh assets/js/undian/tema.js. Nilai yang sah: PresetModel::OPSI_UI.
 */
?>
<div>
    <label for="optFormat" class="form-label">Format nama di kartu</label>
    <select id="optFormat" class="form-select">
        <option value="nama">Nama (kupon kecil di bawah)</option>
        <option value="kupon">Nomor kupon</option>
        <option value="both">Nama (kupon)</option>
        <option value="external">Kode eksternal</option>
    </select>
</div>

<div class="mt-4">
    <span class="form-label">Tema warna</span>
    <div class="mt-1 grid grid-cols-3 gap-2 sm:grid-cols-6" id="optTema"></div>
</div>

<div class="mt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-4">
    <div><label for="optFont" class="form-label">Font nama</label>
        <select id="optFont" class="form-select"><option>Montserrat</option><option>Inter</option><option>Orbitron</option><option>Bebas Neue</option></select></div>
    <div><label for="optEfek" class="form-label">Efek perayaan</label>
        <select id="optEfek" class="form-select"><option value="both">Confetti + kembang api</option><option value="confetti">Confetti 3D</option><option value="fireworks">Kembang api</option><option value="none">Tanpa efek</option></select></div>
    <div><label for="optKolom" class="form-label">Kolom kartu</label>
        <select id="optKolom" class="form-select"><option value="0">Otomatis (ikut rasio)</option><?php for ($i = 1; $i <= 12; $i++): ?><option value="<?= $i ?>"><?= $i ?> kolom</option><?php endfor; ?></select></div>
    <div><label for="optAspect" class="form-label">Bentuk kartu <span id="lblAspect" class="text-slate-400"></span></label>
        <input type="range" id="optAspect" min="1.6" max="5" step="0.1" value="3.2" class="mt-2 w-full accent-primary"></div>
</div>

<div class="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
    <label class="flex items-center gap-2 text-slate-600"><input type="checkbox" id="optCountdown" class="form-check" checked> Hitung mundur 3-2-1</label>
    <label class="flex items-center gap-2 text-slate-600"><input type="checkbox" id="optSound" class="form-check" checked> Suara</label>
    <label class="flex items-center gap-2 text-slate-600"><input type="checkbox" id="optRays" class="form-check" checked> Sinar panggung</label>
    <label class="flex items-center gap-2 text-slate-600"><input type="checkbox" id="optStars" class="form-check" checked> Partikel bintang</label>
    <label class="flex items-center gap-2 text-slate-600"><input type="checkbox" id="optImage" class="form-check" checked> Gambar hadiah</label>
</div>

<div class="mt-4 grid gap-4 text-sm sm:grid-cols-2">
    <label class="flex items-center gap-2 text-slate-600">Intensitas efek <input type="range" id="optIntensity" min="0.3" max="1.5" step="0.1" value="1" class="min-w-0 flex-1 accent-primary"></label>
    <label class="flex items-center gap-2 text-slate-600">Volume suara <input type="range" id="optVolume" min="0" max="100" step="5" value="70" class="min-w-0 flex-1 accent-primary"><span id="lblVolume" class="w-10 text-right text-slate-400"></span></label>
</div>
