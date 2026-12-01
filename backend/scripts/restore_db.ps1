param(
  [Parameter(Mandatory = $true)][string]$InputFile,
  [string]$EnvFile = (Join-Path $PSScriptRoot "..\.env"),
  [string]$Database = "",
  [switch]$Force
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

if (!(Test-Path $InputFile)) { throw "Input file not found: $InputFile" }

$envMap = Get-DotEnv $EnvFile
$dbHost = if ($envMap.DB_HOST) { $envMap.DB_HOST } else { "127.0.0.1" }
$dbPort = if ($envMap.DB_PORT) { $envMap.DB_PORT } else { "3306" }
$dbUser = if ($envMap.DB_USER) { $envMap.DB_USER } else { "root" }
$dbPass = if ($null -ne $envMap.DB_PASSWORD) { $envMap.DB_PASSWORD } else { "" }
$dbName = if ($Database) { $Database } elseif ($envMap.DB_NAME) { $envMap.DB_NAME } else { "rekrutmen_asisten_dosen" }

$mysql = Get-Command mysql -ErrorAction SilentlyContinue
if (!$mysql) { throw "mysql client not found in PATH. Install MySQL client tools or add to PATH." }

if (-not $Force) {
  $confirm = Read-Host "Restore will overwrite data in '$dbName' on $dbHost`:$dbPort. Type database name to continue"
  if ($confirm -ne $dbName) { throw "Restore cancelled." }
}

$prev = $env:MYSQL_PWD
try {
  $env:MYSQL_PWD = $dbPass
  $createSql = "CREATE DATABASE IF NOT EXISTS ``$dbName`` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
  & $mysql.Source --host=$dbHost --port=$dbPort --user=$dbUser -e $createSql
  if ($LASTEXITCODE -ne 0) { throw "mysql create database failed with exit code $LASTEXITCODE" }
  Get-Content $InputFile -Raw | & $mysql.Source --host=$dbHost --port=$dbPort --user=$dbUser $dbName
  if ($LASTEXITCODE -ne 0) { throw "mysql restore failed with exit code $LASTEXITCODE" }
} finally {
  $env:MYSQL_PWD = $prev
}

Write-Output "Restore completed: $dbName"
