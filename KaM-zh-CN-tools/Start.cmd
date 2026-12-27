@echo off
setlocal
set "NODE=%ProgramFiles%\nodejs\node.exe"
if not exist "%NODE%" (
 echo Node.js 20+ required. See README.md, or run node menu.cjs in this folder.
 pause
 exit /b 1
)
"%NODE%" "%~dp0menu.cjs"
pause
