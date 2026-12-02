@echo off
chcp 65001 >nul
title Piensacuentos - MagicSTEAM (Local)
cd /d "%~dp0"

where py >nul 2>nul
if %errorlevel%==0 (
    py -3 "scripts\local_server.py"
    goto :end
)

where python >nul 2>nul
if %errorlevel%==0 (
    python "scripts\local_server.py"
    goto :end
)

echo.
echo ============================================================
echo   No se encontro Python en este ordenador.
echo   Para abrir Piensacuentos en local instala Python desde
echo   Microsoft Store o python.org y vuelve a hacer doble clic.
echo ============================================================
pause

:end
if %errorlevel% neq 0 (
    echo.
    echo Pulsa una tecla para cerrar esta ventana...
    pause >nul
)
