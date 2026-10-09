<?php

namespace App\Services;

use DateTimeImmutable;
use DateTimeZone;
use Exception;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\Shared\Date;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Conditional;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Style\NumberFormat;
use PhpOffice\PhpSpreadsheet\Worksheet\PageSetup;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

/**
 * Pembuat lembar Excel (PhpSpreadsheet) yang seragam untuk semua export:
 * judul + keterangan, baris judul kolom berwarna yang dibekukan, filter otomatis,
 * baris belang (conditional formatting — satu aturan, bukan gaya per baris), garis
 * tipis, lebar kolom, dan pengaturan cetak (A4 mendatar, muat selebar halaman,
 * judul kolom diulang, "Halaman X dari Y").
 *
 * Jenis kolom menentukan tipe sel Excel:
 *  - `teks`    : selalu teks (kontak/kupon — angka 0 di depan & nomor panjang tidak rusak)
 *  - `angka`   : angka (rata kanan)
 *  - `waktu`   : tanggal-jam Excel asli (bisa diurutkan/difilter), format dd/mm/yyyy hh:mm
 *  - `tanggal` : tanggal Excel asli, format dd/mm/yyyy
 *
 *   $ss    = service('eksporExcel')->buku('Daftar Pemenang', 'Nama Acara');
 *   $sheet = service('eksporExcel')->lembar($ss, 'Pemenang', 'DAFTAR PEMENANG', 'Diekspor …', $kolom, $baris);
 *   return $this->unduhSpreadsheet($ss, 'pemenang.xlsx');
 */
class EksporExcelService
{
    private const WARNA_JUDUL  = 'FF1E3A8A';
    private const WARNA_BELANG = 'FFF1F5F9';
    private const WARNA_GARIS  = 'FFCBD5E1';

    /**
     * Buku kerja baru dengan properti dokumen (tanpa lembar bawaan yang kosong).
     */
    public function buku(string $judul, string $subjek = '', string $kategori = ''): Spreadsheet
    {
        $ss = new Spreadsheet();
        $ss->getProperties()
            ->setCreator('Sistem Undian')
            ->setLastModifiedBy((string) (session()->get('nama') ?? 'Sistem Undian'))
            ->setTitle($judul)
            ->setSubject($subjek)
            ->setCategory($kategori);
        $ss->getDefaultStyle()->getFont()->setName('Calibri')->setSize(10);
        $ss->removeSheetByIndex(0);

        return $ss;
    }

    /**
     * Tambah satu lembar berisi tabel.
     *
     * @param list<array{judul: string, kunci: string, jenis?: string, lebar?: float}> $kolom
     * @param iterable<array<string, mixed>>                                           $baris nilai diambil dari `kunci`; callable(baris) juga boleh lewat kunci `nilai`
     * @param array{keterangan2?: string, warnaJudul?: string, cetakTegak?: bool}      $opsi
     */
    public function lembar(Spreadsheet $ss, string $nama, string $judul, string $keterangan, array $kolom, iterable $baris, array $opsi = []): Worksheet
    {
        $sheet = $ss->createSheet();
        $sheet->setTitle($this->namaLembar($ss, $nama));
        $jumlahKolom = max(1, count($kolom));
        $akhir       = Coordinate::stringFromColumnIndex($jumlahKolom);

        // Judul & keterangan (tanpaJudul: judul kolom di baris 1 — berkas bisa diimpor ulang)
        $barisHeader = 1;
        if (empty($opsi['tanpaJudul'])) {
            $sheet->setCellValue('A1', $judul);
            $sheet->mergeCells("A1:{$akhir}1");
            $sheet->getStyle('A1')->getFont()->setBold(true)->setSize(15)->getColor()->setARGB($opsi['warnaJudul'] ?? self::WARNA_JUDUL);
            $sheet->getRowDimension(1)->setRowHeight(24);
            $sheet->setCellValue('A2', $keterangan);
            $sheet->mergeCells("A2:{$akhir}2");
            $sheet->getStyle('A2')->getFont()->setItalic(true)->setSize(9)->getColor()->setARGB('FF475569');
            $barisHeader = 4;
            if (($opsi['keterangan2'] ?? '') !== '') {
                $sheet->setCellValue('A3', $opsi['keterangan2']);
                $sheet->mergeCells("A3:{$akhir}3");
                $sheet->getStyle('A3')->getFont()->setBold(true)->setSize(9)->getColor()->setARGB('FFB45309');
                $barisHeader = 5;
            }
        }

        // Judul kolom
        foreach ($kolom as $i => $k) {
            $huruf = Coordinate::stringFromColumnIndex($i + 1);
            $sheet->setCellValue($huruf . $barisHeader, $k['judul']);
            $sheet->getColumnDimension($huruf)->setWidth($k['lebar'] ?? 16);
        }
        $rangeHeader = "A{$barisHeader}:{$akhir}{$barisHeader}";
        $sheet->getStyle($rangeHeader)->applyFromArray([
            'font'      => ['bold' => true, 'color' => ['argb' => 'FFFFFFFF']],
            'fill'      => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['argb' => $opsi['warnaJudul'] ?? self::WARNA_JUDUL]],
            'alignment' => ['vertical' => Alignment::VERTICAL_CENTER, 'wrapText' => true],
        ]);
        $sheet->getRowDimension($barisHeader)->setRowHeight(22);

