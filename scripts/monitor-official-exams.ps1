param([switch]$ProbeOnly, [switch]$TaxLogin)
$ErrorActionPreference = 'Stop'
$runtime = Get-AppxPackage 'OpenAI.CodexPrimaryRuntime*' | Sort-Object Version -Descending |
  ForEach-Object { Join-Path $_.InstallLocation 'dependencies\node\bin' } |
  Where-Object { Test-Path (Join-Path $_ 'node.exe') } | Select-Object -First 1
$package = Get-AppxPackage 'OpenAI.Codex' | Sort-Object Version -Descending | Select-Object -First 1
if ($package) { $env:Path = (Join-Path $package.InstallLocation 'app\resources') + ';' + $env:Path }
if ($runtime) { $env:Path = $runtime + ';' + $env:Path }
$python = Join-Path $env:LOCALAPPDATA 'Python\pythoncore-3.15-64\python.exe'
if (!(Test-Path $python)) { $python = (Get-Command python.exe -ErrorAction Stop).Source }
$arguments = @((Join-Path $PSScriptRoot 'monitor_official_exams.py'))
if ($ProbeOnly) { $arguments += '--probe' }
if ($TaxLogin) { $arguments += '--tax-login' }
& $python @arguments
exit $LASTEXITCODE
