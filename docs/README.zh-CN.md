<div align="center">

<img src="../assets/logo.svg" width="88" height="88" alt="Antigravity SAO Welcome Splash Logo" />

# Antigravity SAO Welcome Splash

**把 *「Link Start!」* 的沉浸式启动仪式感带进 Google Antigravity —— 灵感源自《刀剑神域 (SAO)》的零侵入逐像素透明开屏动画与主题工作台插件**

[English](../README.md) | **简体中文（当前）**

单线连笔书法 · *Link Start!* 棱光穿梭隧道（星爆跃迁 / 液态流光）· 逐像素破幕显露 · 左右分栏实时预览工作台 · 零常驻极速启动或 ~5 MB 轻量守护

[**动态演示预览**](#link-start-动态演示) · [**效果截图**](#效果截图) · [**五阶段启动仪式**](#五阶段-link-start-启动仪式) · [**快速开始**](#快速开始) · [**版本下载**](https://github.com/Noctrain-zz/antigravity-SAO-welcome-splash/releases) · [**更新日志**](../CHANGELOG.md)

<p>
  <img src="https://img.shields.io/badge/Version-1.6.1-0f172a?style=flat-square" alt="Version 1.6.1" />
  <img src="https://img.shields.io/badge/Inspired%20by-SAO%20Link%20Start!-6366f1?style=flat-square" alt="Inspired by SAO Link Start" />
  <img src="https://img.shields.io/badge/Platform-Windows%2010%20%7C%2011-1e293b?style=flat-square" alt="Platform Windows" />
  <img src="https://img.shields.io/badge/Zero--Invasive-零宿主改动-10b981?style=flat-square" alt="Zero Invasive" />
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

大多数桌面 IDE 启动时只是冷冰冰地弹出一个静态窗口。受到《刀剑神域 (Sword Art Online / SAO)》潜行启动序列的启发，**Antigravity SAO Welcome Splash** 将每次打开 Google Antigravity 的瞬间化作一场 **5 秒电影级光影潜行仪式**——以原生逐像素透明遮罩悬浮于主窗口正上方，在零修改客户端文件的前提下，平滑破幕融入你的真实工作台。

### 核心亮点

- **标志性 *Link Start!* 棱光穿梭隧道（`星爆跃迁` · 默认）**：
  - **奇点锁焦**：40 条向心引力光丝与双层逆向旋转校准环向中心星光收束坍缩。
  - **击穿爆发**：瞬间微震动、全宽水平炫光、径向色散、8 层正置棱光穿梭通道、44 条高速流光与 20 颗失重星屑喷涌而出。
- **双穿梭风格自由切换（`星爆跃迁` / `液态流光`）**：偏爱柔和优雅的玻璃光学质感？可随时切换为 **液态流光 (`liquid-aura`)**——有机弹性呼吸、3 团公转棱镜光晕球、5 层玻璃折射柔光星环与四边流动光带。
- **三种逐像素透明破幕显露（`超新星光幕` / `聚光显露` / `柔光淡出`）**：基于 Windows DWM 原生透明合成与提前点击穿透，在星光散去的瞬间让真实 Antigravity 工作台从暗夜中透现出来。
- **单线连笔书法 + 变宽霓虹丝带**：流畅手写 `"Welcome"`（默认留空仅写 Welcome，或自定义英文连笔昵称及中文行楷光绘兼容），末尾自然延展引导弧线一笔勾勒四芒星。
- **左右分栏实时预览工作台**：从左侧边栏打开 **Welcome Splash** 后点击 **「个性化设置」**，右侧调整配色、穿梭风格、显露方式、节奏或昵称，左侧画布立即自动重播预览；顶部、欢迎页与抽屉底部均配有手动播放按钮。
- **双冷启动触发模式（`零常驻模式`默认 vs `后台监听模式`）**：
  - **零常驻模式 *（默认）***：通过面板内一键生成的独立桌面快捷方式 `Antigravity (Link Start).lnk` 启动——**0 后台进程、0 托盘图标、0 开机自启**，动画结束进程即刻退出销毁。
  - **后台监听模式 *（可选）***：习惯从开始菜单、任务栏或命令行任意入口直接点开？可在面板内一键开启约 `5 MB` 内存、0% CPU 的轻量托盘守护。
- **自适应加载巡航 & 插件生态全兼容**：冷启动期间动画会在 SAO 穿梭段平稳巡航等待，直到 Antigravity 实际加载就绪再揭幕退场；零常驻启动时自动继承并动态合并系统已有快捷方式中的启动参数（同时透传命令行参数与拖拽文件夹），确保之前或之后安装的 `obsidian-prism`、`usage-monitor` 等第三方扩展与原版体验完全一致。
- **严守零侵入 & 不遮挡输入法**：不改动 Antigravity 安装目录、ASAR 包或强启调试端口；精准识别主窗口且绝不霸占系统最顶层置顶，确保打字时的搜狗等输入法候选框及切换出的其它应用始终处于遮罩之上。

---

## 效果截图

<table>
  <tr>
    <td width="50%" align="center">
      <img src="../assets/screenshots/stage-calligraphy.png" alt="Stage 1 — 单线连笔书法" />
      <br /><sub><strong>1 · 欢迎唤醒 (Awakening)</strong> — 单线连笔手写 + 霓虹丝带流光</sub>
    </td>
    <td width="50%" align="center">
      <img src="../assets/screenshots/hero-hyper-burst.png" alt="Stage 4 — 星爆跃迁击穿帧" />
      <br /><sub><strong>4A · Link Start! (星爆跃迁)</strong> — 奇点击穿 + 全宽变形水平炫光</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="../assets/screenshots/stage-liquid-aura.png" alt="Stage 4 — 液态流光" />
      <br /><sub><strong>4B · Link Start! (液态流光)</strong> — 玻璃折射柔光星环与四边流光</sub>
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
| **1 · 欢迎唤醒 (Awakening)** | `0.18s – 2.18s` | 单线连笔手写 `"Welcome"`（及可选昵称），霓虹丝带 + 彗星笔尖发光 |
| **2 · 星轨汇聚 (Convergence)** | `2.18s – 2.82s` | 3 点 → 12 点连续变宽引导弧，平滑零折角汇入星光顶角 |
| **3 · 奇点锁焦 (Lock-On)** | `2.82s – 3.45s` | 逆时针连续勾勒四芒星轮廓 + 核心星光渐亮 |
| **4 · 棱光跃迁 (Link Start!)** | `3.38s – 4.96s` | 奇点蓄力击穿 + `hyper-burst` 棱光隧道或 `liquid-aura` 玻璃星环（若客户端仍在加载则平稳巡航等待） |
| **5 · 破幕降临 (Arrival)** | `4.82s – 5.80s` | 逐像素透明显露真实 Antigravity 工作台 + 提前释放鼠标点击穿透 |

### 主题配色预设

| 预设 ID | 名称 | 说明 |
| :--- | :--- | :--- |
| `antigravity-blue` | Antigravity 星光蓝 *（默认）* | 贴合客户端调性的经典纯蓝星光渐变 |
| `gemini-four-color` | Gemini 四色官方 | 蓝 · 绿 · 黄 · 红四角融光标准渐变 *（顶部动态演示同款）* |
| `gemini-advanced` | Gemini Advanced 绯红 | 蓝紫向珊瑚绯红过渡的典藏高阶色调 |
| `monochrome-frost` | 极简星银 | 高对比度星白银灰极简暗色美学 |
| `custom` | 自定义色板 | 自由调配 `primary` / `secondary` / `accent` 三色 |

---

## 快速开始

### 环境要求
- **操作系统**：Windows 10 / Windows 11（通常已内置 Microsoft Edge WebView2 Runtime）
- **桌面遮罩运行时**：[.NET 8 Windows Desktop Runtime (x64)](https://dotnet.microsoft.com/download/dotnet/8.0)
- **MCP 服务运行时**：Node.js（零外部 npm 依赖）

### 方式一：图形化安装程序 / 便携安装包（推荐普通用户）

前往 [**GitHub Releases**](https://github.com/Noctrain-zz/antigravity-SAO-welcome-splash/releases) 直接下载对应安装包：

1. **图形化一键安装包（`Windows x64`）**：下载 [**`Antigravity-SAO-Welcome-Splash-Installer.exe`**](https://github.com/Noctrain-zz/antigravity-SAO-welcome-splash/releases/latest/download/Antigravity-SAO-Welcome-Splash-Installer.exe) 并双击运行。在界面中选择 **零常驻模式** *（推荐）* 或 **后台监听模式**，点击一键安装即可自动部署至 `%USERPROFILE%\.gemini\config\plugins\` 并创建好启动入口；更新或想彻底卸载时再次打开该 `.exe` 即可一键完成（更新会自动保留你的个人配置）。
   - *首次运行系统提示说明*：由于个人开源工具未购买商业签名证书，若 Windows Defender 弹出「Windows 已保护你的电脑」，点击 **更多信息 → 仍要运行** 即可（或选用下方便携压缩包）。
2. **便携压缩包（无 `.exe` 安装器）**：如果公司电脑杀软拦截未签名安装器，可直接下载 [**`antigravity-SAO-welcome-splash-win-x64.zip`**](https://github.com/Noctrain-zz/antigravity-SAO-welcome-splash/releases/latest/download/antigravity-SAO-welcome-splash-win-x64.zip)，解压到 `%USERPROFILE%\.gemini\config\plugins\antigravity-SAO-welcome-splash`，随后在 Antigravity 插件管理页面启用 **Antigravity SAO Welcome Splash** 即可。

### 方式二：Git 源码部署（适合开发者）

1. 将本仓库克隆至 Antigravity 插件目录：
   ```powershell
   git clone https://github.com/Noctrain-zz/antigravity-SAO-welcome-splash.git "$env:USERPROFILE\.gemini\config\plugins\antigravity-SAO-welcome-splash"
   ```
   *(请确保 `%USERPROFILE%\.gemini\config\plugins\` 中只保留一份本插件目录，切勿重复存放。)*
2. 在 Antigravity 插件管理页面启用 **Antigravity SAO Welcome Splash**。

### 首次使用与个性化设置
1. 在 Antigravity 左侧边栏打开 **Welcome Splash**，点击 **「个性化设置」** 自由调配主题、昵称、*Link Start!* 穿梭风格与显露方式并在左侧画布实时预览。
2. 默认 **零常驻模式** 下，若尚未生成快捷方式可直接在面板点击 **「生成桌面极速启动快捷方式」**，随后点击 **「保存配置」**；以后直接双击桌面的 **`Antigravity (Link Start)`** 即可体验加载同步、0 后台残留的开屏仪式。
3. 若习惯从开始菜单/任务栏/命令行任意位置触发，可在设置中切换为 **「后台监听模式」** 并保存。

<details>
<summary><strong>技术实现细节与源码自编译（点击展开）</strong></summary>

- **零侵入设计**：不改动 Antigravity 安装目录与 ASAR 包，本地 MCP 服务（`server/mcp-server.mjs`）提供工作台面板与工具（`open_splash_settings`、`get_splash_config`、`save_splash_config`、`create_launch_shortcut`），客户端初始化完成后发出就绪信号通知遮罩平滑揭幕；零常驻模式下绝不偷偷拉起后台进程或写开机自启。
- **窗口跟随与性能**：严格过滤非主窗口以屏蔽输入法弹窗与工具面板误触发，按目标窗口坐标与非置顶层级精准贴合，并预烘焙矢量路径与离屏星光精灵确保 60fps 零卡顿。
- **从源码编译**（需 `.NET 8 SDK`）：
  ```powershell
  $root = "$env:USERPROFILE\.gemini\config\plugins\antigravity-SAO-welcome-splash"
  $exe  = "$root\overlay\AntigravitySplashOverlay.exe"

  Start-Process $exe -ArgumentList '--stop-watcher' -Wait -NoNewWindow
  dotnet build "$root\overlay-src\AntigravitySplashOverlay.csproj" -c Release -o "$root\overlay"
  Get-ChildItem "$root\overlay" -Include *.pdb,*.xml -Recurse | Remove-Item -Force
  ```

</details>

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

## 停止后台监听与卸载

- **使用图形化安装器用户**：再次打开 `Antigravity-SAO-Welcome-Splash-Installer.exe`，点击 **「彻底卸载」**，会自动停止守护、移除自启与桌面快捷方式并清理插件目录。
- **手动卸载**：执行 `.\overlay\AntigravitySplashOverlay.exe --disable-watcher-mode --plugin-root "%USERPROFILE%\.gemini\config\plugins\antigravity-SAO-welcome-splash"`，删除桌面的 `Antigravity (Link Start).lnk`（如有），再删除 `%USERPROFILE%\.gemini\config\plugins\` 中的插件文件夹即可。

---

## 开源许可与致谢

- 本项目基于 [MIT License](../LICENSE) 开源。
- 第三方组件与开源资产归属详见 [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md)（含 `akzhy/Vara` `PacificoSLO` SIL OFL 1.1 / MIT、`perfect-freehand` 与 Microsoft Edge WebView2 SDK）。
