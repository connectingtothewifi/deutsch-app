@echo off
cd /d "%~dp0"
set "PATH=D:\;%PATH%"
echo Dang khoi dong Wortschatz tai http://localhost:5173 ...
start "" "http://localhost:5173/"
call npm.cmd run dev
pause
