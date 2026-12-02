<div align="center">

<img src="../assets/logo.svg" width="88" height="88" alt="Antigravity SAO Welcome Splash Logo" />

# Antigravity SAO Welcome Splash

**面向 Google Antigravity 的零侵入 DWM 逐像素真透明开屏动画与主题工作台插件**

[English](../README.md) | **简体中文（当前）**

单线连笔书法丝带 · 双穿梭风格（星爆跃迁 / 液态流光）· 三窗口显露过渡 · 右侧实时预览工作台 · 低内存事件驱动托盘守护

[**效果截图**](#效果截图) · [**零侵入安全架构**](#零侵入安全架构) · [**快速开始**](#快速开始) · [**配置说明**](#配置说明) · [**更新日志**](../CHANGELOG.md) · [**开源许可**](../LICENSE)

<p>
  <img src="https://img.shields.io/badge/Version-1.5.0-0f172a?style=flat-square" alt="Version 1.5.0" />
  <img src="https://img.shields.io/badge/Platform-Windows%2010%20%7C%2011-1e293b?style=flat-square" alt="Platform Windows" />
  <img src="https://img.shields.io/badge/Overlay-.NET%208%20WinForms%20%2B%20WebView2-2563eb?style=flat-square" alt="Overlay Stack" />
  <img src="https://img.shields.io/badge/Zero--Invasive-No%20ASAR%20%7C%20No%20CDP-10b981?style=flat-square" alt="Zero Invasive" />
  <a href="../LICENSE"><img src="https://img.shields.io/badge/License-MIT-3186ff?style=flat-square" alt="License MIT" /></a>
</p>

<img src="../assets/screenshots/hero-hyper-burst.png" width="100%" alt="Antigravity SAO Welcome Splash — 星爆跃迁击穿帧" />

<sub>所有展示图均由本仓库 Canvas 2D 动效引擎离线直出。</sub>

</div>

> **非官方关联与商标声明**
>
> **Antigravity SAO Welcome Splash（`antigravity-SAO-welcome-splash`）为独立开源项目，与 Google LLC 无任何隶属、合作或官方背书关系。**
> 文中提及的 “Antigravity”、“Google” 与 “Gemini” 仅用于兼容性及配色风格说明。

---

## 核心亮点

- **严格零侵入 DWM 逐像素真透明遮罩**：绝不修改 Antigravity 客户端安装目录或 ASAR 包，绝不使用 CDP 调试端口注入或绕过 CSP。基于标准 Windows DWM（`DwmExtendFrameIntoClientArea(-1)` + `DWMWA_EXTENDED_FRAME_BOUNDS`）与 WebView2 透明合成，像素级对齐主窗口播放开屏动画。
- **单线连笔书法 + 变宽流光丝带**：内置 `PacificoSLO` 94 字符三次贝塞尔单线字库，叠加光学字距、尾笔出锋优化、不穿圆腹的 C¹ 连笔游丝与预烘焙 `Path2D` 三层霓虹丝带（支持留空仅写 `"Welcome"`、任意英文连笔昵称及中文行楷光绘兼容）。
- **双穿梭动效 × 三窗口显露**：
  - **穿梭风格（`warpStyle`）**：**星爆跃迁 (`hyper-burst`，默认)**（高压缩奇点坍缩 + FUI 刻度锁焦环 + 击穿微震动 + 全宽水平炫光 + 强矢量色散 + 8 层正置棱光穿梭通道 + 44 条流光）与 **液态流光 (`liquid-aura`)**（有机弹性呼吸 + 3 团公转棱镜光晕球 + 5 层玻璃折射柔光星环 + 四边活体流光）。
  - **窗口显露（`revealStyle`）**：**超新星光幕 (`supernova-bloom`，默认)**（主题光辉峰值掩护暗夜退场 + 18 束余烬流光飘散）、**聚光显露 (`bezel-wash`)**（中心径向羽化散开，光能聚敛至四边棱镜光带后收隐）与 **柔光淡出 (`classic-fade`)**。
- **左右分栏实时预览与手动播放**：在侧边栏打开 **Welcome Splash**，点击 **「个性化设置」** 后，在右侧面板切换任意预设配色、穿梭风格、显露方式、节奏或修改昵称，左侧画布均会**立即重播预览**；顶部工具栏、欢迎页与抽屉底部均配有手动播放按钮。
- **精准 Z-Order 贴合，不遮挡输入法与其它窗口**：通过 6 重主窗口特征过滤（严格限定 `Chrome_WidgetWin_1`、无 Owner、排除工具/无激活浮层、主窗体边框、`>= 480x320`、排除独立 DevTools），彻底杜绝输入法候选框误触发；同时移除全局 `TopMost`，将遮罩精确夹在目标主窗口正上方，绝不遮挡搜狗等输入法候选窗与切换后的其它软件。
- **极低常驻内存守护**：通过 Explorer Shell COM（`ShellExecute`）脱离客户端进程树，基于 `SetWinEventHook` 事件监听与 `EmptyWorkingSet` 内存修剪实现超低常驻占用。

---

## 效果截图

<table>
  <tr>
    <td width="50%" align="center">
      <img src="../assets/screenshots/stage-calligraphy.png" alt="单线连笔书法丝带" />
      <br /><sub><strong>Stage 1 · 单线连笔书法</strong> — <code>PacificoSLO</code> + C¹ 游丝桥接 + 三层流光</sub>
    </td>
    <td width="50%" align="center">
      <img src="../assets/screenshots/stage-liquid-aura.png" alt="液态流光穿梭风格" />
      <br /><sub><strong>Stage 4 · 液态流光</strong> — 玻璃折射柔光星环与四边活体流光</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="../assets/screenshots/studio-panel.png" width="92%" alt="左右分栏实时预览工作台" />
      <br /><sub><strong>实时预览工作台</strong> — 左侧实时预览画布 + 右侧主题/动效/显露控制面板</sub>
    </td>
  </tr>
</table>

---

## 动效管线与风格矩阵

### 五阶段时间轴（`5.80s` 完整版 / `2.50s` 迅捷版 / 智能日常）

| 阶段 | 时间窗口（完整版） | 视觉表现 |
| :--- | :--- | :--- |
| **Stage 1** | `0.18s – 2.18s` | 单线连笔手写 `"Welcome"`（及可选昵称），预烘焙 `Path2D` 变宽丝带 + 彗星笔尖发光 |
| **Stage 2** | `2.18s – 2.82s` | 3 点 → 12 点连续变宽引导弧，尾端平滑收束并以严格竖直切线 `(0, +1)` 汇入星光顶角 |
| **Stage 3** | `2.82s – 3.45s` | 逆时针单路径连续勾勒官方四分之一圆弧星光 + `512x512` 预烘焙星光精灵渐亮 |
| **Stage 4** | `3.38s – 4.96s` | 奇点蓄力击穿 + **星爆跃迁**（8 层棱光穿梭通道）或 **液态流光**（玻璃星环与边缘流光） |
| **Stage 5** | `4.82s – 5.80s` | `REVEAL:<progress>` 逐像素透出真实 Antigravity 工作台 + 提前开启 `WS_EX_TRANSPARENT` 点击穿透 |

### 主题配色预设

| 预设 ID | 名称 | 说明 |
| :--- | :--- | :--- |
| `antigravity-blue` | Antigravity 星光蓝（默认） | 贴合客户端调性的经典纯蓝星光渐变 |
| `gemini-four-color` | Gemini 四色官方 | 蓝 · 绿 · 黄 · 红四角融光标准渐变 |
| `gemini-advanced` | Gemini Advanced 绯红 | 蓝紫向珊瑚绯红过渡的典藏高阶色调 |
| `monochrome-frost` | 极简星银 | 高对比度星白银灰极简暗色美学 |
| `custom` | 自定义色板 | 自由调配 `primary` / `secondary` / `accent` 三色 |

---

## 零侵入安全架构

```text
Antigravity.exe（宿主零修改）
   │
   ├─► MCP Server (server/mcp-server.mjs)
   │     ├─ 唯一侧栏入口: open_splash_settings (ui://welcome-splash/panel.html)
   │     ├─ 工具集: open_splash_settings, get_splash_config, save_splash_config
   │     └─ 异步非阻塞启动托盘守护校验（首次安装零卡顿）
   │
   └─► 托盘守护 (overlay/AntigravitySplashOverlay.exe --watch)
         ├─ Explorer Shell COM (ShellExecute) 脱离客户端 Job Object
         ├─ SetWinEventHook (EVENT_OBJECT_SHOW / EVENT_SYSTEM_FOREGROUND)
         ├─ 6 重主窗口过滤 (Chrome_WidgetWin_1、无 Owner、非浮层、>= 480x320、排除 DevTools)
         └─ 拉起 --play-now 遮罩，通过 DWMWA_EXTENDED_FRAME_BOUNDS 与 ResolveOverlayZOrder 精准贴合
```

---

## 快速开始

### 环境要求
- **操作系统**：Windows 10 / Windows 11（内置或已安装 Microsoft Edge WebView2 Runtime）
- **桌面遮罩运行时**：[.NET 8 Windows Desktop Runtime (x64)](https://dotnet.microsoft.com/download/dotnet/8.0)（运行 `overlay/` 预编译透明开屏遮罩必需）
- **MCP 服务运行时**：Node.js（用于运行零依赖 MCP Server）
- **可选（仅开发或源码自编译需要）**：`.NET 8 SDK`（仓库 `overlay/` 已附带 Release 预编译产物，常规用户无需安装 SDK）

### 安装步骤

1. 将本仓库克隆至 Antigravity 插件目录：
   ```powershell
   git clone https://github.com/Noctrain-zz/antigravity-SAO-welcome-splash.git "$env:USERPROFILE\.gemini\config\plugins\antigravity-SAO-welcome-splash"
   ```
   *(如目录中已存在旧版同名插件，请只保留一份插件目录，切勿保留重复目录。)*
2. 在 Antigravity 插件管理页面启用 **Antigravity SAO Welcome Splash**（首次启用时将自动异步注册登录自启并启动系统托盘蓝色星光守护）。
3. 在 Antigravity 左侧边栏打开 **Welcome Splash**，点击 **「个性化设置」** 自由调配主题、昵称、穿梭风格与显露方式并实时在左侧预览，满意后点击 **「保存配置」**。
4. 之后每次打开或重启 Antigravity 主窗口，都将自动在窗口正上方播放透明开屏动画。

---

## 配置说明

用户配置持久化保存在 `config.json`（默认已被 `.gitignore` 忽略），完整模板见 [`config.example.json`](../config.example.json)：

| 配置项 | 可选值 | 默认值 |
| :--- | :--- | :--- |
| `nickname` | 字符串（0–24 字符；留空仅书写 `"Welcome"`） | `""` |
| `starTheme` | `antigravity-blue` \| `gemini-four-color` \| `gemini-advanced` \| `monochrome-frost` \| `custom` | `"antigravity-blue"` |
| `textTheme` | `follow` \| `blue-gold` \| 任意预设 ID | `"follow"` |
| `fxTheme` | `follow` \| 任意预设 ID | `"follow"` |
| `pacingMode` | `full` (`5.8s`) \| `fast` (`2.5s`) \| `smart`（每日首次完整，后续迅捷） | `"full"` |
| `warpStyle` | `hyper-burst` \| `liquid-aura` | `"hyper-burst"` |
| `revealStyle` | `supernova-bloom` \| `bezel-wash` \| `classic-fade` | `"supernova-bloom"` |

---

## 从源码编译

编译前需先停止托盘守护释放文件锁，编译完成后重新拉起并核验状态：

```powershell
$root = "$env:USERPROFILE\.gemini\config\plugins\antigravity-SAO-welcome-splash"
$exe  = "$root\overlay\AntigravitySplashOverlay.exe"

Start-Process $exe -ArgumentList '--stop-watcher' -Wait -NoNewWindow
dotnet build "$root\overlay-src\AntigravitySplashOverlay.csproj" -c Release -o "$root\overlay"
Start-Process $exe -ArgumentList '--start-watcher','--plugin-root',$root -Wait -NoNewWindow
& $exe --status
```

---

## 停止后台监听与卸载

1. **临时退出监听**：右键系统托盘蓝色星光图标选择 **「退出后台监听」**，或执行：
   ```powershell
   .\overlay\AntigravitySplashOverlay.exe --stop-watcher
   ```
2. **清理开机自启并卸载**：
   ```powershell
   .\overlay\AntigravitySplashOverlay.exe --stop-watcher
   .\overlay\AntigravitySplashOverlay.exe --disable-autostart
   ```
   随后从 `%USERPROFILE%\.gemini\config\plugins\` 删除插件目录即可。

---

## 开源许可与致谢

- 本项目基于 [MIT License](../LICENSE) 开源。
- 第三方组件与开源资产归属详见 [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md)（含 `akzhy/Vara` `PacificoSLO` SIL OFL 1.1 / MIT、`perfect-freehand` 与 Microsoft Edge WebView2 SDK）。
