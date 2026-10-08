<?php
/**
 * Footer panel admin (dipanggil di akhir setiap halaman admin).
 *
 * Navigasi mobile kini ada di navbar/navbar.php (menu geser gaya Midone),
 * jadi partial ini hanya berisi footer ringkas. Nama file dipertahankan
 * agar halaman lama yang memanggil view('navbar/mobile') tetap jalan.
 */
?>
<footer class="mx-auto mt-10 max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
    <div class="flex flex-col items-center justify-between gap-2 border-t border-slate-200 pt-6 text-sm text-slate-500 sm:flex-row">
        <p>&copy; <?= date('Y') ?> Sistem Undian · ArumiForge</p>
        <p class="flex items-center gap-4">
            <a href="<?= base_url('undian') ?>" class="hover:text-primary"><i class="fas fa-play mr-1"></i>Persiapan undian</a>
            <a href="<?= base_url('acara') ?>" class="hover:text-primary"><i class="fas fa-display mr-1"></i>Acara &amp; layar</a>
        </p>
    </div>
</footer>
