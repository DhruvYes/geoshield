@echo off
setlocal enabledelayedexpansion
title GeoShield Startup

echo ==============================================================
echo              GEOSHIELD DEMONSTRATION STARTUP
echo ==============================================================
echo.

cd /d "%~dp0"

rem 1. Determine which Python executable to use
set "PY_EXEC="
if exist "%~dp0venv\Scripts\python.exe" (
    set "PY_EXEC=%~dp0venv\Scripts\python.exe"
) else (
    python --version >nul 2>&1
    if !errorlevel! equ 0 (
        set "PY_EXEC=python"
    ) else (
        py --version >nul 2>&1
        if !errorlevel! equ 0 (
            set "PY_EXEC=py"
        )
    )
)

if "%PY_EXEC%"=="" (
    echo [ERROR] Python is not installed or not in your PATH!
    echo Please run setup.bat or install Python 3.10+ from https://www.python.org/
    echo Make sure to check Add python.exe to PATH during installation.
    echo.
    pause
    exit /b 1
)

rem 2. Verify Flask is installed in this Python environment
"%PY_EXEC%" -c "import flask" >nul 2>&1
if !errorlevel! neq 0 (
    echo ==============================================================
    echo [NOTICE] Flask is missing in your Python environment!
    echo Installing required backend dependencies automatically now...
    echo ==============================================================
    echo.
    "%PY_EXEC%" -m pip install -r "%~dp0backend\requirements.txt"
    "%PY_EXEC%" -c "import flask" >nul 2>&1
    if !errorlevel! neq 0 (
        echo [ERROR] Failed to install Flask automatically.
        echo Please double-click setup.bat or run:
        echo   "%PY_EXEC%" -m pip install flask flask-cors pandas shapely scikit-learn numpy
        echo.
        pause
        exit /b 1
    )
    echo [OK] Dependencies installed successfully!
    echo.
)

rem 3. Check node environment
node -v >nul 2>&1
if !errorlevel! neq 0 (
    echo [ERROR] Node.js is not installed or not in your PATH.
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

rem 4. Check frontend node_modules
if not exist "%~dp0frontend\node_modules" (
    echo [NOTICE] Frontend node_modules not found. Running npm install...
    cd /d "%~dp0frontend"
    call npm install
    cd /d "%~dp0"
)

rem 5. Start Flask Backend
echo [1/3] Starting Flask GIS Decision Support Server...
start "GeoShield Backend Server" cmd /k "cd /d "%~dp0" && "%PY_EXEC%" -m backend.app"

rem Wait for Flask to boot up
timeout /t 3 /nobreak > nul

rem 6. Start Vite React Frontend
echo [2/3] Starting Vite React Dashboard Server...
start "GeoShield React Dashboard" cmd /k "cd /d "%~dp0frontend" && npm run dev"


rem Wait for Vite to boot up and open browser
timeout /t 3 /nobreak > nul

echo [3/3] Opening your browser to the GeoShield Dashboard...
start http://localhost:5173/

echo.
echo ==============================================================
echo  Startup Complete! Close the command windows to stop servers.
echo ==============================================================
pause
