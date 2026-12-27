#Requires -Version 5.1
[CmdletBinding()]
param(
    [string] $PackagePath = (Join-Path $PSScriptRoot '..\Forma-Companion-Windows-x64-1.2.1.zip'),
    [string] $OutputPath = (Join-Path $PSScriptRoot '..\Forma.exe')
)
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$compiler = Join-Path $env:SystemRoot 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$source = Join-Path $PSScriptRoot 'Forma.cs'
$payload = (Get-Item -LiteralPath $PackagePath).FullName
$output = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($OutputPath)
if ([IO.Path]::GetExtension($output) -ine '.exe' -or [IO.File]::Exists($output)) { throw 'Choose a new .exe destination.' }
if (-not (Test-Path -LiteralPath $compiler)) { throw 'Windows .NET Framework 4.x C# compiler required.' }
Add-Type -AssemblyName System.IO.Compression.FileSystem
$stage = Join-Path ([IO.Path]::GetTempPath()) ([IO.Path]::GetRandomFileName())
[void][IO.Directory]::CreateDirectory($stage)
$icon = Join-Path $stage 'forma.ico'
$stamp = Join-Path $stage 'payload.sha256'
$built = Join-Path $stage 'Forma.exe'
try {
    # Use only the verified local release payload. This script never runs its contents.
    $hash = (Get-FileHash -LiteralPath $payload -Algorithm SHA256).Hash
    [IO.File]::WriteAllText($stamp,$hash,[Text.Encoding]::ASCII)
    $zip = [IO.Compression.ZipFile]::OpenRead($payload)
    try {
        foreach ($required in @('runtime/LICENSE','runtime/node.exe','app/server.mjs','app/network.mjs','app/public/index.html','app/public/icon-192.png')) {
            if (-not $zip.GetEntry($required)) { throw "Missing $required" }
        }
        $png = $zip.GetEntry('app/public/icon-192.png')
        if ($png.Length -gt 2MB -or $png.Length -lt 24) { throw 'Invalid icon size.' }
        $image = $png.Open()
        $writer = [IO.BinaryWriter]::new([IO.File]::Open($icon,[IO.FileMode]::CreateNew))
        try {
            $writer.Write([byte[]]@(0,0,1,0,1,0,192,192,0,0,1,0,32,0))
            $writer.Write([int]$png.Length)
            $writer.Write([int]22)
            $image.CopyTo($writer.BaseStream)
        } finally { $writer.Dispose(); $image.Dispose() }
    } finally { $zip.Dispose() }
    & $compiler '/nologo' '/target:winexe' '/platform:x64' '/optimize+' '/langversion:5' '/codepage:65001' '/r:System.Drawing.dll' '/r:System.Windows.Forms.dll' '/r:System.IO.Compression.dll' "/resource:$payload,Forma.Payload" "/resource:$stamp,Forma.Hash" "/win32icon:$icon" "/out:$built" $source
    if ($LASTEXITCODE -ne 0) { throw 'Launcher compilation failed.' }
    if ((Get-FileHash -LiteralPath $payload -Algorithm SHA256).Hash -ne $hash) { throw 'Packaging input changed.' }
    [IO.File]::Copy($built,$output,$false)
    Get-FileHash -LiteralPath $output -Algorithm SHA256
} finally {
    foreach($file in @($built,$icon,$stamp)) {
        if ([IO.File]::Exists($file)) { [IO.File]::Delete($file) }
    }
    if ([IO.Directory]::Exists($stage)) { [IO.Directory]::Delete($stage,$false) }
}