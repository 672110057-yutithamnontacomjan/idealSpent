@echo off
title WishPlan - Expo Mobile App (Tunnel Mode)
echo ========================================================
echo   WishPlan 🎯 Starting Expo Mobile (Tunnel Mode)
echo ========================================================
echo โหมดนี้เหมาะสำหรับกรณีที่มือถือใช้ 4G/5G หรือต่อคนละ Wi-Fi กับคอม
echo ระบบจะสร้าง Tunnel ให้เชื่อมต่อได้จากทุกที่
echo ========================================================
echo.
cd /d "%~dp0mobile"
call npx expo start --tunnel
pause
