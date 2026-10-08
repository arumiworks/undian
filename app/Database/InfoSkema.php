<?php

namespace App\Database;

/**
 * Cek struktur tabel lewat information_schema untuk migrasi idempoten
 * (jalan di MySQL 8.4 dan MariaDB 10.11). Dipakai migrasi 000005 dst.;
 * migrasi lama menyimpan salinan metodenya sendiri.
 *
 * Kelas pemakai harus punya properti `$db` (BaseConnection), seperti `Migration`.
 */
trait InfoSkema
{
    protected function indexExists(string $table, string $index): bool
    {
        return $this->db->query(
            'SELECT 1 FROM information_schema.statistics WHERE table_schema = DATABASE() AND table_name = ? AND index_name = ? LIMIT 1',
            [$this->db->prefixTable($table), $index],
        )->getRow() !== null;
    }

    protected function foreignKeyExists(string $table, string $name): bool
    {
        return $this->db->query(
            "SELECT 1 FROM information_schema.table_constraints WHERE table_schema = DATABASE() AND table_name = ? AND constraint_name = ? AND constraint_type = 'FOREIGN KEY' LIMIT 1",
            [$this->db->prefixTable($table), $name],
        )->getRow() !== null;
    }

    /**
     * Tipe data kolom (`int`, `varchar`, …) atau null bila kolom tidak ada.
     */
    protected function tipeKolom(string $table, string $column): ?string
    {
        $row = $this->db->query(
            'SELECT data_type AS tipe FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ? LIMIT 1',
            [$this->db->prefixTable($table), $column],
        )->getRow();

        return $row === null ? null : strtolower((string) $row->tipe);
    }

    /**
     * Jenis objek: `BASE TABLE`, `VIEW`, atau null bila tidak ada.
     */
    protected function jenisTabel(string $table): ?string
    {
        $row = $this->db->query(
            'SELECT table_type AS jenis FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = ? LIMIT 1',
            [$this->db->prefixTable($table)],
        )->getRow();

        return $row === null ? null : strtoupper((string) $row->jenis);
    }

    protected function tabel(string $table): string
    {
        return $this->db->escapeIdentifiers($this->db->prefixTable($table));
    }
}
