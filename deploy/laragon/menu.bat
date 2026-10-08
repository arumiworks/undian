@echo off
setlocal EnableExtensions
chcp 65001 >nul
title Menu Operator - Sistem Undian
cd /d "%~dp0..\.."

:menu
cls
echo ==============================================
echo   SISTEM UNDIAN - MENU OPERATOR (Laragon)
echo ==============================================
echo   1. Instal / perbarui database (migrasi semua tabel)
echo   2. Atur / reset password admin
echo   3. Daftar admin
echo   4. Backup database
echo   5. Reset HASIL undian (pemenang) - semua acara
echo   6. Reset HASIL undian - satu acara
echo   7. Reset DATA satu acara (peserta, hadiah, ronde, pemenang)
echo   8. Reset SEMUA data (kecuali admin)
echo   9. Hapus total ^& instal ulang database (termasuk admin)
echo   0. Keluar
echo.
set "PILIH="
set /p "PILIH=Pilih [0-9]: "

if "%PILIH%"=="1" php spark undian:install & goto :pause
if "%PILIH%"=="2" (
    set /p "USR=Username admin [admin]: "
    if not defined USR set "USR=admin"
    call php spark admin:password %%USR%%
    goto :pause
)
if "%PILIH%"=="3" php spark admin:password --list & goto :pause
if "%PILIH%"=="4" php spark undian:backup & goto :pause
if "%PILIH%"=="5" php spark undian:reset --scope hasil & goto :pause
if "%PILIH%"=="6" (
    set /p "ACARA=ID acara (lihat menu Acara di web): "
    call php spark undian:reset --scope hasil --acara %%ACARA%%
    goto :pause
)
if "%PILIH%"=="7" (
    set /p "ACARA=ID acara (lihat menu Acara di web): "
    call php spark undian:reset --scope data --acara %%ACARA%%
    goto :pause
)
if "%PILIH%"=="8" php spark undian:reset --scope semua & goto :pause
if "%PILIH%"=="9" php spark undian:reset --fresh & goto :pause
if "%PILIH%"=="0" goto :eof
goto :menu

:pause
echo.
pause
goto :menu