        // Data
        $r = $barisHeader;

        foreach ($baris as $data) {
            $r++;

            foreach ($kolom as $i => $k) {
                $sel   = Coordinate::stringFromColumnIndex($i + 1) . $r;
                $nilai = $data[$k['kunci']] ?? null;
                $this->isiSel($sheet, $sel, $nilai, $k['jenis'] ?? 'teks');
            }
        }

        $akhirData = max($r, $barisHeader + 1);
        if ($r === $barisHeader) {
            $sheet->setCellValue('A' . ($barisHeader + 1), 'Tidak ada data yang sesuai filter.');
            $sheet->mergeCells('A' . ($barisHeader + 1) . ":{$akhir}" . ($barisHeader + 1));
            $sheet->getStyle('A' . ($barisHeader + 1))->getFont()->setItalic(true)->getColor()->setARGB('FF64748B');
        }

        // Format kolom (sekali per rentang, bukan per sel)
        foreach ($kolom as $i => $k) {
            $huruf = Coordinate::stringFromColumnIndex($i + 1);
            $range = $huruf . ($barisHeader + 1) . ':' . $huruf . $akhirData;
            $gaya  = $sheet->getStyle($range);

            match ($k['jenis'] ?? 'teks') {
                'waktu'   => $gaya->getNumberFormat()->setFormatCode('dd/mm/yyyy hh:mm'),
                'tanggal' => $gaya->getNumberFormat()->setFormatCode('dd/mm/yyyy'),
                'angka'   => $gaya->getNumberFormat()->setFormatCode('#,##0'),
                default   => $gaya->getNumberFormat()->setFormatCode(NumberFormat::FORMAT_TEXT),
            };
            if (in_array($k['jenis'] ?? 'teks', ['waktu', 'tanggal'], true)) {
                $gaya->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
            }
        }

        $rangeData = "A{$barisHeader}:{$akhir}{$akhirData}";
        $sheet->getStyle($rangeData)->getBorders()->getAllBorders()->setBorderStyle(Border::BORDER_THIN)->getColor()->setARGB(self::WARNA_GARIS);
        $sheet->getStyle($rangeData)->getAlignment()->setVertical(Alignment::VERTICAL_TOP);

        // Baris belang lewat satu aturan conditional formatting
        if ($r > $barisHeader) {
            $belang = new Conditional();
            $belang->setConditionType(Conditional::CONDITION_EXPRESSION)->addCondition('MOD(ROW(),2)=0');
            $belang->getStyle()->getFill()->setFillType(Fill::FILL_SOLID)->getEndColor()->setARGB(self::WARNA_BELANG);
            $sheet->getStyle('A' . ($barisHeader + 1) . ":{$akhir}{$r}")->setConditionalStyles([$belang]);
            $sheet->setAutoFilter($rangeData);
        }

