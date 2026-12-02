<div align="center">

<img src="assets/logo.svg" width="88" height="88" alt="Antigravity SAO Welcome Splash Logo" />

# Antigravity SAO Welcome Splash

**Bring the *"Link Start!"* launch ritual to Google Antigravity — a zero-invasive DWM per-pixel transparent startup choreography & theme studio inspired by *Sword Art Online (SAO)***

**English (Current)** | [简体中文](./docs/README.zh-CN.md)

Single-stroke cursive calligraphy · *Link Start!* prism tunnel (`Hyper-Burst` / `Liquid Aura`) · Per-pixel DWM window reveals · Live split-pane studio · Zero-daemon launcher or ~5 MB tray watcher

[**Watch Link Start Demo**](#link-start-live-demo) · [**Screenshots**](#screenshots) · [**5-Stage Ritual**](#the-5-stage-link-start-ritual) · [**Architecture**](#zero-invasive-security-architecture) · [**Quick Start**](#quick-start) · [**Changelog**](./CHANGELOG.md)

<p>
  <img src="https://img.shields.io/badge/Version-1.6.0-0f172a?style=flat-square" alt="Version 1.6.0" />
  <img src="https://img.shields.io/badge/Inspired%20by-SAO%20Link%20Start!-6366f1?style=flat-square" alt="Inspired by SAO Link Start" />
  <img src="https://img.shields.io/badge/Platform-Windows%2010%20%7C%2011-1e293b?style=flat-square" alt="Platform Windows" />
  <img src="https://img.shields.io/badge/Overlay-.NET%208%20WinForms%20%2B%20WebView2-2563eb?style=flat-square" alt="Overlay Stack" />
  <img src="https://img.shields.io/badge/Zero--Invasive-No%20ASAR%20%7C%20No%20CDP-10b981?style=flat-square" alt="Zero Invasive" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-3186ff?style=flat-square" alt="License MIT" /></a>
</p>

<a id="link-start-live-demo"></a>
<img src="assets/demo/link-start-preview.webp" width="100%" alt="Antigravity SAO Welcome Splash — Full 5-Stage Link Start Choreography" />

<sub>30fps full-sequence capture directly from the Canvas 2D engine (`gemini-four-color` + `hyper-burst` + `supernova-bloom`) · <a href="./assets/demo/link-start-preview.mp4">Download / View 1080p-ready HD MP4 (`link-start-preview.mp4`, ~796 KB)</a></sub>

</div>

> **Non-Affiliation & Inspiration Disclaimer**
>
> **Antigravity SAO Welcome Splash (`antigravity-SAO-welcome-splash`) is an independent open-source project and is not affiliated with or endorsed by Google LLC or the *Sword Art Online* rights holders.**
> Its multi-layer prism tunnel choreography is an original clean-room tribute to the iconic *"Link Start!"* dive sequence; references to "Antigravity" and "Google Gemini" are strictly for compatibility and theme descriptions.

---

## Why *Link Start!* on Every Launch?

Most desktop IDEs pop open into a cold static frame. Inspired by the dive sequence in *Sword Art Online (SAO)*, **Antigravity SAO Welcome Splash** turns every launch of Google Antigravity into a crisp **5-second optical dive ritual** — floating directly over your real main window in true per-pixel transparency, then dissolving cleanly into your live workspace with zero host file edits.

### Highlights

- **Signature *Link Start!* Prism Tunnel (`Hyper-Burst` Default)**:
  - **Singularity Lock-On**: 40 centripetal gravity filaments + dual counter-rotating FUI calibration rings collapse into the core star.
  - **Impact & Anamorphic Flash**: High-frequency damped micro-shake, full-width horizontal lens flare, radial chromatic dispersion, 8-layer upright prism tunnel, 44 dual-speed Doppler streaks, and 20 weightless star shards.
- **Alternative `Liquid Aura` Choreography**: Prefer calm organic glass motion? Switch to elastic breathing, 3 orbiting prism halo blobs, 5 glass-refracted star rings, and a living four-edge bezel aura.
- **Per-Pixel DWM True Transparency (`Supernova Bloom` / `Bezel Wash` / `Classic Fade`)**: Built on `DwmExtendFrameIntoClientArea(-1)` + transparent WebView2 compositing (`REVEAL:<progress>`), letting the live Antigravity workspace shine directly through the dissolving starlight and ember streaks with automatic `WS_EX_TRANSPARENT` click-through.
- **Single-Stroke Cursive Calligraphy**: Powered by `PacificoSLO` (94-character single-line cubic Bézier outlines) with optical kerning, C¹ tangent ligature bridges, prebaked `Path2D` ribbons, and a 3-pass neon glow (writes `"Welcome"`, custom English cursive nicknames, or CJK light-painting fallback).
- **Live Split-Pane Studio & Instant Preview**: Open **Welcome Splash** from the sidebar (`open_splash_settings`). Every change to theme, warp style, reveal transition, pacing, or nickname immediately replays in the left preview stage while keeping the right control drawer open.
- **Dual Launch Modes (`Zero-Daemon` Default vs `Watcher`)**: Prefer zero background processes, zero tray icons, and zero login autostart? Use **Zero-Daemon Mode** with an independent desktop shortcut (`Antigravity (Link Start).lnk`) created right from the Studio drawer — it exits cleanly after playback. Prefer triggering from the taskbar, Start Menu, or CLI? Switch to **Watcher Mode** (`~5 MB` idle RAM, `0%` CPU) with one click.
- **Adaptive Loading-Aware *Link Start!* Warp Cruise**: During cold launches (`--launch` or `--wait-for-ready`), the engine cruises smoothly inside the 60fps *Link Start!* warp tunnel (`hyper-burst` or `liquid-aura`) until Antigravity finishes loading and writes `app-ready.signal` on MCP `initialize`, then opens directly onto your ready workspace (capped at 8s max hold, instant click/`Space`/`Esc` skip anytime).
- **Universal Ecosystem Compatibility**: Zero-Daemon launches dynamically scan official `Antigravity.lnk` shortcuts (Start Menu, Taskbar, Desktop) newest-first and merge any extra flags plus direct passthrough CLI arguments/dropped workspace folders (`LauncherHelper`), so sibling Antigravity plugins installed before or after work identically without editing your original shortcuts.
- **Zero-Invasive & IME-Safe by Design**: Never touches Antigravity's installation folder, ASAR archives, or CDP debug ports. Strict 6-layer `Chrome_WidgetWin_1` main-window filtering and non-`HWND_TOPMOST` Z-order placement ensure IME candidate popups (e.g., Sogou IME) and other desktop apps are never covered or falsely triggered.

---

## Screenshots

<table>
  <tr>
    <td width="50%" align="center">
      <img src="assets/screenshots/stage-calligraphy.png" alt="Stage 1 — Single-Stroke Cursive Calligraphy" />
      <br /><sub><strong>1 · Awakening (Calligraphy)</strong> — <code>PacificoSLO</code> + C¹ ligatures + 3-pass glow</sub>
    </td>
    <td width="50%" align="center">
      <img src="assets/screenshots/hero-hyper-burst.png" alt="Stage 4 — Hyper-Burst Impact Frame" />
      <br /><sub><strong>4A · Link Start! (Hyper-Burst)</strong> — Singularity impact + anamorphic flare</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="assets/screenshots/stage-liquid-aura.png" alt="Stage 4 — Liquid Aura Warp Style" />
      <br /><sub><strong>4B · Link Start! (Liquid Aura)</strong> — Glass-refracted star rings &amp; living bezel aura</sub>
    </td>
    <td width="50%" align="center">
      <img src="assets/screenshots/studio-panel.png" alt="Live Split-Pane Studio Workbench" />
      <br /><sub><strong>Live Split-Pane Studio</strong> — Real-time left preview + right controls</sub>
    </td>
  </tr>
</table>

---

## The 5-Stage *Link Start!* Ritual

Supports **Full (`5.80s`)**, **Fast (`2.50s`)**, and **Smart Daily** (full once per day, fast afterwards) pacing — click or press `Space` / `Esc` anytime for a `250ms` soft skip.

| Ritual Stage | Time (`full`) | Choreography |
| :--- | :--- | :--- |
| **1 · Awakening** | `0.18s – 2.18s` | Single-stroke cursive `"Welcome"` (and optional nickname) with prebaked `Path2D` ribbons and comet pen tip |
| **2 · Convergence** | `2.18s – 2.82s` | Tapered 3-o'clock → 12-o'clock guide arc converging into the star apex with exact vertical tangent `(0, +1)` |
| **3 · Lock-On** | `2.82s – 3.45s` | Continuous CCW vector trace of the four-point star + `512x512` prebaked core sprite fade-in |
| **4 · Link Start!** | `3.38s – 4.96s` | FUI singularity charge + impact frame + 8-layer `hyper-burst` prism tunnel (or `liquid-aura` glass rings) |
| **5 · Arrival** | `4.82s – 5.80s` | Per-pixel `REVEAL:<progress>` transition (`supernova-bloom` / `bezel-wash` / `classic-fade`) into live Antigravity |

### Official & Custom Color Presets

| Preset ID | Label | Palette |
| :--- | :--- | :--- |
| `antigravity-blue` | Antigravity Blue *(Default)* | Pure blue client-matched starlight (`#8AB4F8 → #4285F4`) |
| `gemini-four-color` | Four-Color Official | Blue · Green · Yellow · Red quadrant fusion *(featured in Link Start demo)* |
| `gemini-advanced` | Advanced Crimson | Blue-violet to coral crimson transition |
| `monochrome-frost` | Monochrome Frost | High-contrast minimalist silver-white gradient |
| `custom` | Custom 3-Stop Palette | User-defined `primary`, `secondary`, and `accent` colors |

---

## Zero-Invasive Security Architecture

```text
Antigravity.exe (Host Untouched — 0 ASAR edits, 0 CDP ports)
   │
   ├─► MCP Server (server/mcp-server.mjs)
   │     ├─ Single sidebar entrypoint: open_splash_settings (ui://welcome-splash/panel.html)
   │     ├─ Tools: open_splash_settings, get_splash_config, save_splash_config, create_launch_shortcut
   │     └─ Writes app-ready.signal on initialize & syncs launchMode without forced daemon revival
   │
   ├─► Zero-Daemon Mode (Default — overlay/AntigravitySplashOverlay.exe --launch, 0 idle procs)
   │     ├─ Native Shell COM shortcut "Antigravity (Link Start).lnk" (never alters official shortcuts)
   │     ├─ Dynamically merges flags across official Antigravity.lnk files + CLI passthrough args
   │     └─ Cruises at 60fps in SAO warp until app-ready.signal, reveals window, and exits cleanly
   │
   └─► Optional Watcher Mode (overlay/AntigravitySplashOverlay.exe --watch, ~5 MB idle / 0% CPU)
         ├─ Detached via Explorer Shell COM (ShellExecute) — survives host restarts
         ├─ Event-driven SetWinEventHook (EVENT_OBJECT_SHOW / EVENT_SYSTEM_FOREGROUND)
         ├─ 6-layer main-window filter (Chrome_WidgetWin_1, zero GW_OWNER, non-tool, >= 480x320, non-DevTools)
         └─ Spawns --play-now overlay aligned via DWMWA_EXTENDED_FRAME_BOUNDS & ResolveOverlayZOrder
```

- **No `HWND_TOPMOST` hijacking**: `OverlayForm` anchors directly above the target Antigravity HWND and beneath any `WS_EX_TOPMOST` window (such as IME candidate popups) or foreground app switches.
- **Zero-jank Canvas pipeline**: Prebaked `Path2D` handwriting geometry, downsampled ambient glow buffers, idempotent `resize()`, no `WS_EX_LAYERED` `Form.Opacity` churn under DWM mode, and pre-display `warmup()`.

---

## Quick Start

### Requirements
- **OS**: Windows 10 or Windows 11 (with Microsoft Edge WebView2 Runtime)
- **Desktop Overlay Runtime**: [.NET 8 Windows Desktop Runtime (x64)](https://dotnet.microsoft.com/download/dotnet/8.0) (required to run the prebuilt transparent startup overlay in `overlay/`)
- **MCP Server Runtime**: Node.js (zero external npm dependencies)
- **Optional (build from source)**: `.NET 8 SDK` (only needed if you want to recompile `overlay-src/` yourself)

### Installation

1. Clone this repository into your Antigravity plugins directory:
   ```powershell
   git clone https://github.com/Noctrain-zz/antigravity-SAO-welcome-splash.git "$env:USERPROFILE\.gemini\config\plugins\antigravity-SAO-welcome-splash"
   ```
   *(Keep only one copy of this plugin inside `%USERPROFILE%\.gemini\config\plugins\` to avoid duplicate entries.)*
2. Open **Plugins / Customizations** in Antigravity and enable **Antigravity SAO Welcome Splash**.
3. Open **Welcome Splash** from the Antigravity sidebar and click **「个性化设置」** to preview themes, *Link Start!* warp styles, and reveal transitions live on the left canvas:
   - **Zero-Daemon Mode *(Default — 0 background processes, 0 autostart)***: Click **「生成桌面极速启动快捷方式」** in the drawer (or run `create_launch_shortcut`) to create `Antigravity (Link Start).lnk` on your Desktop, then click **「保存配置」**. Launch Antigravity from that desktop shortcut anytime for a 0ms loading-synced *Link Start!* dive with zero resident processes.
   - **Watcher Mode *(Optional)*:** Toggle **「后台监听模式」** in the drawer and click **「保存配置」** to run the ~5 MB event-driven tray watcher if you want launches from the Start Menu, taskbar, or CLI to auto-trigger the overlay too.

---

## Configuration Reference

Runtime settings are saved to `config.json` (gitignored). See [`config.example.json`](./config.example.json):

```json
{
  "nickname": "",
  "starTheme": "antigravity-blue",
  "textTheme": "follow",
  "fxTheme": "follow",
  "customColors": {
    "primary": "#38BDF8",
    "secondary": "#6296EA",
    "accent": "#FDE047"
  },
  "pacingMode": "full",
  "warpStyle": "hyper-burst",
  "revealStyle": "supernova-bloom",
  "launchMode": "zero-daemon"
}
```

| Field | Values | Default |
| :--- | :--- | :--- |
| `nickname` | String (0–24 chars; empty writes `"Welcome"` only) | `""` |
| `starTheme` | `antigravity-blue` \| `gemini-four-color` \| `gemini-advanced` \| `monochrome-frost` \| `custom` | `"antigravity-blue"` |
| `textTheme` | `follow` \| `blue-gold` \| any preset ID | `"follow"` |
| `fxTheme` | `follow` \| any preset ID | `"follow"` |
| `pacingMode` | `full` (`5.8s`) \| `fast` (`2.5s`) \| `smart` | `"full"` |
| `warpStyle` | `hyper-burst` \| `liquid-aura` | `"hyper-burst"` |
| `revealStyle` | `supernova-bloom` \| `bezel-wash` \| `classic-fade` | `"supernova-bloom"` |
| `launchMode` | `zero-daemon` \| `watcher` | `"zero-daemon"` |

---

## Building from Source

Stop any running watcher first to release file locks, build in `Release`, and optionally re-start watcher mode:

```powershell
$root = "$env:USERPROFILE\.gemini\config\plugins\antigravity-SAO-welcome-splash"
$exe  = "$root\overlay\AntigravitySplashOverlay.exe"

Start-Process $exe -ArgumentList '--stop-watcher' -Wait -NoNewWindow
dotnet build "$root\overlay-src\AntigravitySplashOverlay.csproj" -c Release -o "$root\overlay"
Get-ChildItem "$root\overlay" -Include *.pdb,*.xml -Recurse | Remove-Item -Force
```

---

## Stopping & Uninstalling

1. **Switch to Zero-Daemon or stop watcher + autostart cleanly**:
   Switch to **「零常驻模式」** and save in the Studio panel, or run:
   ```powershell
   .\overlay\AntigravitySplashOverlay.exe --disable-watcher-mode --plugin-root "$env:USERPROFILE\.gemini\config\plugins\antigravity-SAO-welcome-splash"
   ```
   *(Or use `--stop-watcher` and `--disable-autostart` individually.)*
2. Remove the optional `Antigravity (Link Start).lnk` from your Desktop (if created) and delete the plugin folder from `%USERPROFILE%\.gemini\config\plugins\`.

---

## License & Third-Party Notices

- Released under the [MIT License](./LICENSE).
- See [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md) for attributions including `akzhy/Vara` (`PacificoSLO` — SIL OFL 1.1 / MIT), `perfect-freehand`, and Microsoft Edge WebView2 SDK.
