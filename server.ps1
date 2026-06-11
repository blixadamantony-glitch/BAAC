$RootPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$Port = 4173
$Listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Any, $Port)

function Get-ContentType {
  param([string]$Path)

  switch ([System.IO.Path]::GetExtension($Path).ToLowerInvariant()) {
    ".html" { "text/html; charset=utf-8" }
    ".css" { "text/css; charset=utf-8" }
    ".js" { "text/javascript; charset=utf-8" }
    ".png" { "image/png" }
    ".jpg" { "image/jpeg" }
    ".jpeg" { "image/jpeg" }
    ".svg" { "image/svg+xml" }
    default { "application/octet-stream" }
  }
}

function Write-Response {
  param(
    [System.Net.Sockets.TcpClient]$Client,
    [int]$StatusCode,
    [string]$StatusText,
    [byte[]]$Body,
    [string]$ContentType
  )

  $Stream = $Client.GetStream()
  $Header = [Text.Encoding]::ASCII.GetBytes(
    "HTTP/1.1 $StatusCode $StatusText`r`nContent-Type: $ContentType`r`nContent-Length: $($Body.Length)`r`nConnection: close`r`n`r`n"
  )
  $Stream.Write($Header, 0, $Header.Length)
  $Stream.Write($Body, 0, $Body.Length)
}

Write-Host "BAAC Construction site is running at http://localhost:$Port/"
Write-Host "Keep this window open while viewing the site. Press Ctrl+C to stop."

$Listener.Start()

while ($true) {
  $Client = $Listener.AcceptTcpClient()

  try {
    $Stream = $Client.GetStream()
    $Stream.ReadTimeout = 1500
    $Buffer = New-Object byte[] 4096
    $Read = $Stream.Read($Buffer, 0, $Buffer.Length)
    if ($Read -le 0) {
      continue
    }

    $RequestText = [Text.Encoding]::ASCII.GetString($Buffer, 0, $Read)
    $RequestLine = ($RequestText -split "`r?`n")[0]

    $RequestPath = "index.html"
    if ($RequestLine -match "^GET /([^ ]*)") {
      $RequestPath = $Matches[1]
      if ([string]::IsNullOrWhiteSpace($RequestPath)) {
        $RequestPath = "index.html"
      }
    }

    $RequestPath = [Uri]::UnescapeDataString($RequestPath.Split("?")[0])
    $FilePath = [System.IO.Path]::GetFullPath([System.IO.Path]::Combine($RootPath, $RequestPath))

    if ((-not $FilePath.StartsWith($RootPath)) -or (-not [System.IO.File]::Exists($FilePath))) {
      $Body = [Text.Encoding]::UTF8.GetBytes("Not found")
      Write-Response $Client 404 "Not Found" $Body "text/plain; charset=utf-8"
      continue
    }

    $Bytes = [System.IO.File]::ReadAllBytes($FilePath)
    Write-Response $Client 200 "OK" $Bytes (Get-ContentType $FilePath)
  }
  finally {
    $Client.Close()
  }
}
