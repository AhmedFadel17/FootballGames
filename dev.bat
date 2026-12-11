@echo off
title FotFun Full Stack Dev Server
echo ===================================================================
echo   Starting FotFun (Laravel API + React Vite + Queue + WS)
echo ===================================================================
set "ADB_CMD="
where adb >nul 2>&1
if not errorlevel 1 (
    set "ADB_CMD=adb"
) else if exist "C:\Android\Sdk\platform-tools\adb.exe" (
    set "ADB_CMD=C:\Android\Sdk\platform-tools\adb.exe"
) else if exist "%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe" (
    set "ADB_CMD=%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe"
)
if defined ADB_CMD (
    "%ADB_CMD%" reverse tcp:8000 tcp:8000 >nul 2>&1
    "%ADB_CMD%" reverse tcp:8080 tcp:8080 >nul 2>&1
    if not errorlevel 1 (
        echo   [ADB] Forwarded Android USB ports 8000 and 8080
    )
)
npm run dev
