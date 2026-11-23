<#
.SYNOPSIS
  Developer and operational shortcut script for Cirrus Marine Stock System.
.PARAMETER Task
  Task to run: 'run' (backend dev), 'frontend' (frontend dev), 'test', 'typecheck', 'build', 'migrate', 'backup', 'audit'
#>
[CmdletBinding()]
param(
  [Parameter(Mandatory=$true, Position=0)]
  [ValidateSet('run','frontend','test','typecheck','build','migrate','backup','audit','send-test-email','seed-marine')]
  [string]$Task,
  [Parameter(Position=1)]
  [string]$Email = "test@example.com"
)

$ErrorActionPreference = 'Stop'
$rootDir = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$backendDir = Join-Path $rootDir 'backend'
$frontendDir = Join-Path $rootDir 'frontend'

switch ($Task) {
  'run' {
    Write-Host "Starting Fastify Backend Server on http://127.0.0.1:3000..." -ForegroundColor Cyan
    Push-Location $backendDir
    try { npm.cmd run dev } finally { Pop-Location }
  }
  'frontend' {
    Write-Host "Starting Vite Frontend Dev Server on http://localhost:5173..." -ForegroundColor Cyan
    Push-Location $frontendDir
    try { npm.cmd run dev } finally { Pop-Location }
  }
  'test' {
    Write-Host "Running Backend Automated Test Suite..." -ForegroundColor Cyan
    Push-Location $backendDir
    try { npm.cmd test } finally { Pop-Location }
  }
  'typecheck' {
    Write-Host "Checking Backend TypeScript..." -ForegroundColor Cyan
    Push-Location $backendDir
    try { npm.cmd run typecheck } finally { Pop-Location }

    Write-Host "Checking Frontend TypeScript..." -ForegroundColor Cyan
    Push-Location $frontendDir
    try { npx.cmd tsc --noEmit } finally { Pop-Location }
    Write-Host "All TypeScript checks passed!" -ForegroundColor Green
  }
  'build' {
    Write-Host "Building Backend..." -ForegroundColor Cyan
    Push-Location $backendDir
    try { npm.cmd run build } finally { Pop-Location }

    Write-Host "Building Frontend (Production Bundle)..." -ForegroundColor Cyan
    Push-Location $frontendDir
    try { npm.cmd run build } finally { Pop-Location }
    Write-Host "All builds completed successfully!" -ForegroundColor Green
  }
  'migrate' {
    Write-Host "Applying Drizzle Migrations to Database..." -ForegroundColor Cyan
    Push-Location $backendDir
    try { npm.cmd run db:migrate } finally { Pop-Location }
  }
  'backup' {
    Write-Host "Invoking Database Backup Script..." -ForegroundColor Cyan
    & (Join-Path $PSScriptRoot 'backup.ps1')
  }
  'audit' {
    Write-Host "Running npm security audit on backend..." -ForegroundColor Cyan
    Push-Location $backendDir
    try { npm.cmd audit } finally { Pop-Location }

    Write-Host "Running npm security audit on frontend..." -ForegroundColor Cyan
    Push-Location $frontendDir
    try { npm.cmd audit } finally { Pop-Location }
  }
  'send-test-email' {
    Write-Host "Sending test alert email to $Email..." -ForegroundColor Cyan
    Push-Location $backendDir
    try { npx.cmd tsx scripts/send-test-email.ts $Email } finally { Pop-Location }
  }
  'seed-marine' {
    Write-Host "Seeding realistic marine products & stock into database..." -ForegroundColor Cyan
    Push-Location $backendDir
    try { npx.cmd tsx scripts/seed-marine-products.ts } finally { Pop-Location }
  }
}
