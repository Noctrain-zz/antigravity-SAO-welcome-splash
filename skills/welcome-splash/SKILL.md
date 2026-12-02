---
name: welcome-splash
description: Customize the Antigravity SAO Welcome Splash theme, greeting nickname, pacing mode, warp style, and reveal style. The transparent startup overlay over the Antigravity main window is enabled automatically whenever the plugin is active. Activate when the user asks to open Welcome Splash settings or change splash theme, nickname, pacing, warpStyle, or revealStyle.
---

# Antigravity SAO Welcome Splash Studio Workflow

This skill connects user requests about customizing the Antigravity SAO Welcome Splash startup animation to the plugin MCP server tools (`open_splash_settings`, `get_splash_config`, `save_splash_config`). The startup overlay daemon is enabled automatically when the plugin runs.

## Available MCP Tools

1. **`open_splash_settings`**: Opens the Welcome Splash customization studio panel (`ui://welcome-splash/panel.html`) directly inside the Antigravity window.
2. **`get_splash_config`**: Reads the current saved configuration (`nickname`, `starTheme`, `textTheme`, `fxTheme`, `customColors`, `pacingMode`, `warpStyle`, `revealStyle`).
3. **`save_splash_config`**: Updates and persists configuration changes to the plugin `config.json` and ensures the startup overlay watcher is running.

## Usage Guidelines

- When the user asks to **open the settings / studio panel**, call `open_splash_settings`.
- When the user explicitly specifies a **nickname**, **theme**, **pacing mode**, **warpStyle** (`"hyper-burst"`, `"liquid-aura"`), or **revealStyle** (`"supernova-bloom"`, `"bezel-wash"`, `"classic-fade"`) in chat (e.g., `"antigravity-blue"`, `"gemini-four-color"`, `"gemini-advanced"`, `"monochrome-frost"`), call `save_splash_config` with the requested fields, and gently remind them if a CJK nickname is used since cursive handwriting is optimized for English nicknames or `"Welcome"` alone.
