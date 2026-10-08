<?php

declare(strict_types=1);

use CodeIgniter\CodingStandard\CodeIgniter4;
use Nexus\CsConfig\Factory;
use PhpCsFixer\Finder;
use PhpCsFixer\FixerFactory;

/**
 * Gaya kode proyek = CodeIgniter4 coding standard.
 *
 *   composer cs       # cek saja (dry-run + diff)
 *   composer cs-fix   # rapikan
 *
 * View (`app/Views`) tidak ikut: campuran HTML/PHP rawan dirusak fixer.
 * Aturan *risky* dimatikan: mis. `strict_comparison` mengubah `== 1` menjadi
 * `=== 1`, padahal nilai dari MySQLi berupa string ('1') → hasil berubah.
 */
$finder = Finder::create()
    ->files()
    ->in([
        __DIR__ . '/app',
        __DIR__ . '/tests',
    ])
    ->exclude(['Views'])
    ->append([
        __FILE__,
        __DIR__ . '/spark',
        __DIR__ . '/public/index.php',
    ]);

// Matikan semua aturan risky bawaan (lihat catatan di atas)
$overrides = [];

foreach ((new FixerFactory())->registerBuiltInFixers()->getFixers() as $fixer) {
    if ($fixer->isRisky()) {
        $overrides[$fixer->getName()] = false;
    }
}

$options = [
    'cacheFile'      => 'writable/cache/php-cs-fixer.cache',
    'isRiskyAllowed' => false,
    'finder'         => $finder,
];

return Factory::create(new CodeIgniter4(), $overrides, $options)->forProjects();
