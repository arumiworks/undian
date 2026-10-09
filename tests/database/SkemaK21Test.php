<?php

use App\Database\Migrations\PembersihanSkemaK21;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use Config\Database;
use Tests\Support\ButuhMysql;

/**
 * Migrasi 000013 (pembersihan skema setelah UAT): kolom `peserta.external_code`
 * dihapus setelah dibackup (K-21), FK `pemenang.dibatalkan_by → admin`
 * (SET NULL) dan `pra_pemenang.ronde_id → ronde` (CASCADE; NULL = semua ronde
 * tidak boleh tercipta dari ronde yang dihapus).
 *
 * @internal
 */
final class SkemaK21Test extends CIUnitTestCase
{
    use ButuhMysql;
    use DatabaseTestTrait;

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';
    private int $admin;
    private int $acara;
    private int $hadiah;
    private int $ronde;

    /**
     * @var list<string>
     */
    private array $backupAwal = [];

    protected function setUp(): void
    {
        $this->butuhMysql();

        parent::setUp();

        $this->backupAwal = glob(WRITEPATH . 'backups/k21-external-code-*.json') ?: [];

        $this->db->table('admin')->insert(['username' => 'admin', 'password_hash' => 'x']);
        $this->admin = (int) $this->db->insertID();
        $this->acara = (int) $this->db->table('acara')->select('id')->get()->getRow()->id;
        $this->db->table('hadiah')->insert(['acara_id' => $this->acara, 'nama' => 'TV', 'jumlah_default' => 5]);
        $this->hadiah = (int) $this->db->insertID();
        $this->db->table('ronde')->insert(['acara_id' => $this->acara, 'nama' => 'Sesi 1', 'status' => 'open']);
        $this->ronde = (int) $this->db->insertID();
    }

    protected function tearDown(): void
    {
        foreach (array_diff(glob(WRITEPATH . 'backups/k21-external-code-*.json') ?: [], $this->backupAwal) as $berkas) {
            @unlink($berkas);
        }

        parent::tearDown();
    }

    private function migrasi(): PembersihanSkemaK21
    {
        return new PembersihanSkemaK21(Database::forge($this->DBGroup));
    }

    private function aturanHapus(string $fk): ?string
    {
        $row = $this->db->query(
            'SELECT delete_rule AS r FROM information_schema.referential_constraints WHERE constraint_schema = DATABASE() AND constraint_name = ?',
            [$fk],
        )->getRow();

        return $row?->r;
    }

    private function peserta(string $nama): int
    {
        $this->db->table('peserta')->insert(['acara_id' => $this->acara, 'nama' => $nama, 'aktif' => 1]);

        return (int) $this->db->insertID();
    }

    public function testSkemaInstalBaru(): void
    {
        $this->assertFalse($this->db->fieldExists('external_code', 'peserta'));
        $this->assertSame('SET NULL', $this->aturanHapus(PembersihanSkemaK21::FK_BATAL));
        $this->assertSame('CASCADE', $this->aturanHapus(PembersihanSkemaK21::FK_PRA));

        // idempoten
        $this->migrasi()->up();
        $this->migrasi()->up();
        $this->assertSame('CASCADE', $this->aturanHapus(PembersihanSkemaK21::FK_PRA));
    }

