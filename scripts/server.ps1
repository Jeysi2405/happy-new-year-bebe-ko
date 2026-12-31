param(
  [int]$Port = 8080,
  [string]$RootDir = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
)

$ErrorActionPreference = 'Stop'

$mimeTypes = @{
  '.html' = 'text/html; charset=utf-8'
  '.htm'  = 'text/html; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.js'   = 'application/javascript; charset=utf-8'
  '.mjs'  = 'application/javascript; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'
  '.png'  = 'image/png'
  '.jpg'  = 'image/jpeg'
  '.jpeg' = 'image/jpeg'
  '.webp' = 'image/webp'
  '.gif'  = 'image/gif'
  '.svg'  = 'image/svg+xml'
  '.ico'  = 'image/x-icon'
  '.mp4'  = 'video/mp4'
  '.webm' = 'video/webm'
  '.m4a'  = 'audio/mp4'
  '.mp3'  = 'audio/mpeg'
  '.ogg'  = 'audio/ogg'
  '.woff2'= 'font/woff2'
}

$listener = New-Object System.Net.HttpListener
$prefix = "http://127.0.0.1:$Port/"
$listener.Prefixes.Add($prefix)
$listener.Start()

Write-Host "Local New Year server running at $prefix" -ForegroundColor Green
Write-Host "Serving directory: $RootDir" -ForegroundColor DarkGray

$rootFull = [System.IO.Path]::GetFullPath($RootDir)

try {
  while ($listener.IsListening) {
    $context = $listener.GetContext()
    $req = $context.Request
    $res = $context.Response

    try {
      $rawPath = [System.Uri]::UnescapeDataString($req.Url.AbsolutePath)
      if ($rawPath -eq '/' -or [string]::IsNullOrWhiteSpace($rawPath)) {
        $rawPath = '/index.html'
      }

      $relPath = $rawPath.TrimStart('/') -replace '/', '\'
      $candidate = [System.IO.Path]::GetFullPath((Join-Path $rootFull $relPath))

      if (-not $candidate.StartsWith($rootFull, [System.StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path -LiteralPath $candidate -PathType Leaf)) {
        $res.StatusCode = 404
        $bytes = [System.Text.Encoding]::UTF8.GetBytes('Not Found')
        $res.ContentType = 'text/plain; charset=utf-8'
        $res.ContentLength64 = $bytes.Length
        $res.OutputStream.Write($bytes, 0, $bytes.Length)
        $res.Close()
        continue
      }

      $ext = [System.IO.Path]::GetExtension($candidate).ToLowerInvariant()
      $contentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { 'application/octet-stream' }
      $fileInfo = Get-Item -LiteralPath $candidate
      $totalLen = $fileInfo.Length

      $res.ContentType = $contentType
      $res.Headers.Add('Accept-Ranges', 'bytes')
      $res.Headers.Add('Cache-Control', 'public, max-age=300')

      $rangeHeader = $req.Headers['Range']
      $start = [int64]0
      $end = $totalLen - 1

      if ($rangeHeader -and $rangeHeader -match '^bytes=(\d*)-(\d*)$') {
        if ($Matches[1] -ne '') {
          $start = [int64]$Matches[1]
          if ($Matches[2] -ne '') {
            $end = [int64]$Matches[2]
          }
        } elseif ($Matches[2] -ne '') {
          $suffixLen = [int64]$Matches[2]
          $start = [Math]::Max([int64]0, $totalLen - $suffixLen)
        }

        if ($start -ge $totalLen -or $start -gt $end) {
          $res.StatusCode = 416
          $res.Headers.Add('Content-Range', "bytes */$totalLen")
          $res.Close()
          continue
        }

        $end = [Math]::Min($end, $totalLen - 1)
        $chunkLen = $end - $start + 1
        $res.StatusCode = 206
        $res.Headers.Add('Content-Range', "bytes $start-$end/$totalLen")
        $res.ContentLength64 = $chunkLen
      } else {
        $chunkLen = $totalLen
        $res.StatusCode = 200
        $res.ContentLength64 = $chunkLen
      }

      if ($req.HttpMethod -ne 'HEAD') {
        $fs = [System.IO.File]::Open($candidate, [System.IO.FileMode]::Open, [System.IO.FileAccess]::Read, [System.IO.FileShare]::ReadWrite)
        try {
          $fs.Seek($start, [System.IO.SeekOrigin]::Begin) | Out-Null
          $buffer = New-Object byte[] 65536
          $remaining = $chunkLen
          while ($remaining -gt 0) {
            $toRead = [int][Math]::Min($buffer.Length, $remaining)
            $read = $fs.Read($buffer, 0, $toRead)
            if ($read -le 0) { break }
            $res.OutputStream.Write($buffer, 0, $read)
            $remaining -= $read
          }
        } finally {
          $fs.Dispose()
        }
      }

      $res.Close()
    } catch {
      try { $res.Abort() } catch {}
    }
  }
} finally {
  $listener.Stop()
  $listener.Close()
}
