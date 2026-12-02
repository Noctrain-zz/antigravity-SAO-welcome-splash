<div align="center">

<img src="assets/logo.svg" width="88" height="88" alt="Antigravity SAO Welcome Splash Logo" />

# Antigravity SAO Welcome Splash

**Bring the *"Link Start!"* launch ritual to Google Antigravity — a zero-invasive, per-pixel transparent startup animation & theme studio inspired by *Sword Art Online (SAO)***

**English (Current)** | [简体中文](./docs/README.zh-CN.md)

Single-stroke cursive calligraphy · *Link Start!* prism tunnel (`Hyper-Burst` / `Liquid Aura`) · Seamless window reveal · Live split-pane studio · Zero-daemon launcher or ~5 MB tray watcher

[**Watch Link Start Demo**](#link-start-live-demo) · [**Screenshots**](#screenshots) · [**5-Stage Ritual**](#the-5-stage-link-start-ritual) · [**Quick Start**](#quick-start) · [**Releases**](https://github.com/Noctrain-zz/antigravity-SAO-welcome-splash/releases) · [**Changelog**](./CHANGELOG.md)

<p>
  <img src="https://img.shields.io/badge/Version-1.6.1-0f172a?style=flat-square" alt="Version 1.6.1" />
  <img src="https://img.shields.io/badge/Inspired%20by-SAO%20Link%20Start!-6366f1?style=flat-square" alt="Inspired by SAO Link Start" />
  <img src="https://img.shields.io/badge/Platform-Windows%2010%20%7C%2011-1e293b?style=flat-square" alt="Platform Windows" />
  <img src="https://img.shields.io/badge/Zero--Invasive-No%20Host%20Edits-10b981?style=flat-square" alt="Zero Invasive" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-3186ff?style=flat-square" alt="License MIT" /></a>
</p>

<a id="link-start-live-demo"></a>
<img src="assets/demo/link-start-preview.webp" width="100%" alt="Antigravity SAO Welcome Splash — Full 5-Stage Link Start Choreography" />

<sub>30fps capture directly from the animation engine (`gemini-four-color` + `hyper-burst` + `supernova-bloom`) · <a href="./assets/demo/link-start-preview.mp4">Download / View HD MP4 (`link-start-preview.mp4`, ~796 KB)</a></sub>

</div>

> **Non-Affiliation & Inspiration Disclaimer**
>
> **Antigravity SAO Welcome Splash (`antigravity-SAO-welcome-splash`) is an independent open-source project and is not affiliated with or endorsed by Google LLC or the *Sword Art Online* rights holders.**
> Its prism tunnel sequence is an original clean-room tribute to the iconic *"Link Start!"* dive ritual; references to "Antigravity" and "Google Gemini" are strictly for compatibility and theme descriptions.

---

## Why *Link Start!* on Every Launch?

Most desktop IDEs pop open into a cold static frame. Inspired by the dive sequence in *Sword Art Online (SAO)*, **Antigravity SAO Welcome Splash** turns every launch of Google Antigravity into a crisp **5-second optical dive ritual** — floating directly over your main window with per-pixel transparency, then dissolving smoothly into your live workspace without modifying any Antigravity program files.

### Highlights

- **Signature *Link Start!* Prism Tunnel (`Hyper-Burst` Default)**:
  - **Singularity Lock-On**: 40 gravity filaments and dual counter-rotating calibration rings collapse into the core star.
  - **Impact & Anamorphic Flash**: Micro-shake impact, full-width horizontal lens flare, chromatic dispersion, an 8-layer upright prism tunnel, 44 speed streaks, and 20 star shards burst outward.
- **Alternative `Liquid Aura` Style**: Prefer softer organic glass motion? Switch to elastic breathing, orbiting prism halos, 5 glass-refracted star rings, and a living four-edge bezel glow.
- **Three Seamless Window Reveals (`Supernova Bloom` / `Bezel Wash` / `Classic Fade`)**: Built on native Windows DWM per-pixel alpha compositing with early click-through handoff, letting your live Antigravity workspace emerge right through the fading starlight.
- **Single-Stroke Cursive Calligraphy**: Smooth handwritten strokes (`"Welcome"` by default, or your custom English cursive nickname with CJK brush compatibility) flowing directly into the four-point star trace.
- **Live Split-Pane Studio**: Open **Welcome Splash** from the sidebar (`open_splash_settings`). Any change to theme, warp style, reveal style, pacing, or nickname immediately replays on the left preview stage while keeping the right settings drawer open.
- **Two Launch Modes (`Zero-Daemon` Default vs `Watcher`)**:
  - **Zero-Daemon Mode *(Default)***: Uses an independent desktop shortcut (`Antigravity (Link Start).lnk`) created from the Studio panel — **0 background processes, 0 tray icons, and 0 startup items**. It exits cleanly as soon as the reveal finishes.
  - **Optional Watcher Mode**: Prefer launching from the Start Menu, taskbar, or CLI? Switch to Watcher Mode in one click (~5 MB idle memory, 0% CPU).
- **Loading-Aware Warp Cruise & Plugin Compatibility**: Cold launches stay smoothly cruising inside the warp tunnel until Antigravity finishes loading, and dynamically inherit launch flags from existing shortcuts (plus passed-through CLI flags/folders) so sibling plugins installed before or after keep working identically.
- **Zero-Invasive & IME-Safe**: Never alters Antigravity binaries, ASAR archives, or debug ports. Strict main-window filtering and non-topmost layering ensure IME candidate popups (e.g., Sogou IME) and other foreground apps are never covered.

---

## Screenshots

<table>
  <tr>
    <td width="50%" align="center">
      <img src="assets/screenshots/stage-calligraphy.png" alt="Stage 1 — Single-Stroke Cursive Calligraphy" />
      <br /><sub><strong>1 · Awakening (Calligraphy)</strong> — Smooth single-stroke ribbon &amp; neon glow</sub>
    </td>
    <td width="50%" align="center">
      <img src="assets/screenshots/hero-hyper-burst.png" alt="Stage 4 — Hyper-Burst Impact Frame" />
      <br /><sub><strong>4A · Link Start! (Hyper-Burst)</strong> — Singularity impact &amp; anamorphic flare</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="assets/screenshots/stage-liquid-aura.png" alt="Stage 4 — Liquid Aura Warp Style" />
      <br /><sub><strong>4B · Link Start! (Liquid Aura)</strong> — Glass-refracted star rings &amp; bezel aura</sub>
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

| Ritual Stage | Timing (`full`) | Experience |
| :--- | :--- | :--- |
| **1 · Awakening** | `0.18s – 2.18s` | Single-stroke cursive `"Welcome"` (and optional nickname) with luminous comet tip |
| **2 · Convergence** | `2.18s – 2.82s` | Smooth 3-o'clock → 12-o'clock guide arc flowing seamlessly into the star apex |
| **3 · Lock-On** | `2.82s – 3.45s` | Continuous counter-clockwise star outline trace and core glow fade-in |
| **4 · Link Start!** | `3.38s – 4.96s` | Singularity charge + impact flash + prism warp tunnel (cruises smoothly if the client is still loading) |
| **5 · Arrival** | `4.82s – 5.80s` | Per-pixel transparent dissolve (`supernova-bloom` / `bezel-wash` / `classic-fade`) into your live workspace |

### Official & Custom Color Presets

| Preset ID | Label | Palette |
| :--- | :--- | :--- |
| `antigravity-blue` | Antigravity Blue *(Default)* | Pure blue client-matched starlight (`#8AB4F8 → #4285F4`) |
| `gemini-four-color` | Four-Color Official | Blue · Green · Yellow · Red quadrant fusion *(featured in demo)* |
| `gemini-advanced` | Advanced Crimson | Blue-violet to coral crimson transition |
| `monochrome-frost` | Monochrome Frost | High-contrast minimalist silver-white gradient |
| `custom` | Custom 3-Stop Palette | User-defined `primary`, `secondary`, and `accent` colors |

---

## Quick Start

### Requirements
- **OS**: Windows 10 or Windows 11 (Microsoft Edge WebView2 Runtime is built in on most systems)
- **Desktop Overlay Runtime**: [.NET 8 Windows Desktop Runtime (x64)](https://dotnet.microsoft.com/download/dotnet/8.0)
- **MCP Studio Runtime**: Node.js (zero external npm dependencies)

### Option A: GUI Installer / Portable Package (Recommended for Most Users)

Download the latest release directly from [**GitHub Releases**](https://github.com/Noctrain-zz/antigravity-SAO-welcome-splash/releases):

1. **One-Click GUI Installer (`Windows x64`)**: Download [**`Antigravity-SAO-Welcome-Splash-Installer.exe`**](https://github.com/Noctrain-zz/antigravity-SAO-welcome-splash/releases/latest/download/Antigravity-SAO-Welcome-Splash-Installer.exe) and double-click to run. Choose **Zero-Daemon Mode** *(recommended)* or **Watcher Mode**, then click Install — it deploys the plugin to `%USERPROFILE%\.gemini\config\plugins\`, preserves existing settings when updating, and supports one-click clean uninstallation anytime.
   - *First-launch note*: Because this open-source binary is not signed with a paid EV certificate, if Windows SmartScreen prompts *"Windows protected your PC"*, click **More info → Run anyway** (or use the portable ZIP below).
2. **Portable ZIP (`Zero Installer .exe`)**: Prefer zero installer executables or using strict endpoint antivirus? Download [**`antigravity-SAO-welcome-splash-win-x64.zip`**](https://github.com/Noctrain-zz/antigravity-SAO-welcome-splash/releases/latest/download/antigravity-SAO-welcome-splash-win-x64.zip), extract it into `%USERPROFILE%\.gemini\config\plugins\antigravity-SAO-welcome-splash`, and enable **Antigravity SAO Welcome Splash** under **Plugins / Customizations** in Antigravity.

### Option B: Git Source Deployment (For Developers)

1. Clone this repository into your Antigravity plugins directory:
   ```powershell
   git clone https://github.com/Noctrain-zz/antigravity-SAO-welcome-splash.git "$env:USERPROFILE\.gemini\config\plugins\antigravity-SAO-welcome-splash"
   ```
   *(Keep only one copy of this plugin inside `%USERPROFILE%\.gemini\config\plugins\` to avoid duplicate entries.)*
2. Enable **Antigravity SAO Welcome Splash** in Antigravity **Plugins / Customizations**.

### First-Time Studio Setup
1. Open **Welcome Splash** from the Antigravity sidebar and click **「个性化设置」** to preview themes, *Link Start!* styles, and reveal transitions on the left canvas.
2. In **Zero-Daemon Mode *(Default)***, click **「生成桌面极速启动快捷方式」** if you haven't already, then click **「保存配置」**. Launch Antigravity from the desktop `Antigravity (Link Start)` shortcut anytime for a loading-synced startup dive with zero resident processes.
3. Want launches from the Start Menu, taskbar, or terminal to trigger the animation automatically? Switch to **「后台监听模式」** and save.

<details>
<summary><strong>Technical details: zero-invasive design &amp; source build (click to expand)</strong></summary>

- **Architecture**: Antigravity stays untouched (0 file/ASAR modifications, 0 forced debug ports). The local MCP server (`server/mcp-server.mjs`) serves the in-window Studio UI (`open_splash_settings`, `get_splash_config`, `save_splash_config`, `create_launch_shortcut`), writes a lightweight readiness signal once Antigravity initializes, and never revives background processes in `zero-daemon` mode.
- **Window & IME Safety**: Targets only the real Antigravity main window, avoids global always-on-top hijacking so IME candidate boxes and other apps stay above the overlay, and uses hardware-friendly prebaked canvas layers for smooth 60fps playback.
- **Build from Source** (requires `.NET 8 SDK`):
  ```powershell
  $root = "$env:USERPROFILE\.gemini\config\plugins\antigravity-SAO-welcome-splash"
  $exe  = "$root\overlay\AntigravitySplashOverlay.exe"

  Start-Process $exe -ArgumentList '--stop-watcher' -Wait -NoNewWindow
  dotnet build "$root\overlay-src\AntigravitySplashOverlay.csproj" -c Release -o "$root\overlay"
  Get-ChildItem "$root\overlay" -Include *.pdb,*.xml -Recurse | Remove-Item -Force
  ```

</details>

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

## Stopping & Uninstalling

- **GUI Installer users**: Re-run `Antigravity-SAO-Welcome-Splash-Installer.exe` and click **「彻底卸载」** — it automatically stops any watcher, clears startup entries, removes the desktop shortcut, and deletes the plugin folder.
- **Manual cleanup**: Run `.\overlay\AntigravitySplashOverlay.exe --disable-watcher-mode --plugin-root "%USERPROFILE%\.gemini\config\plugins\antigravity-SAO-welcome-splash"`, delete `Antigravity (Link Start).lnk` from your Desktop (if created), and remove the plugin folder from `%USERPROFILE%\.gemini\config\plugins\`.

---

## License & Third-Party Notices

- Released under the [MIT License](./LICENSE).
- See [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md) for attributions including `akzhy/Vara` (`PacificoSLO` — SIL OFL 1.1 / MIT), `perfect-freehand`, and Microsoft Edge WebView2 SDK.
