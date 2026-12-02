<div align="center">

<img src="../assets/logo.svg" width="88" height="88" alt="Antigravity SAO Welcome Splash Logo" />

# Antigravity SAO Welcome Splash

**把 *「Link Start!」* 的沉浸式启动仪式感带进 Google Antigravity —— 灵感源自《刀剑神域 (SAO)》的零侵入 DWM 逐像素真透明开屏动画与主题工作台插件**

[English](../README.md) | **简体中文（当前）**

单线连笔书法 · *Link Start!* 棱光穿梭隧道（星爆跃迁 / 液态流光）· DWM 逐像素破幕显露 · 左右分栏实时预览工作台 · 零常驻极速启动或 ~5 MB 轻量托盘守护

[**动态演示预览**](#link-start-动态演示) · [**效果截图**](#效果截图) · [**五阶段启动仪式**](#五阶段-link-start-启动仪式) · [**零侵入安全架构**](#零侵入安全架构) · [**快速开始**](#快速开始) · [**更新日志**](../CHANGELOG.md)

<p>
  <img src="https://img.shields.io/badge/Version-1.6.0-0f172a?style=flat-square" alt="Version 1.6.0" />
  <img src="https://img.shields.io/badge/Inspired%20by-SAO%20Link%20Start!-6366f1?style=flat-square" alt="Inspired by SAO Link Start" />
  <img src="https://img.shields.io/badge/Platform-Windows%2010%20%7C%2011-1e293b?style=flat-square" alt="Platform Windows" />
  <img src="https://img.shields.io/badge/Overlay-.NET%208%20WinForms%20%2B%20WebView2-2563eb?style=flat-square" alt="Overlay Stack" />
  <img src="https://img.shields.io/badge/Zero--Invasive-No%20ASAR%20%7C%20No%20CDP-10b981?style=flat-square" alt="Zero Invasive" />
  <a href="../LICENSE"><img src="https://img.shields.io/badge/License-MIT-3186ff?style=flat-square" alt="License MIT" /></a>
</p>

<a id="link-start-动态演示"></a>
<img src="../assets/demo/link-start-preview.webp" width="100%" alt="Antigravity SAO Welcome Splash — Link Start 五阶段完整动态演示" />

<sub>30fps 全流程动画直出实录（`gemini-four-color` + `hyper-burst` + `supernova-bloom`）· <a href="../assets/demo/link-start-preview.mp4">下载 / 查看高清 MP4 视频（`link-start-preview.mp4`，约 796 KB）</a></sub>

</div>

> **独立开源与灵感致敬声明**
>
> **Antigravity SAO Welcome Splash（`antigravity-SAO-welcome-splash`）为独立开源项目，与 Google LLC 及《刀剑神域 (Sword Art Online)》版权方无任何隶属或官方合作关系。**
> 本项目的棱光穿梭演出是对经典 *「Link Start!」* 启动仪式感的原创洁净室致敬；文中提及的 “Antigravity”、“Google” 与 “Gemini” 仅用于兼容性及配色风格描述。

---

## 为什么每次打开都要来一次 *Link Start!* ？

大多数桌面 IDE 启动时只是冷冰冰地弹出一个静态窗口。受到《刀剑神域 (Sword Art Online / SAO)》潜行启动序列的启发，**Antigravity SAO Welcome Splash** 将每次打开 Google Antigravity 的瞬间化作一场 **5 秒电影级光影潜行仪式**——以 DWM 逐像素真透明悬浮于主窗口正上方，在零修改客户端的前提下，最终破幕融入你的真实工作台。

### 核心亮点

- **标志性 *Link Start!* 棱光穿梭隧道（`星爆跃迁` · 默认）**：
  - **奇点锁焦**：40 条向心引力光丝与双层逆向旋转的 FUI 刻度校准环向中心星光极速收束坍缩。
  - **击穿爆发**：高频阻尼微震动、全宽变形水平炫光、强矢量径向色散、8 层正置棱光穿梭通道、44 条双速多普勒流光与 20 颗失重四芒星屑喷涌而出。
- **双穿梭风格自由切换（`星爆跃迁` / `液态流光`）**：偏爱柔和优雅的玻璃光学质感？可随时一键切换为 **液态流光 (`liquid-aura`)**——有机弹性呼吸、3 团公转棱镜光晕球、5 层玻璃折射柔光星环与四边活体边缘流光。
- **DWM 逐像素真透明破幕显露（`超新星光幕` / `聚光显露` / `柔光淡出`）**：基于 `DwmExtendFrameIntoClientArea(-1)` 与透明 WebView2 合成，支持在真实 Antigravity 界面上方以超新星光辉峰值或中心径向羽化（`REVEAL:<progress>`）透出工作台，并提前开启 `WS_EX_TRANSPARENT` 点击穿透。
- **单线连笔书法 + 变宽霓虹丝带**：内置 `PacificoSLO` 94 字符三次贝塞尔单线轨迹，结合光学字距、不穿圆腹的 C¹ 连笔游丝与预烘焙 `Path2D` 三层流光渲染（支持留空仅写 `"Welcome"`、任意英文连笔昵称及中文行楷光绘兼容）。
- **左右分栏实时预览工作台**：从左侧边栏打开 **Welcome Splash** 后点击 **「个性化设置」**，在右侧切换配色、穿梭风格、显露方式、节奏或输入昵称，左侧画布立即自动重播预览效果；顶部、欢迎页与抽屉底部均设有手动播放按钮。
- **双冷启动触发模式（`零常驻模式`默认 vs `后台监听模式`）**：反感后台常驻与开机自启？使用默认**零常驻模式**并在面板内一键生成独立桌面快捷方式 `Antigravity (Link Start).lnk`——点开即 0 延迟播放动画，播完彻底退出，**0 后台进程、0 托盘图标、0 开机自启**；习惯从任务栏/开始菜单/命令行任意入口启动的用户也可随时切换为**后台监听模式**（约 `5 MB` 内存、0% CPU）。
- **自适应加载巡航等待（Loading-Aware *Link Start!*）**：冷启动期间（`--launch` 或 `--wait-for-ready`），动画会在 SAO 穿梭高潮段（`t = 4.46s`）保持 60fps C¹ 连续速度平滑巡航（`星爆跃迁` 与 `液态流光` 双风格均支持，最长兜底 `8s`，随时点击或按 `Space`/`Esc` 可秒跳过），直到 Antigravity 加载完成并触发 MCP `initialize` 写入 `app-ready.signal` 后再顺滑揭幕进入就绪工作台。
- **动态参数继承与插件生态全兼容**：`LauncherHelper` 在每次零常驻启动时实时扫描开始菜单、任务栏、桌面的官方 `Antigravity.lnk`（按最新修改时间优先合并、防递归校验），并双向透传命令行参数与拖拽文件夹，确保之前或之后安装的第三方扩展（如 `obsidian-prism`、`usage-monitor` 等）始终与原版快捷方式体验完全一致。
- **严守零侵入 & 不遮挡输入法**：不篡改宿主安装目录与 ASAR 包，不启 CDP 端口；通过 6 重 `Chrome_WidgetWin_1` 主窗口过滤与非 `HWND_TOPMOST` 夹层 Z-Order 算法，彻底杜绝输入法候选框误触发，确保打字时的搜狗等输入法悬浮框及切换出的其它软件始终处于遮罩之上。

---

## 效果截图

<table>
  <tr>
    <td width="50%" align="center">
      <img src="../assets/screenshots/stage-calligraphy.png" alt="Stage 1 — 单线连笔书法" />
      <br /><sub><strong>1 · 欢迎唤醒 (Awakening)</strong> — <code>PacificoSLO</code> + C¹ 游丝 + 三层流光</sub>
    </td>
    <td width="50%" align="center">
      <img src="../assets/screenshots/hero-hyper-burst.png" alt="Stage 4 — 星爆跃迁击穿帧" />
      <br /><sub><strong>4A · Link Start! (星爆跃迁)</strong> — 奇点击穿 + 全宽变形水平炫光</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="../assets/screenshots/stage-liquid-aura.png" alt="Stage 4 — 液态流光" />
      <br /><sub><strong>4B · Link Start! (液态流光)</strong> — 玻璃折射柔光星环与四边活体流光</sub>
    </td>
    <td width="50%" align="center">
      <img src="../assets/screenshots/studio-panel.png" alt="左右分栏实时预览工作台" />
      <br /><sub><strong>实时预览工作台</strong> — 左侧实时画布预览 + 右侧控制面板</sub>
    </td>
  </tr>
</table>

---

## 五阶段 *Link Start!* 启动仪式

支持 **完整版 (`5.80s`)**、**迅捷版 (`2.50s`)** 与 **智能日常**（每日首次完整播放、当日后续自动迅捷），播放中随时单击画布或按 `Space` / `Esc` 可 `250ms` 柔光跳过。

| 仪式阶段 | 时间窗口（完整版） | 视觉演出内容 |
| :--- | :--- | :--- |
| **1 · 欢迎唤醒 (Awakening)** | `0.18s – 2.18s` | 单线连笔手写 `"Welcome"`（及可选昵称），预烘焙 `Path2D` 变宽丝带 + 彗星笔尖发光 |
| **2 · 星轨汇聚 (Convergence)** | `2.18s – 2.82s` | 3 点 → 12 点连续变宽引导弧，以严格竖直切线 `(0, +1)` 零折角汇入星光顶角 |
| **3 · 奇点锁焦 (Lock-On)** | `2.82s – 3.45s` | 逆时针连续勾勒四芒星轮廓 + `512x512` 预烘焙核心星光渐亮 |
| **4 · 棱光跃迁 (Link Start!)** | `3.38s – 4.96s` | 奇点蓄力击穿 + 8 层 `hyper-burst` 棱光隧道（或 `liquid-aura` 玻璃星环） |
| **5 · 破幕降临 (Arrival)** | `4.82s – 5.80s` | `REVEAL:<progress>` 逐像素透出真实 Antigravity 工作台 + 提前点击穿透 |

### 主题配色预设

| 预设 ID | 名称 | 说明 |
| :--- | :--- | :--- |
| `antigravity-blue` | Antigravity 星光蓝 *（默认）* | 贴合客户端调性的经典纯蓝星光渐变 |
| `gemini-four-color` | Gemini 四色官方 | 蓝 · 绿 · 黄 · 红四角融光标准渐变 *（顶部动态演示同款）* |
| `gemini-advanced` | Gemini Advanced 绯红 | 蓝紫向珊瑚绯红过渡的典藏高阶色调 |
| `monochrome-frost` | 极简星银 | 高对比度星白银灰极简暗色美学 |
| `custom` | 自定义色板 | 自由调配 `primary` / `secondary` / `accent` 三色 |

---

## 零侵入安全架构

```text
Antigravity.exe（宿主零修改 — 0 ASAR 改动、0 CDP 注入）
   │
   ├─► MCP Server (server/mcp-server.mjs)
   │     ├─ 唯一侧栏入口: open_splash_settings (ui://welcome-splash/panel.html)
   │     ├─ 工具集: open_splash_settings, get_splash_config, save_splash_config, create_launch_shortcut
   │     └─ initialize 时写入 app-ready.signal，尊重用户 launchMode 不强行拉起后台
   │
   ├─► 零常驻模式（默认 — overlay/AntigravitySplashOverlay.exe --launch，闲置 0 进程）
   │     ├─ 原生 Shell COM 生成独立快捷方式「Antigravity (Link Start).lnk」，绝不修改原版快捷方式
   │     ├─ 启动瞬间动态合并官方 Antigravity.lnk 参数与外部透传参数/工作区路径
   │     └─ 在 SAO 穿梭段 60fps 巡航等待客户端就绪信号后破幕显露并彻底退出
   │
   └─► 可选后台监听模式（overlay/AntigravitySplashOverlay.exe --watch，约 5 MB 内存 / 0% CPU）
         ├─ Explorer Shell COM (ShellExecute) 脱离客户端 Job Object
         ├─ SetWinEventHook (EVENT_OBJECT_SHOW / EVENT_SYSTEM_FOREGROUND) 事件监听
         ├─ 6 重主窗口过滤 (Chrome_WidgetWin_1、无 Owner、非浮层、>= 480x320、排除 DevTools)
         └─ 拉起 --play-now 遮罩，通过 DWMWA_EXTENDED_FRAME_BOUNDS 与 ResolveOverlayZOrder 精准贴合
```

- **绝不霸占全局置顶**：`OverlayForm` 严格插在目标 Antigravity 窗口正上方且低于所有 `WS_EX_TOPMOST` 窗口（输入法候选框等）及切换出来的前台应用。
- **极简无卡顿管线**：手写笔画预烘焙 `Path2D`、柔和背景光晕降采样缓存、`resize()` 幂等防抖、DWM 模式下零 `WS_EX_LAYERED` 重绘，并在显示首帧前同步执行 `warmup()` 预热 GPU/JIT。

---

## 快速开始

### 环境要求
- **操作系统**：Windows 10 / Windows 11（内置或已安装 Microsoft Edge WebView2 Runtime）
- **桌面遮罩运行时**：[.NET 8 Windows Desktop Runtime (x64)](https://dotnet.microsoft.com/download/dotnet/8.0)（运行 `overlay/` 预编译透明开屏遮罩必需）
- **MCP 服务运行时**：Node.js（零外部 npm 依赖）
- **可选（仅开发或源码自编译需要）**：`.NET 8 SDK`（仓库 `overlay/` 已附带 Release 预编译产物，常规用户无需安装 SDK）

### 安装步骤

1. 将本仓库克隆至 Antigravity 插件目录：
   ```powershell
   git clone https://github.com/Noctrain-zz/antigravity-SAO-welcome-splash.git "$env:USERPROFILE\.gemini\config\plugins\antigravity-SAO-welcome-splash"
   ```
   *(请确保 `%USERPROFILE%\.gemini\config\plugins\` 中只保留一份本插件目录，切勿重复存放。)*
2. 在 Antigravity 插件管理页面启用 **Antigravity SAO Welcome Splash**。
3. 在 Antigravity 左侧边栏打开 **Welcome Splash**，点击 **「个性化设置」** 自由调配主题、昵称、*Link Start!* 穿梭风格与显露方式，并按习惯选择冷启动方式：
   - **零常驻模式 *（默认：0 后台进程、0 自启）***：在设置面板中点击 **「生成桌面极速启动快捷方式」**，随后点击 **「保存配置」**；以后直接双击桌面的 `Antigravity (Link Start).lnk`，即可 0 延迟播放开屏动画并等待工作台就绪后平滑退场退出。
   - **后台监听模式 *（可选）***：在设置面板切换为 **「后台监听模式」** 并点击 **「保存配置」**，即可开启约 `5 MB` 的轻量事件钩子守护，从开始菜单/任务栏/命令行任意位置打开均自动触发。

---

## 配置说明

用户配置持久化保存在 `config.json`（默认已被 `.gitignore` 忽略），完整模板见 [`config.example.json`](../config.example.json)：

| 配置项 | 可选值 | 默认值 |
| :--- | :--- | :--- |
| `nickname` | 字符串（0–24 字符；留空仅书写 `"Welcome"`） | `""` |
| `starTheme` | `antigravity-blue` \| `gemini-four-color` \| `gemini-advanced` \| `monochrome-frost` \| `custom` | `"antigravity-blue"` |
| `textTheme` | `follow` \| `blue-gold` \| 任意预设 ID | `"follow"` |
| `fxTheme` | `follow` \| 任意预设 ID | `"follow"` |
| `pacingMode` | `full` (`5.8s`) \| `fast` (`2.5s`) \| `smart` | `"full"` |
| `warpStyle` | `hyper-burst` \| `liquid-aura` | `"hyper-burst"` |
| `revealStyle` | `supernova-bloom` \| `bezel-wash` \| `classic-fade` | `"supernova-bloom"` |
| `launchMode` | `zero-daemon` \| `watcher` | `"zero-daemon"` |

---

## 从源码编译

编译前需先停止可能运行中的守护释放文件锁，在 `Release` 模式编译至 `overlay/` 并清理调试符号：

```powershell
$root = "$env:USERPROFILE\.gemini\config\plugins\antigravity-SAO-welcome-splash"
$exe  = "$root\overlay\AntigravitySplashOverlay.exe"

Start-Process $exe -ArgumentList '--stop-watcher' -Wait -NoNewWindow
dotnet build "$root\overlay-src\AntigravitySplashOverlay.csproj" -c Release -o "$root\overlay"
Get-ChildItem "$root\overlay" -Include *.pdb,*.xml -Recurse | Remove-Item -Force
```

---

## 停止后台监听与卸载

1. **切换回零常驻或彻底清理监听与自启**：在面板切换 **「零常驻模式」** 并保存，或直接执行：
   ```powershell
   .\overlay\AntigravitySplashOverlay.exe --disable-watcher-mode --plugin-root "$env:USERPROFILE\.gemini\config\plugins\antigravity-SAO-welcome-splash"
   ```
   *(也可单独使用 `--stop-watcher` 临时退出守护或 `--disable-autostart` 移除开机自启。)*
2. 如有生成桌面的 `Antigravity (Link Start).lnk`，手动删除该快捷方式，并从 `%USERPROFILE%\.gemini\config\plugins\` 删除插件目录即可彻底卸载。

---

## 开源许可与致谢

- 本项目基于 [MIT License](../LICENSE) 开源。
- 第三方组件与开源资产归属详见 [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md)（含 `akzhy/Vara` `PacificoSLO` SIL OFL 1.1 / MIT、`perfect-freehand` 与 Microsoft Edge WebView2 SDK）。
