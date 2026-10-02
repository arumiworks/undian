<?php

use CodeIgniter\Router\RouteCollection;

/**
 * @var RouteCollection $routes
 */

// Auth Routes
$routes->get('/', 'Auth::login');
$routes->get('/login', 'Auth::login');
$routes->post('/login', 'Auth::prosesLogin');
$routes->get('/logout', 'Auth::logout');


// Protected Routes (dengan filter auth)
$routes->group('', ['filter' => 'auth'], function ($routes) {
    // Dashboard
    $routes->get('/dashboard', 'Dashboard::index');
    $routes->get('/dashboard/ringkasan', 'Dashboard::lihatRingkasan');

    // Peserta Management
    $routes->group('peserta', function ($routes) {
        $routes->get('/', 'Peserta::index');
        $routes->get('tambah', 'Peserta::tambah');
        $routes->get('export', 'Peserta::export');

        $routes->post('simpan', 'Peserta::simpan');
        $routes->get('edit/(:num)', 'Peserta::edit/$1');
        $routes->post('update/(:num)', 'Peserta::update/$1');
        $routes->delete('hapus/(:num)', 'Peserta::hapus/$1');
        $routes->post('import-csv', 'Peserta::importCsv');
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
        $routes->post('hadiah/bulk-delete', 'Hadiah::bulkDelete');

        ///new
        $routes->post('upload-image', 'Hadiah::uploadImage');
        $routes->post('apply-template', 'Hadiah::applyTemplate');
        $routes->get('by-ronde/(:num)', 'Hadiah::byRonde/$1');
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
    $routes->group('undian', function ($routes) {
        $routes->get('/', 'Undian::index');
        $routes->post('initialize', 'Undian::initialize');
        $routes->get('fullscreen/(:num)/(:num)', 'Undian::fullscreen/$1/$2');
        $routes->post('start', 'Undian::start');
        $routes->get('get-candidates', 'Undian::getCandidates');
        $routes->post('stop-one', 'Undian::stopOne');
        $routes->post('stop-all', 'Undian::stopAll');
        $routes->post('release-lock', 'Undian::releaseLock');
        $routes->get('status', 'Undian::status');
        $routes->post('preview', 'Undian::preview');
        $routes->post('save-preset', 'Undian::savePreset');
        $routes->post('clone-preset/(:num)', 'Undian::clonePreset/$1');

        // Legacy routes for backward compatibility
        $routes->get('mulai/(:num)/(:num)', 'Undian::fullscreen/$1/$2');
        $routes->post('ambil-kandidat', 'Undian::getCandidates');
    });

    // Preset Management
    $routes->group('preset', function ($routes) {
        $routes->get('/', 'Preset::index');
        $routes->get('create', 'Preset::create');
        $routes->post('store', 'Preset::store');
        $routes->get('edit/(:num)', 'Preset::edit/$1');
        $routes->post('update/(:num)', 'Preset::update/$1');
        $routes->delete('delete/(:num)', 'Preset::delete/$1');
        $routes->post('clone/(:num)', 'Preset::clone/$1');
        $routes->get('preview/(:num)', 'Preset::preview/$1');
        $routes->get('export/(:num)', 'Preset::export/$1');
        $routes->post('import', 'Preset::import');
        $routes->post('set-default/(:num)', 'Preset::setDefault/$1');
    });


    // Pemenang
    $routes->group('pemenang', function ($routes) {
        $routes->get('/', 'Pemenang::index');
        $routes->get('by-hadiah/(:num)', 'Pemenang::byHadiah/$1');
        $routes->get('by-ronde/(:num)', 'Pemenang::byRonde/$1');
        $routes->post('batalkan/(:num)', 'Pemenang::batalkan/$1');
        $routes->get('verifikasi/(:num)', 'Pemenang::verifikasi/$1');
        $routes->post('bulk-action', 'Pemenang::bulkAction');
        $routes->get('export-csv', 'Pemenang::exportCsv');
        $routes->get('export-pdf', 'Pemenang::exportPdf');
        $routes->get('export-excel', 'Pemenang::exportExcel');
    });

    //Template Hadiah

    $routes->get('hadiahtemplate', 'HadiahTemplate::index');
    $routes->get('hadiahtemplate/tambah', 'HadiahTemplate::tambah');
    $routes->post('hadiahtemplate/simpan', 'HadiahTemplate::simpan');
    $routes->get('hadiahtemplate/edit/(:num)', 'HadiahTemplate::edit/$1');
    $routes->post('hadiahtemplate/update/(:num)', 'HadiahTemplate::update/$1');
    $routes->delete('hadiahtemplate/hapus/(:num)', 'HadiahTemplate::hapus/$1');
    $routes->post('hadiahtemplate/upload-gambar/(:num)', 'HadiahTemplate::uploadGambar/$1');
    $routes->post('hadiahtemplate/upload-background/(:num)', 'HadiahTemplate::uploadBackground/$1');

    // Brands Management
    $routes->group('brand', function ($routes) {
        $routes->get('/', 'Brand::index');
        $routes->get('tambah', 'Brand::tambah');
        $routes->post('simpan', 'Brand::simpan');
        $routes->get('edit/(:num)', 'Brand::edit/$1');
        $routes->post('update/(:num)', 'Brand::update/$1');
        $routes->delete('hapus/(:num)', 'Brand::hapus/$1');
    });
    // Templates Management
    $routes->group('templates', function ($routes) {
        $routes->get('/', 'Templates::index');
        $routes->get('create', 'Templates::create');
        $routes->post('store', 'Templates::store');
        $routes->get('edit/(:num)', 'Templates::edit/$1');
        $routes->post('update/(:num)', 'Templates::update/$1');
        $routes->delete('delete/(:num)', 'Templates::delete/$1');
        $routes->get('preview/(:num)', 'Templates::preview/$1');
        $routes->get('by-category/(:any)', 'Templates::byCategory/$1');
    });

    // Reports
    $routes->group('reports', function ($routes) {
        $routes->get('/', 'Reports::index');
        $routes->get('undian', 'Reports::undian');
        $routes->get('pemenang', 'Reports::pemenang');
        $routes->get('statistik', 'Reports::statistik');
        $routes->get('export/(:any)', 'Reports::export/$1');
    });

    // Settings
    $routes->group('settings', function ($routes) {
        $routes->get('/', 'Settings::index');
        $routes->post('update', 'Settings::update');
        $routes->get('profile', 'Settings::profile');
        $routes->post('update-profile', 'Settings::updateProfile');
        $routes->post('change-password', 'Settings::changePassword');
        $routes->get('system', 'Settings::system');
        $routes->post('update-system', 'Settings::updateSystem');
        $routes->get('backup', 'Settings::backup');
        $routes->post('create-backup', 'Settings::createBackup');
        $routes->post('restore-backup', 'Settings::restoreBackup');
    });

    // Audit Log
    $routes->get('audit', 'Audit::index');
    $routes->get('audit/detail/(:num)', 'Audit::detail/$1');
});



// API Routes untuk AJAX
$routes->group('api', ['filter' => 'auth'], function ($routes) {
    $routes->get('peserta/search', 'Api\PesertaApi::search');
    $routes->get('hadiah/list', 'Api\HadiahApi::list');
    $routes->get('ronde/active', 'Api\RondeApi::active');
    $routes->post('undian/check-lock', 'Api\UndianApi::checkLock');
    $routes->get('hadiah/(:num)', 'Api::getHadiah/$1');
    $routes->get('ronde/(:num)', 'Api::getRonde/$1');
    $routes->get('preset/(:num)', 'Api::getPreset/$1');
    $routes->post('validate-kupon', 'Api::validateKupon');
    $routes->get('statistics', 'Api::getStatistics');
    $routes->get('check-eligibility', 'Api::checkEligibility');
});
// Public Routes (No Authentication Required)
$routes->group('public', function ($routes) {
    $routes->get('display', 'PublicDisplay::index');
    $routes->get('winners', 'PublicDisplay::winners');
    $routes->get('live-draw/(:num)/(:num)', 'PublicDisplay::liveDraw/$1/$2');
});


$routes->get('api/stats', 'Api\Stats::index');

// Development Routes (Only in development environment)
if (ENVIRONMENT === 'development') {
    $routes->group('dev', function ($routes) {
        $routes->get('test-preset', 'Dev::testPreset');
        $routes->get('test-animation', 'Dev::testAnimation');
        $routes->get('seed-data', 'Dev::seedData');
        $routes->get('clear-cache', 'Dev::clearCache');
    });
}
