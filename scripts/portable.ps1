# Crea MoliChess portable in un solo file .exe (da lanciare dopo "npx tauri build").
# Risultato: release\MoliChess-<versione>-portable.exe
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$ver = (Get-Content "$root\package.json" -Raw | ConvertFrom-Json).version
$bin = if ($env:CARGO_TARGET_DIR) { "$env:CARGO_TARGET_DIR\release" } else { "$root\src-tauri\target\release" }
$env:MOLICHESS_BIN_DIR = $bin
if (-not (Test-Path "$bin\molichess.exe")) { throw "Manca molichess.exe: lancia prima 'npx tauri build'." }

# stessa versione dell'app nell'avviatore (Cargo.toml e icona/dati del file)
$p = "$root\portable"
$utf8 = New-Object System.Text.UTF8Encoding $false
$cargo = [IO.File]::ReadAllText("$p\Cargo.toml") -replace '(?m)^version = ".*"', "version = `"$ver`""
[IO.File]::WriteAllText("$p\Cargo.toml", $cargo, $utf8)
$n = $ver -replace '\.', ','
$rc = [IO.File]::ReadAllText("$p\app.rc") -replace 'VERSION \d+,\d+,\d+', "VERSION $n" -replace '"(File|Product)Version", ".*"', "`"`$1Version`", `"$ver`""
[IO.File]::WriteAllText("$p\app.rc", $rc, $utf8)

Push-Location $p
$prevTarget = $env:CARGO_TARGET_DIR
$env:CARGO_TARGET_DIR = "$p\target"   # l'avviatore ha sempre la sua cartella, anche se l'app e' compilata altrove
try {
  cargo build --release
  if ($LASTEXITCODE -ne 0) { throw "Compilazione dell'avviatore non riuscita." }
} finally { Pop-Location; if ($prevTarget) { $env:CARGO_TARGET_DIR = $prevTarget } else { Remove-Item Env:CARGO_TARGET_DIR -ErrorAction SilentlyContinue } }

New-Item -ItemType Directory -Force "$root\release" | Out-Null
$out = "$root\release\MoliChess-$ver-portable.exe"
Copy-Item -Force "$p\target\release\MoliChess-portable.exe" $out
Get-Item $out | Select-Object FullName, @{ n = 'MB'; e = { [math]::Round($_.Length / 1MB, 2) } }
