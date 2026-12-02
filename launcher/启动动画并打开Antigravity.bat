@echo off
chcp 65001 >nul
powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0Launch-Antigravity-Splash.ps1" -LaunchRealAntigravity