    public function testUpgradeMembackupMembersihkanDanMenambahFk(): void
    {
        // Kembalikan ke bentuk sebelum 000013 lalu isi data "kotor"
        $this->migrasi()->down();
        $this->db->resetDataCache();
        $this->assertTrue($this->db->fieldExists('external_code', 'peserta'));
        $this->assertNull($this->aturanHapus(PembersihanSkemaK21::FK_PRA));

        $a = $this->peserta('Andi');
        $b = $this->peserta('Budi');
        $this->db->table('peserta')->where('id', $a)->update(['external_code' => 'EXT-A']);
        $this->db->table('peserta')->where('id', $b)->update(['external_code' => '']);

        // Pemenang batal oleh admin yang sudah tidak ada
        $this->db->table('pemenang')->insert([
            'acara_id'      => $this->acara, 'peserta_id' => $a, 'hadiah_id' => $this->hadiah, 'ronde_id' => $this->ronde,
            'display_token' => 'T-1', 'dibatalkan' => 1, 'dibatalkan_by' => 99999,
        ]);
        $pemenang = (int) $this->db->insertID();

        // Pra-pemenang: ronde sah, ronde NULL (semua ronde), ronde yatim
        $this->db->table('ronde')->insert(['acara_id' => $this->acara, 'nama' => 'Dihapus']);
        $rondeHilang = (int) $this->db->insertID();
        $this->db->table('ronde')->where('id', $rondeHilang)->delete();

        foreach ([[$a, $this->ronde], [$b, null], [$b, $rondeHilang]] as [$peserta, $ronde]) {
            $this->db->table('pra_pemenang')->insert(['acara_id' => $this->acara, 'peserta_id' => $peserta, 'hadiah_id' => $this->hadiah, 'ronde_id' => $ronde]);
        }

        $this->migrasi()->up();
        $this->migrasi()->up(); // idempoten
        $this->db->resetDataCache();

        // 1. kolom dihapus, nilai lama tersimpan di backup (yang kosong tidak)
        $this->assertFalse($this->db->fieldExists('external_code', 'peserta'));
        $backup = array_values(array_diff(glob(WRITEPATH . 'backups/k21-external-code-*.json') ?: [], $this->backupAwal));
        $this->assertCount(1, $backup, 'satu berkas backup (jalan kedua tidak membuat lagi)');
        $isi = json_decode((string) file_get_contents($backup[0]), true)['data'];
        $this->assertSame(['EXT-A'], array_column($isi['peserta_external_code'], 'external_code'));
        $this->assertSame([$rondeHilang], array_map('intval', array_column($isi['pra_pemenang_tanpa_ronde'], 'ronde_id')));

        // 2. dibatalkan_by yatim → NULL, FK SET NULL
        $this->assertNull($this->db->table('pemenang')->where('id', $pemenang)->get()->getRow()->dibatalkan_by);
        $this->assertSame('SET NULL', $this->aturanHapus(PembersihanSkemaK21::FK_BATAL));

        // 3. pra-pemenang yatim dihapus, NULL (semua ronde) & ronde sah tetap
        $sisa = $this->db->table('pra_pemenang')->orderBy('id')->get()->getResultArray();
        $this->assertSame([$this->ronde, null], array_map(static fn ($r) => $r === null ? null : (int) $r, array_column($sisa, 'ronde_id')));
        $this->assertSame('CASCADE', $this->aturanHapus(PembersihanSkemaK21::FK_PRA));

        // down() lalu up() lagi tetap jalan
        $this->migrasi()->down();
        $this->migrasi()->up();
        $this->db->resetDataCache();
        $this->assertFalse($this->db->fieldExists('external_code', 'peserta'));
    }

    public function testHapusRondeMenghapusPraPemenangnyaDanHapusAdminMengosongkanDibatalkanBy(): void
    {
        $a = $this->peserta('Andi');
        $b = $this->peserta('Budi');
        $this->db->table('pra_pemenang')->insert(['acara_id' => $this->acara, 'peserta_id' => $a, 'hadiah_id' => $this->hadiah, 'ronde_id' => $this->ronde]);
        $this->db->table('pra_pemenang')->insert(['acara_id' => $this->acara, 'peserta_id' => $b, 'hadiah_id' => $this->hadiah, 'ronde_id' => null]);

        $this->db->table('admin')->insert(['username' => 'operator', 'password_hash' => 'x']);
        $operator = (int) $this->db->insertID();
        $this->db->table('pemenang')->insert([
            'acara_id'      => $this->acara, 'peserta_id' => $a, 'hadiah_id' => $this->hadiah, 'ronde_id' => null,
            'display_token' => 'T-2', 'dibatalkan' => 1, 'dibatalkan_by' => $operator,
        ]);
        $pemenang = (int) $this->db->insertID();

        $this->db->table('ronde')->where('id', $this->ronde)->delete();
        $this->assertSame(
            [null],
            array_column($this->db->table('pra_pemenang')->get()->getResultArray(), 'ronde_id'),
            'pra-pemenang ronde terhapus ikut hilang, yang berlaku semua ronde tetap — tidak berubah menjadi "semua ronde"',
        );

        $this->db->table('admin')->where('id', $operator)->delete();
        $this->assertNull($this->db->table('pemenang')->where('id', $pemenang)->get()->getRow()->dibatalkan_by);

        // Hapus acara tetap jalan (CASCADE berantai acara → ronde/pra-pemenang/pemenang)
        $this->db->table('acara')->where('id', $this->acara)->delete();
        $this->assertSame(0, $this->db->table('pra_pemenang')->countAllResults());
    }
}
