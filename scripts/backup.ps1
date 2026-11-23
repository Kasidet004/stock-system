<#
.SYNOPSIS
  Backs up the stock-system PostgreSQL database (stockdb) to a timestamped archive.
.PARAMETER BackupDir
  Target directory for database backups. Default is ./backups.
.PARAMETER Database
  Target database name. Default is stockdb.
.PARAMETER Host
  Database host. Default is localhost.
.PARAMETER Port
  Database port. Default is 5432.
.PARAMETER Username
  PostgreSQL superuser or backup role. Default is postgres.
#>
[CmdletBinding()]
param(
  [string]$BackupDir = (Join-Path $PSScriptRoot '..\backups'),
  [string]$Database = 'stockdb',
  [string]$Host = 'localhost',
  [int]$Port = 5432,
  [string]$Username = 'postgres'
)

$ErrorActionPreference = 'Stop'

if (!(Test-Path $BackupDir)) {
  New-Item -ItemType Directory -Path $BackupDir -Force | Out-Null
  Write-Host "Created backup directory: $BackupDir" -ForegroundColor Cyan
}

$timestamp = Get-Date -Format 'yyyyMMdd_HHmmss'
$backupFileName = "${Database}_backup_${timestamp}.dump"
$backupFilePath = Join-Path $BackupDir $backupFileName

Write-Host "Starting backup of database '$Database'..." -ForegroundColor Yellow
Write-Host "Host: $Host:$Port | User: $Username | Target: $backupFilePath" -ForegroundColor DarkGray

# Check if pg_dump is available
$pgDumpCmd = Get-Command pg_dump -ErrorAction SilentlyContinue
if (!$pgDumpCmd) {
  # Common PostgreSQL installation locations on Windows
  $possiblePaths = @(
    "C:\Program Files\PostgreSQL\18\bin\pg_dump.exe",
    "C:\Program Files\PostgreSQL\17\bin\pg_dump.exe",
    "C:\Program Files\PostgreSQL\16\bin\pg_dump.exe"
  )
  foreach ($p in $possiblePaths) {
    if (Test-Path $p) {
      $pgDumpCmd = $p
      break
    }
  }
}

if (!$pgDumpCmd) {
  throw "pg_dump was not found in PATH or standard PostgreSQL installation directories. Please ensure PostgreSQL bin directory is in PATH."
}

# Execute pg_dump in custom archive format (-F c) with compression
& $pgDumpCmd -h $Host -p $Port -U $Username -F c -b -v -f $backupFilePath $Database

if ($LASTEXITCODE -eq 0 -and (Test-Path $backupFilePath)) {
  $sizeBytes = (Get-Item $backupFilePath).Length
  $sizeKB = [math]::Round($sizeBytes / 1024, 2)
  Write-Host "Backup completed successfully!" -ForegroundColor Green
  Write-Host "File: $backupFilePath ($sizeKB KB)" -ForegroundColor Green
} else {
  throw "pg_dump failed with exit code $LASTEXITCODE"
}
