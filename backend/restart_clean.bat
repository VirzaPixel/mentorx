@echo off
echo ================================================
echo Restarting PKL Backend Server (Force Rebuild)
echo ================================================
echo.

REM Kill any existing process on port 8080
echo [1/4] Stopping existing backend...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :8080 ^| findstr LISTENING') do (
    echo Killing process %%a...
    taskkill /F /PID %%a >nul 2>&1
)

REM Clean Go build cache
echo [2/4] Cleaning Go build cache...
go clean -cache
go clean -modcache

REM Build fresh binary
echo [3/4] Building fresh binary...
go build -o main.exe main.go

REM Run the new binary
echo [4/4] Starting backend...
echo.
.\main.exe

pause
