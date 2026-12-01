param(
  [string]$EnvFile = (Join-Path $PSScriptRoot "..\.env"),
  [string]$OutputDir = (Join-Path $PSScriptRoot "..\backups"),
  [string]$Database = ""
)

$ErrorActionPreference = "Stop"

function Get-DotEnv([string]$Path) {
  $map = @{}
  if (!(Test-Path $Path)) { return $map }
  foreach ($line in Get-Content $Path) {
    if ($line -match '^\s*#' -or $line -notmatch '=') { continue }
    $k, $v = $line -split '=', 2
    $map[$k.Trim()] = $v.Trim()
  }
  return $map
}

$envMap = Get-DotEnv $EnvFile
$dbHost = if ($envMap.DB_HOST) { $envMap.DB_HOST } else { "127.0.0.1" }
$dbPort = if ($envMap.DB_PORT) { $envMap.DB_PORT } else { "3306" }
$dbUser = if ($envMap.DB_USER) { $envMap.DB_USER } else { "root" }
$dbPass = if ($null -ne $envMap.DB_PASSWORD) { $envMap.DB_PASSWORD } else { "" }
$dbName = if ($Database) { $Database } elseif ($envMap.DB_NAME) { $envMap.DB_NAME } else { "rekrutmen_asisten_dosen" }

$mysqldump = Get-Command mysqldump -ErrorAction SilentlyContinue
if (!$mysqldump) { throw "mysqldump not found in PATH. Install MySQL client tools or add to PATH." }

New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$outFile = Join-Path $OutputDir "$dbName-$stamp.sql"

$prev = $env:MYSQL_PWD
try {
  $env:MYSQL_PWD = $dbPass
  # No --databases: dump is portable for restore into a differently named temp DB.
  & $mysqldump.Source --host=$dbHost --port=$dbPort --user=$dbUser --single-transaction --routines --triggers --events $dbName --result-file=$outFile
  if ($LASTEXITCODE -ne 0) { throw "mysqldump failed with exit code $LASTEXITCODE" }
} finally {
  $env:MYSQL_PWD = $prev
}

Write-Output "Backup created: $outFile"
