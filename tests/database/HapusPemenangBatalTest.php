<?php

use CodeIgniter\Config\Services;
use CodeIgniter\Exceptions\PageNotFoundException;
use CodeIgniter\Security\Exceptions\SecurityException;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;
use Tests\Support\ButuhMysql;

/**
 * Batch R, R-01: pemenang yang dibatalkan bisa dihapus permanen (satuan,
 * massal, semua) — pemenang aktif ditolak, isolasi acara, salinan baris di
 * audit_log (K-20), kuota/eligibility tidak berubah. Butuh MySQL/MariaDB.
 *
 * @internal
 */
final class HapusPemenangBatalTest extends CIUnitTestCase
{
    use ButuhMysql;
    use DatabaseTestTrait;
    use FeatureTestTrait;

    private const TOKEN = '0123456789abcdef0123456789abcdef';

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';
    private int $acara;
    private int $acaraLain;
    private int $tv;
    private int $kulkas;
    private int $ronde;
    private int $hadiahLain;

    protected function setUp(): void
    {
        $this->butuhMysql();

        parent::setUp();

        Services::resetSingle('security');

        $this->db->table('admin')->insert(['username' => 'admin', 'password_hash' => 'x']);
        $this->acara = (int) $this->db->table('acara')->select('id')->get()->getRow()->id;
        $this->db->table('acara')->insert(['nama' => 'Acara Lain', 'layar_rasio' => '16:9', 'layar_rasio_w' => 16, 'layar_rasio_h' => 9]);
        $this->acaraLain = (int) $this->db->insertID();

        $this->db->table('hadiah')->insert(['acara_id' => $this->acara, 'nama' => 'TV', 'jumlah_default' => 2]);
        $this->tv = (int) $this->db->insertID();
        $this->db->table('hadiah')->insert(['acara_id' => $this->acara, 'nama' => 'Kulkas', 'jumlah_default' => 2]);
        $this->kulkas = (int) $this->db->insertID();
        $this->db->table('hadiah')->insert(['acara_id' => $this->acaraLain, 'nama' => 'Sepeda', 'jumlah_default' => 2]);
        $this->hadiahLain = (int) $this->db->insertID();
        $this->db->table('ronde')->insert(['acara_id' => $this->acara, 'nama' => 'Sesi 1', 'urutan' => 1]);
        $this->ronde = (int) $this->db->insertID();

        session()->set('acara_id', $this->acara);
    }

    protected function tearDown(): void
    {
        parent::tearDown();
        session()->remove('acara_id');
    }

    private function menang(string $nama, int $hadiah, bool $batal, ?int $acara = null, ?int $ronde = null): int
    {
        $acara ??= $this->acara;
        $this->db->table('peserta')->insert(['acara_id' => $acara, 'nama' => $nama, 'kupon_undian' => 'K-' . $nama, 'aktif' => 1]);
        $this->db->table('pemenang')->insert([
            'acara_id'      => $acara, 'peserta_id' => (int) $this->db->insertID(), 'hadiah_id' => $hadiah, 'ronde_id' => $ronde,
            'display_token' => 'TOK-' . $nama, 'dibatalkan' => $batal ? 1 : 0,
            'alasan_batal'  => $batal ? 'Tidak hadir' : null, 'dibatalkan_at' => $batal ? '2026-10-08 10:00:00' : null,
        ]);

        return (int) $this->db->insertID();
    }

    /**
     * Sesi admin + token CSRF tetap (GET halaman tidak mengganti hash).
     *
     * @return array<string, mixed>
     */
    private function sesi(): array
    {
        return ['isLoggedIn' => true, 'admin_id' => 1, 'last_activity' => time(), 'acara_id' => $this->acara, 'csrf_test_name' => self::TOKEN];
    }

    /**
     * @return array<string, mixed>
     */
    private function kirim(string $uri, array $data = []): array
    {
        $result = $this->withSession($this->sesi())
            ->withHeaders(['X-CSRF-TOKEN' => self::TOKEN])
            ->post($uri, $data);

        return json_decode($result->getJSON(), true);
    }

