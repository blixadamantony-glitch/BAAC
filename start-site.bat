@echo off
set "ROOT=%~dp0"
start "BAAC local server" powershell -NoProfile -ExecutionPolicy Bypass -File "%ROOT%server.ps1"
timeout /t 2 /nobreak >nul
start "" "http://localhost:4173/"
