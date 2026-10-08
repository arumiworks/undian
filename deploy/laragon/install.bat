@echo off
setlocal EnableExtensions EnableDelayedExpansion
chcp 65001 >nul
title Instalasi Sistem Undian (Laragon)

rem ======================================================================
rem  Instalasi Sistem Undian di Laragon (Windows) - sekali jalan.
rem  Jalankan dari Terminal Laragon (agar php, composer, mysql ada di PATH):
rem
rem      cd C:\laragon\www\undian
rem      deploy\laragon\install.bat
rem
rem  Opsi (boleh digabung):  --demo   isi data contoh
rem                          --no-vhost  jangan salin konfigurasi Nginx
rem ======================================================================

cd /d "%~dp0..\.."
set "PROJ=%CD%"
set "LARAGON=C:\laragon"
if defined LARAGON_ROOT set "LARAGON=%LARAGON_ROOT%"

set "DEMO="
set "VHOST=1"
for %%A in (%*) do (
    if /I "%%~A"=="--demo" set "DEMO=--demo"
    if /I "%%~A"=="--no-vhost" set "VHOST="
)

echo.
echo == Sistem Undian - instalasi Laragon ==
echo Folder proyek : %PROJ%
echo Folder Laragon: %LARAGON%
echo.

rem --- 1. Cek perangkat --------------------------------------------------
where php >nul 2>&1 || (echo [GAGAL] php tidak ditemukan. Buka "Terminal" dari Laragon lalu ulangi. & goto :fail)
where composer >nul 2>&1 || (echo [GAGAL] composer tidak ditemukan. Laragon: Menu ^> Tools ^> Composer. & goto :fail)
for /f %%v in ('php -r "echo PHP_VERSION;"') do set "PHPV=%%v"
php -r "exit(version_compare(PHP_VERSION, '8.2.0', '>=') ? 0 : 1);" || (echo [GAGAL] PHP !PHPV! terlalu lama. Pilih PHP 8.3 di Laragon: Menu ^> PHP ^> Version. & goto :fail)
echo [OK] PHP !PHPV!

rem --- 2. Dependency -----------------------------------------------------
echo.
echo [..] composer install
rem Tanpa paket dev (PHPUnit dll.) + autoload teroptimasi; pengembang cukup `composer install`.
call composer install --no-interaction --prefer-dist --no-dev --optimize-autoloader || (echo [GAGAL] composer install. Cek ekstensi intl, gd, zip, fileinfo di Laragon: Menu ^> PHP ^> Extensions. & goto :fail)

rem --- 3. File .env -------------------------------------------------------
if not exist ".env" (
    copy /Y env .env >nul
    echo [OK] .env dibuat dari template env
) else (
    echo [OK] .env sudah ada, tidak diubah
)
findstr /R /C:"^encryption.key *= *[a-z0-9]" .env >nul 2>&1
if errorlevel 1 (
    php spark key:generate --force || goto :fail
)

rem --- 4. Database + migrasi + admin -------------------------------------
echo.
php spark undian:install %DEMO% || (echo [GAGAL] Pastikan MySQL di Laragon sudah Start dan setting database di .env benar. & goto :fail)

rem --- 5. Virtual host Nginx ---------------------------------------------
if defined VHOST (
    if exist "%LARAGON%\etc\nginx\sites-enabled" (
        set "PROJ_FWD=%PROJ:\=/%"
        powershell -NoProfile -ExecutionPolicy Bypass -Command ^
          "(Get-Content -Raw 'docs\laragon\undian.test.conf') -replace 'C:/laragon/www/undian', '!PROJ_FWD!' | Set-Content -Encoding ascii '%LARAGON%\etc\nginx\sites-enabled\undian.test.conf'"
        if exist "%LARAGON%\etc\nginx\sites-enabled\auto.undian.test.conf" (
            del /Q "%LARAGON%\etc\nginx\sites-enabled\auto.undian.test.conf"
            echo [OK] auto.undian.test.conf buatan Laragon dihapus
        )
        echo [OK] Virtual host disalin ke %LARAGON%\etc\nginx\sites-enabled\undian.test.conf
        echo      Laragon: Menu ^> Nginx ^> Reload  ^(atau Stop lalu Start All^)
    ) else (
        echo [!!] Folder %LARAGON%\etc\nginx\sites-enabled tidak ada. Salin docs\laragon\undian.test.conf secara manual.
    )
)

findstr /I /C:"undian.test" "%SystemRoot%\System32\drivers\etc\hosts" >nul 2>&1
if errorlevel 1 (
    echo [!!] undian.test belum ada di file hosts. Laragon: Menu ^> Tools ^> Edit hosts, tambahkan:
    echo      127.0.0.1 undian.test
)

echo.
echo ================================================================
echo  Selesai. Buka http://undian.test/login
echo  Reset password admin : php spark admin:password admin
echo  Menu operator        : deploy\laragon\menu.bat
echo ================================================================
endlocal
exit /b 0

:fail
echo.
echo Instalasi berhenti. Lihat pesan di atas, perbaiki, lalu jalankan ulang (aman diulang).
endlocal
exit /b 1
