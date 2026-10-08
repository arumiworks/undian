@echo off
setlocal
chcp 65001 >nul
title Update Sistem Undian

rem Ambil kode terbaru lalu jalankan migrasi baru. Data tidak dihapus.
rem Jalankan dari Terminal Laragon: deploy\laragon\update.bat

cd /d "%~dp0..\.."
echo [..] Backup database ke writable\backups sebelum update
php spark undian:backup || (echo [GAGAL] backup, update dibatalkan & exit /b 1)

git pull || (echo [GAGAL] git pull & exit /b 1)
call composer install --no-interaction --prefer-dist --no-dev --optimize-autoloader || (echo [GAGAL] composer install & exit /b 1)
php spark migrate --all || (echo [GAGAL] migrasi & exit /b 1)
rem Cache config/locator production (app\Config\Optimize.php) & cache lain ikut dibersihkan
php spark cache:clear >nul 2>&1
echo.
echo [OK] Update selesai. Muat ulang browser (Ctrl+F5).
endlocal
