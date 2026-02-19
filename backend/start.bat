@echo off
echo ================================================
echo Starting PKL Backend Server
echo ================================================
echo.

REM Kill any existing process on port 8080
echo Checking for existing processes on port 8080...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :8080 ^| findstr LISTENING') do (
    echo Killing process %%a...
    taskkill /F /PID %%a >nul 2>&1
)

echo.
echo Starting backend...
echo.

go run main.go

pause
