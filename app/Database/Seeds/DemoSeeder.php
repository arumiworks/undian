<?php

namespace App\Database\Seeds;

use CodeIgniter\Database\Seeder;

/**
 * Data contoh untuk mencoba aplikasi: 250 peserta, 4 hadiah, 2 ronde
 * di acara pertama. Jalankan: php spark db:seed DemoSeeder
 */
class DemoSeeder extends Seeder
{
    private const NAMA_DEPAN    = ['Budi', 'Siti', 'Agus', 'Dewi', 'Rina', 'Joko', 'Ani', 'Eko', 'Putri', 'Rudi', 'Wati', 'Hendra', 'Lestari', 'Bayu', 'Maya', 'Fajar', 'Indah', 'Yoga', 'Sari', 'Dimas'];
    private const NAMA_BELAKANG = ['Santoso', 'Wijaya', 'Pratama', 'Lestari', 'Saputra', 'Hidayat', 'Kusuma', 'Nugroho', 'Purnama', 'Setiawan', 'Rahayu', 'Gunawan', 'Halim', 'Siregar', 'Utami'];
    private const KOTA          = ['Semarang', 'Solo', 'Kudus', 'Pati', 'Salatiga', 'Kendal', 'Demak', 'Jepara'];

    public function run(): void
    {
        $acara = $this->db->table('acara')->orderBy('id')->get(1)->getRowArray();
        if (! $acara) {
            echo "Belum ada acara. Jalankan migrasi dulu.\n";

            return;
        }
        $acaraId = (int) $acara['id'];

        $this->db->table('acara')->where('id', $acaraId)->update([
            'kota'   => $acara['kota'] ?: 'Semarang',
            'tempat' => $acara['tempat'] ?: 'Gedung Serbaguna',
        ]);

        $peserta = [];
        $used    = [];
        for ($i = 1; $i <= 250; $i++) {
            do {
                $kupon = 'DMO-' . str_pad((string) random_int(1, 99999), 5, '0', STR_PAD_LEFT);
            } while (isset($used[$kupon]));
            $used[$kupon] = true;

            $peserta[] = [
                'acara_id'      => $acaraId,
                'nama'          => self::NAMA_DEPAN[array_rand(self::NAMA_DEPAN)] . ' ' . self::NAMA_BELAKANG[array_rand(self::NAMA_BELAKANG)],
                'kontak'        => '08' . random_int(1000000000, 9999999999),
                'external_code' => strtoupper(bin2hex(random_bytes(4))),
                'kupon_undian'  => $kupon,
                'meta'          => json_encode(['kota' => self::KOTA[array_rand(self::KOTA)]]),
                'aktif'         => 1,
            ];
        }
        $this->db->table('peserta')->insertBatch($peserta, null, 100);

        $this->db->table('hadiah')->insertBatch([
            ['acara_id' => $acaraId, 'nama' => 'Voucher Belanja 500rb', 'jumlah_default' => 12, 'urutan_display' => 1, 'bolehMenangLebihDariSatu' => 0, 'bolehMenangLagiSamaPrize' => 0],
            ['acara_id' => $acaraId, 'nama' => 'Smartphone',            'jumlah_default' => 6,  'urutan_display' => 2, 'bolehMenangLebihDariSatu' => 0, 'bolehMenangLagiSamaPrize' => 0],
            ['acara_id' => $acaraId, 'nama' => 'Smart TV 50"',          'jumlah_default' => 3,  'urutan_display' => 3, 'bolehMenangLebihDariSatu' => 0, 'bolehMenangLagiSamaPrize' => 0],
            ['acara_id' => $acaraId, 'nama' => 'Sepeda Motor',          'jumlah_default' => 1,  'urutan_display' => 4, 'bolehMenangLebihDariSatu' => 0, 'bolehMenangLagiSamaPrize' => 0],
        ]);

        $this->db->table('ronde')->insertBatch([
            ['acara_id' => $acaraId, 'nama' => 'Sesi Pagi',  'urutan' => 1, 'status' => 'open'],
            ['acara_id' => $acaraId, 'nama' => 'Sesi Malam', 'urutan' => 2, 'status' => 'open'],
        ]);

        echo "Data contoh ditambahkan ke acara #{$acaraId} ({$acara['nama']}).\n";
    }
}
