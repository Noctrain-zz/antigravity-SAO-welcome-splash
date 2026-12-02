$ErrorActionPreference = 'Stop'

$repoRoot = Split-Path -Parent $PSScriptRoot
$distDir = Join-Path $repoRoot 'dist'
$stageDir = Join-Path $distDir 'stage'
$publishDir = Join-Path $distDir 'installer-publish'
$zipPath = Join-Path $distDir 'antigravity-SAO-welcome-splash-win-x64.zip'
$embeddedPayload = Join-Path $repoRoot 'installer-src\plugin-payload.zip'
$installerCsproj = Join-Path $repoRoot 'installer-src\SplashInstaller.csproj'
$installerOutExe = Join-Path $distDir 'Antigravity-SAO-Welcome-Splash-Installer.exe'

Remove-Item $stageDir, $publishDir -Recurse -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Path $stageDir -Force | Out-Null

$rootFiles = @(
    'plugin.json',
    'mcp_config.json',
    'config.example.json',
    'LICENSE',
    'THIRD_PARTY_NOTICES.md'
)
foreach ($f in $rootFiles) {
    Copy-Item (Join-Path $repoRoot $f) (Join-Path $stageDir $f) -Force
}

$assetsDir = Join-Path $stageDir 'assets'
New-Item -ItemType Directory -Path $assetsDir -Force | Out-Null
Copy-Item (Join-Path $repoRoot 'assets\logo.svg') (Join-Path $assetsDir 'logo.svg') -Force

$launcherDest = Join-Path $stageDir 'launcher'
New-Item -ItemType Directory -Path $launcherDest -Force | Out-Null
$launcherFiles = @('themes.js', 'cursivePath.js', 'splashAnimation.js', 'index.html', 'styles.css', 'app.js')
foreach ($lf in $launcherFiles) {
    Copy-Item (Join-Path $repoRoot "launcher\$lf") (Join-Path $launcherDest $lf) -Force
}

$serverDest = Join-Path $stageDir 'server'
New-Item -ItemType Directory -Path $serverDest -Force | Out-Null
Copy-Item (Join-Path $repoRoot 'server\mcp-server.mjs') (Join-Path $serverDest 'mcp-server.mjs') -Force

$skillsDest = Join-Path $stageDir 'skills\welcome-splash'
New-Item -ItemType Directory -Path $skillsDest -Force | Out-Null
Copy-Item (Join-Path $repoRoot 'skills\welcome-splash\SKILL.md') (Join-Path $skillsDest 'SKILL.md') -Force

$overlayDest = Join-Path $stageDir 'overlay'
Copy-Item (Join-Path $repoRoot 'overlay') $overlayDest -Recurse -Force
Get-ChildItem $overlayDest -Include *.pdb,*.xml -Recurse -ErrorAction SilentlyContinue | Remove-Item -Force

if (Test-Path $zipPath) { Remove-Item $zipPath -Force }
Compress-Archive -Path (Join-Path $stageDir '*') -DestinationPath $zipPath -CompressionLevel Optimal
Copy-Item $zipPath $embeddedPayload -Force

dotnet publish $installerCsproj -c Release -r win-x64 --no-self-contained -o $publishDir
if ($LASTEXITCODE -ne 0) {
    throw "dotnet publish failed with exit code $LASTEXITCODE"
}

$builtExe = Join-Path $publishDir 'Antigravity-SAO-Welcome-Splash-Installer.exe'
if (-not (Test-Path $builtExe)) {
    throw "Missing published installer executable: $builtExe"
}
Copy-Item $builtExe $installerOutExe -Force

Remove-Item $stageDir, $publishDir -Recurse -Force -ErrorAction SilentlyContinue

Write-Output ("PORTABLE_ZIP: " + $zipPath + " (" + (Get-Item $zipPath).Length + " bytes)")
Write-Output ("INSTALLER_EXE: " + $installerOutExe + " (" + (Get-Item $installerOutExe).Length + " bytes)")
