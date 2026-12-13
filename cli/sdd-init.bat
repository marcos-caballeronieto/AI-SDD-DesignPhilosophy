@echo off
setlocal
title SDD Project Bootstrap

if not exist "%~dp0dist\index.js" goto notbuilt
where node >nul 2>nul
if errorlevel 1 goto nonode

echo SDD Project Bootstrap
echo Enter the full path of the project folder to initialize.
echo The folder will be created if it does not exist.
set /p "TARGET=Destination folder: "
if not defined TARGET goto cancelled

if not exist "%TARGET%\." mkdir "%TARGET%"
if errorlevel 1 goto mkdirfailed

pushd "%TARGET%"
if errorlevel 1 goto folderfailed

node "%~dp0dist\index.js" init
set "INIT_EXIT=%ERRORLEVEL%"
popd

if not "%INIT_EXIT%"=="0" echo Initialization did not complete successfully.
echo.
pause
exit /b %INIT_EXIT%

:notbuilt
echo CLI build not found. Open a terminal in this folder and run: npm ci ^&^& npm run build
goto failed

:nonode
echo Node.js was not found. Install Node.js 20 or newer, then try again.
goto failed

:cancelled
echo No destination folder entered; nothing was changed.
goto failed

:mkdirfailed
echo Could not create the destination folder.
goto failed

:folderfailed
echo Could not open the destination folder.
goto failed

:failed
echo.
pause
exit /b 1