    private function ada(int $id): bool
    {
        return $this->db->table('pemenang')->where('id', $id)->countAllResults() > 0;
    }

    /**
     * @return list<array<string, mixed>> detail audit (decoded) untuk aksi ini
     */
    private function audit(string $aksi): array
    {
        $rows = $this->db->table('audit_log')->where('aksi', $aksi)->orderBy('id')->get()->getResultArray();

        return array_map(static fn (array $r): array => json_decode($r['detail'], true), $rows);
    }

    public function testHapusSatuanHanyaUntukYangDibatalkan(): void
    {
        $aktif = $this->menang('Aktifa', $this->tv, false);
        $batal = $this->menang('Batalia', $this->tv, true, null, $this->ronde);

        $json = $this->kirim("pemenang/hapus/{$aktif}");
        $this->assertFalse($json['success']);
        $this->assertStringContainsString('Batalkan dulu', $json['message']);
        $this->assertTrue($this->ada($aktif));

        $json = $this->kirim("pemenang/hapus/{$batal}");
        $this->assertTrue($json['success'], $json['message']);
        $this->assertFalse($this->ada($batal));

        $audit = $this->audit('HAPUS_PEMENANG_BATAL');
        $this->assertCount(1, $audit);
        $this->assertSame($batal, $audit[0]['pemenang_id']);
        $this->assertSame('Batalia', $audit[0]['peserta']);
        $this->assertSame('K-Batalia', $audit[0]['kupon']);
        $this->assertSame('TV', $audit[0]['hadiah']);
        $this->assertSame('Sesi 1', $audit[0]['ronde']);
        $this->assertSame('Tidak hadir', $audit[0]['alasan']);
        // Salinan lengkap baris pemenang
        $this->assertSame('TOK-Batalia', $audit[0]['salinan']['display_token']);
        $this->assertSame((string) $this->tv, (string) $audit[0]['salinan']['hadiah_id']);
        $this->assertSame('1', (string) $audit[0]['salinan']['dibatalkan']);
        $this->assertArrayNotHasKey('peserta_nama', $audit[0]['salinan']);

        // Sudah terhapus / tidak ada → ditolak
        $this->assertFalse($this->kirim("pemenang/hapus/{$batal}")['success']);
        $this->assertFalse($this->kirim('pemenang/hapus/99999')['success']);
    }

    public function testHapusMelaluiGetDitolak(): void
    {
        $batal = $this->menang('Batalia', $this->tv, true);

        try {
            $this->withSession($this->sesi())
                ->get("pemenang/hapus/{$batal}");
            $this->fail('route GET pemenang/hapus tidak boleh ada');
        } catch (PageNotFoundException) {
            $this->assertTrue($this->ada($batal));
        }
    }

    public function testHapusTanpaTokenCsrfDitolak(): void
    {
        $batal = $this->menang('Batalia', $this->tv, true);

        try {
            $this->withSession($this->sesi())->post("pemenang/hapus/{$batal}");
            $this->fail('POST tanpa token CSRF harus ditolak');
        } catch (SecurityException) {
            $this->assertTrue($this->ada($batal));
        }
    }

    public function testHapusPemenangAcaraLainDitolak(): void
    {
        $lain = $this->menang('Lainia', $this->hadiahLain, true, $this->acaraLain);

        $this->assertFalse($this->kirim("pemenang/hapus/{$lain}")['success']);
        $json = $this->kirim('pemenang/bulk-action', ['ids' => [$lain], 'action' => 'hapus']);
        $this->assertSame(["ID {$lain} tidak ditemukan"], $json['details']['messages']);
        $this->assertFalse($this->kirim('pemenang/hapus-dibatalkan')['success']);
        $this->assertTrue($this->ada($lain));
    }