        $sheet->freezePane('A' . ($barisHeader + 1));

        // Cetak
        $sheet->getPageSetup()
            ->setPaperSize(PageSetup::PAPERSIZE_A4)
            ->setOrientation(! empty($opsi['cetakTegak']) ? PageSetup::ORIENTATION_PORTRAIT : PageSetup::ORIENTATION_LANDSCAPE)
            ->setFitToWidth(1)
            ->setFitToHeight(0)
            ->setRowsToRepeatAtTopByStartAndEnd($barisHeader, $barisHeader);
        $sheet->getPageMargins()->setTop(0.5)->setBottom(0.6)->setLeft(0.4)->setRight(0.4);
        $sheet->getHeaderFooter()->setOddFooter('&L&8' . $this->tanpaAmpersand($judul) . '&R&8Halaman &P dari &N');
        $sheet->setSelectedCell('A' . ($barisHeader + 1));

        return $sheet;
    }

    /**
     * Lembar ringkas dua kolom atau lebih tanpa judul besar (mis. statistik), mulai baris 1.
     *
     * @param list<string>      $judulKolom
     * @param list<list<mixed>> $baris
     */
    public function lembarRingkas(Spreadsheet $ss, string $nama, string $judul, array $judulKolom, array $baris): Worksheet
    {
        $kolom = array_map(static fn (string $j, int $i): array => [
            'judul' => $j, 'kunci' => (string) $i, 'jenis' => $i === 0 ? 'teks' : 'angka', 'lebar' => $i === 0 ? 40 : 16,
        ], $judulKolom, array_keys($judulKolom));

        return $this->lembar($ss, $nama, $judul, 'Diekspor ' . date('d/m/Y H:i'), $kolom, $baris, ['cetakTegak' => true]);
    }

    private function isiSel(Worksheet $sheet, string $sel, mixed $nilai, string $jenis): void
    {
        if ($nilai === null || $nilai === '') {
            $sheet->setCellValueExplicit($sel, $jenis === 'angka' ? null : '-', $jenis === 'angka' ? DataType::TYPE_NULL : DataType::TYPE_STRING);

            return;
        }

        switch ($jenis) {
            case 'angka':
                $sheet->setCellValueExplicit($sel, is_numeric($nilai) ? $nilai + 0 : 0, DataType::TYPE_NUMERIC);
                break;

            case 'waktu':
            case 'tanggal':
                // Jam dinding apa adanya (bukan timestamp UTC — PHPToExcel menggeser jam sebesar zona waktu)
                try {
                    $waktu = is_int($nilai)
                        ? (new DateTimeImmutable('@' . $nilai))->setTimezone(new DateTimeZone(date_default_timezone_get()))
                        : new DateTimeImmutable((string) $nilai);
                    $sheet->setCellValueExplicit($sel, Date::dateTimeToExcel($waktu), DataType::TYPE_NUMERIC);
                } catch (Exception) {
                    $sheet->setCellValueExplicit($sel, (string) $nilai, DataType::TYPE_STRING);
                }
                break;

            default:
                // Teks eksplisit: "081234…" tetap dengan 0 di depan, "=…" tidak dijalankan sebagai rumus
                $sheet->setCellValueExplicit($sel, (string) $nilai, DataType::TYPE_STRING);
        }
    }

    /**
     * Nama lembar sah (maks. 31 karakter, tanpa : \ / ? * [ ]) & unik di buku ini.
     */
    public function namaLembar(Spreadsheet $ss, string $nama): string
    {
        $dasar = trim((string) preg_replace(['/[:\\\\\/?*\[\]]+/', '/\s+/'], ' ', $nama), " '") ?: 'Lembar';
        $dasar = mb_substr($dasar, 0, 31);
        $hasil = $dasar;

        for ($i = 2; $ss->sheetNameExists($hasil); $i++) {
            $hasil = mb_substr($dasar, 0, 31 - strlen(" ({$i})")) . " ({$i})";
        }

        return $hasil;
    }

    private function tanpaAmpersand(string $teks): string
    {
        return str_replace('&', '&&', $teks);
    }
}
