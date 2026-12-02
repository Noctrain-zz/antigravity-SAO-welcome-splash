# Changelog

All notable changes to **Antigravity SAO Welcome Splash** (`antigravity-SAO-welcome-splash`) are documented in this file.

---

## [1.5.0] - 2026-12-02

### Added
- **Dual Warp Choreography (`warpStyle`)**:
  - `hyper-burst` (default): high-compression singularity implosion, dual-layer FUI calibration rings, impact-frame micro-shake, full-width anamorphic lens flare, radial chromatic dispersion, 8-layer upright prism tunnel, 44 dual-speed Doppler streaks, and 20 weightless star shards.
  - `liquid-aura`: organic elastic breathing, 3 orbiting prism halo blobs, 5 glass-refracted soft star rings, living four-edge bezel aura, and 36 depth particles.
- **Triple Window Reveal Transitions (`revealStyle`)**:
  - `supernova-bloom` (default): peak theme bloom masks the dark backdrop fade-out while 18 ember streaks drift across the live workspace.
  - `bezel-wash`: `destination-out` radial feathered wash expanding from center while light energy gathers into a living bezel ribbon before fading.
  - `classic-fade`: clean, smooth full-canvas alpha fade-out.
- **Per-Pixel DWM True Transparency**: Upgraded the Windows overlay (`Win32.cs`, `OverlayForm.cs`, `HtmlBuilder.cs`) to `DwmExtendFrameIntoClientArea(-1)` + transparent WebView2 compositing with `REVEAL:<progress>` feathering and early `WS_EX_TRANSPARENT` click-through (automatic `Form.Opacity` fallback preserved).
- **Live Split-Pane Studio Preview & Manual Play Controls**: Changing themes, warp styles, reveal styles, pacing, or nickname in the right-hand studio drawer immediately replays the animation in the left-hand canvas without closing the drawer; added dedicated manual play buttons on the top bar, welcome stage, and drawer footer.

### Fixed & Improved
- **Zero-Jank Handwriting & Transition Prebaking**: Prebaked per-stroke and full-phrase `Path2D` ribbons during `resize()`, downsampled soft radial backdrop glow buffers (`0.5x` / `0.35x`), added idempotent `resize()` guards, removed `WS_EX_LAYERED` `Form.Opacity` churn under DWM mode, and added `warmup()` before `SPLASH_READY`.
- **Strict Main-Window Filtering & Non-Covering Z-Order**: Filtered candidate HWNDs strictly by `Chrome_WidgetWin_1`, zero `GW_OWNER`, non-tool/non-noactivate styles, frame style, minimum size (`480x320`), and non-DevTools title; replaced global `TopMost` with `ResolveOverlayZOrder` so IME candidate popups (e.g., Sogou IME) and other desktop windows are never covered.
- **Non-Blocking First-Run MCP Handshake**: Made tray-watcher auto-registration asynchronous so first-time plugin initialization completes immediately without blocking the host.

---

## [1.4.2] - 2026-11-30

### Added
- `PacificoSLO` 94-character single-stroke cubic Bézier cursive path engine with optical kerning, C¹ ligature bridges (avoiding glyph bowl crossings), 5-point tangent/pressure smoothing, and CJK cursive-compatibility light-painting fallback.
- Continuous Stage 2 → Stage 3 arc-length velocity curve entering the 12 o'clock Gemini star vertex with exact vertical tangent `(0, +1)` and `512x512` prebaked starlight sprite.
- Low-memory event-driven Windows system tray watcher (`SetWinEventHook` + `EmptyWorkingSet`) detached from the host Job Object via Explorer Shell COM.
