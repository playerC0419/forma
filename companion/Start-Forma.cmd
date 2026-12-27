@echo off
setlocal EnableExtensions DisableDelayedExpansion
title Forma Companion
rem Scope all environment changes to this launcher and its Node subprocess.
for %%V in (NODE_OPTIONS NODE_PATH NODE_DEBUG NODE_DEBUG_NATIVE NODE_EXTRA_CA_CERTS NODE_TLS_REJECT_UNAUTHORIZED NODE_REDIRECT_WARNINGS NODE_V8_COVERAGE NODE_COMPILE_CACHE NODE_REPL_EXTERNAL_MODULE NODE_USE_ENV_PROXY NODE_USE_SYSTEM_CA SSLKEYLOGFILE SSL_CERT_FILE SSL_CERT_DIR OPENSSL_CONF OPENSSL_MODULES FORMA_QA FORMA_DATA) do set "%%V="
if not defined LOCALAPPDATA goto no_profile
set "FORMA_DATA=%LOCALAPPDATA%\Forma\Companion"
if not exist "%~dp0app\server.mjs" goto incomplete
set "FORMA_NODE=%~dp0runtime\node.exe"
if exist "%FORMA_NODE%" goto check_node
if exist "%~dp0runtime\" goto incomplete
for %%I in (node.exe) do set "FORMA_NODE=%%~$PATH:I"
if not defined FORMA_NODE goto no_node

:check_node
"%FORMA_NODE%" -e "if (Number(process.versions.node.split('.')[0]) < 22) process.exit(1)" >nul 2>&1
if errorlevel 1 goto no_node
pushd "%~dp0" || goto incomplete
echo Forma Companion    http://127.0.0.1:4719/
echo Keep this window open. Press Ctrl+C to stop.
"%FORMA_NODE%" "%~dp0app\server.mjs" --open
set "FORMA_EXIT=%ERRORLEVEL%"
popd
if "%FORMA_EXIT%"=="0" exit /b 0
echo Forma could not continue. Check the message above and close any other instance.
pause
exit /b %FORMA_EXIT%

:no_node
echo Node.js 22 or later is required. The Windows x64 ZIP includes Node.js.
pause
exit /b 1

:incomplete
echo Extract all files from the ZIP into a folder before starting Forma.
pause
exit /b 1

:no_profile
echo Forma cannot locate your Windows local user profile.
pause
exit /b 1
