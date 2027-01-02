param([switch]$ProbeOnly)
$ErrorActionPreference = 'Stop'
# Use Windows PowerShell as the stable task entry point across app updates.
$runtime = Get-AppxPackage 'OpenAI.CodexPrimaryRuntime*' | Sort-Object Version -Descending |
  ForEach-Object { Join-Path $_.InstallLocation 'dependencies\node\bin' } |
  Where-Object { Test-Path (Join-Path $_ 'node.exe') } | Select-Object -First 1
$package = Get-AppxPackage 'OpenAI.Codex' | Select-Object -First 1
if ($package) { $env:Path = (Join-Path $package.InstallLocation 'app\resources') + ';' + $env:Path }
if ($runtime) { $env:Path = $runtime + ';' + $env:Path }
$arguments = @((Join-Path $PSScriptRoot 'monitor-korean-history-exams.cjs'))
if ($ProbeOnly) { $arguments += '--probe' }
& node.exe @arguments
exit $LASTEXITCODE
