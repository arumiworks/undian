<?php

use CodeIgniter\Router\RouteCollection;

/** @var RouteCollection $routes */

// Auth Routes
$routes->get('/', 'Auth::login');
$routes->get('/masuk', 'Auth::login');
$routes->post('/masuk', 'Auth::prosesLogin');
$routes->post('/keluar', 'Auth::logout'); // S-09: hanya POST + CSRF
$routes->get('/login', static fn () => redirect()->to('/masuk'));
$routes->post('/login', 'Auth::prosesLogin');
$routes->post('/logout', 'Auth::logout');

// Protected Routes (dengan filter auth)
$routes->group('', ['filter' => 'auth'], function ($routes) {
    // Beranda
    $routes->get('/beranda', 'Dashboard::index');
    $routes->get('/dashboard', static fn () => redirect()->to('/beranda'));

    // Acara (tempat + spesifikasi layar)
    $routes->group('acara', static function ($routes) {
        $routes->get('/', 'Acara::index');
        $routes->get('tambah', 'Acara::tambah');
        $routes->post('simpan', 'Acara::simpan');
        $routes->get('edit/(:num)', 'Acara::edit/$1');
        $routes->post('update/(:num)', 'Acara::update/$1');
        $routes->post('pilih/(:num)', 'Acara::pilih/$1');
        $routes->post('reset/(:num)', 'Acara::reset/$1');
        $routes->post('hapus/(:num)', 'Acara::hapus/$1');
        $routes->get('uji-layar/(:num)', 'Acara::ujiLayar/$1');
    });

    // Peserta Management
    $routes->group('peserta', function ($routes) {
        $routes->get('/', 'Peserta::index');
        $routes->get('tambah', 'Peserta::tambah');
        $routes->get('export', 'Peserta::export');

        $routes->post('simpan', 'Peserta::simpan');
        $routes->get('edit/(:num)', 'Peserta::edit/$1');
        $routes->post('update/(:num)', 'Peserta::update/$1');
        $routes->delete('hapus/(:num)', 'Peserta::hapus/$1');
        $routes->post('import', 'Peserta::import');

        $routes->get('export-template', 'Peserta::exportTemplate');
        $routes->post('toggle-aktif/(:num)', 'Peserta::toggleAktif/$1');
        $routes->post('bulk-delete', 'Peserta::bulkDelete');
        $routes->post('bulk-toggle-status', 'Peserta::bulkToggleStatus');
    });

    // Hadiah Management
    $routes->group('hadiah', function ($routes) {
        $routes->get('/', 'Hadiah::index');
        $routes->get('tambah', 'Hadiah::tambah');
        $routes->post('simpan', 'Hadiah::simpan');
        $routes->get('edit/(:num)', 'Hadiah::edit/$1');
        $routes->post('update/(:num)', 'Hadiah::update/$1');
        $routes->delete('hapus/(:num)', 'Hadiah::hapus/$1');
        $routes->post('upload-gambar/(:num)', 'Hadiah::uploadGambar/$1');
        $routes->post('upload-bg/(:num)', 'Hadiah::uploadBackground/$1');
        $routes->post('upload-judul/(:num)', 'Hadiah::uploadJudul/$1');
        $routes->post('hapus-judul/(:num)', 'Hadiah::hapusJudul/$1');
        $routes->post('bulk-delete', 'Hadiah::bulkDelete');
    });

    // Ronde Management
    $routes->group('ronde', function ($routes) {
        $routes->get('/', 'Ronde::index');
        $routes->get('tambah', 'Ronde::tambah');
        $routes->post('simpan', 'Ronde::simpan');
        $routes->get('edit/(:num)', 'Ronde::edit/$1');
        $routes->post('update/(:num)', 'Ronde::update/$1');
        $routes->delete('hapus/(:num)', 'Ronde::hapus/$1');
        $routes->post('ubah-status/(:num)', 'Ronde::ubahStatus/$1');
        $routes->post('batch', 'Ronde::batchStatus');
    });

    // Pra-Pemenang (Preselected)
    $routes->group('pra-pemenang', function ($routes) {
        $routes->get('/', 'PraPemenang::index');
        $routes->get('tambah', 'PraPemenang::tambah');
        $routes->post('simpan', 'PraPemenang::simpan');
        $routes->post('batch-add', 'PraPemenang::batchAdd');
        $routes->delete('hapus/(:num)', 'PraPemenang::hapus/$1');
        $routes->post('bulk-delete', 'PraPemenang::bulkDelete');
        $routes->get('by-hadiah/(:num)', 'PraPemenang::byHadiah/$1');
        $routes->get('export-excel', 'PraPemenang::exportExcel');
        $routes->get('statistik', 'PraPemenang::getStatistik');
    });

    // Undian
    $routes->group('undian', static function ($routes) {
        $routes->get('/', 'Undian::index');
        $routes->get('info', 'Undian::info');
        $routes->get('layar/(:num)/(:num)', 'Undian::layar/$1/$2');
        $routes->post('start', 'Undian::start');
        $routes->post('stop', 'Undian::stop');
        $routes->post('stop-one', 'Undian::stopOne');
        $routes->post('stop-all', 'Undian::stopAll');
        $routes->post('gladi', 'Undian::gladi');            // gladi: pemenang tidak disimpan (R-19)
        $routes->post('release-lock', 'Undian::releaseLock');
        $routes->get('status', 'Undian::status');
        $routes->post('save-preset', 'Undian::savePreset');

        // URL lama tetap diarahkan ke layar baru
        $routes->get('fullscreen/(:num)/(:num)', 'Undian::layar/$1/$2');
        $routes->get('mulai/(:num)/(:num)', 'Undian::layar/$1/$2');
    });

    // Preset tampilan layar undian (data master global)
    $routes->group('preset', static function ($routes) {
        $routes->get('/', 'Preset::index');
        $routes->get('tambah', 'Preset::tambah');
        $routes->post('simpan', 'Preset::simpan');
        $routes->get('edit/(:num)', 'Preset::edit/$1');
        $routes->post('update/(:num)', 'Preset::update/$1');
        $routes->delete('hapus/(:num)', 'Preset::hapus/$1');
        $routes->post('default/(:num)', 'Preset::jadikanDefault/$1');
        $routes->post('duplikat/(:num)', 'Preset::duplikat/$1');
        $routes->get('pratinjau', 'Preset::pratinjau');
        $routes->post('upload-kotak', 'Preset::uploadKotak');
    });

    // Pemenang
    $routes->group('pemenang', function ($routes) {
        $routes->get('/', 'Pemenang::index');
        $routes->get('by-hadiah/(:num)', 'Pemenang::byHadiah/$1');
        $routes->get('by-ronde/(:num)', 'Pemenang::byRonde/$1');
        $routes->post('batalkan/(:num)', 'Pemenang::batalkan/$1');
        $routes->post('hapus/(:num)', 'Pemenang::hapus/$1');            // hanya yang dibatalkan (R-01)
        $routes->post('hapus-dibatalkan', 'Pemenang::hapusDibatalkan'); // semua yang dibatalkan (filter hadiah/ronde)
        $routes->get('verifikasi/(:num)', 'Pemenang::verifikasi/$1');
        $routes->post('bulk-action', 'Pemenang::bulkAction');
        $routes->get('export-pdf', 'Pemenang::exportPdf');
        $routes->get('export-excel', 'Pemenang::exportExcel');
        $routes->get('hasil/(:num)', 'Pemenang::hasilHadiah/$1'); // data kartu hasil PNG
    });

    // Templat Hadiah
    $routes->get('templat-hadiah', 'HadiahTemplate::index');
    $routes->get('templat-hadiah/tambah', 'HadiahTemplate::tambah');
    $routes->post('templat-hadiah/simpan', 'HadiahTemplate::simpan');
    $routes->get('templat-hadiah/edit/(:num)', 'HadiahTemplate::edit/$1');
    $routes->post('templat-hadiah/update/(:num)', 'HadiahTemplate::update/$1');
    $routes->delete('templat-hadiah/hapus/(:num)', 'HadiahTemplate::hapus/$1');
    $routes->post('templat-hadiah/upload-gambar/(:num)', 'HadiahTemplate::uploadGambar/$1');
    $routes->post('templat-hadiah/upload-background/(:num)', 'HadiahTemplate::uploadBackground/$1');
    $routes->get('hadiahtemplate', static fn () => redirect()->to('/templat-hadiah'));
    $routes->get('hadiahtemplate/tambah', static fn () => redirect()->to('/templat-hadiah/tambah'));
    $routes->get('hadiahtemplate/edit/(:num)', static fn ($id) => redirect()->to('/templat-hadiah/edit/' . $id));
    $routes->post('hadiahtemplate/simpan', 'HadiahTemplate::simpan');
    $routes->post('hadiahtemplate/update/(:num)', 'HadiahTemplate::update/$1');
    $routes->delete('hadiahtemplate/hapus/(:num)', 'HadiahTemplate::hapus/$1');
    $routes->post('hadiahtemplate/upload-gambar/(:num)', 'HadiahTemplate::uploadGambar/$1');
    $routes->post('hadiahtemplate/upload-background/(:num)', 'HadiahTemplate::uploadBackground/$1');

    // Merek
    $routes->group('merek', function ($routes) {
        $routes->get('/', 'Brand::index');
        $routes->get('tambah', 'Brand::tambah');
        $routes->post('simpan', 'Brand::simpan');
        $routes->get('edit/(:num)', 'Brand::edit/$1');
        $routes->post('update/(:num)', 'Brand::update/$1');
        $routes->delete('hapus/(:num)', 'Brand::hapus/$1');
    });
    $routes->get('brand', static fn () => redirect()->to('/merek'));
    $routes->get('brand/tambah', static fn () => redirect()->to('/merek/tambah'));
    $routes->get('brand/edit/(:num)', static fn ($id) => redirect()->to('/merek/edit/' . $id));
    $routes->post('brand/simpan', 'Brand::simpan');
    $routes->post('brand/update/(:num)', 'Brand::update/$1');
    $routes->delete('brand/hapus/(:num)', 'Brand::hapus/$1');

    // Statistik ringkas (AJAX dashboard)
    $routes->get('api/stats', 'Api\\Stats::index');
});

// Layar publik read-only (layar kedua): TANPA login, URL bertoken acak per acara.
// Hanya GET & tidak mengubah data (CSRF dikecualikan untuk `tayang/*` di Config\Filters).
// Kendali token & siaran dari panel admin tetap lewat filter auth + CSRF.
$routes->get('tayang/(:segment)', 'Tayang::index/$1');
$routes->get('tayang/(:segment)/status', 'Tayang::status/$1');
$routes->group('', ['filter' => 'auth'], static function ($routes) {
    $routes->post('acara/layar-publik/(:num)', 'LayarPublik::buatToken/$1');
    $routes->post('acara/layar-publik/(:num)/cabut', 'LayarPublik::cabutToken/$1');
    $routes->post('undian/tayang', 'LayarPublik::siaran');
});

// Route ke controller yang belum dibuat (templates, reports, settings, audit,
// api/*, public/*, dev/*) dihapus — lihat docs/perombakan/01-ANALISIS.md (B-15).
