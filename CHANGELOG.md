# Changelog / 更新日志

All notable changes to **Antigravity SAO Welcome Splash** (`antigravity-SAO-welcome-splash`) are documented in this file.
This project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html) and [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

本项目遵循语义化版本（SemVer）与 Keep a Changelog 规范，记录各版本的新增功能、体验优化与问题修复。

---

## [1.6.1] - 2026-12-02

### English Summary

Introduces standalone Windows distribution packages for everyday users alongside streamlined, human-readable bilingual documentation.

- **One-Click GUI Installer (`Antigravity-SAO-Welcome-Splash-Installer.exe`)**: Standalone Windows x64 installation and uninstallation wizard supporting both Zero-Daemon Mode and Watcher Mode, preserving existing `config.json` preferences on upgrades and cleaning up shortcuts/startup entries automatically on uninstall.
- **Portable Archive (`antigravity-SAO-welcome-splash-win-x64.zip`)**: Clean zero-installer ZIP package built via `tools/build-release-assets.ps1` for strict antivirus environments.
- **Documentation Polish**: Rewrote `README.md` and `docs/README.zh-CN.md` to focus on clear user-facing benefits and installation steps without unnecessary internal protocol jargon.

### 中文更新摘要

为普通用户带来独立的图形化一键安装程序与便携安装包，并精简优化了中英文双语文档：

- **图形化一键安装包（`Antigravity-SAO-Welcome-Splash-Installer.exe`）**：独立暗色 WinForms 安装与卸载向导，支持自由选择零常驻模式或后台监听模式，覆盖升级自动保留原有个人配置，卸载一键清理快捷方式与相关残留。
- **便携免安装压缩包（`antigravity-SAO-welcome-splash-win-x64.zip`）**：通过 `tools/build-release-assets.ps1` 构建纯净发行包，适合公司内网或严格杀软环境解压即用。
- **文档体验优化**：精简重写 `README.md` 与 `docs/README.zh-CN.md`，移除不必要的底层内部术语，补充清晰的新手安装与卸载指引。

---

## [1.6.0] - 2026-12-02

### English Summary

Adds **Zero-Daemon Mode** (now the default) with adaptive loading-synchronized *Link Start!* playback and seamless compatibility with sibling Antigravity plugins.

- **Zero-Daemon Mode & Native Desktop Shortcut**: Launch Antigravity with **0 background processes, 0 tray icons, and 0 startup entries** through an independent desktop shortcut (`Antigravity (Link Start).lnk`) created right from the Studio drawer (`create_launch_shortcut`). Restores recent window bounds ahead of launch, aligns immediately once Antigravity appears, and exits cleanly after the reveal completes.
- **Adaptive Loading-Aware Warp Cruise**: During cold starts, the animation holds smoothly at 60fps inside the *Link Start!* warp tunnel (`hyper-burst` and `liquid-aura`) until Antigravity finishes loading and initializes the plugin studio (capped at 8s max hold, instant click/`Space`/`Esc` skip anytime).
- **Dynamic Multi-Shortcut Argument Merging**: Automatically discovers existing official `Antigravity.lnk` shortcuts at launch time (newest-first, with anti-recursion safeguards) and merges unique launch flags alongside passed-through CLI flags or dropped workspace folders — ensuring plugins installed before or after (such as `obsidian-prism` and `usage-monitor`) work identically.
- **Dual-Mode Lifecycle & Cleanliness**: Added `launchMode` (`zero-daemon` / `watcher`) switching inside the Studio drawer, 24-hour replay deduplication for optional Watcher Mode, a tightened 3-second startup catch-up window, and graceful handling of pending MCP requests on stdio close.

### 中文更新摘要

正式引入默认**零常驻模式（`Zero-Daemon Mode`）**、加载自适应巡航等待以及对第三方插件生态的无缝兼容：

- **零常驻模式与独立桌面快捷方式**：可在工作台面板一键生成独立桌面快捷方式 `Antigravity (Link Start).lnk`，实现 **0 后台进程、0 托盘图标、0 开机自启**；启动时自动记忆对齐上次窗口位置并在动画完成后彻底退出销毁。
- **自适应加载巡航等待**：冷启动期间，动画会在 *Link Start!* 穿梭高潮段（双特效风格均支持）以 60fps 平滑巡航等待（最长 8 秒兜底，随时点击或按 `Space`/`Esc` 可秒跳过），直到 Antigravity 完成加载后再顺滑揭幕进入工作台。
- **多快捷方式参数动态合并与透传**：零常驻启动时实时扫描开始菜单、任务栏与桌面的官方 `Antigravity.lnk`（按最新修改时间优先合并并防递归），并透传外部追加参数与拖拽目录，确保之前或之后安装的 `obsidian-prism`、`usage-monitor` 等插件扩展与原版快捷方式完全一致。
- **双模式尊重用户选择**：工作台面板新增「零常驻模式 / 后台监听模式」一键切换（零常驻模式下绝不强行拉起后台或写注册表自启）；可选后台监听模式新增播放历史防重播并收紧冷启动补播窗口至 3 秒。

---

## [1.5.0] - 2026-12-02

### English Summary

Major visual and architecture milestone delivering *Sword Art Online (SAO)* inspired dual warp styles, true per-pixel DWM window reveals, and real-time split-pane Studio previews.

- **Dual Warp Choreography (`warpStyle`)**: Added **Hyper-Burst** (default — 40 gravity filaments, dual calibration rings, impact micro-shake, horizontal lens flare, chromatic dispersion, 8-layer upright prism tunnel, and 44 speed streaks) alongside **Liquid Aura** (elastic breathing, orbiting prism halos, 5 glass-refracted rings, and a living bezel glow).
- **Three Per-Pixel DWM Reveal Transitions (`revealStyle`)**: Added **Supernova Bloom**, **Bezel Wash**, and **Classic Fade** on Windows using DWM per-pixel alpha compositing and early click-through handoff into the live Antigravity workspace.
- **Live Split-Pane Studio Preview**: Changing any theme, nickname, pacing, warp style, or reveal style in the right drawer immediately replays the preview on the left canvas without closing the drawer; added dedicated manual play buttons across the top bar, welcome card, and drawer footer.
- **Zero-Jank Performance & IME Safety**: Prebaked cursive ribbons and blurred glow backdrops, eliminated pre-star-outline frame stutter, strictly filtered main Antigravity windows to prevent Sogou/system IME popups from triggering overlays or getting covered, and made first-run MCP initialization non-blocking.

### 中文更新摘要

视觉特效与系统体验里程碑版本，带来灵感源自 SAO 的双穿梭风格、DWM 逐像素透明显露与左右分栏实时预览工作台：

- **双穿梭动效风格（`warpStyle`）**：默认 **星爆跃迁（`hyper-burst`）** 呈现 40 条向心引力丝、双层校准环、瞬间微震动、全宽水平炫光、8 层正置棱光隧道与 44 条速度线；另有 **液态流光（`liquid-aura`）** 提供柔和玻璃折射星环与四边流动光带。
- **三种逐像素透明破幕显露（`revealStyle`）**：支持 **超新星光幕**、**聚光显露** 与 **柔光淡出**，在星光散去瞬间提前释放鼠标点击穿透并透出真实工作台。
- **左右分栏实时预览工作台**：右侧抽屉切换配色、昵称、节奏、穿梭或显露风格时左侧画布即时重播预览，并新增顶部、欢迎页与抽屉底部三处手动播放按钮。
- **零卡顿与输入法防遮挡**：手写轨迹与光晕图层预烘焙消除勾勒星光边框前的卡顿；严格过滤主窗口与非置顶层级排版，彻底解决搜狗等输入法弹窗误触发与被遮挡问题，同时实现首次安装零阻塞握手。

---

## [1.4.2] - 2026-11-30

### English Summary

Baseline release introducing single-stroke cursive calligraphy, continuous arc-to-star convergence, and an isolated low-memory Windows tray watcher.

- **Single-Stroke Cursive Engine**: Implemented 94-character cubic Bézier cursive trajectories (`PacificoSLO`) with optical kerning, smooth ligature bridges, tapered pressure ribbons, and CJK brush fallback.
- **Arc-to-Star Continuity**: Added a smooth 3-o'clock → 12-o'clock guide arc entering the four-point Gemini star apex without hard corners, paired with a prebaked core starlight sprite.
- **Detached Windows Tray Watcher**: Implemented event-driven main-window detection detached cleanly from the host process tree with automatic working-set memory trimming.

### 中文更新摘要

基础版本发布，确立单线连笔手写书法、弧线无缝入星轨迹与脱离宿主进程树的低内存系统托盘监听：

- **单线连笔书法引擎**：内置 `PacificoSLO` 94 字符三次贝塞尔轨迹，结合光学字距、不穿圆腹连笔游丝、变宽霓虹丝带及中文行楷光绘兼容。
- **丝滑引导弧线入星**：实现钟表 3 点至 12 点无折角垂直切线汇聚四芒星顶角的动画闭环，并预烘焙核心星光精灵。
- **独立低内存托盘守护**：基于事件钩子监听客户端主窗口并通过系统壳层脱离宿主进程树运行，闲置后自动修剪内存占用。
