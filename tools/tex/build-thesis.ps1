param(
    [switch]$Open
)

$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot = (Resolve-Path (Join-Path $here '..\..')).Path
$tectonic = Join-Path $here 'tectonic.exe'
$paperDir = Join-Path $repoRoot 'projects\thesis\paper'
$outDir = Join-Path $paperDir 'build'
$pdf = Join-Path $outDir 'main.pdf'

if (-not (Test-Path -LiteralPath $tectonic)) {
    throw "Portable Tectonic not found: $tectonic"
}
if (-not (Test-Path -LiteralPath (Join-Path $paperDir 'main.tex'))) {
    throw "LaTeX source not found: $paperDir\main.tex"
}

New-Item -ItemType Directory -Force -Path $outDir | Out-Null
Push-Location $paperDir
try {
    & $tectonic --outdir $outDir --keep-logs main.tex
    if ($LASTEXITCODE -ne 0) {
        throw "Tectonic failed with exit code $LASTEXITCODE. Read $outDir\main.log"
    }
}
finally {
    Pop-Location
}

Write-Host "PDF: $pdf"
if ($Open) {
    Start-Process -FilePath $pdf
}
