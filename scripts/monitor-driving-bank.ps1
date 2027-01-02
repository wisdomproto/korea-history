param([switch]$ProbeOnly, [switch]$VerifyImport)
$ErrorActionPreference = 'Stop'
$runtime = Get-AppxPackage 'OpenAI.CodexPrimaryRuntime*' | Sort-Object Version -Descending |
  ForEach-Object { Join-Path $_.InstallLocation 'dependencies\node\bin' } |
  Where-Object { Test-Path (Join-Path $_ 'node.exe') } | Select-Object -First 1
if ($runtime) { $env:Path = $runtime + ';' + $env:Path }
$package = Get-AppxPackage 'OpenAI.Codex' | Sort-Object Version -Descending | Select-Object -First 1
if ($package) { $env:Path = (Join-Path $package.InstallLocation 'app\resources') + ';' + $env:Path }
$python = Join-Path $env:LOCALAPPDATA 'Python\pythoncore-3.15-64\python.exe'
if (!(Test-Path $python)) { $python = (Get-Command python.exe -ErrorAction Stop).Source }
$ffmpeg = Get-ChildItem -Path (Join-Path $env:LOCALAPPDATA 'Microsoft\WinGet\Packages\Gyan.FFmpeg*\ffmpeg*\bin\ffmpeg.exe') -ErrorAction SilentlyContinue | Select-Object -First 1
if ($ffmpeg) { $env:Path = $ffmpeg.DirectoryName + ';' + $env:Path }
$arguments = @((Join-Path $PSScriptRoot 'monitor-driving-bank.py'))
if ($ProbeOnly) { $arguments += '--probe' }
if ($VerifyImport) { $arguments += '--verify-import' }
& $python @arguments
exit $LASTEXITCODE
