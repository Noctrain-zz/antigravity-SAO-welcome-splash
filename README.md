<div align="center">

<img src="assets/logo.svg" width="88" height="88" alt="Antigravity SAO Welcome Splash Logo" />

# Antigravity SAO Welcome Splash

**A zero-invasive DWM per-pixel transparent startup choreography & theme studio for Google Antigravity**

**English (Current)** | [简体中文](./docs/README.zh-CN.md)

Single-stroke cursive calligraphy ribbons · Dual warp choreography (`Hyper-Burst` / `Liquid Aura`) · Triple window reveal transitions · Live split-pane MCP studio · Event-driven low-memory Windows tray watcher

[**Screenshots**](#screenshots) · [**Architecture**](#zero-invasive-security-architecture) · [**Quick Start**](#quick-start) · [**Configuration**](#configuration-reference) · [**Changelog**](./CHANGELOG.md) · [**License**](./LICENSE)

<p>
  <img src="https://img.shields.io/badge/Version-1.5.0-0f172a?style=flat-square" alt="Version 1.5.0" />
  <img src="https://img.shields.io/badge/Platform-Windows%2010%20%7C%2011-1e293b?style=flat-square" alt="Platform Windows" />
  <img src="https://img.shields.io/badge/Overlay-.NET%208%20WinForms%20%2B%20WebView2-2563eb?style=flat-square" alt="Overlay Stack" />
  <img src="https://img.shields.io/badge/Zero--Invasive-No%20ASAR%20%7C%20No%20CDP-10b981?style=flat-square" alt="Zero Invasive" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-3186ff?style=flat-square" alt="License MIT" /></a>
</p>

<img src="assets/screenshots/hero-hyper-burst.png" width="100%" alt="Antigravity SAO Welcome Splash — Hyper-Burst Impact Frame" />

<sub>Rendered directly from this repository's Canvas 2D choreography engine.</sub>

</div>

> **Non-Affiliation & Trademark Disclaimer**
>
> **Antigravity SAO Welcome Splash (`antigravity-SAO-welcome-splash`) is an independent open-source plugin and is not affiliated with or endorsed by Google LLC.**
> References to “Antigravity” and “Google Gemini” are strictly for compatibility and descriptive purposes.

---

## Highlights

- **Zero-Invasive Native Transparent Overlay**: Never modifies the Antigravity installation directory, never patches ASAR archives, and never launches CDP debugging ports or bypasses CSP. Uses standard Windows DWM (`DwmExtendFrameIntoClientArea(-1)` + `DWMWA_EXTENDED_FRAME_BOUNDS`) with WebView2 transparent compositing to align pixel-for-pixel over the main Antigravity window.
- **Single-Stroke Cursive Calligraphy Ribbons**: Built on `PacificoSLO` 94-character single-line cubic Bézier glyph paths with optical kerning, terminal exit-flourish refinement, C¹ tangent ligature bridges, prebaked `Path2D` ribbons, and a three-pass glowing calligraphy fill (supports empty `"Welcome"`, custom English cursive nicknames, and CJK cursive light-painting fallback).
- **Dual Warp Styles × Triple Window Reveals**:
  - **Warp Styles (`warpStyle`)**: **Hyper-Burst** (default — high-compression singularity implosion, dual FUI lock-on rings, impact micro-shake, full-width anamorphic flare, radial chromatic dispersion, 8-layer prism tunnel, 44 Doppler streaks) or **Liquid Aura** (elastic breathing, 3 orbiting prism halo blobs, 5 glass-refracted star rings, living bezel aura).
  - **Reveal Transitions (`revealStyle`)**: **Supernova Bloom** (default — peak theme bloom masks the dark backdrop exit with 18 drifting ember streaks), **Bezel Wash** (`destination-out` radial feathering gathering into a living edge ribbon), or **Classic Fade**.
- **Live Split-Pane Studio & Manual Playback**: Open **Welcome Splash** from the Antigravity sidebar (`open_splash_settings`). Adjusting any preset, custom 3-stop palette, nickname, pacing mode, warp style, or reveal style immediately replays a live preview in the left canvas without closing the right-hand control drawer.
- **Non-Covering Z-Order & Input Method Friendly**: Strictly filters top-level `Chrome_WidgetWin_1` main windows (preventing false triggers on IME candidate popups or detached DevTools windows) and inserts the overlay immediately above the target Antigravity HWND rather than forcing global `HWND_TOPMOST`, so IME candidate boxes (e.g., Sogou IME) and other foreground desktop apps are never covered.
- **Ultra-Low Idle Footprint**: Detached from the host Job Object via Explorer Shell COM (`ShellExecute`), driven by `SetWinEventHook` + `EmptyWorkingSet` memory trimming (~3–12 MB idle footprint).

---

## Screenshots

<table>
  <tr>
    <td width="50%" align="center">
      <img src="assets/screenshots/stage-calligraphy.png" alt="Single-Stroke Cursive Calligraphy" />
      <br /><sub><strong>Stage 1 · Single-Stroke Calligraphy</strong> — <code>PacificoSLO</code> + C¹ ligatures + 3-pass glow</sub>
    </td>
    <td width="50%" align="center">
      <img src="assets/screenshots/stage-liquid-aura.png" alt="Liquid Aura Warp Style" />
      <br /><sub><strong>Stage 4 · Liquid Aura</strong> — Glass-refracted star rings &amp; living bezel aura</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="assets/screenshots/studio-panel.png" width="92%" alt="Live Split-Pane Studio Panel" />
      <br /><sub><strong>Live Studio Workbench</strong> — Left real-time preview canvas + right theme/warp/reveal controls</sub>
    </td>
  </tr>
</table>

---

## Animation Pipeline & Style Matrix

### 5-Stage Choreography (`5.80s` Full / `2.50s` Fast / Smart Daily)

| Stage | Window (`full`) | Description |
| :--- | :--- | :--- |
| **Stage 1** | `0.18s – 2.18s` | Single-stroke cursive `"Welcome"` (and optional nickname) with prebaked `Path2D` ribbons and comet pen tip |
| **Stage 2** | `2.18s – 2.82s` | Tapered 3-o'clock → 12-o'clock guide ribbon smoothly converging into the star vertex with exact vertical tangent `(0, +1)` |
| **Stage 3** | `2.82s – 3.45s` | Continuous CCW vector trace of the official quarter-circle four-point star + `512x512` prebaked core sprite fade-in |
| **Stage 4** | `3.38s – 4.96s` | Singularity charge + impact frame + `hyper-burst` (8-layer prism tunnel) or `liquid-aura` (glass star rings &amp; bezel aura) |
| **Stage 5** | `4.82s – 5.80s` | Per-pixel `REVEAL:<progress>` window transition (`supernova-bloom` / `bezel-wash` / `classic-fade`) + early click-through |

### Color Presets

| Preset ID | Label | Description |
| :--- | :--- | :--- |
| `antigravity-blue` | Antigravity Blue (Default) | Classic pure blue glow matching Antigravity |
| `gemini-four-color` | Four-Color Official | Blue · Green · Yellow · Red quadrant blend |
| `gemini-advanced` | Advanced Crimson | Blue-violet to coral crimson transition |
| `monochrome-frost` | Monochrome Frost | High-contrast minimalist silver-white gradient |
| `custom` | Custom 3-Stop Palette | User-defined `primary`, `secondary`, and `accent` hex colors |

---

## Zero-Invasive Security Architecture

```text
Antigravity.exe (Unmodified)
   │
   ├─► MCP Server (server/mcp-server.mjs)
   │     ├─ Single UI entrypoint: open_splash_settings (ui://welcome-splash/panel.html)
   │     ├─ Tools: open_splash_settings, get_splash_config, save_splash_config
   │     └─ Async non-blocking startup watcher check
   │
   └─► Tray Watcher (overlay/AntigravitySplashOverlay.exe --watch)
         ├─ Detached via Explorer Shell COM (ShellExecute) — survives host restarts
         ├─ SetWinEventHook (EVENT_OBJECT_SHOW / EVENT_SYSTEM_FOREGROUND)
         ├─ 6-layer main-window filter (Chrome_WidgetWin_1, zero GW_OWNER, non-tool, >= 480x320, non-DevTools)
         └─ Spawns --play-now overlay aligned via DWMWA_EXTENDED_FRAME_BOUNDS & ResolveOverlayZOrder
```

- **Zero host binary or ASAR edits**: Uninstalling or disabling leaves Antigravity completely untouched.
- **No `HWND_TOPMOST` hijacking**: `OverlayForm` binds strictly between the target Antigravity HWND and the window immediately above it, preventing occlusion of IME candidate popups and unrelated applications.
- **Click-through handoff**: `WS_EX_TRANSPARENT` enables automatically once reveal progress reaches `0.25` (or click / press `Space` / `Esc` anytime for a `250ms` soft skip).

---

## Quick Start

### Requirements
- **OS**: Windows 10 or Windows 11 (with Microsoft Edge WebView2 Runtime)
- **Desktop Overlay Runtime**: [.NET 8 Windows Desktop Runtime (x64)](https://dotnet.microsoft.com/download/dotnet/8.0) (required to run the prebuilt transparent startup overlay in `overlay/`)
- **MCP Server Runtime**: Node.js (to run the zero-dependency MCP server)
- **Optional (build from source)**: `.NET 8 SDK` (only needed if you want to recompile `overlay-src/` yourself)

### Installation

1. Clone this repository into your Antigravity plugins directory:
   ```powershell
   git clone https://github.com/Noctrain-zz/antigravity-SAO-welcome-splash.git "$env:USERPROFILE\.gemini\config\plugins\antigravity-SAO-welcome-splash"
   ```
   *(If you already have an older directory name inside `%USERPROFILE%\.gemini\config\plugins\`, keep only one copy — never keep duplicate plugin folders.)*
2. Open **Plugins / Customizations** in Antigravity and enable **Antigravity SAO Welcome Splash**.
   - On first activation, the MCP server asynchronously registers login autostart (`HKCU\...\Run`) and launches the background tray watcher icon.
3. Open **Welcome Splash** from the Antigravity sidebar, click **「个性化设置」** to customize your nickname, theme, pacing, warp style, and reveal style with live preview, then click **「保存配置」**.
4. Restart or launch Antigravity anytime to enjoy the transparent startup choreography directly over the main window.

---

## Configuration Reference

Runtime settings are persisted to `config.json` (gitignored by default). See [`config.example.json`](./config.example.json) for a clean template:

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
  "revealStyle": "supernova-bloom"
}
```

| Field | Values | Default |
| :--- | :--- | :--- |
| `nickname` | String (0–24 chars; empty writes `"Welcome"` only) | `""` |
| `starTheme` | `antigravity-blue` \| `gemini-four-color` \| `gemini-advanced` \| `monochrome-frost` \| `custom` | `"antigravity-blue"` |
| `textTheme` | `follow` \| `blue-gold` \| any preset ID | `"follow"` |
| `fxTheme` | `follow` \| any preset ID | `"follow"` |
| `pacingMode` | `full` (`5.8s`) \| `fast` (`2.5s`) \| `smart` (first full daily, then fast) | `"full"` |
| `warpStyle` | `hyper-burst` \| `liquid-aura` | `"hyper-burst"` |
| `revealStyle` | `supernova-bloom` \| `bezel-wash` \| `classic-fade` | `"supernova-bloom"` |

---

## Building from Source

Stop the running watcher first to release file locks, build in `Release`, and restart the watcher:

```powershell
$root = "$env:USERPROFILE\.gemini\config\plugins\antigravity-SAO-welcome-splash"
$exe  = "$root\overlay\AntigravitySplashOverlay.exe"

Start-Process $exe -ArgumentList '--stop-watcher' -Wait -NoNewWindow
dotnet build "$root\overlay-src\AntigravitySplashOverlay.csproj" -c Release -o "$root\overlay"
Start-Process $exe -ArgumentList '--start-watcher','--plugin-root',$root -Wait -NoNewWindow
& $exe --status
```

---

## Stopping & Uninstalling

1. **Stop the tray watcher**: Right-click the blue starlight tray icon and choose **Exit**, or run:
   ```powershell
   .\overlay\AntigravitySplashOverlay.exe --stop-watcher
   ```
2. **Remove autostart & uninstall cleanly**:
   ```powershell
   .\overlay\AntigravitySplashOverlay.exe --stop-watcher
   .\overlay\AntigravitySplashOverlay.exe --disable-autostart
   ```
   Then remove the plugin folder from `%USERPROFILE%\.gemini\config\plugins\`.

---

## License & Third-Party Notices

- Released under the [MIT License](./LICENSE).
- See [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md) for attributions including `akzhy/Vara` (`PacificoSLO` — SIL OFL 1.1 / MIT), `perfect-freehand`, and Microsoft Edge WebView2 SDK.