    public function testHapusMassalCampuranMelewatiYangAktif(): void
    {
        $aktif  = $this->menang('Aktifa', $this->tv, false);
        $batal1 = $this->menang('Batalia', $this->tv, true);
        $batal2 = $this->menang('Batalino', $this->kulkas, true);
        $lain   = $this->menang('Lainia', $this->hadiahLain, true, $this->acaraLain);

        $json = $this->kirim('pemenang/bulk-action', ['ids' => [$aktif, $batal1, $batal2, $lain], 'action' => 'hapus']);

        $this->assertTrue($json['success']);
        $this->assertSame(2, $json['details']['success']);
        $this->assertSame([
            "ID {$aktif} masih aktif (batalkan dulu sebelum menghapus)",
            "ID {$lain} tidak ditemukan",
        ], $json['details']['messages']);
        $this->assertTrue($this->ada($aktif));
        $this->assertFalse($this->ada($batal1));
        $this->assertFalse($this->ada($batal2));
        $this->assertTrue($this->ada($lain));

        $audit = $this->audit('BULK_HAPUS_PEMENANG_BATAL');
        $this->assertSame([$batal1, $batal2], array_column($audit, 'pemenang_id'));
        $this->assertSame('Kulkas', $audit[1]['hadiah']);
        $this->assertSame('TOK-Batalino', $audit[1]['salinan']['display_token']);
    }

    public function testHapusSemuaDibatalkanPerFilterDanAcara(): void
    {
        $aktif   = $this->menang('Aktifa', $this->tv, false);
        $batalTv = $this->menang('Batalia', $this->tv, true);
        $batalKl = $this->menang('Batalino', $this->kulkas, true);
        $lain    = $this->menang('Lainia', $this->hadiahLain, true, $this->acaraLain);

        // Halaman menampilkan tombol dengan jumlah sesuai filter hadiah
        $halaman = $this->withSession($this->sesi())
            ->get('pemenang?hadiah=' . $this->kulkas);
        $halaman->assertSee('Hapus yang dibatalkan (1)');

        // Hanya hadiah Kulkas
        $json = $this->kirim('pemenang/hapus-dibatalkan', ['hadiah' => $this->kulkas]);
        $this->assertTrue($json['success'], $json['message']);
        $this->assertSame(1, $json['jumlah']);
        $this->assertFalse($this->ada($batalKl));
        $this->assertTrue($this->ada($batalTv));

        // Semua sisa di acara aktif — pemenang aktif & acara lain tidak tersentuh
        $json = $this->kirim('pemenang/hapus-dibatalkan');
        $this->assertSame(1, $json['jumlah']);
        $this->assertFalse($this->ada($batalTv));
        $this->assertTrue($this->ada($aktif));
        $this->assertTrue($this->ada($lain));

        $audit = $this->audit('BULK_HAPUS_PEMENANG_BATAL');
        $this->assertSame([$batalKl, $batalTv], array_column($audit, 'pemenang_id'));
        $this->assertSame('semua_dibatalkan', $audit[0]['lingkup']);
        $this->assertSame($this->kulkas, $audit[0]['hadiah_id']);
        $this->assertArrayNotHasKey('hadiah_id', $audit[1]);

        // Tidak ada lagi yang bisa dihapus
        $this->assertFalse($this->kirim('pemenang/hapus-dibatalkan')['success']);
        $this->withSession($this->sesi())
            ->get('pemenang')->assertDontSee('Hapus yang dibatalkan');
    }

    public function testKuotaDanEligibilityTidakBerubah(): void
    {
        $undian = service('undian');
        $aktif  = $this->menang('Aktifa', $this->tv, false);
        $batal  = $this->menang('Batalia', $this->tv, true);
        $hadiah = $undian->hadiah($this->tv, $this->acara);

        $kuota    = (int) $hadiah['sisa_kuota'];
        $eligible = $undian->countEligible($hadiah);
        $this->assertSame(1, $kuota, 'kuota 2 − 1 pemenang aktif');

        $this->assertTrue($this->kirim("pemenang/hapus/{$batal}")['success']);

        $hadiah = $undian->hadiah($this->tv, $this->acara);
        $this->assertSame($kuota, (int) $hadiah['sisa_kuota']);
        $this->assertSame($eligible, $undian->countEligible($hadiah));
        $this->assertTrue($this->ada($aktif));
    }
}
