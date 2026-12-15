param([string]$Engine = "$env:USERPROFILE\Epic Games\UE_5.9\Engine")
$ErrorActionPreference = 'Stop'
$builder = Join-Path $Engine 'Build\BatchFiles\Build.bat'
if (-not (Test-Path -LiteralPath $builder)) { throw "Unreal Engine 5.9 not found at $Engine" }

# MSVC may decode the UTF-8 response file using the current ANSI code page.
# Use a local ASCII junction for this build only. Never copy the source or the map.
$root = $PSScriptRoot
$aliasPath = $null
if ($root -match '[^\x00-\x7F]') {
    $candidate = Join-Path ([IO.Path]::GetTempPath()) 'K77-EditorBuild'
    if (Test-Path -LiteralPath $candidate) { throw "Build path in use: $candidate" }
    $link = New-Item -ItemType Junction -Path $candidate -Target $root
    $aliasPath = $link.FullName
    $root = $aliasPath
}
try {
    & $builder Kontur77Editor Win64 Development "-Project=$root\Kontur77.uproject" -NoHotReloadFromIDE -MaxParallelActions=4
    $code = $LASTEXITCODE
} finally {
    if ($aliasPath) {
        $link = Get-Item -LiteralPath $aliasPath
        if ($link.LinkType -eq 'Junction' -and $link.Target -eq $PSScriptRoot) {
            [IO.Directory]::Delete($aliasPath, $false)
        }
    }
}
exit $code
