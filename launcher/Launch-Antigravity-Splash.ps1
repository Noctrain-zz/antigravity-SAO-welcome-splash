param(
    [switch]$LaunchRealAntigravity,
    [switch]$SetupShortcut
)

$ErrorActionPreference = 'Stop'

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$indexPath = Join-Path $scriptDir 'index.html'
$userConfigJsPath = Join-Path $scriptDir 'user-config.js'
$pluginConfigPath = Join-Path (Split-Path -Parent $scriptDir) 'config.json'
$localConfigPath = Join-Path $scriptDir 'config.json'
$realExe = Join-Path $env:LOCALAPPDATA 'Programs\antigravity\Antigravity.exe'

if (-not (Test-Path $indexPath)) {
    Write-Error "未找到启动器页面: $indexPath"
    exit 1
}

# 生成独立引导快捷方式
if ($SetupShortcut) {
    $desktopDir = [Environment]::GetFolderPath('Desktop')
    $shortcutPath = Join-Path $desktopDir 'Antigravity 启动器.lnk'
    $wsh = New-Object -ComObject WScript.Shell
    $sc = $wsh.CreateShortcut($shortcutPath)
    $sc.TargetPath = 'powershell.exe'
    $sc.Arguments = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$($MyInvocation.MyCommand.Path)`" -LaunchRealAntigravity"
    $sc.WorkingDirectory = $scriptDir
    $sc.Description = 'Antigravity 启动器（开屏欢迎动画）'
    if (Test-Path $realExe) {
        $sc.IconLocation = "$realExe,0"
    }
    $sc.Save()
    Write-Output "SHORTCUT_CREATED:$shortcutPath"
    if (-not $LaunchRealAntigravity) {
        exit 0
    }
}

# 读取共享配置文件并同步生成 user-config.js
$configObj = $null
$activeConfigFile = if (Test-Path $pluginConfigPath) { $pluginConfigPath } elseif (Test-Path $localConfigPath) { $localConfigPath } else { $null }
if ($activeConfigFile) {
    try {
        $configObj = Get-Content -Path $activeConfigFile -Raw -Encoding UTF8 | ConvertFrom-Json
        $jsonBody = $configObj | ConvertTo-Json -Depth 6
        $jsContent = "// Auto-synced from $activeConfigFile`r`nwindow.__ANTIGRAVITY_SPLASH_CONFIG__ = $jsonBody;"
        Set-Content -Path $userConfigJsPath -Value $jsContent -Encoding UTF8
    } catch {
        $configObj = $null
    }
}

$pacing = if ($configObj -and $configObj.pacingMode) { [string]$configObj.pacingMode } else { 'full' }

$edgeCandidates = @(
    'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
    'C:\Program Files\Microsoft\Edge\Application\msedge.exe'
)
$edgeExe = $edgeCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edgeExe) {
    Start-Process $indexPath
    exit 0
}

$fileUri = ([System.Uri]$indexPath).AbsoluteUri
$query = if ($LaunchRealAntigravity) { '?mode=window&launch=real' } else { '?mode=window' }
$targetUrl = "$fileUri$query"

$profileDir = Join-Path $env:TEMP 'AntigravitySplashEdgeProfile'
if (-not (Test-Path $profileDir)) {
    New-Item -ItemType Directory -Path $profileDir -Force | Out-Null
}

$edgeArgs = @(
    "--app=$targetUrl",
    "--user-data-dir=$profileDir",
    '--window-size=1040,680',
    '--no-first-run',
    '--disable-features=msEdgeSidebarV2'
)

$splashProc = Start-Process -FilePath $edgeExe -ArgumentList $edgeArgs -PassThru

if ($LaunchRealAntigravity) {
    Start-Sleep -Milliseconds 1600

    if (Test-Path $realExe) {
        Start-Process -FilePath $realExe
    } else {
        Write-Warning "未找到 Antigravity 主程序: $realExe"
    }

    $remainMs = if ($pacing -eq 'fast') { 1300 } else { 4450 }
    Start-Sleep -Milliseconds $remainMs

    if ($splashProc -and -not $splashProc.HasExited) {
        try {
            $splashProc.CloseMainWindow() | Out-Null
            Start-Sleep -Milliseconds 300
            if (-not $splashProc.HasExited) {
                $splashProc.Kill()
            }
        } catch {
            # 忽略已关闭情况
        }
    }
}
