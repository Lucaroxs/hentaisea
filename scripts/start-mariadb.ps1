$bin = "C:\Program Files\MariaDB 12.3\bin"
$ini = "C:\Program Files\MariaDB 12.3\data\my.ini"

if (-not (Test-Path "$bin\mysqld.exe")) {
  Write-Error "MariaDB bulunamadi. winget install MariaDB.Server ile kurun."
  exit 1
}

$tcp = New-Object System.Net.Sockets.TcpClient
try {
  $tcp.Connect("localhost", 3306)
  $tcp.Close()
  Write-Host "MariaDB zaten calisiyor (port 3306)."
  exit 0
} catch {}

Start-Process -FilePath "$bin\mysqld.exe" -ArgumentList "--defaults-file=`"$ini`"" -WindowStyle Hidden
Start-Sleep -Seconds 4

try {
  $tcp.Connect("localhost", 3306)
  $tcp.Close()
  Write-Host "MariaDB baslatildi."
} catch {
  Write-Error "MariaDB baslatilamadi."
  exit 1
}
