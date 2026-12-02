import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const SERVER_DIR = dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = dirname(SERVER_DIR);
const PLUGIN_CONFIG_PATH = join(PLUGIN_ROOT, 'config.json');
const DEFAULT_LAUNCHER_DIR = join(PLUGIN_ROOT, 'launcher');
const OVERLAY_EXE_PATH = join(PLUGIN_ROOT, 'overlay', 'AntigravitySplashOverlay.exe');
const MIRROR_LAUNCHER_DIR = (process.env.SPLASH_MIRROR_DIR || '').trim();
const LAUNCHER_DIR = (process.env.SPLASH_LAUNCHER_DIR || '').trim() || DEFAULT_LAUNCHER_DIR;

const APP_URI = 'ui://welcome-splash/panel.html';

const DEFAULT_CONFIG = {
  nickname: '',
  starTheme: 'antigravity-blue',
  textTheme: 'follow',
  fxTheme: 'follow',
  customColors: {
    primary: '#38BDF8',
    secondary: '#6296EA',
    accent: '#FDE047'
  },
  pacingMode: 'full',
  warpStyle: 'hyper-burst',
  revealStyle: 'supernova-bloom',
  launchMode: 'zero-daemon'
};

const ALLOWED_STAR_THEMES = new Set([
  'antigravity-blue',
  'gemini-four-color',
  'gemini-advanced',
  'monochrome-frost',
  'custom'
]);
const ALLOWED_PACING = new Set(['full', 'fast', 'smart']);
const ALLOWED_WARP_STYLES = new Set(['hyper-burst', 'liquid-aura']);
const ALLOWED_REVEAL_STYLES = new Set(['supernova-bloom', 'bezel-wash', 'classic-fade']);
const ALLOWED_LAUNCH_MODES = new Set(['zero-daemon', 'watcher']);

function sanitizeConfig(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const rawCustom = src.customColors && typeof src.customColors === 'object' ? src.customColors : {};

  const starTheme = ALLOWED_STAR_THEMES.has(src.starTheme)
    ? src.starTheme
    : DEFAULT_CONFIG.starTheme;

  let textTheme = DEFAULT_CONFIG.textTheme;
  if (src.textTheme === 'follow' || src.textTheme === 'blue-gold' || ALLOWED_STAR_THEMES.has(src.textTheme)) {
    textTheme = src.textTheme;
  }

  let fxTheme = DEFAULT_CONFIG.fxTheme;
  if (src.fxTheme === 'follow' || ALLOWED_STAR_THEMES.has(src.fxTheme)) {
    fxTheme = src.fxTheme;
  }

  const pacingMode = ALLOWED_PACING.has(src.pacingMode)
    ? src.pacingMode
    : DEFAULT_CONFIG.pacingMode;

  const warpStyle = ALLOWED_WARP_STYLES.has(src.warpStyle)
    ? src.warpStyle
    : DEFAULT_CONFIG.warpStyle;

  const revealStyle = ALLOWED_REVEAL_STYLES.has(src.revealStyle)
    ? src.revealStyle
    : DEFAULT_CONFIG.revealStyle;

  const launchMode = ALLOWED_LAUNCH_MODES.has(src.launchMode)
    ? src.launchMode
    : DEFAULT_CONFIG.launchMode;

  return {
    nickname: typeof src.nickname === 'string' ? src.nickname.trim().slice(0, 24) : DEFAULT_CONFIG.nickname,
    starTheme,
    textTheme,
    fxTheme,
    customColors: {
      primary: typeof rawCustom.primary === 'string' ? rawCustom.primary : DEFAULT_CONFIG.customColors.primary,
      secondary: typeof rawCustom.secondary === 'string' ? rawCustom.secondary : DEFAULT_CONFIG.customColors.secondary,
      accent: typeof rawCustom.accent === 'string' ? rawCustom.accent : DEFAULT_CONFIG.customColors.accent
    },
    pacingMode,
    warpStyle,
    revealStyle,
    launchMode
  };
}

function readSplashConfig() {
  try {
    if (existsSync(PLUGIN_CONFIG_PATH)) {
      return sanitizeConfig(JSON.parse(readFileSync(PLUGIN_CONFIG_PATH, 'utf8')));
    }
  } catch {
    // 回退默认
  }
  return sanitizeConfig(DEFAULT_CONFIG);
}

function syncDirFiles(targetDir, clean) {
  if (!targetDir || !existsSync(targetDir)) return;
  const localJson = join(targetDir, 'config.json');
  const userJs = join(targetDir, 'user-config.js');
  writeFileSync(localJson, JSON.stringify(clean, null, 2), 'utf8');
  writeFileSync(
    userJs,
    `// Synced by antigravity-welcome-splash plugin\nwindow.__ANTIGRAVITY_SPLASH_CONFIG__ = ${JSON.stringify(
      clean,
      null,
      2
    )};\n`,
    'utf8'
  );
}

function writeSplashConfig(nextConfig) {
  const clean = sanitizeConfig(nextConfig);
  mkdirSync(dirname(PLUGIN_CONFIG_PATH), { recursive: true });
  writeFileSync(PLUGIN_CONFIG_PATH, JSON.stringify(clean, null, 2), 'utf8');

  // 同步写入插件内置 launcher 目录与可选镜像目录（若配置）
  syncDirFiles(LAUNCHER_DIR, clean);
  if (MIRROR_LAUNCHER_DIR && MIRROR_LAUNCHER_DIR !== LAUNCHER_DIR) {
    syncDirFiles(MIRROR_LAUNCHER_DIR, clean);
  }
  return clean;
}

function readInlineScript(filename) {
  const candidates = [
    join(LAUNCHER_DIR, filename),
    join(DEFAULT_LAUNCHER_DIR, filename)
  ];
  if (MIRROR_LAUNCHER_DIR) {
    candidates.push(join(MIRROR_LAUNCHER_DIR, filename));
  }
  for (const filePath of candidates) {
    if (existsSync(filePath)) {
      const code = readFileSync(filePath, 'utf8');
      return code.replace(/<\/script/gi, '<\\/script');
    }
  }
  throw new Error(`Missing inline script asset: ${filename}`);
}

async function getOverlayStatusAsync() {
  if (!existsSync(OVERLAY_EXE_PATH)) {
    return { available: false, watcherRunning: false, autostartEnabled: false };
  }
  try {
    const { stdout } = await execFileAsync(OVERLAY_EXE_PATH, ['--status'], {
      encoding: 'utf8',
      windowsHide: true,
      timeout: 3000
    });
    const parsed = JSON.parse((stdout || '').trim() || '{}');
    return {
      available: true,
      watcherRunning: Boolean(parsed.watcherRunning),
      autostartEnabled: Boolean(parsed.autostartEnabled)
    };
  } catch {
    return { available: true, watcherRunning: false, autostartEnabled: false };
  }
}

