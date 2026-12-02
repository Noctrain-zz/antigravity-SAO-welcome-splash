---
name: welcome-splash
description: Customize the Antigravity SAO Welcome Splash theme, greeting nickname, pacing mode, warp style, reveal style, and cold-start launchMode ("zero-daemon" or "watcher"), or create the Zero-Daemon desktop shortcut. Activate when the user asks to open Welcome Splash settings, switch between Zero-Daemon Mode and Watcher Mode, create a launch shortcut, or change splash visuals.
---

# Antigravity SAO Welcome Splash Studio Workflow

This skill connects user requests about customizing the Antigravity SAO Welcome Splash startup animation and cold-start launch behavior to the plugin MCP server tools (`open_splash_settings`, `get_splash_config`, `save_splash_config`, `create_launch_shortcut`).

## Available MCP Tools

1. **`open_splash_settings`**: Opens the Welcome Splash customization studio panel (`ui://welcome-splash/panel.html`) directly inside the Antigravity window.
2. **`get_splash_config`**: Reads the current saved configuration (`nickname`, `starTheme`, `textTheme`, `fxTheme`, `customColors`, `pacingMode`, `warpStyle`, `revealStyle`, `launchMode`).
3. **`save_splash_config`**: Updates and persists configuration changes to `config.json`, cleanly syncing the chosen `launchMode` (`"zero-daemon"` stops the tray daemon and clears login autostart; `"watcher"` enables the lightweight ~5 MB tray watcher).
4. **`create_launch_shortcut`**: Creates an independent desktop shortcut (`Antigravity (Link Start).lnk`) for Zero-Daemon Mode without modifying any existing Antigravity shortcuts.

## Usage Guidelines

- When the user asks to **open the settings / studio panel**, call `open_splash_settings`.
- When the user explicitly specifies a **nickname**, **theme**, **pacing mode**, **warpStyle** (`"hyper-burst"`, `"liquid-aura"`), **revealStyle** (`"supernova-bloom"`, `"bezel-wash"`, `"classic-fade"`), or **launchMode** (`"zero-daemon"`, `"watcher"`) in chat, call `save_splash_config` with the requested fields, and gently remind them if a CJK nickname is used since cursive handwriting is optimized for English nicknames or `"Welcome"` alone.
- When the user asks to **generate/recreate the Zero-Daemon desktop shortcut**, call `create_launch_shortcut`.
