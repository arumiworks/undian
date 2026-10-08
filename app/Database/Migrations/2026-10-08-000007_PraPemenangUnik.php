<?php

namespace App\Database\Migrations;

use App\Database\InfoSkema;
use CodeIgniter\Database\Migration;

/**
 * D-05: satu peserta hanya sekali per (hadiah, ronde) di `pra_pemenang` —
 * unique `uq_pra_peserta_hadiah_ronde (peserta_id, hadiah_id, ronde_id)`.
 * Index gabungan `(hadiah_id, ronde_id)` sudah ada sejak migrasi 000003.
 *
 * Duplikat yang sudah ada dihapus lebih dulu (yang tersisa = id terkecil).
 * `ronde_id` boleh NULL (data lama; form & batch-add selalu mengisi ronde):
 * unique MySQL/MariaDB membolehkan banyak NULL, jadi duplikat ber-ronde NULL
 * dibersihkan di sini (`<=>`) dan dicegah aplikasi
 * (`PraPemenangModel::sudahAda()` memakai `IS NULL`).
 *
 * Idempoten: aman untuk instal baru maupun DB hasil upgrade.
 */
class PraPemenangUnik extends Migration
{
    use InfoSkema;

    public const INDEX = 'uq_pra_peserta_hadiah_ronde';

    public function up(): void
    {
        $this->db->resetDataCache();

        if ($this->indexExists('pra_pemenang', self::INDEX)) {
            return;
        }

        $tabel = $this->tabel('pra_pemenang');

        $this->db->query(
            "DELETE b FROM {$tabel} b JOIN {$tabel} a
               ON a.`peserta_id` = b.`peserta_id` AND a.`hadiah_id` = b.`hadiah_id`
              AND a.`ronde_id` <=> b.`ronde_id` AND a.`id` < b.`id`",
        );

        if (($hapus = $this->db->affectedRows()) > 0) {
            log_message('notice', 'D-05: {n} baris pra_pemenang kembar dihapus sebelum menambah unique index.', ['n' => $hapus]);
        }

        $this->db->query("ALTER TABLE {$tabel} ADD UNIQUE INDEX `" . self::INDEX . '` (`peserta_id`, `hadiah_id`, `ronde_id`)');

        $this->db->resetDataCache();
    }

    public function down(): void
    {
        $this->db->resetDataCache();

        if ($this->indexExists('pra_pemenang', self::INDEX)) {
            $this->db->query('ALTER TABLE ' . $this->tabel('pra_pemenang') . ' DROP INDEX `' . self::INDEX . '`');
        }
    }
}
