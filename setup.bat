@echo off
setlocal enabledelayedexpansion
title GeoShield Setup Installer

echo ==============================================================
echo              GEOSHIELD ONE-CLICK SETUP INSTALLER
echo ==============================================================
echo.

rem 1. Detect Python
set "PYTHON_CMD="
python --version >nul 2>&1
if !errorlevel! equ 0 (
    set "PYTHON_CMD=python"
) else (
    py --version >nul 2>&1
    if !errorlevel! equ 0 (
        set "PYTHON_CMD=py"
    )
)

if "%PYTHON_CMD%"=="" (
    echo [ERROR] Python is not installed or not in your PATH!
    echo Please install Python 3.10+ from: https://www.python.org/downloads/
    echo IMPORTANT: Make sure to check the box: Add python.exe to PATH
    echo.
    pause
    exit /b 1
)

for /f "tokens=*" %%v in ('%PYTHON_CMD% --version 2^>^&1') do echo [OK] Detected: %%v

rem 2. Detect Node.js
node -v >nul 2>&1
if !errorlevel! equ 0 (
    for /f "tokens=*" %%v in ('node -v 2^>^&1') do echo [OK] Detected Node.js: %%v
) else (
    echo [ERROR] Node.js is not installed or not in your PATH!
    echo Please install Node.js LTS version from: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo.
echo ==============================================================
echo [1/3] Setting up Python Virtual Environment - venv
echo ==============================================================
cd /d "%~dp0"

if not exist "venv\Scripts\python.exe" (
    echo Creating isolated virtual environment in .\venv ...
    %PYTHON_CMD% -m venv venv
    if not exist "venv\Scripts\python.exe" (
        echo [WARNING] Could not create virtual environment. Falling back to global Python.
        set "TARGET_PY=%PYTHON_CMD%"
    ) else (
        echo [OK] Virtual environment created successfully in .\venv
        set "TARGET_PY=%~dp0venv\Scripts\python.exe"
    )
) else (
    echo [OK] Existing virtual environment found in .\venv
    set "TARGET_PY=%~dp0venv\Scripts\python.exe"
)

echo.
echo ==============================================================
echo [2/3] Installing Python Backend dependencies - Flask, etc.
echo ==============================================================
echo Installing from backend\requirements.txt ...
"%TARGET_PY%" -m pip install --upgrade pip >nul 2>&1
"%TARGET_PY%" -m pip install -r backend\requirements.txt
if !errorlevel! neq 0 (
    echo.
    echo [WARNING] pip requirements install had issues. Retrying packages directly...
    "%TARGET_PY%" -m pip install flask flask-cors pandas shapely scikit-learn numpy
)

rem Verify Flask
"%TARGET_PY%" -c "import flask; print('[OK] Verified Flask version:', flask.__version__)" 2>nul
if !errorlevel! neq 0 (
    echo [ERROR] Flask installation could not be verified!
    echo Please run manually: "%TARGET_PY%" -m pip install flask flask-cors
) else (
    echo [OK] Backend dependencies installed and verified successfully!
)

echo.
echo ==============================================================
echo [3/3] Installing Frontend Node dependencies...
echo ==============================================================
cd /d "%~dp0frontend"
call npm install
if !errorlevel! neq 0 (
    echo [WARNING] npm install had warnings or errors. Check log above.
) else (
    echo [OK] Frontend dependencies installed successfully!
)

cd /d "%~dp0"
echo.
echo ==============================================================
echo       SETUP COMPLETE! You can now double-click start.bat
echo ==============================================================
pause
