param(
  [int]$Port = 8080
)

$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$serverScript = Join-Path $PSScriptRoot 'server.ps1'

# Locate bundled tools\cloudflared.exe first, then system PATH
$localCf = Join-Path $root 'tools\cloudflared.exe'
$cf = Get-Command cloudflared -ErrorAction SilentlyContinue
$cfPath = if (Test-Path $localCf) { $localCf } elseif ($cf) { $cf.Source } else {
  @(
    "$env:ProgramFiles\cloudflared\cloudflared.exe",
    "${env:ProgramFiles(x86)}\cloudflared\cloudflared.exe",
    "$env:LOCALAPPDATA\Microsoft\WinGet\Links\cloudflared.exe"
  ) | Where-Object { Test-Path $_ } | Select-Object -First 1
}

if (-not $cfPath) {
  Write-Host "ERROR: cloudflared not found. Install via: winget install Cloudflare.cloudflared" -ForegroundColor Red
  Read-Host "Press Enter to exit"
  exit 1
}

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Yellow
Write-Host "  HAPPY NEW YEAR 2027 - LOCAL SERVER + LIVE SHARE LINK" -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Yellow
Write-Host ""

# Pick first available port starting at $Port (avoids conflicts if preview is already open)
function Find-FreePort([int]$StartPort) {
  for ($p = $StartPort; $p -lt ($StartPort + 20); $p++) {
    $inUse = [System.Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners() | Where-Object { $_.Port -eq $p }
    if (-not $inUse) { return $p }
  }
  return $StartPort
}
$Port = Find-FreePort $Port

# Start local static server in background PowerShell process
$serverProc = Start-Process -FilePath "powershell.exe" `
  -ArgumentList @('-NoProfile','-ExecutionPolicy','Bypass','-File',"`"$serverScript`"",'-Port',"$Port",'-RootDir',"`"$root`"") `
  -WindowStyle Hidden -PassThru

Start-Sleep -Milliseconds 900

Write-Host "[1/2] Local server running at http://127.0.0.1:$Port/" -ForegroundColor Green
Write-Host "[2/2] Opening Cloudflare Quick Tunnel (keep this window open)..." -ForegroundColor Cyan
Write-Host ""

$logFile = Join-Path $env:TEMP "hny2027_cloudflared_$([Guid]::NewGuid().ToString('N')).log"
$cfProc = Start-Process -FilePath $cfPath `
  -ArgumentList @('tunnel','--url',"http://127.0.0.1:$Port",'--no-autoupdate','--logfile',"`"$logFile`"") `
  -WindowStyle Hidden -PassThru

try {
  $publicUrl = $null
  for ($i = 0; $i -lt 45; $i++) {
    Start-Sleep -Milliseconds 500
    if (Test-Path $logFile) {
      $content = Get-Content -LiteralPath $logFile -Raw -ErrorAction SilentlyContinue
      if ($content -match '(https://[a-z0-9-]+\.trycloudflare\.com)') {
        $publicUrl = $Matches[1]
        break
      }
    }
  }

  if ($publicUrl) {
    try { Set-Clipboard -Value $publicUrl } catch {}
    Write-Host "LIVE LINK READY (auto-copied to clipboard!):" -ForegroundColor Green
    Write-Host ""
    Write-Host "   $publicUrl" -ForegroundColor White -BackgroundColor DarkBlue
    Write-Host ""
    Write-Host "TIP: Paste this link in Facebook Messenger, tap the Search/Effects icon," -ForegroundColor Yellow
    Write-Host "     choose the Gift Wrap effect, and send it to her!" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Keep this window OPEN while she views the site." -ForegroundColor Gray
    Write-Host "Press Ctrl+C or close this window when done." -ForegroundColor Gray
  } else {
    Write-Host "Could not detect tunnel URL yet. Check log: $logFile" -ForegroundColor Red
  }

  Wait-Process -Id $cfProc.Id
} finally {
  if ($cfProc -and -not $cfProc.HasExited) { Stop-Process -Id $cfProc.Id -Force -ErrorAction SilentlyContinue }
  if ($serverProc -and -not $serverProc.HasExited) { Stop-Process -Id $serverProc.Id -Force -ErrorAction SilentlyContinue }
  Remove-Item -LiteralPath $logFile -Force -ErrorAction SilentlyContinue
}
