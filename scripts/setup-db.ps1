$mysql = "C:\Program Files\MariaDB 12.3\bin\mysql.exe"
$root = Resolve-Path (Join-Path $PSScriptRoot "..")

if (-not (Test-Path $mysql)) {
  Write-Error "mysql.exe bulunamadi."
  exit 1
}

& (Join-Path $PSScriptRoot "start-mariadb.ps1")
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$files = @(
  "001_schema.sql",
  "002_seed.sql",
  "004_profile.sql",
  "005_roles.sql",
  "006_categories.sql",
  "007_episode_extra.sql",
  "008_home_controls.sql"
)

foreach ($file in $files) {
  $sql = Join-Path $root "database\$file"
  if (Test-Path $sql) {
    Get-Content -Encoding utf8 $sql -Raw | & $mysql --default-character-set=utf8mb4 -u root -proot
  }
}
Write-Host "Veritabani hazir: hentaisea"
