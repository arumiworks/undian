<?php

use App\Models\PesertaModel;
use App\Services\ImportPesertaService;
use App\Services\UploadService;
use CodeIgniter\Config\Services;
use CodeIgniter\Events\Events;
use CodeIgniter\HTTP\DownloadResponse;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use Tests\Support\ButuhMysql;

/**
 * Tahap 5: import peserta (B-21), hapus massal (B-22), export (B-23),
 * path upload relatif (B-24). Butuh MySQL/MariaDB — lihat UndianServiceTest.
 *
 * @internal
 */
final class PesertaCrudTest extends CIUnitTestCase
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
    private string $dir;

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

        session()->set('acara_id', $this->acara);
        $this->dir = sys_get_temp_dir() . '/undian_test_' . bin2hex(random_bytes(4));
        mkdir($this->dir);
    }

    protected function tearDown(): void
    {
        parent::tearDown();

        if (isset($this->dir) && is_dir($this->dir)) {
            array_map('unlink', glob($this->dir . '/*') ?: []);
            rmdir($this->dir);
        }
        session()->remove('acara_id');
    }

    /**
     * Simpan spreadsheet ke berkas tanpa ekstensi, seperti nama sementara upload PHP.
     */
    private function berkas(array $rows, string $format): string
    {
        $ss = new Spreadsheet();
        $ss->getActiveSheet()->fromArray($rows, null, 'A1', true);
        $path = $this->dir . '/php' . bin2hex(random_bytes(3));
        IOFactory::createWriter($ss, $format)->save($path);

        return $path;
    }

    private function namaPeserta(?int $acara = null): array
    {
        return array_column($this->db->table('peserta')->where('acara_id', $acara ?? $this->acara)->orderBy('id')->get()->getResultArray(), 'nama');
    }

    private function sesiAdmin(): array
    {
        return ['isLoggedIn' => true, 'admin_id' => 1, 'last_activity' => time(), 'acara_id' => $this->acara, 'csrf_test_name' => self::TOKEN];
    }

    public function testImportXlsDanXlsxDikenaliDariIsi(): void
    {
        foreach (['Xls', 'Xlsx'] as $format) {
            $hasil = (new ImportPesertaService())->import($this->berkas([
                ['Nama', 'Kontak', 'Kupon'],
                ["Budi {$format}", '0812', "KX-{$format}"],
            ], $format));

            $this->assertSame(1, $hasil['imported'], $format . ': ' . implode('; ', $hasil['errors']));
        }

        $this->assertSame(['Budi Xls', 'Budi Xlsx'], $this->namaPeserta());
    }

    public function testImportCsvTitikKomaDanValidasiBaris(): void
    {
        $this->db->table('peserta')->insert(['acara_id' => $this->acara, 'nama' => 'Lama', 'kupon_undian' => 'RCK-AAAAA', 'aktif' => 1]);
        // Kupon sama di acara lain tidak menghalangi
        $this->db->table('peserta')->insert(['acara_id' => $this->acaraLain, 'nama' => 'Lain', 'kupon_undian' => 'RCK-BBBBB', 'aktif' => 1]);

        $path = $this->dir . '/phpcsv';
        file_put_contents($path, implode("\r\n", [
            'Nama;Kontak;Kupon',
            'Andi;081234567890;',
            'Bo;;',                       // nama < 3 karakter
            'Citra;;rck-aaaaa',           // kupon sudah ada (beda huruf)
            ';;',                         // baris kosong dilewati
            'Dewi;;RCK-BBBBB',
            'Eka;;RCK-BBBBB',             // kembar di berkas yang sama
            'Fajar;;KUPON SPASI',         // karakter tidak sah
        ]) . "\r\n");

        $hasil = (new ImportPesertaService())->import($path, 1);

        $this->assertSame(2, $hasil['imported'], implode('; ', $hasil['errors']));
        $this->assertSame(4, $hasil['failed']);
        $this->assertStringStartsWith('Baris 3: Nama minimal 3', $hasil['errors'][0]);
        $this->assertStringStartsWith('Baris 4: Kupon undian', $hasil['errors'][1]);
        $this->assertStringStartsWith('Baris 7: Kupon undian', $hasil['errors'][2]);
        $this->assertStringStartsWith('Baris 8: Kupon undian hanya boleh', $hasil['errors'][3]);
        $this->assertSame(['Lama', 'Andi', 'Dewi'], $this->namaPeserta());

        $andi = $this->db->table('peserta')->where('nama', 'Andi')->get()->getRowArray();
        $this->assertSame('081234567890', $andi['kontak']);
        $this->assertMatchesRegularExpression('/^RCK-[0-9A-Z]{5}$/', $andi['kupon_undian']);
    }

    public function testImportTemplateLamaDenganKolomKodeEksternal(): void
    {
        // Susunan template/berkas lama: kolom kode eksternal di tengah → diabaikan (R-02)
        $hasil = (new ImportPesertaService())->import($this->berkas([
            ['Nama*', 'Kode Eksternal', 'Kontak (Opsional)', 'Kupon Undian (Opsional)'],
            ['Gita Lama', 'A1B2C3D4', '0811', 'KX-1'],
            ['Hadi Lama', 'E5F6A7B8', '', ''],
        ], 'Xlsx'));
        $this->assertSame(['imported' => 2, 'failed' => 0, 'errors' => []], $hasil);

        // Berkas hasil export peserta versi lama (No, ..., External Code, Status, ...)
        $hasil = (new ImportPesertaService())->import($this->berkas([
            ['No', 'Nama', 'Kontak', 'Kupon Undian', 'External Code', 'Status', 'Tanggal Dibuat'],
            [1, 'Indra Ekspor', '0822', 'KX-2', 'FFFF0000', 'Aktif', '2026-10-01 10:00:00'],
        ], 'Xlsx'));
        $this->assertSame(['imported' => 1, 'failed' => 0, 'errors' => []], $hasil);

        $rows = $this->db->table('peserta')->where('acara_id', $this->acara)->orderBy('id')->get()->getResultArray();
        $this->assertSame(['Gita Lama', 'Hadi Lama', 'Indra Ekspor'], array_column($rows, 'nama'));
        $this->assertSame(['0811', null, '0822'], array_column($rows, 'kontak'));
        $this->assertSame('KX-1', $rows[0]['kupon_undian']);
        $this->assertMatchesRegularExpression('/^RCK-[0-9A-Z]{5}$/', $rows[1]['kupon_undian']);
        $this->assertSame('KX-2', $rows[2]['kupon_undian']);
        $this->assertSame([null, null, null], array_column($rows, 'external_code'), 'kode eksternal tidak diisi');
    }

    public function testImportTanpaJudulDikenaliMemakaiUrutanLama(): void
    {
        // Judul tidak dikenali → kolom A nama, B kontak, C kupon (perilaku lama)
        $hasil = (new ImportPesertaService())->import($this->berkas([
            ['Peserta', 'HP', 'Nomor'],
            ['Joko Urut', '0833', 'KX-3'],
        ], 'Xlsx'));

        $this->assertSame(1, $hasil['imported'], implode('; ', $hasil['errors']));
        $joko = $this->db->table('peserta')->where('nama', 'Joko Urut')->get()->getRowArray();
        $this->assertSame('0833', $joko['kontak']);
        $this->assertSame('KX-3', $joko['kupon_undian']);
        $this->assertSame(
            ['nama' => 1, 'kontak' => 3, 'kupon_undian' => null],
            ImportPesertaService::petaKolom(['Kode External', 'Nama Peserta', 'Status', 'No. HP']),
        );
    }

    public function testImport5000BarisDenganInsertBatch(): void
    {
        $this->db->table('peserta')->insert(['acara_id' => $this->acara, 'nama' => 'Lama', 'kupon_undian' => 'RCK-AAAAA', 'aktif' => 1]);

        $baris = ['Nama,Kontak,Kupon'];

        for ($i = 1; $i <= 5000; $i++) {
            // Separuh kupon diisi, separuh dibuat otomatis
            $baris[] = "Peserta {$i},08{$i}," . ($i % 2 === 0 ? "K-{$i}" : '');
        }
        $path = $this->dir . '/phpbesar';
        file_put_contents($path, implode("\n", $baris) . "\n");

        $insert = 0;
        $hitung = static function ($query) use (&$insert): void {
            if (str_starts_with(ltrim((string) $query), 'INSERT')) {
                $insert++;
            }
        };
        Events::on('DBQuery', $hitung);

        $mulai  = microtime(true);
        $hasil  = (new ImportPesertaService())->import($path, 1);
        $durasi = microtime(true) - $mulai;
        Events::removeListener('DBQuery', $hitung);

        $this->assertSame(['imported' => 5000, 'failed' => 0, 'errors' => []], $hasil);
        $this->assertLessThan(10, $durasi, 'Kriteria Tahap 7: import 5.000 baris < 10 detik');
        $this->assertSame(10, $insert, '5.000 baris = 10 query INSERT @500');

        $rows = $this->db->table('peserta')->where('acara_id', $this->acara)->orderBy('id')->get()->getResultArray();
        $this->assertCount(5001, $rows);
        $this->assertCount(5001, array_unique(array_map('strtoupper', array_column($rows, 'kupon_undian'))));

        $baru = $rows[1];
        $this->assertSame('Peserta 1', $baru['nama']);
        $this->assertMatchesRegularExpression('/^RCK-[0-9A-Z]{5}$/', $baru['kupon_undian']);
        $this->assertNull($baru['external_code'], 'kode eksternal tidak lagi dibuat (R-02)');
        $this->assertNotNull($baru['created_at']);
        $this->assertSame('K-2', $rows[2]['kupon_undian']);
    }

    public function testGalatDatabaseMembatalkanSeluruhImport(): void
    {
        // Batch pertama tersimpan, batch berikutnya gagal → semua harus dibatalkan
        $model = new class () extends PesertaModel {
            public function insertBatch(?array $set = null, ?bool $escape = null, int $batchSize = 100, bool $testing = false)
            {
                parent::insertBatch(array_slice($set, 0, 1), $escape, $batchSize, $testing);

                return false;
            }
        };

        $path = $this->dir . '/phpgagal';
        file_put_contents($path, "Nama,Kontak,Kupon\nAndi,,\nBudi,,\nX,,\n");

        $hasil = (new ImportPesertaService($model))->import($path);

        $this->assertSame(0, $hasil['imported']);
        $this->assertSame(3, $hasil['failed']);
        $this->assertStringContainsString('tidak ada peserta yang diimpor', end($hasil['errors']));
        $this->assertSame([], $this->namaPeserta());
    }

    public function testInsertTunggalMembuatKuponOtomatis(): void
    {
        $model = model(PesertaModel::class);
        $model->insert(['nama' => 'Tanpa Kupon']);

        $peserta = $this->db->table('peserta')->where('nama', 'Tanpa Kupon')->get()->getRowArray();
        $this->assertSame($this->acara, (int) $peserta['acara_id']);
        $this->assertMatchesRegularExpression('/^RCK-[0-9A-Z]{5}$/', $peserta['kupon_undian']);
    }

    public function testBerkasBukanSpreadsheetDitolak(): void
    {
        $path = $this->dir . '/phpbin';
        file_put_contents($path, "\x00\x01\x02\x03" . random_bytes(64));

        $this->expectException(Throwable::class);
        (new ImportPesertaService())->baca($path);
    }

    public function testTemplateImportBisaLangsungDiimportTanpaBarisCatatan(): void
    {
        $result = $this->withSession($this->sesiAdmin())->get('peserta/export-template');

        $response = $result->response();
        $this->assertInstanceOf(DownloadResponse::class, $response);
        $response->buildHeaders(); // header unduhan baru disusun saat send()
        $this->assertStringContainsString('spreadsheetml', $response->getHeaderLine('Content-Type'));
        $this->assertStringContainsString('template_import_peserta.xlsx', $response->getHeaderLine('Content-Disposition'));

        $path = $this->dir . '/phptemplate';
        file_put_contents($path, $this->isiUnduhan($response));

        $hasil = (new ImportPesertaService())->import($path);

        $this->assertSame(['imported' => 2, 'failed' => 0, 'errors' => []], $hasil);
        $this->assertSame(['John Doe', 'Jane Smith'], $this->namaPeserta());
        $this->assertSame('081234567890', $this->db->table('peserta')->where('nama', 'John Doe')->get()->getRow()->kontak);
    }

    public function testExportPesertaLewatResponse(): void
    {
        $this->db->table('peserta')->insert(['acara_id' => $this->acara, 'nama' => 'Andi', 'aktif' => 1]);
        $this->db->table('peserta')->insert(['acara_id' => $this->acaraLain, 'nama' => 'Orang Lain', 'aktif' => 1]);

        $result   = $this->withSession($this->sesiAdmin())->get('peserta/export');
        $response = $result->response();

        $this->assertInstanceOf(DownloadResponse::class, $response);
        // Filter after (secureheaders) tetap berjalan — dulu dilewati oleh exit
        $this->assertSame('nosniff', $response->getHeaderLine('X-Content-Type-Options'));

        $path = $this->dir . '/phpexport';
        file_put_contents($path, $this->isiUnduhan($response));
        $rows = (new ImportPesertaService())->baca($path);

        $this->assertCount(2, $rows);
        $this->assertSame('Andi', $rows[1][1]);
        $this->assertSame(['No', 'Nama', 'Kontak', 'Kupon Undian', 'Status', 'Tanggal Dibuat'], $rows[0], 'tanpa kolom kode eksternal (R-02)');

        // Hasil export bisa diimpor ulang (kolom dikenali dari judul)
        $this->db->table('peserta')->where('acara_id', $this->acara)->delete();
        $this->assertSame(1, (new ImportPesertaService())->import($path)['imported']);
        $this->assertSame(['Andi'], $this->namaPeserta());
    }

    public function testPencarianPesertaTidakMemakaiKodeEksternal(): void
    {
        $this->db->table('peserta')->insert(['acara_id' => $this->acara, 'nama' => 'Kiki Kode', 'kupon_undian' => 'KX-9', 'external_code' => 'ZZTOP123', 'aktif' => 1]);

        $this->withSession($this->sesiAdmin())->get('peserta?search=ZZTOP123')->assertDontSee('Kiki Kode');

        $halaman = $this->withSession($this->sesiAdmin())->get('peserta?search=KX-9');
        $halaman->assertSee('Kiki Kode');
        $halaman->assertDontSee('External Code');
        $halaman->assertDontSee('ZZTOP123');
    }

    public function testBulkDeleteMelewatiPemenangHapusAvatarDanCatatAudit(): void
    {
        $avatarDir = FCPATH . 'uploads/avatars';
        if (! is_dir($avatarDir)) {
            mkdir($avatarDir, 0755, true);
        }
        $avatar = 'uploads/avatars/test_' . bin2hex(random_bytes(4)) . '.png';
        file_put_contents(FCPATH . $avatar, 'x');

        $ids = [];

        foreach (['Menang', 'Biasa', 'Beravatar'] as $nama) {
            $this->db->table('peserta')->insert([
                'acara_id'   => $this->acara, 'nama' => $nama, 'aktif' => 1,
                'avatar_url' => $nama === 'Beravatar' ? $avatar : null,
            ]);
            $ids[$nama] = (int) $this->db->insertID();
        }
        $this->db->table('peserta')->insert(['acara_id' => $this->acaraLain, 'nama' => 'Acara Lain', 'aktif' => 1]);
        $ids['Lain'] = (int) $this->db->insertID();

        $this->db->table('hadiah')->insert(['acara_id' => $this->acara, 'nama' => 'TV', 'jumlah_default' => 1]);
        $this->db->table('pemenang')->insert([
            'acara_id'      => $this->acara, 'peserta_id' => $ids['Menang'], 'hadiah_id' => (int) $this->db->insertID(),
            'display_token' => 'T1', 'dibatalkan' => 0,
        ]);

        try {
            $result = $this->withSession($this->sesiAdmin())
                ->withHeaders(['X-CSRF-TOKEN' => self::TOKEN])
                ->withBodyFormat('json')
                ->post('peserta/bulk-delete', ['ids' => array_values($ids)]);
        } finally {
            @unlink(FCPATH . $avatar);
        }

        $json = json_decode($result->getJSON(), true);
        $this->assertTrue($json['success']);
        $this->assertSame('Berhasil menghapus 2 peserta; 1 dilewati karena sudah memenangkan hadiah', $json['message']);

        $this->assertSame(['Menang'], $this->namaPeserta());
        $this->assertSame(['Acara Lain'], $this->namaPeserta($this->acaraLain)); // acara lain tidak tersentuh
        $this->assertFileDoesNotExist(FCPATH . $avatar);

        $audit = $this->db->table('audit_log')->where('aksi', 'HAPUS_PESERTA_MASSAL')->get()->getRowArray();
        $this->assertNotNull($audit);
        $this->assertSame([$ids['Menang']], json_decode($audit['detail'], true)['dilewati']);
    }

    public function testBulkDeleteSemuaPemenangDitolak(): void
    {
        $this->db->table('peserta')->insert(['acara_id' => $this->acara, 'nama' => 'Menang', 'aktif' => 1]);
        $id = (int) $this->db->insertID();
        $this->db->table('hadiah')->insert(['acara_id' => $this->acara, 'nama' => 'TV', 'jumlah_default' => 1]);
        $this->db->table('pemenang')->insert(['acara_id' => $this->acara, 'peserta_id' => $id, 'hadiah_id' => (int) $this->db->insertID(), 'display_token' => 'T1', 'dibatalkan' => 0]);

        $result = $this->withSession($this->sesiAdmin())
            ->withHeaders(['X-CSRF-TOKEN' => self::TOKEN])
            ->withBodyFormat('json')
            ->post('peserta/bulk-delete', ['ids' => [$id]]);

        $json = json_decode($result->getJSON(), true);
        $this->assertFalse($json['success']);
        $this->assertSame(['Menang'], $this->namaPeserta());
    }

    public function testRelatifkanDatabase(): void
    {
        $this->db->table('peserta')->insert(['acara_id' => $this->acara, 'nama' => 'A', 'aktif' => 1, 'avatar_url' => 'http://localhost/undian/public/uploads/avatars/a.png']);
        $this->db->table('peserta')->insert(['acara_id' => $this->acara, 'nama' => 'B', 'aktif' => 1, 'avatar_url' => 'uploads/avatars/b.png']);
        $this->db->table('hadiah')->insert(['acara_id' => $this->acara, 'nama' => 'TV', 'jumlah_default' => 1, 'gambar_url' => 'http://undian.test/uploads/hadiah/tv.jpg', 'bg_image_url' => 'http://cdn.contoh/bg.jpg']);

        $dry = UploadService::relatifkanDatabase($this->db, true);
        $this->assertSame(1, $dry['peserta.avatar_url']);
        $this->assertSame(1, $dry['hadiah.gambar_url']);
        $this->assertSame('http://localhost/undian/public/uploads/avatars/a.png', $this->db->table('peserta')->where('nama', 'A')->get()->getRow()->avatar_url);

        UploadService::relatifkanDatabase($this->db);
        $this->assertSame('uploads/avatars/a.png', $this->db->table('peserta')->where('nama', 'A')->get()->getRow()->avatar_url);
        $this->assertSame('uploads/avatars/b.png', $this->db->table('peserta')->where('nama', 'B')->get()->getRow()->avatar_url);
        $hadiah = $this->db->table('hadiah')->get()->getRowArray();
        $this->assertSame('uploads/hadiah/tv.jpg', $hadiah['gambar_url']);
        $this->assertSame('http://cdn.contoh/bg.jpg', $hadiah['bg_image_url']);

        // Idempoten
        $this->assertSame(0, array_sum(array_filter(UploadService::relatifkanDatabase($this->db))));
    }

    private function isiUnduhan(DownloadResponse $response): string
    {
        $prop = new ReflectionProperty(DownloadResponse::class, 'binary');

        return (string) $prop->getValue($response);
    }
}
