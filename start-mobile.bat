@echo off
title WishPlan - Expo Mobile App
echo ========================================================
echo   WishPlan 🎯 Starting Expo Mobile App (Expo Go)
echo ========================================================
echo [1] ตรวจสอบว่าเปิดเว็บเซิร์ฟเวอร์ (npm run dev) ในคอมพิวเตอร์ไว้แล้ว
echo [2] มือถือและคอมพิวเตอร์ควรเชื่อมต่อ Wi-Fi วงเดียวกัน
echo [3] เปิดแอป Expo Go บนมือถือ แล้วสแกน QR Code ด้านล่างนี้
echo ========================================================
echo.
cd /d "%~dp0mobile"
call npx expo start -c
pause
