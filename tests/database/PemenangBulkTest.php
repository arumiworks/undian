<?php

use App\Models\PesertaModel;
use CodeIgniter\Config\Services;
use CodeIgniter\Events\Events;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;
use Tests\Support\ButuhMysql;

/**
 * Tahap 7: `Pemenang::bulkAction` tanpa N+1 (O-02) dan model bersama lewat
 * `model()` (O-01). Butuh MySQL/MariaDB — lihat UndianServiceTest.
 *
 * @internal
 */
final class PemenangBulkTest extends CIUnitTestCase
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
    private int $hadiah;

    protected function setUp(): void
    {
        $this->butuhMysql();

        parent::setUp();

        // Service security bersama menyimpan hash CSRF saat dibuat — test lain
        // (mis. login di AlurAdminTest) bisa meninggalkan hash berbeda.
        Services::resetSingle('security');

        $this->db->table('admin')->insert(['username' => 'admin', 'password_hash' => 'x']);
        $this->acara = (int) $this->db->table('acara')->select('id')->get()->getRow()->id;
        $this->db->table('acara')->insert(['nama' => 'Acara Lain', 'layar_rasio' => '16:9', 'layar_rasio_w' => 16, 'layar_rasio_h' => 9]);
        $this->acaraLain = (int) $this->db->insertID();
        $this->db->table('hadiah')->insert(['acara_id' => $this->acara, 'nama' => 'TV', 'jumlah_default' => 10]);
        $this->hadiah = (int) $this->db->insertID();

        session()->set('acara_id', $this->acara);
    }

    protected function tearDown(): void
    {
        parent::tearDown();
        session()->remove('acara_id');
    }

    /**
     * @return list<int> id pemenang
     */
    private function pemenang(int $jumlah, ?int $acara = null): array
    {
        $acara ??= $this->acara;
        $ids = [];

        for ($i = 1; $i <= $jumlah; $i++) {
            $this->db->table('peserta')->insert(['acara_id' => $acara, 'nama' => "Peserta {$acara}-{$i}", 'aktif' => 1]);
            $this->db->table('pemenang')->insert([
                'acara_id'      => $acara, 'peserta_id' => (int) $this->db->insertID(), 'hadiah_id' => $this->hadiah,
                'display_token' => bin2hex(random_bytes(4)), 'dibatalkan' => 0,
            ]);
            $ids[] = (int) $this->db->insertID();
        }

        return $ids;
    }

    /**
     * @return array{0: array<string, mixed>, 1: int} JSON & jumlah query pemenang/audit_log
     */
    private function bulk(array $ids, string $action): array
    {
        $jumlah = 0;
        $hitung = static function ($query) use (&$jumlah): void {
            if (preg_match('/`(pemenang|audit_log)`/', (string) $query)) {
                $jumlah++;
            }
        };
        Events::on('DBQuery', $hitung);

        try {
            $result = $this->withSession(['isLoggedIn' => true, 'admin_id' => 1, 'last_activity' => time(), 'acara_id' => $this->acara, 'csrf_test_name' => self::TOKEN])
                ->withHeaders(['X-CSRF-TOKEN' => self::TOKEN])
                ->post('pemenang/bulk-action', ['ids' => $ids, 'action' => $action]);
        } finally {
            Events::removeListener('DBQuery', $hitung);
        }

        return [json_decode($result->getJSON(), true), $jumlah];
    }

    public function testBatalkanMassalJumlahQueryTetap(): void
    {
        [$dua, $queryDua]   = $this->bulk($this->pemenang(2), 'batalkan');
        [$lima, $queryLima] = $this->bulk($this->pemenang(5), 'batalkan');

        $this->assertSame('2 data berhasil diproses, 0 gagal', $dua['message']);
        $this->assertSame('5 data berhasil diproses, 0 gagal', $lima['message']);
        $this->assertSame($queryDua, $queryLima, 'jumlah query tidak boleh naik mengikuti jumlah id');
        $this->assertLessThanOrEqual(3, $queryLima);

        $row = $this->db->table('pemenang')->get()->getFirstRow('array');
        $this->assertSame('1', (string) $row['dibatalkan']);
        $this->assertSame('Pembatalan massal', $row['alasan_batal']);
        $this->assertSame('1', (string) $row['dibatalkan_by']);
        $this->assertNotNull($row['dibatalkan_at']);

        $audit = $this->db->table('audit_log')->where('aksi', 'BULK_BATALKAN_PEMENANG')->orderBy('id')->get()->getResultArray();
        $this->assertCount(7, $audit);
        $this->assertSame('Peserta ' . $this->acara . '-1', json_decode($audit[0]['detail'], true)['peserta']);
    }

    public function testBatalkanMelewatiYangSudahBatalTakAdaDanAcaraLain(): void
    {
        $ids  = $this->pemenang(2);
        $lain = $this->pemenang(1, $this->acaraLain);
        $this->db->table('pemenang')->where('id', $ids[0])->update(['dibatalkan' => 1]);

        [$json] = $this->bulk([...$ids, $lain[0], 99999], 'batalkan');

        $this->assertTrue($json['success']);
        $this->assertSame(1, $json['details']['success']);
        $this->assertSame(3, $json['details']['failed']);
        $this->assertSame([
            "ID {$ids[0]} sudah dibatalkan",
            "ID {$lain[0]} tidak ditemukan",
            'ID 99999 tidak ditemukan',
        ], $json['details']['messages']);
        $this->assertSame('0', (string) $this->db->table('pemenang')->where('id', $lain[0])->get()->getRow()->dibatalkan);
    }

    public function testVerifikasiMassalDanAksiTakDikenal(): void
    {
        $ids = $this->pemenang(3);

        [$json] = $this->bulk($ids, 'verifikasi');
        $this->assertSame('3 data berhasil diproses, 0 gagal', $json['message']);
        $this->assertSame(0, $this->db->table('pemenang')->where('verified_at', null)->countAllResults());
        $this->assertSame(3, $this->db->table('audit_log')->where('aksi', 'BULK_VERIFIKASI_PEMENANG')->countAllResults());

        [$json] = $this->bulk($ids, 'lenyapkan');
        $this->assertFalse($json['success']);
        $this->assertSame('Aksi tidak dikenal', $json['message']);
    }

    public function testSemuaAcaraHanyaUntukSatuQueryPadaModelBersama(): void
    {
        $this->pemenang(2);
        $this->pemenang(3, $this->acaraLain);

        $model = model(PesertaModel::class);
        $this->assertSame($model, model(PesertaModel::class), 'model() membagikan instance');

        $this->assertCount(5, $model->semuaAcara()->findAll());
        // Query berikutnya pada instance yang sama kembali dibatasi acara aktif
        $this->assertCount(2, model(PesertaModel::class)->findAll());
        $this->assertSame(5, $model->semuaAcara()->countAll());
        $this->assertSame(2, $model->countAll());
    }
}
