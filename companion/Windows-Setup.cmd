@echo off
setlocal EnableExtensions DisableDelayedExpansion
title Forma Companion Setup
rem No arguments are consumed. This file is never used as the URI handler.
for %%V in (NODE_OPTIONS NODE_PATH NODE_DEBUG NODE_DEBUG_NATIVE NODE_EXTRA_CA_CERTS NODE_TLS_REJECT_UNAUTHORIZED NODE_REDIRECT_WARNINGS NODE_V8_COVERAGE NODE_COMPILE_CACHE NODE_REPL_EXTERNAL_MODULE NODE_USE_ENV_PROXY NODE_USE_SYSTEM_CA SSLKEYLOGFILE SSL_CERT_FILE SSL_CERT_DIR OPENSSL_CONF OPENSSL_MODULES FORMA_QA FORMA_DATA) do set "%%V="
if not defined LOCALAPPDATA goto incomplete
if not exist "%~dp0app\windows-launch.mjs" goto incomplete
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
"%FORMA_NODE%" "%~dp0app\windows-launch.mjs"
set "FORMA_EXIT=%ERRORLEVEL%"
popd
pause
exit /b %FORMA_EXIT%
:no_node
echo Node.js 22+ required. Use the Windows x64 ZIP for a bundled runtime.
pause
exit /b 1
:incomplete
echo Please extract all Forma files into a permanent local folder first.
pause
exit /b 1
