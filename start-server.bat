@echo off
cd /d "%~dp0backend"
start "Nebula Store API" /min python -m uvicorn main:app --host 127.0.0.1 --port 8000 --log-level warning
echo Nebula Store API starting on http://127.0.0.1:8000
echo Close this window to stop the server.
pause >nul