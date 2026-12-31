@echo off
title Happy New Year 2027 - Local Preview
echo Starting local preview server at http://127.0.0.1:8080/ ...
start "" http://127.0.0.1:8080/
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\server.ps1" -Port 8080
pause
