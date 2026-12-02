/**
 * app.js
 * 启动器窗口控制器：协调动态配置、个性化设置抽屉、启动动画与 AI 对话界面交互。
 */
(function (global) {
  'use strict';

  var ns = global.AntigravitySplash;
  if (!ns || !ns.SplashEngine || !ns.Themes) {
    console.error('AntigravitySplash 核心模块未能完整加载');
    return;
  }

  var Themes = ns.Themes;
  var STORAGE_KEY = 'antigravity_welcome_splash_config_v2';

  var params = new URLSearchParams(global.location.search);
  var isWindowMode = params.get('mode') === 'window';
  var isLaunchReal = params.get('launch') === 'real';
  var seekParam = params.get('t');
  var seekTime = seekParam !== null && seekParam !== '' ? parseFloat(seekParam) : NaN;

  if (isWindowMode) {
    document.body.classList.add('mode-window');
  }

  function loadInitialConfig() {
    var base = Object.assign({}, Themes.getDefaultConfig(), global.__ANTIGRAVITY_SPLASH_CONFIG__ || {});
    try {
      var saved = global.localStorage ? global.localStorage.getItem(STORAGE_KEY) : null;
      if (saved) {
        base = Object.assign({}, base, JSON.parse(saved));
      }
    } catch (e) {
      // 忽略本地存储异常
    }
    if (params.has('nickname')) base.nickname = params.get('nickname') || '';
    if (params.has('theme')) base.starTheme = params.get('theme') || base.starTheme;
    if (params.has('textTheme')) base.textTheme = params.get('textTheme') || base.textTheme;
    if (params.has('fxTheme')) base.fxTheme = params.get('fxTheme') || base.fxTheme;
    if (params.has('pacing')) base.pacingMode = params.get('pacing') || base.pacingMode;
    if (params.has('warp')) base.warpStyle = params.get('warp') || base.warpStyle;
    if (params.has('reveal')) base.revealStyle = params.get('reveal') || base.revealStyle;
    return Themes.resolveConfig(base);
  }

  var currentConfig = loadInitialConfig();

  // DOM 引用
  var launcherShell = document.getElementById('launcher-shell');
  var splashStage = document.getElementById('splash-stage');
  var splashCanvas = document.getElementById('splash-canvas');
  var skipHint = document.getElementById('skip-hint');
  var chatInterface = document.getElementById('chat-interface');
  var chatWelcome = document.getElementById('chat-welcome');
  var welcomeTitle = document.getElementById('welcome-title');
  var userAvatar = document.getElementById('user-avatar');
  var userDisplayName = document.getElementById('user-display-name');
  var themeBadge = document.getElementById('theme-badge');
  var messagesContainer = document.getElementById('messages-container');
  var chatScroll = document.getElementById('chat-scroll');
  var composerForm = document.getElementById('composer-form');
  var composerInput = document.getElementById('composer-input');
  var replayBtn = document.getElementById('replay-btn');
  var settingsBtn = document.getElementById('settings-btn');
  var newChatBtn = document.getElementById('new-chat-btn');
  var launchHint = document.getElementById('launch-hint');

  // 抽屉控件
  var settingsDrawer = document.getElementById('settings-drawer');
  var closeDrawerBtn = document.getElementById('close-drawer-btn');
  var nicknameInput = document.getElementById('nickname-input');
  var cjkWarning = document.getElementById('cjk-warning');
  var presetGrid = document.getElementById('preset-grid');
  var customColorsPanel = document.getElementById('custom-colors-panel');
  var customPrimary = document.getElementById('custom-primary');
  var customSecondary = document.getElementById('custom-secondary');
  var customAccent = document.getElementById('custom-accent');
  var textThemeSelect = document.getElementById('text-theme-select');
  var fxThemeSelect = document.getElementById('fx-theme-select');
  var pacingRow = document.getElementById('pacing-row');
  var warpRow = document.getElementById('warp-row');
  var revealRow = document.getElementById('reveal-row');
  var savePreviewBtn = document.getElementById('save-preview-btn');
  var exportConfigBtn = document.getElementById('export-config-btn');

  var streamTimer = null;

  function syncUiWithConfig(cfg) {
    var stageThemes = Themes.resolveStageThemes(cfg);
    var starMeta = stageThemes.star;
    var stops = starMeta.stops;

    themeBadge.textContent = starMeta.name;

    // 同步欢迎页标题与用户信息
    welcomeTitle.textContent = cfg.nickname ? 'Welcome, ' + cfg.nickname : 'Welcome';
    if (cfg.nickname) {
      userDisplayName.textContent = cfg.nickname;
      userAvatar.textContent = cfg.nickname.slice(0, 1).toUpperCase();
    } else {
      userDisplayName.textContent = 'Antigravity 用户';
      userAvatar.textContent = 'A';
    }

    // 同步顶栏与欢迎页星光 SVG 渐变颜色
    var c1 = Themes.rgbToRgba(stops[0], 1);
    var c2 = Themes.rgbToRgba(stops[Math.floor((stops.length - 1) * 0.45)], 1);
    var c3 = Themes.rgbToRgba(stops[Math.floor((stops.length - 1) * 0.78)], 1);

    var miniIds = ['mini-stop-1', 'mini-stop-2', 'mini-stop-3', 'mini-stroke-1', 'mini-stroke-2', 'mini-stroke-3'];
    var heroIds = ['hero-stop-1', 'hero-stop-2', 'hero-stop-3', 'hero-stroke-1', 'hero-stroke-2', 'hero-stroke-3'];
    var tri = [c1, c2, c3];
    for (var i = 0; i < 3; i++) {
      var mEl = document.getElementById(miniIds[i]);
      var msEl = document.getElementById(miniIds[i + 3]);
      var hEl = document.getElementById(heroIds[i]);
      var hsEl = document.getElementById(heroIds[i + 3]);
      if (mEl) mEl.setAttribute('stop-color', tri[i]);
      if (msEl) msEl.setAttribute('stop-color', tri[i]);
      if (hEl) hEl.setAttribute('stop-color', tri[i]);
      if (hsEl) hsEl.setAttribute('stop-color', tri[i]);
    }
  }

  function applyRevealProgress(progress) {
    if (progress <= 0.001) {
      chatInterface.style.opacity = '0';
      chatInterface.style.transform = 'scale(0.965)';
      chatInterface.style.filter = 'blur(6px)';
      chatInterface.classList.remove('is-interactive');
      chatInterface.setAttribute('aria-hidden', 'true');
      return;
    }

    var scale = 0.965 + 0.035 * progress;
    var blur = 6 * (1 - progress);
    chatInterface.style.opacity = progress.toFixed(4);
    chatInterface.style.transform = 'scale(' + scale.toFixed(4) + ')';
    chatInterface.style.filter = 'blur(' + blur.toFixed(2) + 'px)';

    if (progress >= 0.92) {
      chatInterface.classList.add('is-interactive');
      chatInterface.setAttribute('aria-hidden', 'false');
    }
  }

  var engine = new ns.SplashEngine(splashCanvas, {
    config: currentConfig,
    forcePacing: params.get('pacing') || null,
    ignoreReducedMotion: !isNaN(seekTime),
    onRevealProgress: applyRevealProgress,
    onComplete: function () {
      applyRevealProgress(1);
      splashStage.classList.add('is-hidden');
      if (isLaunchReal && launchHint) {
        launchHint.hidden = false;
      }
      if (!isLaunchReal && !settingsDrawer.classList.contains('is-open') && composerInput) {
        composerInput.focus({ preventScroll: true });
      }
    }
  });

  syncUiWithConfig(currentConfig);

  function triggerWindowPopAnimation() {
    if (isWindowMode) return;
    launcherShell.classList.remove('pop-in');
    void launcherShell.offsetWidth;
    launcherShell.classList.add('pop-in');
  }

  function startOrReplaySplash() {
    if (streamTimer) {
      clearInterval(streamTimer);
      streamTimer = null;
    }
    if (launchHint) launchHint.hidden = true;
    splashStage.classList.remove('is-hidden');
    if (skipHint) skipHint.style.opacity = '1';
    applyRevealProgress(0);
    triggerWindowPopAnimation();
    engine.updateConfig(currentConfig);
    engine.start();
  }

  // 画布单击跳过（动画播放过程中）
  splashStage.addEventListener('click', function () {
    if (settingsDrawer.classList.contains('is-open')) return;
    if (skipHint) skipHint.style.opacity = '0';
    engine.skip();
  });

  // 键盘快捷键：R 重播，Space / Esc 跳过或关闭抽屉
  global.addEventListener('keydown', function (e) {
    var activeTag = document.activeElement ? document.activeElement.tagName : '';
    var typing = activeTag === 'TEXTAREA' || activeTag === 'INPUT' || activeTag === 'SELECT';

    if (e.key === 'Escape' && settingsDrawer.classList.contains('is-open')) {
      closeDrawer();
      return;
    }
    if ((e.key === ' ' || e.key === 'Escape') && !typing && !splashStage.classList.contains('is-hidden')) {
      e.preventDefault();
      if (skipHint) skipHint.style.opacity = '0';
      engine.skip();
      return;
    }
    if ((e.key === 'r' || e.key === 'R') && !typing) {
      e.preventDefault();
      startOrReplaySplash();
    }
  });

  replayBtn.addEventListener('click', startOrReplaySplash);

  // =========================================================================
  // 个性化设置抽屉渲染与交互
  // =========================================================================
  var draftConfig = Themes.resolveConfig(currentConfig);

  function renderPresetCards() {
    presetGrid.innerHTML = '';
    for (var i = 0; i < Themes.PRESETS.length; i++) {
      var preset = Themes.PRESETS[i];
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'preset-card' + (draftConfig.starTheme === preset.id ? ' active' : '');
      card.setAttribute('data-preset-id', preset.id);

      var swatchesHtml = '';
      var sw = preset.id === 'custom'
        ? [draftConfig.customColors.primary, draftConfig.customColors.secondary, draftConfig.customColors.accent]
        : preset.swatches;
      for (var j = 0; j < sw.length; j++) {
        swatchesHtml += '<span class="swatch-dot" style="background:' + sw[j] + '"></span>';
      }

      card.innerHTML =
        '<div class="preset-info">' +
          '<div class="preset-name-row">' +
            '<span class="preset-name">' + preset.name + '</span>' +
            '<span class="preset-badge">' + preset.badge + '</span>' +
          '</div>' +
          '<div class="preset-desc">' + preset.description + '</div>' +
        '</div>' +
        '<div class="swatch-dots">' + swatchesHtml + '</div>';

      card.addEventListener('click', function () {
        draftConfig.starTheme = this.getAttribute('data-preset-id');
        syncDrawerControls();
      });
      presetGrid.appendChild(card);
    }
  }

  function updateCjkWarning(nick) {
    if (!cjkWarning) return;
    var hasCjk = /[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/.test(nick || '');
    cjkWarning.hidden = !hasCjk;
  }

  function syncDrawerControls() {
    nicknameInput.value = draftConfig.nickname;
    updateCjkWarning(draftConfig.nickname);
    textThemeSelect.value = draftConfig.textTheme;
    fxThemeSelect.value = draftConfig.fxTheme;
    customPrimary.value = draftConfig.customColors.primary;
    customSecondary.value = draftConfig.customColors.secondary;
    customAccent.value = draftConfig.customColors.accent;

    var showCustom =
      draftConfig.starTheme === 'custom' ||
      draftConfig.textTheme === 'custom' ||
      draftConfig.fxTheme === 'custom';
    customColorsPanel.hidden = !showCustom;

    var pBtns = pacingRow.querySelectorAll('.pacing-btn');
    for (var i = 0; i < pBtns.length; i++) {
      var mode = pBtns[i].getAttribute('data-pacing');
      pBtns[i].classList.toggle('active', mode === draftConfig.pacingMode);
    }

    if (warpRow) {
      var wBtns = warpRow.querySelectorAll('.pacing-btn');
      for (var wi = 0; wi < wBtns.length; wi++) {
        var ws = wBtns[wi].getAttribute('data-warp');
        wBtns[wi].classList.toggle('active', ws === draftConfig.warpStyle);
      }
    }

    if (revealRow) {
      var rBtns = revealRow.querySelectorAll('.pacing-btn');
      for (var ri = 0; ri < rBtns.length; ri++) {
        var rs = rBtns[ri].getAttribute('data-reveal');
        rBtns[ri].classList.toggle('active', rs === draftConfig.revealStyle);
      }
    }

    renderPresetCards();
  }

  function openDrawer() {
    draftConfig = Themes.resolveConfig(currentConfig);
    syncDrawerControls();
    settingsDrawer.classList.add('is-open');
    settingsDrawer.setAttribute('aria-hidden', 'false');
  }

  function closeDrawer() {
    settingsDrawer.classList.remove('is-open');
    settingsDrawer.setAttribute('aria-hidden', 'true');
  }

  settingsBtn.addEventListener('click', function () {
    if (settingsDrawer.classList.contains('is-open')) closeDrawer();
    else openDrawer();
  });
  closeDrawerBtn.addEventListener('click', closeDrawer);

  nicknameInput.addEventListener('input', function () {
    draftConfig.nickname = this.value;
    updateCjkWarning(this.value);
  });

  var nickChips = document.querySelectorAll('.nick-chip');
  for (var nc = 0; nc < nickChips.length; nc++) {
    nickChips[nc].addEventListener('click', function () {
      draftConfig.nickname = this.getAttribute('data-nick') || '';
      nicknameInput.value = draftConfig.nickname;
      updateCjkWarning(draftConfig.nickname);
    });
  }

  textThemeSelect.addEventListener('change', function () {
    draftConfig.textTheme = this.value;
    syncDrawerControls();
  });
  fxThemeSelect.addEventListener('change', function () {
    draftConfig.fxTheme = this.value;
    syncDrawerControls();
  });

  [customPrimary, customSecondary, customAccent].forEach(function (input, idx) {
    var keys = ['primary', 'secondary', 'accent'];
    input.addEventListener('input', function () {
      draftConfig.customColors[keys[idx]] = this.value;
      renderPresetCards();
    });
  });

  var pButtons = pacingRow.querySelectorAll('.pacing-btn');
  for (var pb = 0; pb < pButtons.length; pb++) {
    pButtons[pb].addEventListener('click', function () {
      draftConfig.pacingMode = this.getAttribute('data-pacing');
      syncDrawerControls();
    });
  }

  if (warpRow) {
    var wButtons = warpRow.querySelectorAll('.pacing-btn');
    for (var wb = 0; wb < wButtons.length; wb++) {
      wButtons[wb].addEventListener('click', function () {
        draftConfig.warpStyle = this.getAttribute('data-warp');
        syncDrawerControls();
      });
    }
  }

  if (revealRow) {
    var rButtons = revealRow.querySelectorAll('.pacing-btn');
    for (var rb = 0; rb < rButtons.length; rb++) {
      rButtons[rb].addEventListener('click', function () {
        draftConfig.revealStyle = this.getAttribute('data-reveal');
        syncDrawerControls();
      });
    }
  }

  savePreviewBtn.addEventListener('click', function () {
    draftConfig.nickname = nicknameInput.value;
    currentConfig = Themes.resolveConfig(draftConfig);
    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(currentConfig));
      }
    } catch (e) {
      // 忽略
    }
    syncUiWithConfig(currentConfig);
    closeDrawer();
    startOrReplaySplash();
  });

  exportConfigBtn.addEventListener('click', function () {
    draftConfig.nickname = nicknameInput.value;
    var resolved = Themes.resolveConfig(draftConfig);
    var blob = new Blob([JSON.stringify(resolved, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'config.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  // =========================================================================
  // AI 对话演示交互
  // =========================================================================
  function createAssistantAvatar() {
    var stageThemes = Themes.resolveStageThemes(currentConfig);
    var stops = stageThemes.star.stops;
    var c1 = Themes.rgbToRgba(stops[0], 1);
    var c2 = Themes.rgbToRgba(stops[Math.floor((stops.length - 1) * 0.5)], 1);
    var c3 = Themes.rgbToRgba(stops[stops.length - 1], 1);

    var avatar = document.createElement('div');
    avatar.className = 'msg-avatar';
    avatar.innerHTML =
      '<svg viewBox="-2 -2 28 28" width="16" height="16">' +
      '<defs><linearGradient id="msgStarGrad" x1="15%" y1="15%" x2="85%" y2="85%">' +
      '<stop offset="0%" stop-color="' + c1 + '"/><stop offset="50%" stop-color="' + c2 + '"/><stop offset="100%" stop-color="' + c3 + '"/>' +
      '</linearGradient></defs>' +
      '<path d="M12 0C12 6.627 6.627 12 0 12C6.627 12 12 17.373 12 24C12 17.373 17.373 12 24 12C17.373 12 12 6.627 12 0Z" fill="url(#msgStarGrad)" stroke="url(#msgStarGrad)" stroke-width="0.9"/>' +
      '</svg>';
    return avatar;
  }

  function buildReplyText(userText) {
    var nickLabel = currentConfig.nickname || '朋友';
    if (/配色|主题|颜色/.test(userText)) {
      return (
        '已为您集成 4 套 Google 官方星光预设 + 自定义色板：\n\n' +
        '1. **Antigravity 星光蓝**（默认）：客户端同款纯蓝星光。\n' +
        '2. **Gemini 四色官方**：2025–2026 蓝·红·黄·绿四角融光渐变。\n' +
        '3. **Gemini Advanced 绯红**：高阶蓝紫向珊瑚红过渡。\n' +
        '4. **极简星银**：纯粹高对比星白银灰。\n\n' +
        '点击右上角「个性化设置」即可实时切换并独立调节文字/星光/穿梭色。'
      );
    }
    if (/中文|昵称|光绘/.test(userText)) {
      return (
        '动态欢迎词默认只书写 "Welcome"，填入英文昵称时使用全 26 字母连笔字库拼装，填入中文昵称时启用中文行楷软边光绘测试版。\n\n' +
        '您可以在右上角「个性化设置」里直接输入任意英文或中文昵称并保存预览效果。'
      );
    }
    if (/节奏|跳过|速度/.test(userText)) {
      return (
        '支持三种播放节奏与防疲劳机制：\n\n' +
        '• **完整版 (5.8s)**：手写欢迎词 → 3→12 弧线 → 逆时针星光 → SAO 穿梭。\n' +
        '• **迅捷版 (2.5s)**：轻快提速过场，保留全部视觉节点。\n' +
        '• **智能日常**：当日首次完整、后续自动迅捷；播放中单击画布或按 `Space` / `Esc` 可 250ms 柔光跳过。'
      );
    }
    return (
      '你好 ' + nickLabel + '！我已接收到你的指令：「' + userText + '」。\n\n' +
      '你可以随时点击右上角「个性化设置」切换主题与昵称，或按 R 键重播、单击画布跳过启动动画。'
    );
  }

  function appendMessage(role, text, streamMode) {
    chatWelcome.hidden = true;
    var row = document.createElement('div');
    row.className = 'msg-row ' + role;
    if (role === 'assistant') row.appendChild(createAssistantAvatar());

    var bubble = document.createElement('div');
    bubble.className = 'msg-bubble';
    row.appendChild(bubble);
    messagesContainer.appendChild(row);

    if (!streamMode) {
      bubble.textContent = text;
      chatScroll.scrollTop = chatScroll.scrollHeight;
      return;
    }

    if (streamTimer) clearInterval(streamTimer);
    var idx = 0;
    streamTimer = setInterval(function () {
      idx += 3;
      bubble.textContent = text.slice(0, idx);
      chatScroll.scrollTop = chatScroll.scrollHeight;
      if (idx >= text.length) {
        clearInterval(streamTimer);
        streamTimer = null;
      }
    }, 18);
  }

  function submitUserPrompt(text) {
    var clean = text.trim();
    if (!clean) return;
    appendMessage('user', clean, false);
    composerInput.value = '';
    composerInput.style.height = 'auto';
    var reply = buildReplyText(clean);
    setTimeout(function () {
      appendMessage('assistant', reply, true);
    }, 220);
  }

  composerForm.addEventListener('submit', function (e) {
    e.preventDefault();
    submitUserPrompt(composerInput.value);
  });

  composerInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitUserPrompt(composerInput.value);
    }
  });

  composerInput.addEventListener('input', function () {
    composerInput.style.height = 'auto';
    composerInput.style.height = Math.min(composerInput.scrollHeight, 120) + 'px';
  });

  var cards = document.querySelectorAll('.prompt-card');
  for (var c = 0; c < cards.length; c++) {
    cards[c].addEventListener('click', function () {
      submitUserPrompt(this.getAttribute('data-prompt') || '');
    });
  }

  newChatBtn.addEventListener('click', function () {
    if (streamTimer) {
      clearInterval(streamTimer);
      streamTimer = null;
    }
    messagesContainer.innerHTML = '';
    chatWelcome.hidden = false;
    composerInput.focus();
  });

  var resizeTimer = null;
  global.addEventListener('resize', function () {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      engine.resize();
    }, 60);
  });

  // 启动入口：支持 ?t=秒 精确静态帧调试
  if (!isNaN(seekTime)) {
    splashStage.classList.remove('is-hidden');
    if (skipHint) skipHint.style.opacity = '0';
    engine.resize();
    engine.seek(seekTime);
    if (seekTime >= ns.SplashEngine.FULL_DURATION) {
      splashStage.classList.add('is-hidden');
      applyRevealProgress(1);
    }
  } else {
    startOrReplaySplash();
  }
})(window);
