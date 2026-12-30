@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
set "PATH=%LOCALAPPDATA%\Programs\DockerDesktop\resources\bin;%PATH%"
set "ARCADE_PORT=8000"
echo Запускаю Docker Desktop. При первом запуске проверьте окно Docker Desktop.
docker desktop start --timeout 180
if errorlevel 1 goto failed
docker context inspect desktop-linux >nul 2>&1
if errorlevel 1 goto failed
echo Собираю и запускаю Polina Arcade...
docker --context desktop-linux compose up --build --detach --wait --wait-timeout 90
if errorlevel 1 goto failed
echo Игра готова. Открываю http://127.0.0.1:8000/
start "" "http://127.0.0.1:8000/"
exit /b 0

:failed
echo Проверьте, что после установки WSL компьютер был перезагружен,
echo Docker Desktop запущен в режиме Linux и порт 8000 свободен.
pause
exit /b 1
