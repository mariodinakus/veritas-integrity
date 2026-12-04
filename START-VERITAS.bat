@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (
  python veritas_local.py
) else (
  py -3 veritas_local.py
)
pause
