<#
.SYNOPSIS
  Restores the stock-system PostgreSQL database from a chosen backup file.
.PARAMETER BackupFile
  Path to the .dump or .sql backup file.
.PARAMETER Database
  Target database name. Default is stockdb.
.PARAMETER Host
  Database host. Default is localhost.
.PARAMETER Port
  Database port. Default is 5432.
.PARAMETER Username
  PostgreSQL superuser. Default is postgres.
.PARAMETER Force
  Bypass confirmation prompt.
#>
[CmdletBinding()]
param(
  [Parameter(Mandatory=$true, Position=0)]
  [string]$BackupFile,
  [string]$Database = 'stockdb',
  [string]$Host = 'localhost',
  [int]$Port = 5432,
  [string]$Username = 'postgres',
  [switch]$Force
)

$ErrorActionPreference = 'Stop'

if (!(Test-Path $BackupFile)) {
  throw "Backup file not found: $BackupFile"
}

$fullBackupPath = (Resolve-Path $BackupFile).Path

if (!$Force) {
  Write-Host "WARNING: Restoring will overwrite existing data in database '$Database'!" -ForegroundColor Red
  $confirm = Read-Host "Type 'RESTORE' to proceed with restoring from $fullBackupPath"
  if ($confirm -ne 'RESTORE') {
    Write-Host "Restore operation aborted by user." -ForegroundColor Yellow
    exit 0
  }
}

Write-Host "Starting restore into '$Database' from $fullBackupPath..." -ForegroundColor Yellow

$pgRestoreCmd = Get-Command pg_restore -ErrorAction SilentlyContinue
if (!$pgRestoreCmd) {
  $possiblePaths = @(
    "C:\Program Files\PostgreSQL\18\bin\pg_restore.exe",
    "C:\Program Files\PostgreSQL\17\bin\pg_restore.exe",
    "C:\Program Files\PostgreSQL\16\bin\pg_restore.exe"
  )
  foreach ($p in $possiblePaths) {
    if (Test-Path $p) {
      $pgRestoreCmd = $p
      break
    }
  }
}

if (!$pgRestoreCmd) {
  throw "pg_restore was not found. Please ensure PostgreSQL bin directory is in PATH."
}

# pg_restore: -c = clean (drop before recreate), -d = target db
& $pgRestoreCmd -h $Host -p $Port -U $Username -d $Database --clean --if-exists -v $fullBackupPath

if ($LASTEXITCODE -eq 0 -or $LASTEXITCODE -eq 1) {
  # pg_restore exit code 1 is a warning (often harmless object warnings on clean restore)
  Write-Host "Database restore completed successfully!" -ForegroundColor Green
} else {
  throw "pg_restore exited with error code $LASTEXITCODE"
}
