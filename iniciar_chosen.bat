@echo off
title CHOSEN - Servidor Local
echo ========================================================
echo   Iniciando CHOSEN Decision Engine en http://localhost:8080
echo   Compatible con PC, Mac, Android y iPhone
echo ========================================================
start http://localhost:8080
python -m http.server 8080
pause