let ensureWatcherPromise = null;
function ensureOverlayWatcherRunningAsync(options = {}) {
  if (!existsSync(OVERLAY_EXE_PATH)) {
    return Promise.resolve({ available: false, watcherRunning: false, autostartEnabled: false });
  }
  if (ensureWatcherPromise) return ensureWatcherPromise;
  const playIfFresh = Boolean(options && options.playIfFresh);
  ensureWatcherPromise = (async () => {
    try {
      const cliArgs = ['--ensure-watcher'];
      if (playIfFresh) cliArgs.push('--play-if-fresh');
      cliArgs.push('--plugin-root', PLUGIN_ROOT);

      const { stdout } = await execFileAsync(OVERLAY_EXE_PATH, cliArgs, {
        encoding: 'utf8',
        windowsHide: true,
        timeout: 5000
      });
      const parsed = JSON.parse((stdout || '').trim() || '{}');
      return {
        available: true,
        watcherRunning: Boolean(parsed.watcherRunning),
        autostartEnabled: Boolean(parsed.autostartEnabled)
      };
    } catch {
      return getOverlayStatusAsync();
    } finally {
      ensureWatcherPromise = null;
    }
  })();
  return ensureWatcherPromise;
}

async function disableWatcherModeAsync() {
  if (!existsSync(OVERLAY_EXE_PATH)) {
    return { available: false, watcherRunning: false, autostartEnabled: false };
  }
  try {
    const { stdout } = await execFileAsync(
      OVERLAY_EXE_PATH,
      ['--disable-watcher-mode', '--plugin-root', PLUGIN_ROOT],
      {
        encoding: 'utf8',
        windowsHide: true,
        timeout: 5000
      }
    );
    const parsed = JSON.parse((stdout || '').trim() || '{}');
    return {
      available: true,
      watcherRunning: Boolean(parsed.watcherRunning),
      autostartEnabled: Boolean(parsed.autostartEnabled)
    };
  } catch {
    return getOverlayStatusAsync();
  }
}

async function createLaunchShortcutAsync() {
  if (!existsSync(OVERLAY_EXE_PATH)) {
    return { ok: false, error: '未找到 AntigravitySplashOverlay.exe' };
  }
  try {
    const { stdout } = await execFileAsync(
      OVERLAY_EXE_PATH,
      ['--create-shortcut', '--plugin-root', PLUGIN_ROOT],
      {
        encoding: 'utf8',
        windowsHide: true,
        timeout: 5000
      }
    );
    const parsed = JSON.parse((stdout || '').trim() || '{}');
    return {
      ok: Boolean(parsed.ok),
      shortcutPath: parsed.shortcutPath || '',
      antigravityPath: parsed.antigravityPath || '',
      error: parsed.error || ''
    };
  } catch (err) {
    return { ok: false, error: err && err.message ? err.message : '创建快捷方式失败' };
  }
}

function syncLaunchModeAsync(launchMode) {
  if (launchMode === 'watcher') {
    return ensureOverlayWatcherRunningAsync({ playIfFresh: false });
  }
  return disableWatcherModeAsync();
}

function buildPanelHtml() {
  const themesJs = readInlineScript('themes.js');
  const cursivePathJs = readInlineScript('cursivePath.js');
  const splashAnimationJs = readInlineScript('splashAnimation.js');
  const initialCfgJson = JSON.stringify(readSplashConfig()).replace(/<\/script/gi, '<\\/script');

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Antigravity SAO Welcome Splash</title>
<style>
  :root {
    --bg: var(--color-background-primary, #0b0f1b);
    --bg2: var(--color-background-secondary, #131a2c);
    --text: var(--color-text-primary, #f1f5f9);
    --muted: var(--color-text-secondary, #94a3b8);
    --border: var(--color-border-primary, rgba(255,255,255,0.12));
    --accent: #6296EA;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 100%;
    height: 100%;
    min-height: 520px;
    overflow: hidden;
    background: #0b0f1b;
    color: var(--text);
    font-family: var(--font-sans, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif);
    user-select: none;
  }
  .viewport {
    position: relative;
    width: 100%;
    height: 100%;
    min-height: 520px;
    overflow: hidden;
    background: radial-gradient(circle at 50% 44%, #131b31 0%, #0b0f1b 68%, #070a13 100%);
  }

  /* 顶部悬浮极简工具栏 */
  .topbar {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    z-index: 30;
    height: 48px;
    padding: 0 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    background: linear-gradient(180deg, rgba(11,15,27,0.82) 0%, rgba(11,15,27,0.18) 85%, transparent 100%);
    backdrop-filter: blur(8px);
    pointer-events: none;
    transition: right 0.24s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .topbar-left, .topbar-actions {
    display: flex;
    align-items: center;
    gap: 10px;
    pointer-events: auto;
  }
  .brand-title {
    font-size: 13.5px;
    font-weight: 700;
    letter-spacing: 0.01em;
    color: #f8fafc;
  }
  .theme-badge {
    font-size: 11px;
    padding: 2px 9px;
    border-radius: 999px;
    border: 1px solid rgba(138,180,248,0.34);
    background: rgba(98,150,234,0.16);
    color: #dbeafe;
    white-space: nowrap;
  }
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 6px 12px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 600;
    border: 1px solid rgba(255,255,255,0.16);
    background: rgba(19,26,44,0.78);
    color: #e2e8f0;
    cursor: pointer;
    transition: background 0.16s ease, border-color 0.16s ease, transform 0.12s ease;
  }
  .btn:hover {
    background: rgba(98,150,234,0.22);
    border-color: rgba(138,180,248,0.55);
  }
  .btn:active { transform: scale(0.97); }
  .btn-primary {
    border: none;
    color: #0b0f1b;
    background: linear-gradient(135deg, #8AB4F8, #4285F4);
  }
  .btn-primary:hover {
    background: linear-gradient(135deg, #a6c8ff, #6098f8);
  }

  /* 动画完成后窗口内欢迎主界面 */
  .welcome-stage {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 10;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 64px 24px 28px;
    text-align: center;
    opacity: 0;
    transform: scale(0.965);
    filter: blur(6px);
    pointer-events: none;
    transition: opacity 0.12s linear, right 0.24s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .welcome-stage.is-interactive {
    pointer-events: auto;
  }
  .welcome-emblem {
    position: relative;
    width: 84px;
    height: 84px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 18px;
  }
  .emblem-halo {
    position: absolute;
    inset: -14px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(98,150,234,0.34) 0%, rgba(98,150,234,0) 70%);
    filter: blur(10px);
  }
  .welcome-title {
    font-size: clamp(26px, 3.6vw, 38px);
    font-weight: 700;
    letter-spacing: -0.015em;
    color: #f8fafc;
    margin-bottom: 8px;
  }
  .welcome-sub {
    font-size: 13.5px;
    color: #94a3b8;
    max-width: 460px;
    line-height: 1.6;
    margin-bottom: 22px;
  }
  .welcome-actions {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    flex-wrap: wrap;
  }
  .welcome-meta {
    margin-top: 18px;
    font-size: 11.5px;
    color: #64748b;
  }

  /* 窗口内 60fps 全画幅动画舞台 */
  .splash-stage {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 20;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: opacity 0.25s ease, visibility 0.25s ease, right 0.24s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .splash-stage.is-hidden {
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
  }
  .splash-canvas {
    width: 100%;
    height: 100%;
    display: block;
  }
  .skip-hint {
    position: absolute;
    bottom: 18px;
    left: 50%;
    transform: translateX(-50%);
    padding: 5px 12px;
    border-radius: 999px;
    font-size: 11.5px;
    color: rgba(226,232,240,0.75);
    background: rgba(15,23,42,0.56);
    border: 1px solid rgba(255,255,255,0.1);
    pointer-events: none;
    transition: opacity 0.2s ease;
  }

  /* 右侧滑出式个性化设置抽屉 */
  .settings-drawer {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    width: min(410px, 100%);
    z-index: 40;
    background: rgba(15, 22, 38, 0.96);
    backdrop-filter: blur(18px);
    border-left: 1px solid rgba(255,255,255,0.12);
    box-shadow: -12px 0 36px rgba(0,0,0,0.48);
    display: flex;
    flex-direction: column;
    transform: translateX(102%);
    visibility: hidden;
    transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.24s;
    user-select: text;
  }
  .settings-drawer.is-open {
    transform: translateX(0);
    visibility: visible;
  }
  .drawer-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 16px;
    border-bottom: 1px solid rgba(255,255,255,0.08);
  }
  .drawer-title { font-size: 14.5px; font-weight: 700; color: #f8fafc; }
  .drawer-sub { font-size: 11.5px; color: #94a3b8; margin-top: 2px; }
  .close-btn {
    width: 28px;
    height: 28px;
    border-radius: 8px;
    border: 1px solid rgba(255,255,255,0.14);
    background: rgba(255,255,255,0.06);
    color: #cbd5e1;
    cursor: pointer;
  }
  .drawer-body {
    flex: 1;
    overflow-y: auto;
    padding: 14px 16px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .group { display: flex; flex-direction: column; gap: 7px; }
  .label { font-size: 12px; font-weight: 600; color: #cbd5e1; }
  input[type="text"], select {
    width: 100%;
    padding: 8px 10px;
    border-radius: 8px;
    border: 1px solid rgba(255,255,255,0.14);
    background: rgba(255,255,255,0.06);
    color: #f8fafc;
    font-size: 12.5px;
    outline: none;
  }
  input[type="text"]:focus, select:focus {
    border-color: #8ab4f8;
  }
  select option { background: #0f172a; color: #f8fafc; }
  .hint { font-size: 11px; color: #94a3b8; line-height: 1.45; }
  .cjk-warn {
    padding: 8px 10px;
    border-radius: 8px;
    font-size: 11.5px;
    line-height: 1.48;
    color: #fde68a;
    background: rgba(251,191,36,0.12);
    border: 1px solid rgba(251,191,36,0.36);
    display: none;
  }
  .presets { display: flex; flex-direction: column; gap: 7px; }
  .preset {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    width: 100%;
    padding: 9px 11px;
    border-radius: 10px;
    text-align: left;
    cursor: pointer;
    border: 1px solid rgba(255,255,255,0.12);
    background: rgba(255,255,255,0.03);
    color: #f1f5f9;
  }
  .preset.active { border-color: #8ab4f8; background: rgba(98,150,234,0.18); }
  .preset-name { font-size: 12.5px; font-weight: 600; display: flex; align-items: center; gap: 6px; }
  .preset-badge {
    font-size: 10px;
    padding: 1px 6px;
    border-radius: 999px;
    background: rgba(255,255,255,0.08);
    color: #cbd5e1;
  }
  .preset-desc { font-size: 11px; color: #94a3b8; margin-top: 2px; }
  .dots { display: flex; gap: 4px; flex-shrink: 0; }
  .dot { width: 10px; height: 10px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.28); }
  .colors-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .cpick {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 6px 8px;
    border-radius: 8px;
    border: 1px solid rgba(255,255,255,0.12);
    font-size: 11.5px;
    background: rgba(255,255,255,0.04);
  }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .pacing-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .pacing-btn {
    padding: 7px 6px;
    border-radius: 8px;
    font-size: 11.5px;
    font-weight: 600;
    border: 1px solid rgba(255,255,255,0.12);
    background: rgba(255,255,255,0.04);
    color: #cbd5e1;
    cursor: pointer;
  }
  .pacing-btn.active {
    border-color: #8ab4f8;
    background: rgba(98,150,234,0.22);
    color: #ffffff;
  }
  .shortcut-btn {
    width: 100%;
    margin-top: 2px;
    justify-content: center;
  }
  .drawer-footer {
    padding: 12px 16px;
    border-top: 1px solid rgba(255,255,255,0.08);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .drawer-footer .btn {
    padding: 8px 12px;
  }
  .btn-preview {
    flex: 1;
  }
  .btn-save {
    flex: 1.25;
  }
  .status-bar {
    font-size: 11.5px;
    color: #86efac;
    min-height: 16px;
    padding: 0 16px 10px;
  }
  @media (min-width: 761px) {
    .viewport.drawer-open .topbar,
    .viewport.drawer-open .welcome-stage,
    .viewport.drawer-open .splash-stage {
      right: 410px;
    }
  }
  @media (max-width: 520px) {
    .two { grid-template-columns: 1fr; }
    .theme-badge { display: none; }
  }
</style>
</head>
<body>
<div id="viewport" class="viewport">
  <header class="topbar">
    <div class="topbar-left">
      <svg viewBox="-2 -2 28 28" width="20" height="20" aria-hidden="true">
        <defs>
          <linearGradient id="topFill" x1="15%" y1="15%" x2="85%" y2="85%">
            <stop id="top-stop-1" offset="0%" stop-color="#8AB4F8" />
            <stop id="top-stop-2" offset="50%" stop-color="#6296EA" />
            <stop id="top-stop-3" offset="100%" stop-color="#4285F4" />
          </linearGradient>
        </defs>
        <path
          d="M12 0C12 6.627 6.627 12 0 12C6.627 12 12 17.373 12 24C12 17.373 17.373 12 24 12C17.373 12 12 6.627 12 0Z"
          fill="url(#topFill)"
          stroke="url(#topFill)"
          stroke-width="0.8"
        />
      </svg>
      <span class="brand-title">Antigravity SAO Welcome Splash</span>
      <span id="theme-badge" class="theme-badge">Antigravity 星光蓝</span>
    </div>
    <div class="topbar-actions">
      <button id="topbar-play-btn" class="btn" type="button">
        <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true">
          <path d="M8 5v14l11-7z" />
        </svg>
        <span>播放动画</span>
      </button>
      <button id="open-settings-btn" class="btn btn-primary" type="button">个性化设置</button>
    </div>
  </header>

  <section id="welcome-stage" class="welcome-stage" aria-hidden="true">
    <div class="welcome-emblem" aria-hidden="true">
      <div class="emblem-halo" id="hero-halo"></div>
      <svg viewBox="-2 -2 28 28" width="76" height="76">
        <defs>
          <linearGradient id="heroFill" x1="15%" y1="15%" x2="85%" y2="85%">
            <stop id="hero-stop-1" offset="0%" stop-color="#8AB4F8" />
            <stop id="hero-stop-2" offset="48%" stop-color="#6296EA" />
            <stop id="hero-stop-3" offset="100%" stop-color="#4285F4" />
          </linearGradient>
        </defs>
        <path
          d="M12 0C12 6.627 6.627 12 0 12C6.627 12 12 17.373 12 24C12 17.373 17.373 12 24 12C17.373 12 12 6.627 12 0Z"
          fill="url(#heroFill)"
          stroke="url(#heroFill)"
          stroke-width="0.65"
        />
      </svg>
    </div>
    <h1 id="welcome-title" class="welcome-title">Welcome</h1>
    <p class="welcome-sub">欢迎进入 Antigravity。安装本插件后，启动客户端时将自动播放开屏动画，您可以随时点击下方按钮调整主题配色、欢迎昵称与播放节奏。</p>
    <div class="welcome-actions">
      <button id="welcome-play-btn" class="btn" type="button">
        <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true">
          <path d="M8 5v14l11-7z" />
        </svg>
        <span>播放动画</span>
      </button>
      <button id="welcome-settings-btn" class="btn btn-primary" type="button">个性化设置</button>
    </div>
    <div class="welcome-meta">播放中单击画布或按 Space / Esc 可快速跳过</div>
  </section>

  <div id="splash-stage" class="splash-stage">
    <canvas id="splash-canvas" class="splash-canvas"></canvas>
    <div id="skip-hint" class="skip-hint">单击画布或按 Space 跳过</div>
  </div>

  <aside id="settings-drawer" class="settings-drawer" aria-hidden="true">
    <div class="drawer-header">
      <div>
        <div class="drawer-title">窗口内启动动画设置</div>
        <div class="drawer-sub">主题色、欢迎昵称与 SAO 穿梭节奏</div>
      </div>
      <button id="close-drawer-btn" class="close-btn" type="button" aria-label="关闭设置">✕</button>
    </div>

    <div class="drawer-body">
      <div class="group">
        <label class="label" for="nick-input">欢迎昵称（留空则仅显示 Welcome）</label>
        <input id="nick-input" type="text" maxlength="24" />
        <div class="hint">提示：建议使用英文昵称（或留空仅显示 Welcome），以获得最佳连笔手写效果。</div>
        <div id="cjk-warn" class="cjk-warn">检测到中文昵称：中文字体与手写连笔风格适配度有限，当前以行楷光绘兼容呈现，推荐使用英文昵称。</div>
      </div>

      <div class="group">
        <div class="label">星光图标主题色（Google 官方预设）</div>
        <div id="presets-box" class="presets"></div>
      </div>

      <div id="custom-box" class="group" style="display:none">
        <div class="label">自定义色板三色调配</div>
        <div class="colors-3">
          <label class="cpick"><span>主色</span><input id="c1" type="color" value="#38BDF8" /></label>
          <label class="cpick"><span>过渡</span><input id="c2" type="color" value="#6296EA" /></label>
          <label class="cpick"><span>强调</span><input id="c3" type="color" value="#FDE047" /></label>
        </div>
      </div>

      <div class="two">
        <div class="group">
          <label class="label" for="text-theme">欢迎字体颜色</label>
          <select id="text-theme">
            <option value="follow">跟随星光主题（默认）</option>
            <option value="blue-gold">蓝金星光流光</option>
            <option value="antigravity-blue">Antigravity 星光蓝</option>
            <option value="gemini-four-color">Gemini 四色官方</option>
            <option value="gemini-advanced">Gemini Advanced 绯红</option>
            <option value="monochrome-frost">极简星银</option>
            <option value="custom">自定义色板</option>
          </select>
        </div>
        <div class="group">
          <label class="label" for="fx-theme">引导弧线与 SAO 穿梭色</label>
          <select id="fx-theme">
            <option value="follow">跟随星光主题（默认）</option>
            <option value="antigravity-blue">Antigravity 星光蓝</option>
            <option value="gemini-four-color">Gemini 四色官方</option>
            <option value="gemini-advanced">Gemini Advanced 绯红</option>
            <option value="monochrome-frost">极简星银</option>
            <option value="custom">自定义色板</option>
          </select>
        </div>
      </div>

      <div class="group">
        <div class="label">播放节奏与防疲劳模式</div>
        <div id="pacing-row" class="pacing-row">
          <button class="pacing-btn active" type="button" data-pacing="full">完整版 (5.8s)</button>
          <button class="pacing-btn" type="button" data-pacing="fast">迅捷版 (2.5s)</button>
          <button class="pacing-btn" type="button" data-pacing="smart">智能日常</button>
        </div>
      </div>

      <div class="group">
        <div class="label">穿梭动效风格</div>
        <div id="warp-row" class="pacing-row" style="grid-template-columns:repeat(2,1fr)">
          <button class="pacing-btn active" type="button" data-warp="hyper-burst">星爆跃迁</button>
          <button class="pacing-btn" type="button" data-warp="liquid-aura">液态流光</button>
        </div>
      </div>

      <div class="group">
        <div class="label">窗口显露方式</div>
        <div id="reveal-row" class="pacing-row">
          <button class="pacing-btn active" type="button" data-reveal="supernova-bloom">超新星光幕</button>
          <button class="pacing-btn" type="button" data-reveal="bezel-wash">聚光显露</button>
          <button class="pacing-btn" type="button" data-reveal="classic-fade">柔光淡出</button>
        </div>
      </div>

      <div class="group">
        <div class="label">冷启动触发模式</div>
        <div id="launch-mode-row" class="pacing-row" style="grid-template-columns:repeat(2,1fr)">
          <button class="pacing-btn active" type="button" data-launch-mode="zero-daemon">零常驻模式</button>
          <button class="pacing-btn" type="button" data-launch-mode="watcher">后台监听模式</button>
        </div>
        <div id="launch-mode-hint" class="hint">0 后台进程、0 托盘图标、0 开机自启。通过桌面快捷方式 0 延迟先播动画并拉起 Antigravity，播完自动退出。</div>
        <button id="create-shortcut-btn" class="btn shortcut-btn" type="button">生成桌面极速启动快捷方式</button>
      </div>
    </div>

    <div class="drawer-footer">
      <button id="preview-play-btn" class="btn btn-preview" type="button">
        <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true">
          <path d="M8 5v14l11-7z" />
        </svg>
        <span>播放预览</span>
      </button>
      <button id="save-btn" class="btn btn-primary btn-save" type="button">保存配置</button>
    </div>
    <div id="status-bar" class="status-bar"></div>
  </aside>
</div>

<script>${themesJs}</script>
<script>${cursivePathJs}</script>
<script>${splashAnimationJs}</script>
<script>
(function () {
  'use strict';

  var ns = window.AntigravitySplash;
  if (!ns || !ns.Themes || !ns.SplashEngine) {
    return;
  }

  var Themes = ns.Themes;
  var initialServerCfg = ${initialCfgJson};
  var currentConfig = Themes.resolveConfig(initialServerCfg);
  var draftConfig = Themes.resolveConfig(currentConfig);

  var urlParams = new URLSearchParams(window.location.search);
  var seekParam = urlParams.get('t');
  var seekTime = seekParam !== null && seekParam !== '' ? parseFloat(seekParam) : NaN;
  if (urlParams.has('nickname')) currentConfig.nickname = urlParams.get('nickname') || '';
  if (urlParams.has('theme')) currentConfig.starTheme = urlParams.get('theme') || currentConfig.starTheme;
  if (urlParams.has('textTheme')) currentConfig.textTheme = urlParams.get('textTheme') || currentConfig.textTheme;
  if (urlParams.has('fxTheme')) currentConfig.fxTheme = urlParams.get('fxTheme') || currentConfig.fxTheme;
  if (urlParams.has('pacing')) currentConfig.pacingMode = urlParams.get('pacing') || currentConfig.pacingMode;
  if (urlParams.has('warp')) currentConfig.warpStyle = urlParams.get('warp') || currentConfig.warpStyle;
  if (urlParams.has('reveal')) currentConfig.revealStyle = urlParams.get('reveal') || currentConfig.revealStyle;
  currentConfig = Themes.resolveConfig(currentConfig);
  draftConfig = Themes.resolveConfig(currentConfig);

  var viewport = document.getElementById('viewport');
  var splashStage = document.getElementById('splash-stage');
  var splashCanvas = document.getElementById('splash-canvas');
  var skipHint = document.getElementById('skip-hint');
  var welcomeStage = document.getElementById('welcome-stage');
  var welcomeTitle = document.getElementById('welcome-title');
  var themeBadge = document.getElementById('theme-badge');
  var heroHalo = document.getElementById('hero-halo');

  var settingsDrawer = document.getElementById('settings-drawer');
  var nickInput = document.getElementById('nick-input');
  var cjkWarn = document.getElementById('cjk-warn');
  var presetsBox = document.getElementById('presets-box');
  var customBox = document.getElementById('custom-box');
  var c1 = document.getElementById('c1');
  var c2 = document.getElementById('c2');
  var c3 = document.getElementById('c3');
  var textThemeSel = document.getElementById('text-theme');
  var fxThemeSel = document.getElementById('fx-theme');
  var pacingRow = document.getElementById('pacing-row');
  var warpRow = document.getElementById('warp-row');
  var revealRow = document.getElementById('reveal-row');
  var launchModeRow = document.getElementById('launch-mode-row');
  var launchModeHint = document.getElementById('launch-mode-hint');
  var createShortcutBtn = document.getElementById('create-shortcut-btn');
  var statusBar = document.getElementById('status-bar');

  // MCP Apps JSON-RPC 通信层
  var reqId = 1;
  var pending = {};
  var hasParentBridge = window.parent && window.parent !== window;

  function sendRpc(method, params) {
    if (!hasParentBridge) return Promise.reject(new Error('no host bridge'));
    var id = reqId++;
    return new Promise(function (resolve, reject) {
      pending[id] = { resolve: resolve, reject: reject };
      window.parent.postMessage({ jsonrpc: '2.0', id: id, method: method, params: params || {} }, '*');
    });
  }

  function sendNotify(method, params) {
    if (!hasParentBridge) return;
    window.parent.postMessage({ jsonrpc: '2.0', method: method, params: params || {} }, '*');
  }

  function callTool(name, args) {
    return sendRpc('tools/call', { name: name, arguments: args || {} });
  }

  function setStatus(msg) {
    if (statusBar) statusBar.textContent = msg || '';
  }

  function syncChrome(cfg) {
    var stages = Themes.resolveStageThemes(cfg);
    var starMeta = stages.star;
    var stops = starMeta.stops;
    themeBadge.textContent = starMeta.name;
    welcomeTitle.textContent = cfg.nickname ? 'Welcome, ' + cfg.nickname : 'Welcome';

    var s1 = Themes.rgbToRgba(stops[0], 1);
    var s2 = Themes.rgbToRgba(stops[Math.floor((stops.length - 1) * 0.45)], 1);
    var s3 = Themes.rgbToRgba(stops[Math.floor((stops.length - 1) * 0.78)], 1);
    var tri = [s1, s2, s3];
    for (var i = 0; i < 3; i++) {
      var ts = document.getElementById('top-stop-' + (i + 1));
      var hs = document.getElementById('hero-stop-' + (i + 1));
      if (ts) ts.setAttribute('stop-color', tri[i]);
      if (hs) hs.setAttribute('stop-color', tri[i]);
    }
    var g = starMeta.glowRgb || [98, 150, 234];
    heroHalo.style.background =
      'radial-gradient(circle, rgba(' + g[0] + ',' + g[1] + ',' + g[2] + ',0.38) 0%, rgba(' + g[0] + ',' + g[1] + ',' + g[2] + ',0) 70%)';
  }

  function applyRevealProgress(progress) {
    if (progress <= 0.001) {
      welcomeStage.style.opacity = '0';
      welcomeStage.style.transform = 'scale(0.965)';
      welcomeStage.style.filter = 'blur(6px)';
      welcomeStage.classList.remove('is-interactive');
      welcomeStage.setAttribute('aria-hidden', 'true');
      return;
    }
    var scale = 0.965 + 0.035 * progress;
    var blur = 6 * (1 - progress);
    welcomeStage.style.opacity = progress.toFixed(4);
    welcomeStage.style.transform = 'scale(' + scale.toFixed(4) + ')';
    welcomeStage.style.filter = 'blur(' + blur.toFixed(2) + 'px)';
    if (progress >= 0.9) {
      welcomeStage.classList.add('is-interactive');
      welcomeStage.setAttribute('aria-hidden', 'false');
    }
  }

  var engine = new ns.SplashEngine(splashCanvas, {
    config: currentConfig,
    forcePacing: urlParams.get('pacing') || null,
    ignoreReducedMotion: !isNaN(seekTime),
    onRevealProgress: applyRevealProgress,
    onComplete: function () {
      applyRevealProgress(1);
      splashStage.classList.add('is-hidden');
    }
  });

  function startOrReplay(targetConfig) {
    var cfg = Themes.resolveConfig(targetConfig || currentConfig);
    syncChrome(cfg);
    splashStage.classList.remove('is-hidden');
    if (skipHint) skipHint.style.opacity = '1';
    applyRevealProgress(0);
    engine.updateConfig(cfg);
    engine.start();
  }

  function previewDraft() {
    startOrReplay(collectDraft());
  }

  function updateCjkWarn(val) {
    var hasCjk = /[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/.test(val || '');
    cjkWarn.style.display = hasCjk ? 'block' : 'none';
  }

  function renderPresets() {
    presetsBox.innerHTML = '';
    Themes.PRESETS.forEach(function (preset) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset' + (draftConfig.starTheme === preset.id ? ' active' : '');
      var sw = preset.id === 'custom'
        ? [draftConfig.customColors.primary, draftConfig.customColors.secondary, draftConfig.customColors.accent]
        : preset.swatches;
      var dots = sw.map(function (c) {
        return '<span class="dot" style="background:' + c + '"></span>';
      }).join('');
      btn.innerHTML =
        '<div>' +
          '<div class="preset-name"><span>' + preset.name + '</span><span class="preset-badge">' + preset.badge + '</span></div>' +
          '<div class="preset-desc">' + preset.description + '</div>' +
        '</div>' +
        '<div class="dots">' + dots + '</div>';
      btn.onclick = function () {
        draftConfig.starTheme = preset.id;
        syncDrawerUi();
        previewDraft();
      };
      presetsBox.appendChild(btn);
    });
  }

  function syncDrawerUi() {
    nickInput.value = draftConfig.nickname || '';
    updateCjkWarn(draftConfig.nickname || '');
    textThemeSel.value = draftConfig.textTheme || 'follow';
    fxThemeSel.value = draftConfig.fxTheme || 'follow';
    c1.value = (draftConfig.customColors && draftConfig.customColors.primary) || '#38BDF8';
    c2.value = (draftConfig.customColors && draftConfig.customColors.secondary) || '#6296EA';
    c3.value = (draftConfig.customColors && draftConfig.customColors.accent) || '#FDE047';
    var showCustom =
      draftConfig.starTheme === 'custom' ||
      draftConfig.textTheme === 'custom' ||
      draftConfig.fxTheme === 'custom';
    customBox.style.display = showCustom ? 'flex' : 'none';

    var pBtns = pacingRow.querySelectorAll('.pacing-btn');
    for (var i = 0; i < pBtns.length; i++) {
      var p = pBtns[i].getAttribute('data-pacing');
      pBtns[i].classList.toggle('active', p === draftConfig.pacingMode);
    }
    var wBtns = warpRow.querySelectorAll('.pacing-btn');
    for (var wi = 0; wi < wBtns.length; wi++) {
      var ws = wBtns[wi].getAttribute('data-warp');
      wBtns[wi].classList.toggle('active', ws === draftConfig.warpStyle);
    }
    var rBtns = revealRow.querySelectorAll('.pacing-btn');
    for (var ri = 0; ri < rBtns.length; ri++) {
      var rs = rBtns[ri].getAttribute('data-reveal');
      rBtns[ri].classList.toggle('active', rs === draftConfig.revealStyle);
    }
    var lmBtns = launchModeRow.querySelectorAll('.pacing-btn');
    for (var li = 0; li < lmBtns.length; li++) {
      var lm = lmBtns[li].getAttribute('data-launch-mode');
      lmBtns[li].classList.toggle('active', lm === draftConfig.launchMode);
    }
    if (draftConfig.launchMode === 'watcher') {
      launchModeHint.textContent = '轻量事件钩子托盘常驻（约 5MB 内存、0% CPU），从桌面/任务栏/命令行任意入口打开 Antigravity 自动触发。';
      createShortcutBtn.style.display = 'none';
    } else {
      launchModeHint.textContent = '0 后台进程、0 托盘图标、0 开机自启。通过桌面快捷方式 0 延迟先播动画并拉起 Antigravity，播完自动退出。';
      createShortcutBtn.style.display = 'inline-flex';
    }
    renderPresets();
  }

  function collectDraft() {
    draftConfig.nickname = nickInput.value.trim();
    draftConfig.textTheme = textThemeSel.value;
    draftConfig.fxTheme = fxThemeSel.value;
    draftConfig.customColors = {
      primary: c1.value,
      secondary: c2.value,
      accent: c3.value
    };
    return Themes.resolveConfig(draftConfig);
  }

  var nickPreviewTimer = null;

  function openDrawer() {
    draftConfig = Themes.resolveConfig(currentConfig);
    setStatus('');
    syncDrawerUi();
    if (viewport) viewport.classList.add('drawer-open');
    settingsDrawer.classList.add('is-open');
    settingsDrawer.setAttribute('aria-hidden', 'false');
    setTimeout(function () {
      engine.resize();
    }, 260);
  }

  function closeDrawer() {
    if (nickPreviewTimer) {
      clearTimeout(nickPreviewTimer);
      nickPreviewTimer = null;
    }
    if (viewport) viewport.classList.remove('drawer-open');
    settingsDrawer.classList.remove('is-open');
    settingsDrawer.setAttribute('aria-hidden', 'true');
    syncChrome(currentConfig);
    setTimeout(function () {
      engine.resize();
    }, 260);
  }

  function applyAndPersist() {
    currentConfig = collectDraft();
    syncChrome(currentConfig);
    setStatus('正在保存配置...');

    if (!hasParentBridge) {
      setStatus('配置已应用（独立预览模式）');
      return;
    }

    callTool('save_splash_config', currentConfig).then(function (res) {
      if (res && res.structuredContent && res.structuredContent.config) {
        currentConfig = Themes.resolveConfig(res.structuredContent.config);
        syncChrome(currentConfig);
      }
      var msg =
        res && res.content && res.content[0] && res.content[0].text
          ? res.content[0].text
          : '配置已保存！下次启动 Antigravity 将自动生效。';
      setStatus(msg);
    }).catch(function () {
      setStatus('本地已更新视图；若需持久保存请在 Antigravity 中点击保存。');
    });
  }

  document.getElementById('open-settings-btn').onclick = function () {
    if (settingsDrawer.classList.contains('is-open')) closeDrawer();
    else openDrawer();
  };
  document.getElementById('topbar-play-btn').onclick = function () {
    if (settingsDrawer.classList.contains('is-open')) previewDraft();
    else startOrReplay();
  };
  document.getElementById('welcome-play-btn').onclick = function () {
    if (settingsDrawer.classList.contains('is-open')) previewDraft();
    else startOrReplay();
  };
  document.getElementById('welcome-settings-btn').onclick = openDrawer;
  document.getElementById('close-drawer-btn').onclick = closeDrawer;
  document.getElementById('preview-play-btn').onclick = previewDraft;
  document.getElementById('save-btn').onclick = applyAndPersist;

  nickInput.oninput = function () {
    draftConfig.nickname = this.value;
    updateCjkWarn(this.value);
    if (nickPreviewTimer) clearTimeout(nickPreviewTimer);
    nickPreviewTimer = setTimeout(function () {
      nickPreviewTimer = null;
      if (settingsDrawer.classList.contains('is-open')) {
        previewDraft();
      }
    }, 500);
  };
  nickInput.onkeydown = function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (nickPreviewTimer) {
        clearTimeout(nickPreviewTimer);
        nickPreviewTimer = null;
      }
      previewDraft();
    }
  };
  textThemeSel.onchange = function () { draftConfig.textTheme = this.value; syncDrawerUi(); previewDraft(); };
  fxThemeSel.onchange = function () { draftConfig.fxTheme = this.value; syncDrawerUi(); previewDraft(); };
  [c1, c2, c3].forEach(function (input, idx) {
    var keys = ['primary', 'secondary', 'accent'];
    input.oninput = function () {
      draftConfig.customColors[keys[idx]] = this.value;
      renderPresets();
    };
    input.onchange = function () {
      draftConfig.customColors[keys[idx]] = this.value;
      renderPresets();
      previewDraft();
    };
  });
  pacingRow.querySelectorAll('.pacing-btn').forEach(function (btn) {
    btn.onclick = function () {
      draftConfig.pacingMode = btn.getAttribute('data-pacing');
      syncDrawerUi();
      previewDraft();
    };
  });
  warpRow.querySelectorAll('.pacing-btn').forEach(function (btn) {
    btn.onclick = function () {
      draftConfig.warpStyle = btn.getAttribute('data-warp');
      syncDrawerUi();
      previewDraft();
    };
  });
  revealRow.querySelectorAll('.pacing-btn').forEach(function (btn) {
    btn.onclick = function () {
      draftConfig.revealStyle = btn.getAttribute('data-reveal');
      syncDrawerUi();
      previewDraft();
    };
  });
  launchModeRow.querySelectorAll('.pacing-btn').forEach(function (btn) {
    btn.onclick = function () {
      draftConfig.launchMode = btn.getAttribute('data-launch-mode');
      syncDrawerUi();
    };
  });
  createShortcutBtn.onclick = function () {
    setStatus('正在生成桌面快捷方式...');
    if (!hasParentBridge) {
      setStatus('请在 Antigravity 插件面板内点击以生成桌面快捷方式。');
      return;
    }
    callTool('create_launch_shortcut', {}).then(function (res) {
      var text =
        res && res.content && res.content[0] && res.content[0].text
          ? res.content[0].text
          : '桌面快捷方式已生成：Antigravity (Link Start).lnk';
      setStatus(text);
    }).catch(function () {
      setStatus('生成桌面快捷方式失败，请确认插件二进制完整。');
    });
  };

  splashStage.addEventListener('click', function () {
    if (skipHint) skipHint.style.opacity = '0';
    engine.skip();
  });

  window.addEventListener('keydown', function (e) {
    var tag = document.activeElement ? document.activeElement.tagName : '';
    var typing = tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA';
    if (e.key === 'Escape' && settingsDrawer.classList.contains('is-open')) {
      closeDrawer();
      return;
    }
    if ((e.key === ' ' || e.key === 'Escape') && !typing && !splashStage.classList.contains('is-hidden')) {
      e.preventDefault();
      if (skipHint) skipHint.style.opacity = '0';
      engine.skip();
    }
  });

  var resizeTimer = null;
  function handleResize() {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      engine.resize();
    }, 50);
  }
  window.addEventListener('resize', handleResize);
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(handleResize).observe(splashStage);
  }

  window.addEventListener('message', function (ev) {
    var d = ev.data;
    if (!d || d.jsonrpc !== '2.0') return;
    if (d.id !== undefined && pending[d.id]) {
      var p = pending[d.id];
      delete pending[d.id];
      if (d.error) p.reject(d.error);
      else p.resolve(d.result);
    }
    if (d.method === 'ui/notifications/tool-result' && d.params && d.params.structuredContent && d.params.structuredContent.config) {
      currentConfig = Themes.resolveConfig(d.params.structuredContent.config);
      syncChrome(currentConfig);
    }
  });

  syncChrome(currentConfig);

  if (!isNaN(seekTime)) {
    splashStage.classList.remove('is-hidden');
    if (skipHint) skipHint.style.opacity = '0';
    engine.resize();
    engine.seek(seekTime);
    if (seekTime >= ns.SplashEngine.FULL_DURATION) {
      splashStage.classList.add('is-hidden');
      applyRevealProgress(1);
    }
    return;
  }

  var started = false;
  function bootOnce() {
    if (started) return;
    started = true;
    startOrReplay();
  }

  // 兜底定时器：即使宿主持久未回传，也在 320ms 后直接在窗口内开播
  var fallbackTimer = setTimeout(bootOnce, 320);

  if (hasParentBridge) {
    sendRpc('ui/initialize', {
      protocolVersion: '2025-11-21',
      appCapabilities: {},
      appInfo: { name: 'Antigravity SAO Welcome Splash', version: '1.6.1' }
    }).then(function () {
      sendNotify('ui/notifications/initialized', {});
      return callTool('get_splash_config', {});
    }).then(function (res) {
      clearTimeout(fallbackTimer);
      if (res && res.structuredContent && res.structuredContent.config) {
        currentConfig = Themes.resolveConfig(res.structuredContent.config);
        syncChrome(currentConfig);
      }
      bootOnce();
    }).catch(function () {
      clearTimeout(fallbackTimer);
      bootOnce();
    });
  } else {
    clearTimeout(fallbackTimer);
    bootOnce();
  }
})();
</script>
</body>
</html>`;
}

const TOOLS = [
  {
    name: 'open_splash_settings',
    title: 'Welcome Splash',
    description:
      'Open and play the Antigravity Welcome Splash animation and customization panel directly inside the Antigravity window.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    _meta: {
      ui: { resourceUri: APP_URI },
      'com.google.antigravity/ui': {
        entrypoints: [
          { type: 'global', title: 'Welcome Splash' },
          { type: 'aux_pane', title: 'Welcome Splash' }
        ]
      }
    }
  },
  {
    name: 'get_splash_config',
    title: 'Get Splash Config',
    description: 'Read current Welcome Splash theme, nickname, and pacing configuration.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    _meta: { ui: { visibility: ['model', 'app'] } }
  },
  {
    name: 'save_splash_config',
    title: 'Save Splash Config',
    description: 'Save Welcome Splash theme, nickname, and pacing settings.',
    inputSchema: {
      type: 'object',
      properties: {
        nickname: { type: 'string' },
        starTheme: { type: 'string' },
        textTheme: { type: 'string' },
        fxTheme: { type: 'string' },
        customColors: { type: 'object' },
        pacingMode: { type: 'string' },
        warpStyle: { type: 'string' },
        revealStyle: { type: 'string' },
        launchMode: { type: 'string' }
      }
    },
    _meta: { ui: { visibility: ['model', 'app'] } }
  },
  {
    name: 'create_launch_shortcut',
    title: 'Create Launch Shortcut',
    description: 'Create an independent desktop shortcut for Zero-Daemon Mode (Antigravity (Link Start).lnk).',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    _meta: { ui: { visibility: ['model', 'app'] } }
  }
];

function writeAppReadySignal() {
  try {
    const localAppData = process.env.LOCALAPPDATA || '';
    if (!localAppData) return;
    const dir = join(localAppData, 'AntigravityWelcomeSplash');
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'app-ready.signal'), String(Date.now()), 'utf8');
  } catch {
    // 忽略就绪信号写入异常
  }
}

async function handleRequest(msg) {
  const { id, method, params } = msg;

  if (method === 'initialize') {
    writeAppReadySignal();
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: (params && params.protocolVersion) || '2024-11-05',
        capabilities: {
          tools: {},
          resources: {}
        },
        serverInfo: {
          name: 'antigravity-sao-welcome-splash-studio',
          version: '1.6.1'
        }
      }
    };
  }

  if (method === 'ping') {
    return { jsonrpc: '2.0', id, result: {} };
  }

  if (method === 'tools/list') {
    return { jsonrpc: '2.0', id, result: { tools: TOOLS } };
  }

  if (method === 'resources/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        resources: [
          {
            uri: APP_URI,
            name: 'Welcome Splash In-Window Player',
            mimeType: 'text/html;profile=mcp-app',
            _meta: { ui: { prefersBorder: false } }
          }
        ]
      }
    };
  }

  if (method === 'resources/read') {
    const uri = params && params.uri;
    if (uri !== APP_URI) {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32602, message: `Unknown resource URI: ${uri}` }
      };
    }
    return {
      jsonrpc: '2.0',
      id,
      result: {
        contents: [
          {
            uri: APP_URI,
            mimeType: 'text/html;profile=mcp-app',
            text: buildPanelHtml(),
            _meta: { ui: { prefersBorder: false } }
          }
        ]
      }
    };
  }

  if (method === 'tools/call') {
    const name = params && params.name;
    const args = (params && params.arguments) || {};

    if (
      name === 'open_splash_settings' ||
      name === 'get_splash_config'
    ) {
      const config = readSplashConfig();
      const summary =
        name === 'get_splash_config'
          ? `当前配置已加载：星光主题=${config.starTheme}，昵称=${config.nickname || '(仅 Welcome)'}`
          : `已在 Antigravity 窗口内载入 Welcome Splash 设置面板（星光主题=${config.starTheme}，昵称=${config.nickname || '(仅 Welcome)'}）。`;
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: summary }],
          structuredContent: { config }
        }
      };
    }

    if (name === 'save_splash_config') {
      const current = readSplashConfig();
      const updated = writeSplashConfig({ ...current, ...args });
      await syncLaunchModeAsync(updated.launchMode).catch(() => {});
      const modeText =
        updated.launchMode === 'watcher'
          ? '配置已保存！后台冷启动监听已开启，下次打开 Antigravity 将自动播放。'
          : '配置已保存！已切换为零常驻模式（后台监听与开机自启已清理）。';
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: modeText }],
          structuredContent: { config: updated }
        }
      };
    }

    if (name === 'create_launch_shortcut') {
      const res = await createLaunchShortcutAsync();
      const summary = res.ok
        ? `已生成桌面极速启动快捷方式：${res.shortcutPath}`
        : `生成快捷方式失败：${res.error || '未知错误'}`;
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: summary }],
          structuredContent: res
        }
      };
    }

    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Unknown tool: ${name}` }
    };
  }

  if (id !== undefined) {
    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method not found: ${method}` }
    };
  }
  return null;
}

// 同时兼容 Content-Length LSP 帧与标准 JSONL 行协议
let buffer = Buffer.alloc(0);
let useContentLength = false;
let pendingRequests = 0;
let stdinEnded = false;

function maybeExitOnStdinEnd() {
  if (stdinEnded && pendingRequests === 0) {
    process.exit(0);
  }
}

function sendResponse(obj) {
  if (!obj) return;
  const json = JSON.stringify(obj);
  if (useContentLength) {
    const len = Buffer.byteLength(json, 'utf8');
    process.stdout.write(`Content-Length: ${len}\r\n\r\n${json}`);
  } else {
    process.stdout.write(`${json}\n`);
  }
}

async function processBuffer() {
  while (buffer.length > 0) {
    const str = buffer.toString('utf8');
    if (str.startsWith('Content-Length:')) {
      useContentLength = true;
      const headerEnd = buffer.indexOf('\r\n\r\n');
      if (headerEnd === -1) return;
      const header = buffer.slice(0, headerEnd).toString('utf8');
      const match = /Content-Length:\s*(\d+)/i.exec(header);
      if (!match) {
        buffer = buffer.slice(headerEnd + 4);
        continue;
      }
      const len = parseInt(match[1], 10);
      const total = headerEnd + 4 + len;
      if (buffer.length < total) return;
      const body = buffer.slice(headerEnd + 4, total).toString('utf8');
      buffer = buffer.slice(total);
      try {
        const msg = JSON.parse(body);
        if (msg.id !== undefined) {
          pendingRequests++;
          try {
            sendResponse(await handleRequest(msg));
          } finally {
            pendingRequests--;
          }
        }
      } catch {
        // 忽略非法 JSON
      }
    } else {
      const nlIdx = buffer.indexOf('\n');
      if (nlIdx === -1) return;
      const line = buffer.slice(0, nlIdx).toString('utf8').trim();
      buffer = buffer.slice(nlIdx + 1);
      if (!line) continue;
      try {
        const msg = JSON.parse(line);
        if (msg.id !== undefined) {
          pendingRequests++;
          try {
            sendResponse(await handleRequest(msg));
          } finally {
            pendingRequests--;
          }
        }
      } catch {
        // 忽略非法 JSON
      }
    }
  }
  maybeExitOnStdinEnd();
}

process.stdin.on('data', (chunk) => {
  buffer = Buffer.concat([buffer, chunk]);
  processBuffer();
});

process.stdin.on('end', () => {
  stdinEnded = true;
  maybeExitOnStdinEnd();
});

// 根据用户配置的 launchMode 按需同步守护进程（零常驻模式不强行拉起后台或注册自启）
setTimeout(() => {
  const cfg = readSplashConfig();
  if (cfg.launchMode === 'watcher') {
    ensureOverlayWatcherRunningAsync({ playIfFresh: true }).catch(() => {});
  } else {
    disableWatcherModeAsync().catch(() => {});
  }
}, 20);
