/**
 * splashAnimation.js
 * 五阶段电影级启动动画引擎（60fps 高清 Canvas 2D，严格裁剪在启动器窗口内部）：
 *   - 支持 4 套 Google 官方预设主题 + 自定义色板，以及文字/星光/特效三段独立配色与色温桥接
 *   - 支持动态欢迎词 ("Welcome" + 英文连笔昵称 / 中文手写行楷光绘测试版)
 *   - 统一采用 Google 官方标准四分之一圆弧星光 (M12 0C12 6.627...)
 *   - 具备 SAO 蓄力击穿帧 (Impact Frame)、3D 近景景深模糊、迅捷/智能防疲劳模式与随时柔光跳过
 */
(function (global) {
  'use strict';

  var ns = (global.AntigravitySplash = global.AntigravitySplash || {});
  var Themes = ns.Themes;

  var FULL_DURATION = 5.80;
  var FAST_DURATION = 2.50;

  // Google 官方 Gemini 星光控制点比例: c = R * (1 - 6.627 / 12)
  var GOOGLE_GEMINI_CTRL_RATIO = 1 - 6.627 / 12;

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpRgb(c1, c2, t) {
    return [
      Math.round(lerp(c1[0], c2[0], t)),
      Math.round(lerp(c1[1], c2[1], t)),
      Math.round(lerp(c1[2], c2[2], t))
    ];
  }

  function easeOutCubic(t) {
    t = clamp(t, 0, 1);
    return 1 - Math.pow(1 - t, 3);
  }

  function easeInOutCubic(t) {
    t = clamp(t, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function easeOutBack(t) {
    t = clamp(t, 0, 1);
    var c1 = 1.70158;
    var c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function easeOutQuart(t) {
    t = clamp(t, 0, 1);
    return 1 - Math.pow(1 - t, 4);
  }

  function getChromaticPair(meta) {
    if (meta.isFourColor && meta.quadrantColors) {
      return [meta.quadrantColors.left, meta.quadrantColors.top];
    }
    var stops = meta.stops || [[98, 150, 234]];
    var cA = stops[0];
    var cB = stops[Math.min(stops.length - 1, Math.max(1, Math.floor(stops.length * 0.5)))];
    var diff = Math.abs(cA[0] - cB[0]) + Math.abs(cA[1] - cB[1]) + Math.abs(cA[2] - cB[2]);
    if (diff < 60) {
      return [
        [clamp(cA[0] + 55, 0, 255), clamp(cA[1] - 25, 0, 255), clamp(cA[2] - 10, 0, 255)],
        [clamp(cA[0] - 20, 0, 255), clamp(cA[1] + 35, 0, 255), clamp(cA[2] + 45, 0, 255)]
      ];
    }
    return [cA, cB];
  }

  function evalCubicBezier(p0, p1, p2, p3, t) {
    var mt = 1 - t;
    var mt2 = mt * mt;
    var t2 = t * t;
    return {
      x: mt2 * mt * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t2 * t * p3.x,
      y: mt2 * mt * p0.y + 3 * mt2 * t * p1.y + 3 * mt * t2 * p2.y + t2 * t * p3.y
    };
  }

  /**
   * Stage 2: 钟表 3 点 -> 12 点圆润引导弧线，以严格竖直向下 (0, +1) 切线 C1 无折角平滑汇入逆时针星光顶角
   */
  function buildGuideArc(endPt, cx, cy, baseR, width, height) {
    var p0 = { x: endPt.x, y: endPt.y };
    var p3 = { x: cx, y: cy - baseR };
    var dx = Math.max(baseR * 1.4, endPt.x - cx);
    var archLift = Math.max(baseR * 1.15, dx * 0.42);

    var c1 = {
      x: Math.min(width * 0.93, endPt.x + Math.max(baseR * 0.45, dx * 0.24)),
      y: Math.max(height * 0.07, p3.y - Math.max(baseR * 1.25, dx * 0.46))
    };
    var c2 = {
      x: cx,
      y: Math.max(height * 0.07, p3.y - archLift)
    };

    var raw = [];
    var segSteps = 160;
    for (var s = 0; s <= segSteps; s++) {
      raw.push(evalCubicBezier(p0, c1, c2, p3, s / segSteps));
    }

    var cum = [0];
    for (var j = 1; j < raw.length; j++) {
      cum.push(cum[j - 1] + Math.hypot(raw[j].x - raw[j - 1].x, raw[j].y - raw[j - 1].y));
    }
    var totalLen = cum[cum.length - 1] || 1;
    var out = [];
    var count = 150;
    var cur = 0;
    for (var k = 0; k <= count; k++) {
      var target = (k / count) * totalLen;
      while (cur < cum.length - 2 && cum[cur + 1] < target) cur++;
      var span = cum[cur + 1] - cum[cur];
      var f = span > 1e-6 ? (target - cum[cur]) / span : 0;
      out.push({
        x: lerp(raw[cur].x, raw[cur + 1].x, f),
        y: lerp(raw[cur].y, raw[cur + 1].y, f),
        t: k / count,
        s: target
      });
    }
    return { points: out, totalLen: totalLen, endPoint: p3 };
  }

  function getSparkleBezierEdges(cx, cy, R) {
    var c = R * GOOGLE_GEMINI_CTRL_RATIO;
    return [
      [{ x: cx, y: cy - R }, { x: cx, y: cy - c }, { x: cx + c, y: cy }, { x: cx + R, y: cy }],
      [{ x: cx + R, y: cy }, { x: cx + c, y: cy }, { x: cx, y: cy + c }, { x: cx, y: cy + R }],
      [{ x: cx, y: cy + R }, { x: cx, y: cy + c }, { x: cx - c, y: cy }, { x: cx - R, y: cy }],
      [{ x: cx - R, y: cy }, { x: cx - c, y: cy }, { x: cx, y: cy - c }, { x: cx, y: cy - R }]
    ];
  }

  function getSparkleBezierEdgesCCW(cx, cy, R) {
    var c = R * GOOGLE_GEMINI_CTRL_RATIO;
    return [
      [{ x: cx, y: cy - R }, { x: cx, y: cy - c }, { x: cx - c, y: cy }, { x: cx - R, y: cy }],
      [{ x: cx - R, y: cy }, { x: cx - c, y: cy }, { x: cx, y: cy + c }, { x: cx, y: cy + R }],
      [{ x: cx, y: cy + R }, { x: cx, y: cy + c }, { x: cx + c, y: cy }, { x: cx + R, y: cy }],
      [{ x: cx + R, y: cy }, { x: cx + c, y: cy }, { x: cx, y: cy - c }, { x: cx, y: cy - R }]
    ];
  }

  function traceSparkleClosedPath(ctx, cx, cy, R) {
    var edges = getSparkleBezierEdges(cx, cy, R);
    ctx.beginPath();
    ctx.moveTo(edges[0][0].x, edges[0][0].y);
    for (var i = 0; i < 4; i++) {
      var e = edges[i];
      ctx.bezierCurveTo(e[1].x, e[1].y, e[2].x, e[2].y, e[3].x, e[3].y);
    }
    ctx.closePath();
  }

  function sampleSparklePerimeterCCW(cx, cy, R) {
    var edges = getSparkleBezierEdgesCCW(cx, cy, R);
    var pts = [];
    var perEdge = 48;
    for (var i = 0; i < 4; i++) {
      var e = edges[i];
      for (var s = 0; s < perEdge; s++) {
        pts.push(evalCubicBezier(e[0], e[1], e[2], e[3], s / perEdge));
      }
    }
    pts.push(edges[0][0]);
    var totalLen = 0;
    for (var j = 1; j < pts.length; j++) {
      totalLen += Math.hypot(pts[j].x - pts[j - 1].x, pts[j].y - pts[j - 1].y);
    }
    pts.totalLen = totalLen;
    return pts;
  }

  function createGradientFromMeta(ctx, meta, cx, cy, R, alpha, phaseOffset) {
    var stops = meta.stops;
    var angle = Math.PI * 0.25 + (phaseOffset || 0);
    var span = R * 0.94;
    var grad = ctx.createLinearGradient(
      cx - Math.cos(angle) * span,
      cy - Math.sin(angle) * span,
      cx + Math.cos(angle) * span,
      cy + Math.sin(angle) * span
    );
    var count = stops.length;
    for (var i = 0; i < count; i++) {
      var offset = count > 1 ? i / (count - 1) : 0;
      grad.addColorStop(offset, Themes.rgbToRgba(stops[i], alpha));
    }
    return grad;
  }

  function createSparkleOutlineGradient(ctx, meta, cx, cy, R, alpha, t) {
    if (meta.isFourColor && meta.quadrantColors) {
      var qc = meta.quadrantColors;
      if (typeof ctx.createConicGradient === 'function') {
        var conic = ctx.createConicGradient(-Math.PI * 0.5, cx, cy);
        conic.addColorStop(0.0, Themes.rgbToRgba(qc.top, alpha));
        conic.addColorStop(0.25, Themes.rgbToRgba(qc.right, alpha));
        conic.addColorStop(0.50, Themes.rgbToRgba(qc.bottom, alpha));
        conic.addColorStop(0.75, Themes.rgbToRgba(qc.left, alpha));
        conic.addColorStop(1.0, Themes.rgbToRgba(qc.top, alpha));
        return conic;
      }
      var fallback = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
      fallback.addColorStop(0.0, Themes.rgbToRgba(qc.left, alpha));
      fallback.addColorStop(0.35, Themes.rgbToRgba(qc.top, alpha));
      fallback.addColorStop(0.70, Themes.rgbToRgba(qc.bottom, alpha));
      fallback.addColorStop(1.0, Themes.rgbToRgba(qc.right, alpha));
      return fallback;
    }
    return createGradientFromMeta(ctx, meta, cx, cy, R, alpha, t * 0.18);
  }

  function sampleSparkleTopRgb(meta, t) {
    if (meta.isFourColor && meta.quadrantColors) {
      return meta.quadrantColors.top;
    }
    var angle = Math.PI * 0.25 + (t || 0) * 0.18;
    var offsetTop = clamp(0.5 - Math.sin(angle) / 1.88, 0, 1);
    return Themes.sampleStopsRGB(meta.stops, offsetTop);
  }

  function hash01(idx) {
    var x = Math.sin(idx * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function createBackdropCanvas(w, h, dpr, scale) {
    var s = scale || 1;
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * dpr * s));
    c.height = Math.max(1, Math.round(h * dpr * s));
    return c;
  }

  function SplashEngine(canvas, options) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: true }) || canvas.getContext('2d');
    this.options = options || {};
    this.config = Themes.resolveConfig(this.options.config);
    this.stageThemes = Themes.resolveStageThemes(this.config);

    this.width = 960;
    this.height = 600;
    this.dpr = 1;

    this.welcomePath = null;
    this.guideArc = null;
    this.sparklePerimeterCCW = null;
    this.sparklePerimeterLen = 0;

    this._bgCacheBase = null;
    this._bgCacheTextGlow = null;
    this._bgCacheStarGlow = null;
    this._sparkleSprite = null;
    this._completedTextCache = null;
    this._strokePathCache = null;
    this._lastLayoutKey = null;
    this._lastConfigSig = null;

    // 预计算 44 条双速 SAO 速度线几何与随机种子，避免逐帧三角函数与哈希开销
    this._warpStreaks = [];
    for (var s = 0; s < 44; s++) {
      var angle = (s / 44) * Math.PI * 2 + (hash01(s * 3 + 1) - 0.5) * 0.14;
      this._warpStreaks.push({
        cosA: Math.cos(angle),
        sinA: Math.sin(angle),
        speed: 1.2 + hash01(s * 5 + 2) * 1.15,
        offset: hash01(s * 7 + 3),
        lenFactor: 0.65 + 0.7 * hash01(s * 11 + 4),
        colorU: s / 44,
        nearLayer: s % 2 === 0
      });
    }

    // 预计算 40 条蓄力向心引力丝种子
    this._implodeFilaments = [];
    for (var f = 0; f < 40; f++) {
      var fAng = (f / 40) * Math.PI * 2 + (hash01(f * 13 + 7) - 0.5) * 0.18;
      this._implodeFilaments.push({
        cosA: Math.cos(fAng),
        sinA: Math.sin(fAng),
        delay: hash01(f * 17 + 5) * 0.42,
        rStartMul: 2.8 + hash01(f * 19 + 9) * 1.9,
        colorU: f / 40
      });
    }

    // 预计算 36 颗失重星屑与景深微尘种子
    this._shards = [];
    for (var k = 0; k < 36; k++) {
      var kAng = (k / 36) * Math.PI * 2 + (hash01(k * 23 + 3) - 0.5) * 0.22;
      this._shards.push({
        angle: kAng,
        cosA: Math.cos(kAng),
        sinA: Math.sin(kAng),
        speed: 0.75 + hash01(k * 29 + 1) * 1.25,
        offset: hash01(k * 31 + 2),
        sizeMul: 0.55 + hash01(k * 37 + 4) * 0.75,
        colorU: k / 36,
        driftX: (hash01(k * 41 + 6) - 0.5) * 0.9,
        driftY: -0.35 - hash01(k * 43 + 8) * 0.75
      });
    }

    this.rafId = null;
    this.running = false;
    this.startTimestamp = 0;
    this.currentTime = 0;
    this.activeDuration = FULL_DURATION;
    this.finished = false;
    this.skipState = null;

    this.waitForReady = Boolean(this.options.waitForReady);
    this.maxHoldSeconds = typeof this.options.maxHoldSeconds === 'number' ? this.options.maxHoldSeconds : 8.0;
    this.appReady = !this.waitForReady;
    this._cruiseExtra = 0;
    this._holdStartMs = 0;

    this.resize();
  }

  SplashEngine.prototype.notifyAppReady = function () {
    this.appReady = true;
  };

  SplashEngine.prototype._rebuildSparkleSprite = function () {
    var size = 512;
    var half = 256;
    var R = 240;
    var sprite = document.createElement('canvas');
    sprite.width = size;
    sprite.height = size;
    var sCtx = sprite.getContext('2d');
    var starMeta = this.stageThemes.star;

    sCtx.save();
    traceSparkleClosedPath(sCtx, half, half, R);

    if (starMeta.isFourColor && starMeta.quadrantColors) {
      var qc = starMeta.quadrantColors;
      var baseGrad = sCtx.createLinearGradient(half - R, half - R, half + R, half + R);
      baseGrad.addColorStop(0.0, Themes.rgbToRgba(qc.left, 0.92));
      baseGrad.addColorStop(0.35, Themes.rgbToRgba(qc.top, 0.94));
      baseGrad.addColorStop(0.70, Themes.rgbToRgba(qc.bottom, 0.94));
      baseGrad.addColorStop(1.0, Themes.rgbToRgba(qc.right, 0.94));
      sCtx.fillStyle = baseGrad;
      sCtx.fill();

      sCtx.clip();
      var quads = [
        { x: half, y: half - R * 0.56, rgb: qc.top },
        { x: half + R * 0.56, y: half, rgb: qc.right },
        { x: half, y: half + R * 0.56, rgb: qc.bottom },
        { x: half - R * 0.56, y: half, rgb: qc.left }
      ];
      for (var q = 0; q < 4; q++) {
        var qg = sCtx.createRadialGradient(quads[q].x, quads[q].y, 0, quads[q].x, quads[q].y, R * 0.95);
        qg.addColorStop(0, Themes.rgbToRgba(quads[q].rgb, 0.80));
        qg.addColorStop(0.6, Themes.rgbToRgba(quads[q].rgb, 0.26));
        qg.addColorStop(1, Themes.rgbToRgba(quads[q].rgb, 0));
        sCtx.fillStyle = qg;
        sCtx.fillRect(0, 0, size, size);
      }
    } else {
      sCtx.fillStyle = createGradientFromMeta(sCtx, starMeta, half, half, R, 0.94, 0);
      sCtx.fill();
      sCtx.clip();
    }

    var coreGlow = sCtx.createRadialGradient(half, half, 0, half, half, R * 0.65);
    coreGlow.addColorStop(0, Themes.rgbToRgba(starMeta.coreRgb || [232, 240, 254], 0.50));
    coreGlow.addColorStop(0.5, Themes.rgbToRgba(starMeta.stops[0], 0.20));
    coreGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    sCtx.fillStyle = coreGlow;
    sCtx.fillRect(0, 0, size, size);
    sCtx.restore();

    this._sparkleSprite = sprite;
  };

  SplashEngine.prototype._rebuildBackdropCache = function () {
    var w = this.width;
    var h = this.height;
    var dpr = this.dpr;
    var cx = this.cx;
    var cy = this.cy;

    var baseScale = 0.5;
    this._bgCacheBase = createBackdropCanvas(w, h, dpr, baseScale);
    var bCtx = this._bgCacheBase.getContext('2d');
    bCtx.setTransform(dpr * baseScale, 0, 0, dpr * baseScale, 0, 0);
    var bg = bCtx.createRadialGradient(cx, cy * 0.9, 10, cx, cy, Math.max(w, h) * 0.78);
    bg.addColorStop(0, '#121A2E');
    bg.addColorStop(0.55, '#0B0F1B');
    bg.addColorStop(1, '#070A12');
    bCtx.fillStyle = bg;
    bCtx.fillRect(0, 0, w, h);

    var glowScale = 0.35;
    var rGlow = Math.min(w, h) * 0.48;
    var buildGlow = function (meta) {
      var gc = createBackdropCanvas(w, h, dpr, glowScale);
      var gCtx = gc.getContext('2d');
      gCtx.setTransform(dpr * glowScale, 0, 0, dpr * glowScale, 0, 0);
      if (meta.isFourColor && meta.quadrantColors) {
        var qc = meta.quadrantColors;
        var quadDefs = [
          { x: cx, y: cy - rGlow * 0.22, rgb: qc.top },
          { x: cx + rGlow * 0.22, y: cy, rgb: qc.right },
          { x: cx, y: cy + rGlow * 0.22, rgb: qc.bottom },
          { x: cx - rGlow * 0.22, y: cy, rgb: qc.left }
        ];
        for (var qi = 0; qi < quadDefs.length; qi++) {
          var qd = quadDefs[qi];
          var qNebula = gCtx.createRadialGradient(qd.x, qd.y, 0, qd.x, qd.y, rGlow * 0.78);
          qNebula.addColorStop(0, Themes.rgbToRgba(qd.rgb, 0.085));
          qNebula.addColorStop(0.55, Themes.rgbToRgba(qd.rgb, 0.025));
          qNebula.addColorStop(1, 'rgba(11, 15, 27, 0)');
          gCtx.fillStyle = qNebula;
          gCtx.fillRect(0, 0, w, h);
        }
      } else {
        var nebula = gCtx.createRadialGradient(cx, cy, 0, cx, cy, rGlow);
        nebula.addColorStop(0, Themes.rgbToRgba(meta.glowRgb, 0.16 * 0.92));
        nebula.addColorStop(0.48, Themes.rgbToRgba(meta.stops[0], 0.16 * 0.34));
        nebula.addColorStop(1, 'rgba(11, 15, 27, 0)');
        gCtx.fillStyle = nebula;
        gCtx.fillRect(0, 0, w, h);
      }
      return gc;
    };

    this._bgCacheTextGlow = buildGlow(this.stageThemes.text);
    this._bgCacheStarGlow = buildGlow(this.stageThemes.star);
    this._rebuildSparkleSprite();
  };

  SplashEngine.prototype.updateConfig = function (newConfig) {
    this.config = Themes.resolveConfig(newConfig);
    this.stageThemes = Themes.resolveStageThemes(this.config);
    this.resize(true);
  };

  SplashEngine.prototype._resolveEffectivePacing = function () {
    if (this.options.forcePacing) return this.options.forcePacing;
    var mode = this.config.pacingMode || 'full';
    if (mode !== 'smart') return mode;

    try {
      var today = new Date().toISOString().slice(0, 10);
      var key = 'antigravity_splash_last_full_date';
      var last = global.localStorage ? global.localStorage.getItem(key) : null;
      if (last !== today) {
        if (global.localStorage) global.localStorage.setItem(key, today);
        return 'full';
      }
      return 'fast';
    } catch (e) {
      return 'full';
    }
  };

  SplashEngine.prototype.resize = function (force) {
    var rect = this.canvas.getBoundingClientRect();
    var w = Math.max(320, Math.round(rect.width || this.canvas.parentElement.clientWidth || 960));
    var h = Math.max(240, Math.round(rect.height || this.canvas.parentElement.clientHeight || 600));
    // 大分辨率下限制离屏像素总量（约 2560x1440 上限），保证高分全屏 60fps 丝滑
    var rawDpr = Math.min(window.devicePixelRatio || 1, 2);
    var budgetDpr = Math.sqrt((2560 * 1440) / Math.max(1, w * h));
    var nextDpr = Math.max(1, Math.min(rawDpr, budgetDpr));

    var cc = this.config.customColors || {};
    var configSig = [
      this.config.nickname || '',
      this.config.starTheme || '',
      this.config.textTheme || '',
      this.config.fxTheme || '',
      cc.primary || '',
      cc.secondary || '',
      cc.accent || '',
      this.config.warpStyle || '',
      this.config.revealStyle || ''
    ].join('|');
    var layoutKey = w + 'x' + h + '@' + nextDpr.toFixed(3) + '#' + configSig;

    if (!force && this._lastLayoutKey === layoutKey) {
      return;
    }
    if (
      !force &&
      this.running &&
      this._lastConfigSig === configSig &&
      Math.abs(w - this.width) <= 4 &&
      Math.abs(h - this.height) <= 4 &&
      Math.abs(nextDpr - this.dpr) < 0.01
    ) {
      return;
    }

    this._lastLayoutKey = layoutKey;
    this._lastConfigSig = configSig;
    this.dpr = nextDpr;
    this.width = w;
    this.height = h;
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);

    var cx = w * 0.5;
    var cy = h * 0.5;
    var baseR = Math.min(w, h) * 0.115;
    this.baseR = baseR;
    this.cx = cx;
    this.cy = cy;

    var pathData = ns.CursivePath.buildGreetingPath(this.config.nickname, w, h);

    // 若存在中文昵称，用 Canvas 真实字体度量微调中英文联合居中与末笔出弧点
    if (pathData.cjkPart) {
      var cjk = pathData.cjkPart;
      this.ctx.save();
      this.ctx.font =
        '600 ' +
        cjk.fontSize.toFixed(1) +
        'px "STKaiti","KaiTi","FangSong","Segoe Print","Microsoft YaHei",sans-serif';
      var measuredW = this.ctx.measureText(cjk.text).width;
      this.ctx.restore();

      var widthDiff = measuredW - cjk.width;
      if (Math.abs(widthDiff) > 2) {
        var shift = -widthDiff * 0.5;
        for (var i = 0; i < pathData.points.length; i++) {
          pathData.points[i].x += shift;
        }
        cjk.x += shift;
        cjk.width = measuredW;
      }
      pathData.endPoint = {
        x: cjk.x + cjk.width + Math.max(4, cjk.fontSize * 0.08),
        y: cjk.baselineY - cjk.fontSize * 0.34
      };
    }

    this.welcomePath = pathData;
    this.guideArc = buildGuideArc(this.welcomePath.endPoint, cx, cy, baseR, w, h);
    this.sparklePerimeterCCW = sampleSparklePerimeterCCW(cx, cy, baseR);
    this.sparklePerimeterLen = this.sparklePerimeterCCW.totalLen || baseR * 5.2;
    this._completedTextCache = null;
    this._strokePathCache = null;
    this._prebakeHandwritingCache();
    this._rebuildBackdropCache();

    // 预热离屏贴图上传至 GPU，避免动画中途首次绘制引发抖动
    if (this.ctx) {
      this.ctx.save();
      this.ctx.globalAlpha = 0.001;
      if (this._bgCacheBase) this.ctx.drawImage(this._bgCacheBase, 0, 0, 1, 1);
      if (this._bgCacheTextGlow) this.ctx.drawImage(this._bgCacheTextGlow, 0, 0, 1, 1);
      if (this._bgCacheStarGlow) this.ctx.drawImage(this._bgCacheStarGlow, 0, 0, 1, 1);
      if (this._sparkleSprite) this.ctx.drawImage(this._sparkleSprite, 0, 0, 1, 1);
      this.ctx.restore();
    }

    if (!this.running) {
      this.renderAt(this.currentTime);
    }
  };

  SplashEngine.prototype._prebakeHandwritingCache = function () {
    var pathData = this.welcomePath;
    if (!pathData || !pathData.points || !pathData.strokes || pathData.strokes.length === 0) {
      return;
    }

    var pts = pathData.points;
    var strokes = pathData.strokes;
    var baseHalfW = Math.max(2.0, Math.min(8.4, (pathData.capHeightPx || 110) * 0.044));
    var hasPath2D = typeof global.Path2D === 'function';

    var strokeCache = [];
    var allRibbons = [];
    var pHaloAll = hasPath2D ? new global.Path2D() : null;
    var pMainAll = hasPath2D ? new global.Path2D() : null;
    var pCoreAll = hasPath2D ? new global.Path2D() : null;

    for (var s = 0; s < strokes.length; s++) {
      var st = strokes[s];
      var item;
      if (st.isDot) {
        item = {
          isDot: true,
          halo: computeStrokeDotCircle(pts, st.startIdx, st.endIdx, baseHalfW, 1.88),
          main: computeStrokeDotCircle(pts, st.startIdx, st.endIdx, baseHalfW, 1.0),
          core: computeStrokeDotCircle(pts, st.startIdx, st.endIdx, baseHalfW, 0.36)
        };
      } else {
        item = {
          isDot: false,
          halo: buildStrokeRibbonPoints(pts, st.startIdx, st.endIdx, null, baseHalfW, 1.88, false),
          main: buildStrokeRibbonPoints(pts, st.startIdx, st.endIdx, null, baseHalfW, 1.0, false),
          core: buildStrokeRibbonPoints(pts, st.startIdx, st.endIdx, null, baseHalfW, 0.36, false)
        };
      }
      allRibbons.push(item);

      var entry = { isDot: item.isDot, geoms: item, paths: null };
      if (hasPath2D) {
        var sHalo = new global.Path2D();
        var sMain = new global.Path2D();
        var sCore = new global.Path2D();
        var pairs = [
          ['halo', sHalo, pHaloAll],
          ['main', sMain, pMainAll],
          ['core', sCore, pCoreAll]
        ];
        for (var k = 0; k < pairs.length; k++) {
          var g = item[pairs[k][0]];
          if (!g) continue;
          if (item.isDot) {
            pairs[k][1].moveTo(g.cx + g.r, g.cy);
            pairs[k][1].arc(g.cx, g.cy, g.r, 0, Math.PI * 2);
            pairs[k][2].moveTo(g.cx + g.r, g.cy);
            pairs[k][2].arc(g.cx, g.cy, g.r, 0, Math.PI * 2);
          } else {
            appendRibbonToPath(pairs[k][1], g);
            appendRibbonToPath(pairs[k][2], g);
          }
        }
        entry.paths = { halo: sHalo, main: sMain, core: sCore };
      }
      strokeCache.push(entry);
    }

    this._strokePathCache = strokeCache;
    this._completedTextCache = {
      paths: hasPath2D ? { halo: pHaloAll, main: pMainAll, core: pCoreAll } : null,
      ribbons: allRibbons
    };
  };

  SplashEngine.prototype.warmup = function () {
    if (!this.ctx) return;
    var savedCb = this.options.onRevealProgress;
    var savedTime = this.currentTime;
    this.options.onRevealProgress = null;
    try {
      var probeTimes = [2.25, 2.95, 3.85, 5.05];
      for (var i = 0; i < probeTimes.length; i++) {
        this.renderAt(probeTimes[i]);
      }
      this.ctx.save();
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.ctx.clearRect(0, 0, this.width, this.height);
      this.ctx.restore();
    } finally {
      this.options.onRevealProgress = savedCb;
      this.currentTime = savedTime;
    }
  };

  SplashEngine.prototype.start = function () {
    this.stop();
    this.currentTime = 0;
    this.finished = false;
    this.skipState = null;
    this._cruiseExtra = 0;
    this._holdStartMs = 0;
    this.appReady = !this.waitForReady;

    var reducedMotion =
      global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion && !this.options.ignoreReducedMotion) {
      this._runReducedMotion();
      return;
    }

    var pacing = this._resolveEffectivePacing();
    this.activeDuration = pacing === 'fast' ? FAST_DURATION : FULL_DURATION;
    this.running = true;
    this.startTimestamp = 0;

    var HOLD_CANONICAL_T = 4.46;
    var speedScale = FULL_DURATION / this.activeDuration;
    var lastTickMs = 0;
    var canonicalTime = 0;
    var self = this;
    function tick(now) {
      if (!self.running) return;
      if (!self.startTimestamp) {
        self.startTimestamp = now;
      }
      var dtSec = lastTickMs ? Math.min(0.05, Math.max(0, (now - lastTickMs) / 1000)) : 0;
      lastTickMs = now;

      if (self.waitForReady && !self.appReady && canonicalTime >= HOLD_CANONICAL_T) {
        if (!self._holdStartMs) {
          self._holdStartMs = now;
        }
        if ((now - self._holdStartMs) / 1000 >= self.maxHoldSeconds) {
          self.appReady = true;
          canonicalTime += dtSec * speedScale;
        } else {
          canonicalTime = HOLD_CANONICAL_T;
          self._cruiseExtra += dtSec;
        }
      } else {
        canonicalTime += dtSec * speedScale;
      }

      var tCanonical = clamp(canonicalTime, 0, FULL_DURATION);
      self.currentTime = tCanonical;
      self.renderAt(tCanonical);

      if (canonicalTime >= FULL_DURATION) {
        self.running = false;
        self.finished = true;
        if (typeof self.options.onComplete === 'function') {
          self.options.onComplete();
        }
        return;
      }
      self.rafId = requestAnimationFrame(tick);
    }
    this.rafId = requestAnimationFrame(tick);
  };

  SplashEngine.prototype._runReducedMotion = function () {
    this.running = true;
    var start = performance.now();
    var self = this;
    function tick(now) {
      if (!self.running) return;
      var u = clamp((now - start) / 480, 0, 1);
      var ctx = self.ctx;
      ctx.save();
      ctx.setTransform(self.dpr, 0, 0, self.dpr, 0, 0);
      ctx.clearRect(0, 0, self.width, self.height);
      var fade = 1 - easeInOutCubic(u);
      ctx.fillStyle = 'rgba(11, 15, 27,' + fade.toFixed(4) + ')';
      ctx.fillRect(0, 0, self.width, self.height);
      ctx.restore();

      if (typeof self.options.onRevealProgress === 'function') {
        self.options.onRevealProgress(easeInOutCubic(u));
      }
      if (u >= 1) {
        self.running = false;
        self.finished = true;
        if (typeof self.options.onComplete === 'function') {
          self.options.onComplete();
        }
        return;
      }
      self.rafId = requestAnimationFrame(tick);
    }
    this.rafId = requestAnimationFrame(tick);
  };

  /**
   * 随时柔光跳过：单击画布或按 Space/Esc 在 250ms 内清透快闪进入 AI 对话界面
   */
  SplashEngine.prototype.skip = function () {
    if (!this.running || this.skipState) return;
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    var frozenTime = this.currentTime;
    var skipStart = performance.now();
    var self = this;

    function tickSkip(now) {
      var u = clamp((now - skipStart) / 250, 0, 1);
      self.renderAt(frozenTime, u);
      if (typeof self.options.onRevealProgress === 'function') {
        self.options.onRevealProgress(easeOutCubic(u));
      }
      if (u >= 1) {
        self.finished = true;
        if (typeof self.options.onComplete === 'function') {
          self.options.onComplete();
        }
        return;
      }
      self.rafId = requestAnimationFrame(tickSkip);
    }
    this.rafId = requestAnimationFrame(tickSkip);
  };

  SplashEngine.prototype.stop = function () {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  };

  SplashEngine.prototype.seek = function (seconds) {
    this.stop();
    this.currentTime = clamp(seconds, 0, FULL_DURATION);
    this.renderAt(this.currentTime);
  };

  SplashEngine.prototype.renderAt = function (t, skipFade) {
    var ctx = this.ctx;
    var w = this.width;
    var h = this.height;
    var cx = this.cx;
    var cy = this.cy;
    var baseR = this.baseR;
    var warpStyle = this.config.warpStyle || 'hyper-burst';
    var revealStyle = this.config.revealStyle || 'supernova-bloom';

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // 严格裁剪在启动器窗口内部画布
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.clip();

    // 星爆跃迁 (hyper-burst) 击穿爆发瞬间高频阻尼微震动 (3.74s - 3.96s)
    var shakeX = 0;
    var shakeY = 0;
    if (skipFade === undefined && warpStyle === 'hyper-burst' && t >= 3.74 && t <= 3.96) {
      var su = (t - 3.74) / 0.22;
      var amp = 3.4 * Math.pow(1 - su, 1.8);
      shakeX = Math.sin(su * 44) * amp;
      shakeY = Math.cos(su * 57) * amp * 0.85;
    }

    // 1. 窗口内部背景与主题微光
    this._drawAmbientBackdrop(ctx, w, h, cx, cy, t, skipFade, revealStyle);

    if (skipFade === undefined) {
      ctx.save();
      if (shakeX !== 0 || shakeY !== 0) {
        ctx.translate(shakeX, shakeY);
      }

      // 2. Stage 1 & Stage 2 前段: 动态欢迎词手写
      if (t >= 0.12 && t <= 2.86) {
        this._drawHandwritingStage(ctx, t);
      }

      // 3. Stage 2 & Stage 3 前段: 3点->12点圆弧（含色温桥接）直连逆时针勾勒官方星光
      if (t >= 2.15 && t <= 3.52) {
        this._drawArcIntoStarTrace(ctx, cx, cy, baseR, t);
      }

      // 4. Stage 3 闭合 -> Stage 5: 星光、蓄力击穿与双风格穿梭通道
      if (t >= 3.00 && t <= 5.78) {
        this._drawSparkleStages(ctx, cx, cy, baseR, t, warpStyle, revealStyle);
      }
      ctx.restore();

      // 5. 窗口显露过渡遮罩层（supernova-bloom / bezel-wash）
      if (revealStyle !== 'classic-fade') {
        this._drawWindowRevealLayer(ctx, w, h, cx, cy, baseR, t, revealStyle);
      }

      if (typeof this.options.onRevealProgress === 'function') {
        var revealStart = revealStyle === 'classic-fade' ? 4.98 : revealStyle === 'supernova-bloom' ? 4.90 : 4.82;
        var revealDur = revealStyle === 'classic-fade' ? 0.78 : revealStyle === 'supernova-bloom' ? 0.86 : 0.92;
        var reveal = clamp((t - revealStart) / revealDur, 0, 1);
        this.options.onRevealProgress(easeInOutCubic(reveal));
      }
    } else {
      // 跳过快闪柔光层 (250ms)
      var flashAlpha = Math.sin(skipFade * Math.PI) * 0.28;
      if (flashAlpha > 0.005) {
        var core = this.stageThemes.star.coreRgb || [232, 240, 254];
        var grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(w, h) * 0.52);
        grad.addColorStop(0, Themes.rgbToRgba(core, flashAlpha));
        grad.addColorStop(0.5, Themes.rgbToRgba(this.stageThemes.star.glowRgb, flashAlpha * 0.45));
        grad.addColorStop(1, 'rgba(11, 15, 27, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
    }

    ctx.restore();
  };

  SplashEngine.prototype._drawAmbientBackdrop = function (ctx, w, h, cx, cy, t, skipFade, revealStyle) {
    var stageFade = 1;
    if (skipFade !== undefined) {
      stageFade = 1 - easeInOutCubic(skipFade);
    } else if (revealStyle === 'supernova-bloom') {
      stageFade = 1 - easeInOutCubic(clamp((t - 4.92) / 0.34, 0, 1));
    } else if (revealStyle === 'bezel-wash') {
      stageFade = t <= 5.56 ? 1 : 1 - clamp((t - 5.56) / 0.14, 0, 1);
    } else {
      stageFade = 1 - clamp((t - 4.98) / 0.78, 0, 1);
    }
    ctx.clearRect(0, 0, w, h);

    if (stageFade <= 0.002) return;

    ctx.save();
    ctx.globalAlpha = stageFade;
    if (this._bgCacheBase) {
      ctx.drawImage(this._bgCacheBase, 0, 0, w, h);
    }

    var glowFade = clamp(t / 0.35, 0, 1);
    if (glowFade > 0.004) {
      var starMix = easeInOutCubic(clamp((t - 2.18) / 0.60, 0, 1));
      if (this._bgCacheTextGlow && starMix < 0.996) {
        ctx.globalAlpha = stageFade * glowFade * (1 - starMix);
        ctx.drawImage(this._bgCacheTextGlow, 0, 0, w, h);
      }
      if (this._bgCacheStarGlow && starMix > 0.004) {
        ctx.globalAlpha = stageFade * glowFade * starMix;
        ctx.drawImage(this._bgCacheStarGlow, 0, 0, w, h);
      }
    }
    ctx.restore();
  };

  function boostLuminance(rgb, lift) {
    return [
      Math.round(rgb[0] + (255 - rgb[0]) * lift),
      Math.round(rgb[1] + (255 - rgb[1]) * lift),
      Math.round(rgb[2] + (255 - rgb[2]) * lift)
    ];
  }

  function interpolatePointAtProgress(pts, progress) {
    var n = pts.length;
    if (n === 0) return null;
    if (n === 1) return { x: pts[0].x, y: pts[0].y, idx: 0 };
    var exact = clamp(progress, 0, 1) * (n - 1);
    var idx = Math.min(n - 2, Math.floor(exact));
    var frac = exact - idx;
    return {
      x: lerp(pts[idx].x, pts[idx + 1].x, frac),
      y: lerp(pts[idx].y, pts[idx + 1].y, frac),
      idx: idx,
      frac: frac
    };
  }

  /**
   * 为 Stage 2 引导弧构造单一连续变宽光滑丝带（尾端细丝渐粗至头部，零分段、零端帽叠加亮点）
   */
  function buildTaperedArcRibbon(pts, baseHalfW, scaleMul, pinchTip) {
    var count = pts.length;
    if (count < 2) return null;
    var left = [];
    var right = [];
    var startPt = null;
    var endPt = null;

    for (var i = 0; i < count; i++) {
      var pPrev = pts[Math.max(0, i - 1)];
      var pNext = pts[Math.min(count - 1, i + 1)];
      var dx = pNext.x - pPrev.x;
      var dy = pNext.y - pPrev.y;
      var len = Math.hypot(dx, dy) || 1;
      var tx = dx / len;
      var ty = dy / len;
      var nx = -ty;
      var ny = tx;

      var u = count > 1 ? i / (count - 1) : 1;
      // 尾端 0.16x 平滑渐粗至头部 1.0x；仅在尚未汇入星光顶角时略微收尖，汇入顶角后与星光边框齐平
      var taper = 0.16 + 0.84 * Math.pow(u, 0.58);
      if (pinchTip && u > 0.96) {
        var tipF = (1 - u) / 0.04;
        taper *= 0.72 + 0.28 * tipF;
      }

      var hw = Math.max(0.28, baseHalfW * taper * scaleMul);
      left.push({ x: pts[i].x + nx * hw, y: pts[i].y + ny * hw });
      right.push({ x: pts[i].x - nx * hw, y: pts[i].y - ny * hw });

      if (i === 0) {
        startPt = { x: pts[i].x, y: pts[i].y, tangentX: tx, tangentY: ty };
      }
      if (i === count - 1) {
        endPt = { x: pts[i].x, y: pts[i].y, tangentX: tx, tangentY: ty };
      }
    }

    return {
      left: left,
      right: right,
      startPt: startPt,
      endPt: endPt
    };
  }

  /**
   * 借鉴 perfect-freehand 变宽书法丝带算法：
   * 为连续落笔点列生成平滑无锯齿的对称可变宽丝带路径（二次中点曲线平滑 + 圆润起收笔 + 急弯防自交）
   */
  function buildStrokeRibbonPoints(pts, startIdx, endIdx, subTipPt, halfBaseW, scaleMul, isDrawingTip) {
    var left = [];
    var right = [];
    var count = endIdx - startIdx + 1 + (subTipPt ? 1 : 0);
    if (count < 2) return null;

    var prevLx = 0, prevLy = 0, prevRx = 0, prevRy = 0;

    for (var i = 0; i < count; i++) {
      var pt = i <= endIdx - startIdx ? pts[startIdx + i] : subTipPt;
      var tx = pt.tangentX;
      var ty = pt.tangentY;
      var nx = -ty;
      var ny = tx;

      // 正在书写中的笔尖最后 4 个点顺滑收尖
      var nibScale = 1.0;
      if (isDrawingTip) {
        var rem = count - 1 - i;
        if (rem < 4) {
          var u = rem / 4;
          nibScale = 0.62 + 0.38 * u * u * (3 - 2 * u);
        }
      }

      var hw = Math.max(1.0, halfBaseW * pt.pressure * scaleMul * nibScale);
      var lx = pt.x + nx * hw;
      var ly = pt.y + ny * hw;
      var rx = pt.x - nx * hw;
      var ry = pt.y - ny * hw;

      // 急弯限幅与内侧倒退折返抑制：避免小圆环处内侧轮廓交叉产生尖刺或领结
      if (i > 0) {
        var dlx = lx - prevLx;
        var dly = ly - prevLy;
        var drx = rx - prevRx;
        var dry = ry - prevRy;
        if (dlx * tx + dly * ty < -0.25) {
          lx = prevLx + tx * 0.12;
          ly = prevLy + ty * 0.12;
        }
        if (drx * tx + dry * ty < -0.25) {
          rx = prevRx + tx * 0.12;
          ry = prevRy + ty * 0.12;
        }
        var dl = Math.hypot(lx - prevLx, ly - prevLy);
        var dr = Math.hypot(rx - prevRx, ry - prevRy);
        if (dl < 0.30 && dr < 0.30) continue;
      }

      left.push({ x: lx, y: ly });
      right.push({ x: rx, y: ry });
      prevLx = lx; prevLy = ly;
      prevRx = rx; prevRy = ry;
    }

    if (left.length < 2) return null;
    return {
      left: left,
      right: right,
      startPt: pts[startIdx],
      endPt: subTipPt || pts[endIdx]
    };
  }

  function computeStrokeDotCircle(pts, startIdx, endIdx, halfBaseW, scaleMul) {
    var sumX = 0;
    var sumY = 0;
    var cnt = 0;
    for (var i = startIdx; i <= endIdx; i++) {
      sumX += pts[i].x;
      sumY += pts[i].y;
      cnt++;
    }
    if (cnt === 0) return null;
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (var j = startIdx; j <= endIdx; j++) {
      if (pts[j].x < minX) minX = pts[j].x;
      if (pts[j].x > maxX) maxX = pts[j].x;
      if (pts[j].y < minY) minY = pts[j].y;
      if (pts[j].y > maxY) maxY = pts[j].y;
    }
    var spanR = Math.max(maxX - minX, maxY - minY) * 0.35;
    return {
      cx: sumX / cnt,
      cy: sumY / cnt,
      r: Math.max(1.2, (halfBaseW * 1.15 + spanR * 0.35) * scaleMul)
    };
  }

  function appendRibbonToPath(target, ribbon) {
    var left = ribbon.left;
    var right = ribbon.right;
    var n = left.length;

    target.moveTo(left[0].x, left[0].y);
    for (var i = 1; i < n - 1; i++) {
      var mx = (left[i].x + left[i + 1].x) * 0.5;
      var my = (left[i].y + left[i + 1].y) * 0.5;
      target.quadraticCurveTo(left[i].x, left[i].y, mx, my);
    }
    target.lineTo(left[n - 1].x, left[n - 1].y);

    // 末端平滑圆润收笔弧
    target.quadraticCurveTo(
      ribbon.endPt.x + (left[n - 1].x - right[n - 1].x) * 0.08 + ribbon.endPt.tangentX * 2.2,
      ribbon.endPt.y + (left[n - 1].y - right[n - 1].y) * 0.08 + ribbon.endPt.tangentY * 2.2,
      right[n - 1].x,
      right[n - 1].y
    );

    for (var j = n - 2; j >= 1; j--) {
      var rmx = (right[j].x + right[j - 1].x) * 0.5;
      var rmy = (right[j].y + right[j - 1].y) * 0.5;
      target.quadraticCurveTo(right[j].x, right[j].y, rmx, rmy);
    }
    target.lineTo(right[0].x, right[0].y);

    // 起笔圆润闭合弧
    target.quadraticCurveTo(
      ribbon.startPt.x - ribbon.startPt.tangentX * 2.2,
      ribbon.startPt.y - ribbon.startPt.tangentY * 2.2,
      left[0].x,
      left[0].y
    );
    target.closePath();
  }

  function traceCalligraphyRibbon(ctx, ribbon) {
    ctx.beginPath();
    appendRibbonToPath(ctx, ribbon);
  }

  SplashEngine.prototype._drawHandwritingStage = function (ctx, t) {
    var pathData = this.welcomePath;
    var pts = pathData.points;
    var strokes = pathData.strokes;
    if (!pts || pts.length < 2 || !strokes || strokes.length === 0) return;

    var textStops = this.stageThemes.text.stops;

    // 书写窗口 0.18s - 2.18s (时长 2.00s)
    var writeProgress = clamp((t - 0.18) / 2.00, 0, 1);
    var easedWrite = writeProgress < 1 ? lerp(writeProgress, easeInOutCubic(writeProgress), 0.24) : 1;

    // 颜色流动速度：在书写期间沿笔画方向完整流动 1 整轮
    var flowPhase = (t - 0.18) / 2.00;

    // 文字淡出窗口 2.22s - 2.82s
    var fadeOut = t <= 2.22 ? 1 : 1 - easeInOutCubic(clamp((t - 2.22) / 0.60, 0, 1));
    if (fadeOut <= 0.005) return;

    var maxIdx = 0;
    for (var i = 0; i < pts.length; i++) {
      if (pts[i].tNorm <= easedWrite) {
        maxIdx = i;
      } else {
        break;
      }
    }
    if (maxIdx < 1) return;

    // 子点插值：即使在高刷大屏上，书写笔尖也无任何离散跳步
    var subTipPt = null;
    if (maxIdx < pts.length - 1) {
      var curP = pts[maxIdx];
      var nextP = pts[maxIdx + 1];
      if (curP.penDown && nextP.penDown) {
        var spanT = Math.max(1e-5, nextP.tNorm - curP.tNorm);
        var frac = clamp((easedWrite - curP.tNorm) / spanT, 0, 1);
        if (frac > 0.02) {
          subTipPt = {
            x: lerp(curP.x, nextP.x, frac),
            y: lerp(curP.y, nextP.y, frac),
            tangentX: lerp(curP.tangentX, nextP.tangentX, frac),
            tangentY: lerp(curP.tangentY, nextP.tangentY, frac),
            pressure: lerp(curP.pressure, nextP.pressure, frac),
            sNorm: lerp(curP.sNorm, nextP.sNorm, frac)
          };
        }
      }
    }

    // 自适应饱满笔宽：基于渲染字高 capHeightPx 自适应，兼顾桌面全屏与侧边栏窄屏
    var baseHalfW = Math.max(2.0, Math.min(8.4, (pathData.capHeightPx || 110) * 0.044));

    var isCompletedText = writeProgress >= 1;
    var strokeCache = this._strokePathCache;
    var cachedPaths = null;
    var activeRibbons = null;

    if (isCompletedText && this._completedTextCache) {
      cachedPaths = this._completedTextCache.paths;
      activeRibbons = this._completedTextCache.ribbons;
    } else if (!isCompletedText && strokeCache && strokeCache.length === strokes.length) {
      activeRibbons = [];
      for (var sPre = 0; sPre < strokes.length; sPre++) {
        var stPre = strokes[sPre];
        if (maxIdx <= stPre.startIdx) break;
        var sEndPre = Math.min(stPre.endIdx, maxIdx);
        if (stPre.isDot) {
          if (maxIdx < stPre.endIdx && sEndPre - stPre.startIdx < 2) continue;
          if (maxIdx >= stPre.endIdx) {
            activeRibbons.push({ cached: strokeCache[sPre] });
          } else {
            activeRibbons.push({
              isDot: true,
              halo: computeStrokeDotCircle(pts, stPre.startIdx, sEndPre, baseHalfW, 1.88),
              main: computeStrokeDotCircle(pts, stPre.startIdx, sEndPre, baseHalfW, 1.0),
              core: computeStrokeDotCircle(pts, stPre.startIdx, sEndPre, baseHalfW, 0.36)
            });
          }
          continue;
        }
        if (maxIdx >= stPre.endIdx) {
          activeRibbons.push({ cached: strokeCache[sPre] });
        } else {
          activeRibbons.push({
            isDot: false,
            halo: buildStrokeRibbonPoints(pts, stPre.startIdx, sEndPre, subTipPt, baseHalfW, 1.88, true),
            main: buildStrokeRibbonPoints(pts, stPre.startIdx, sEndPre, subTipPt, baseHalfW, 1.0, true),
            core: buildStrokeRibbonPoints(pts, stPre.startIdx, sEndPre, subTipPt, baseHalfW, 0.36, true)
          });
        }
      }
    } else {
      // 回退：为当前可见所有落笔段生成变宽丝带或圆点几何
      activeRibbons = [];
      for (var s = 0; s < strokes.length; s++) {
        var st = strokes[s];
        if (maxIdx <= st.startIdx) break;
        var sEnd = Math.min(st.endIdx, maxIdx);
        if (st.isDot) {
          if (maxIdx < st.endIdx && sEnd - st.startIdx < 2) continue;
          activeRibbons.push({
            isDot: true,
            halo: computeStrokeDotCircle(pts, st.startIdx, sEnd, baseHalfW, 1.88),
            main: computeStrokeDotCircle(pts, st.startIdx, sEnd, baseHalfW, 1.0),
            core: computeStrokeDotCircle(pts, st.startIdx, sEnd, baseHalfW, 0.36)
          });
          continue;
        }
        var isActiveTip = maxIdx < st.endIdx;
        var segTip = isActiveTip ? subTipPt : null;
        activeRibbons.push({
          isDot: false,
          halo: buildStrokeRibbonPoints(pts, st.startIdx, sEnd, segTip, baseHalfW, 1.88, isActiveTip),
          main: buildStrokeRibbonPoints(pts, st.startIdx, sEnd, segTip, baseHalfW, 1.0, isActiveTip),
          core: buildStrokeRibbonPoints(pts, st.startIdx, sEnd, segTip, baseHalfW, 0.36, isActiveTip)
        });
      }
    }

    // 构造沿整句水平流动的高明度主题渐变（一次构建、全笔画丝滑连续着色）
    var gLeft = (pathData.bounds && pathData.bounds.minX) || 0;
    var gRight = (pathData.bounds && pathData.bounds.maxX) || this.width;
    if (gRight - gLeft < 20) {
      gLeft = 0;
      gRight = this.width;
    }

    var haloGrad = ctx.createLinearGradient(gLeft, 0, gRight, 0);
    var mainGrad = ctx.createLinearGradient(gLeft, 0, gRight, 0);
    var coreGrad = ctx.createLinearGradient(gLeft, 0, gRight, 0);
    var gradSteps = 10;
    for (var gs = 0; gs <= gradSteps; gs++) {
      var uGrad = gs / gradSteps;
      var rgbBase = Themes.sampleStopsRGB(textStops, uGrad * 0.95 - flowPhase);
      var rgbHalo = boostLuminance(rgbBase, 0.04);
      var rgbBright = boostLuminance(rgbBase, 0.08);
      var rgbCore = boostLuminance(rgbBase, 0.52);
      haloGrad.addColorStop(uGrad, Themes.rgbToRgba(rgbHalo, 0.22 * fadeOut));
      mainGrad.addColorStop(uGrad, Themes.rgbToRgba(rgbBright, 0.98 * fadeOut));
      coreGrad.addColorStop(uGrad, Themes.rgbToRgba(rgbCore, 0.36 * fadeOut));
    }

    ctx.save();

    function paintLayer(layerKey, fillStyle) {
      ctx.fillStyle = fillStyle;
      if (cachedPaths && cachedPaths[layerKey]) {
        ctx.fill(cachedPaths[layerKey]);
        return;
      }
      for (var rIdx = 0; rIdx < activeRibbons.length; rIdx++) {
        var item = activeRibbons[rIdx];
        if (item.cached) {
          var ce = item.cached;
          if (ce.paths && ce.paths[layerKey]) {
            ctx.fill(ce.paths[layerKey]);
            continue;
          }
          item = ce.geoms;
        }
        var geom = item[layerKey];
        if (!geom) continue;
        if (item.isDot) {
          ctx.beginPath();
          ctx.arc(geom.cx, geom.cy, geom.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          traceCalligraphyRibbon(ctx, geom);
          ctx.fill();
        }
      }
    }

    // Pass 1: 柔和光晕底（lighter 叠加，提升通透霓虹感）
    ctx.globalCompositeOperation = 'lighter';
    paintLayer('halo', haloGrad);

    // Pass 2: 高明度饱满主笔体（丝滑如 Apple Hello）
    ctx.globalCompositeOperation = 'source-over';
    paintLayer('main', mainGrad);

    // Pass 3: 清透高光流光亮芯
    ctx.globalCompositeOperation = 'lighter';
    paintLayer('core', coreGrad);

    // 若包含中文昵称（测试验证版）：无缝衔接光绘行楷手写文字
    var tipPt = subTipPt || pts[maxIdx];
    var tipRatio = tipPt.sNorm * 0.95;

    if (pathData.cjkPart && easedWrite > pathData.cjkPart.startTNorm) {
      var cjk = pathData.cjkPart;
      var cjkProg = clamp(
        (easedWrite - cjk.startTNorm) / Math.max(0.05, cjk.endTNorm - cjk.startTNorm),
        0,
        1
      );
      var revealX = cjk.x + cjk.width * cjkProg;
      var softEdge = Math.max(18, cjk.fontSize * 0.45);

      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath();
      ctx.rect(cjk.x - 16, cjk.baselineY - cjk.fontSize * 1.4, cjk.width * cjkProg + softEdge, cjk.fontSize * 1.9);
      ctx.clip();

      // 微倾斜行楷手写风格，与前面连笔英文字体倾角呼应
      ctx.translate(cjk.x, cjk.baselineY);
      ctx.transform(1, 0, -0.14, 1, 0, 0);
      ctx.font =
        '600 ' +
        cjk.fontSize.toFixed(1) +
        'px "STKaiti","KaiTi","FangSong","Segoe Print","Microsoft YaHei",sans-serif';
      ctx.textBaseline = 'alphabetic';

      var cjkGrad = ctx.createLinearGradient(0, 0, cjk.width, 0);
      var segs = 6;
      for (var sIdx = 0; sIdx <= segs; sIdx++) {
        var fracC = sIdx / segs;
        var uSample = 0.78 + fracC * 0.26 - flowPhase;
        var edgeFade = 1;
        if (cjkProg < 1) {
          var pxPos = fracC * cjk.width;
          var distPast = pxPos - cjk.width * cjkProg;
          if (distPast > 0) {
            edgeFade = clamp(1 - distPast / softEdge, 0, 1);
          }
        }
        var cjkRgb = boostLuminance(Themes.sampleStopsRGB(textStops, uSample), 0.08);
        cjkGrad.addColorStop(fracC, Themes.rgbToRgba(cjkRgb, 0.98 * fadeOut * edgeFade));
      }

      ctx.strokeStyle = Themes.sampleStops(textStops, 0.92 - flowPhase, 0.24 * fadeOut);
      ctx.lineWidth = Math.max(2.2, cjk.fontSize * 0.085);
      ctx.strokeText(cjk.text, 0, 0);
      ctx.fillStyle = cjkGrad;
      ctx.fillText(cjk.text, 0, 0);
      ctx.restore();

      if (cjkProg < 1) {
        tipPt = {
          x: revealX,
          y: cjk.baselineY - cjk.fontSize * 0.36 + Math.sin(cjkProg * Math.PI * 3) * (cjk.fontSize * 0.14)
        };
        tipRatio = 0.85 + cjkProg * 0.20;
      }
    }

    // 书写进行中的笔尖星光亮点（严格采用当前笔尖主题色）
    if (writeProgress > 0 && writeProgress < 1 && t < 2.20) {
      ctx.globalCompositeOperation = 'lighter';
      var tipColor = Themes.sampleStopsRGB(textStops, tipRatio - flowPhase);
      var tipCenter = lerpRgb(tipColor, [255, 255, 255], 0.78);
      var tipRadius = baseHalfW * 4.8;
      var tipGlow = ctx.createRadialGradient(tipPt.x, tipPt.y, 0, tipPt.x, tipPt.y, tipRadius);
      tipGlow.addColorStop(0, Themes.rgbToRgba(tipCenter, 0.96));
      tipGlow.addColorStop(0.24, Themes.rgbToRgba(tipColor, 0.82));
      tipGlow.addColorStop(0.62, Themes.rgbToRgba(tipColor, 0.20));
      tipGlow.addColorStop(1, Themes.rgbToRgba(tipColor, 0));
      ctx.fillStyle = tipGlow;
      ctx.beginPath();
      ctx.arc(tipPt.x, tipPt.y, tipRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  };

  /**
   * 合并 Stage 2 & Stage 3 勾勒：
   * 2.18s - 2.82s: 3点 -> 12点圆弧（单一连续变宽光滑丝带，彻底消除分段圆帽亮点；色彩严格跟随插件主题）
   * 2.82s - 3.45s: 不断开，沿逆时针方向连续矢量勾勒 Google 官方标准星光轮廓（与 starMeta 配色完全一致）
   * 2.68s - 3.34s: 3->12 弧线尾端同步收束汇入星光顶角
   */
  SplashEngine.prototype._drawArcIntoStarTrace = function (ctx, cx, cy, baseR, t) {
    var arcPts = this.guideArc.points;
    var starPts = this.sparklePerimeterCCW;
    var arcCount = arcPts.length;
    var starCount = starPts.length;

    // 统一 Stage 2 -> Stage 3 连续运动学进度曲线（2.18s -> 3.45s），消除 12 点星光顶角前的零速刹停死区
    var arcLen = this.guideArc.totalLen || 1;
    var starLen = this.sparklePerimeterLen || arcLen;
    var arcShare = clamp(arcLen / Math.max(1, arcLen + starLen), 0.36, 0.56);

    var totalU = clamp((t - 2.18) / 1.27, 0, 1);
    var unifiedP = lerp(totalU, easeInOutCubic(totalU), 0.34);
    var arcHead = clamp(unifiedP / arcShare, 0, 1);
    var starProg = clamp((unifiedP - arcShare) / Math.max(0.01, 1 - arcShare), 0, 1);
    var tailStartP = arcShare * 0.52;
    var arcTail = easeInOutCubic(clamp((unifiedP - tailStartP) / Math.max(0.05, 0.80 - tailStartP), 0, 1));

    var textMeta = this.stageThemes.text;
    var starMeta = this.stageThemes.star;
    var fxMeta = this.stageThemes.fx;
    var textStops = textMeta.stops;
    var fxStops = fxMeta.stops;
    var fxCoreRgb = fxMeta.coreRgb || [255, 255, 255];
    var starCoreRgb = starMeta.coreRgb || [255, 255, 255];
    var starTopRgb = sampleSparkleTopRgb(starMeta, t);
    var lastTextRgb = Themes.sampleStopsRGB(textStops, 0.95 - 1.0);
    var sameTextFx = textMeta.id === fxMeta.id;

    var mainLW = 3.0;
    var arcHalfW = mainLW * 0.5;
    var headPoint = null;
    var headRgb = fxStops[0];

    // 1. Stage 2 引导弧：单一连续变宽丝带，后半段平滑收敛至星光 12 点顶角色彩，且与星光边框线宽/层厚 100% 一致
    if (arcTail < 0.998 && arcHead > arcTail + 0.0005) {
      var tailPt = interpolatePointAtProgress(arcPts, arcTail);
      var tipArcPt = interpolatePointAtProgress(arcPts, arcHead);
      var visArc = [];
      if (tailPt) visArc.push({ x: tailPt.x, y: tailPt.y, arcU: arcTail });
      var iStart = tailPt ? tailPt.idx + 1 : 0;
      var iEnd = tipArcPt ? tipArcPt.idx : arcCount - 1;
      for (var i = iStart; i <= iEnd; i++) {
        visArc.push({ x: arcPts[i].x, y: arcPts[i].y, arcU: i / (arcCount - 1) });
      }
      if (tipArcPt && (visArc.length === 0 || Math.hypot(tipArcPt.x - visArc[visArc.length - 1].x, tipArcPt.y - visArc[visArc.length - 1].y) > 0.25)) {
        visArc.push({ x: tipArcPt.x, y: tipArcPt.y, arcU: arcHead });
      }

      if (visArc.length >= 2) {
        var pinchTip = arcHead < 0.99;
        var haloRibbon = buildTaperedArcRibbon(visArc, arcHalfW, 3.0, pinchTip);
        var mainRibbon = buildTaperedArcRibbon(visArc, arcHalfW, 1.0, pinchTip);
        var coreRibbon = buildTaperedArcRibbon(visArc, arcHalfW, 0.35, pinchTip);

        var pTail = visArc[0];
        var pHead = visArc[visArc.length - 1];
        var gradSpan = Math.hypot(pHead.x - pTail.x, pHead.y - pTail.y);
        var gX1 = pTail.x;
        var gY1 = pTail.y;
        var gX2 = gradSpan > 4 ? pHead.x : pTail.x + 8;
        var gY2 = gradSpan > 4 ? pHead.y : pTail.y - 8;

        var arcHaloGrad = ctx.createLinearGradient(gX1, gY1, gX2, gY2);
        var arcMainGrad = ctx.createLinearGradient(gX1, gY1, gX2, gY2);
        var arcCoreGrad = ctx.createLinearGradient(gX1, gY1, gX2, gY2);

        var arcSteps = 10;
        for (var as = 0; as <= arcSteps; as++) {
          var f = as / arcSteps;
          var arcU = lerp(pTail.arcU, pHead.arcU, f);
          var hue = 0.04 + arcU * 0.55 - t * 0.14;
          var targetRgb = Themes.sampleStopsRGB(fxStops, hue);
          var rgb = targetRgb;
          if (!sameTextFx && arcU < 0.35) {
            rgb = lerpRgb(lastTextRgb, targetRgb, easeInOutCubic(arcU / 0.35));
          }
          // 后半段平滑收敛到星光 12 点顶角真实色温，消除交接处色差
          var coreBlend = fxCoreRgb;
          if (arcU > 0.55) {
            var joinMix = easeInOutCubic((arcU - 0.55) / 0.45);
            rgb = lerpRgb(rgb, starTopRgb, joinMix);
            coreBlend = lerpRgb(fxCoreRgb, starCoreRgb, joinMix);
          }
          // 弧尾前 18% 平滑羽化透明，避免硬截断
          var tailFade = f < 0.18 ? easeOutCubic(f / 0.18) : 1.0;
          var coreTint = lerpRgb(rgb, coreBlend, 0.55);

          arcHaloGrad.addColorStop(f, Themes.rgbToRgba(rgb, 0.18 * tailFade));
          arcMainGrad.addColorStop(f, Themes.rgbToRgba(rgb, 0.96 * tailFade));
          arcCoreGrad.addColorStop(f, Themes.rgbToRgba(coreTint, 0.44 * tailFade));

          if (as === arcSteps) {
            headRgb = rgb;
          }
        }
        headPoint = { x: pHead.x, y: pHead.y };

        ctx.save();
        if (haloRibbon) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = arcHaloGrad;
          traceCalligraphyRibbon(ctx, haloRibbon);
          ctx.fill();
        }
        if (mainRibbon) {
          ctx.globalCompositeOperation = 'source-over';
          ctx.fillStyle = arcMainGrad;
          traceCalligraphyRibbon(ctx, mainRibbon);
          ctx.fill();
        }
        if (coreRibbon) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = arcCoreGrad;
          traceCalligraphyRibbon(ctx, coreRibbon);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // 2. Stage 3 星光轮廓逆时针勾勒：单条连续路径一次性 stroke（彻底无节点圆帽亮斑），线宽/渐变与引导弧无缝对接
    if (starProg > 0.0005) {
      var starTip = interpolatePointAtProgress(starPts, starProg);
      var starEndIdx = starTip ? starTip.idx : 0;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(starPts[0].x, starPts[0].y);
      for (var j = 1; j <= starEndIdx; j++) {
        ctx.lineTo(starPts[j].x, starPts[j].y);
      }
      if (starTip) {
        ctx.lineTo(starTip.x, starTip.y);
      }

      var starGrad = createSparkleOutlineGradient(ctx, starMeta, cx, cy, baseR, 1, t);
      var traceAlpha = clamp(0.65 + 0.35 * starProg, 0.65, 1.0);

      // 外层柔光
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = starGrad;
      ctx.globalAlpha = traceAlpha * 0.18;
      ctx.lineWidth = mainLW * 3.0;
      ctx.stroke();

      // 主星光轮廓
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = traceAlpha * 0.96;
      ctx.lineWidth = mainLW;
      ctx.stroke();

      // 内芯高光
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = traceAlpha * 0.44;
      ctx.strokeStyle = Themes.rgbToRgba(starCoreRgb, 1);
      ctx.lineWidth = Math.max(0.75, mainLW * 0.35);
      ctx.stroke();
      ctx.restore();

      if (starTip) {
        headPoint = { x: starTip.x, y: starTip.y };
        if (starMeta.isFourColor && starMeta.quadrantColors) {
          var qcTip = starMeta.quadrantColors;
          if (starProg < 0.25) headRgb = lerpRgb(qcTip.top, qcTip.left, starProg / 0.25);
          else if (starProg < 0.50) headRgb = lerpRgb(qcTip.left, qcTip.bottom, (starProg - 0.25) / 0.25);
          else if (starProg < 0.75) headRgb = lerpRgb(qcTip.bottom, qcTip.right, (starProg - 0.50) / 0.25);
          else headRgb = lerpRgb(qcTip.right, qcTip.top, (starProg - 0.75) / 0.25);
        } else {
          headRgb = Themes.sampleStopsRGB(starMeta.stops, starProg * 0.85 - t * 0.18);
        }
      }
    }

    // 3. 动态彗星笔尖亮点：严格跟随当前笔头所处位置的主题色
    if (headPoint && t < 3.46) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var headCenter = lerpRgb(headRgb, [255, 255, 255], 0.78);
      var headGlow = ctx.createRadialGradient(headPoint.x, headPoint.y, 0, headPoint.x, headPoint.y, 17);
      headGlow.addColorStop(0, Themes.rgbToRgba(headCenter, 0.96));
      headGlow.addColorStop(0.28, Themes.rgbToRgba(headRgb, 0.84));
      headGlow.addColorStop(0.65, Themes.rgbToRgba(headRgb, 0.24));
      headGlow.addColorStop(1, Themes.rgbToRgba(headRgb, 0));
      ctx.fillStyle = headGlow;
      ctx.beginPath();
      ctx.arc(headPoint.x, headPoint.y, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  };

  SplashEngine.prototype._drawSparkleStages = function (ctx, cx, cy, baseR, t, warpStyle, revealStyle) {
    var starMeta = this.stageThemes.star;
    var fxMeta = this.stageThemes.fx;
    var isLiquid = warpStyle === 'liquid-aura';
    var isHyper = !isLiquid;

    // 中心星光填充：3.02s - 3.44s 渐亮
    var fillAppear = easeOutCubic(clamp((t - 3.02) / 0.42, 0, 1));

    // Stage 4a: 3.38s - 3.74s 蓄力曲线（星爆跃迁高压缩 vs 液态流光有机弹性呼吸）
    var fillScale = 1.0;
    var outlineChargeScale = 1.0;
    if (t >= 3.38 && t < 3.74) {
      var chargeU = (t - 3.38) / 0.36;
      if (isLiquid) {
        fillScale = 1.0 - 0.14 * Math.sin(chargeU * Math.PI) + 0.035 * Math.sin(chargeU * Math.PI * 2.5);
        outlineChargeScale = 1.0 - 0.07 * Math.sin(chargeU * Math.PI * 0.85);
      } else {
        fillScale = lerp(1.0, 0.42, Math.pow(chargeU, 1.45));
        outlineChargeScale = lerp(1.0, 0.88, Math.sin(chargeU * Math.PI * 0.5));
      }
    } else if (t >= 3.74) {
      var rebound = easeOutBack(clamp((t - 3.74) / 0.38, 0, 1));
      fillScale = lerp(isLiquid ? 0.92 : 0.42, 1.0, rebound);
      outlineChargeScale = lerp(isLiquid ? 0.95 : 0.88, 1.0, easeOutCubic(clamp((t - 3.74) / 0.14, 0, 1)));
    }

    // 蓄力击穿帧 (Impact Frame, 3.74s - 3.92s) 核心星标微弹张力
    var impactBounce = 1.0;
    if (t >= 3.74 && t <= 3.92) {
      var iu = (t - 3.74) / 0.18;
      impactBounce = 1 + (isHyper ? 0.11 : 0.045) * Math.sin(iu * Math.PI);
    }

    // 最后穿梭冲刺核心放大淡出
    var coreRushStart = revealStyle === 'classic-fade' ? 4.64 : 4.56;
    var coreRush = clamp((t - coreRushStart) / 0.58, 0, 1);
    var coreZoom = lerp(1.0, isLiquid ? 1.24 : 1.50, easeInOutCubic(coreRush)) * impactBounce;
    var coreFade = 1 - easeInOutCubic(coreRush);

    if (isHyper) {
      if (t >= 3.38 && t <= 3.78) {
        this._drawImplosionAndFUI(ctx, cx, cy, baseR, t, fxMeta);
      }
      if (t >= 3.80 && t <= 5.36) {
        this._drawWarpSpeedStreaks(ctx, cx, cy, baseR, t, fxMeta);
      }
      if (t >= 3.74 && t <= 5.36) {
        this._drawAntigravityShards(ctx, cx, cy, baseR, t, fxMeta);
      }
    } else {
      this._drawLiquidAuraStage(ctx, cx, cy, baseR, t, starMeta, fxMeta);
    }

    var cruise = this._cruiseExtra || 0;

    // 中心星光填充（离屏 512x512 精灵硬件拷贝）
    if (fillAppear > 0.01 && coreFade > 0.01) {
      this._drawSparkleFill(
        ctx,
        cx,
        cy,
        baseR * fillScale * coreZoom,
        fillAppear * coreFade,
        t + cruise,
        starMeta
      );
    }

    // 星爆跃迁蓄力末段 40ms 核心聚能闪辉
    if (isHyper && t >= 3.68 && t <= 3.76) {
      var pinchU = 1 - Math.abs(t - 3.735) / 0.045;
      if (pinchU > 0) {
        this._drawPinchCoreGlow(ctx, cx, cy, baseR * 0.65, pinchU * 0.85, starMeta);
      }
    }

    // 3.42s 轮廓闭合后绘制主星光边框
    if (t >= 3.42 && coreFade > 0.01) {
      this._drawNeonSparkleOutline(ctx, cx, cy, baseR * outlineChargeScale * coreZoom, 0.96 * coreFade, 2.8, 12, t + cruise, starMeta);
    }

    // 星爆跃迁击穿变形宽银幕水平炫光 + 色散脉冲光环
    if (isHyper && t >= 3.73 && t <= 4.10) {
      this._drawAnamorphicFlare(ctx, cx, cy, baseR, t, fxMeta);
    }

    if (isHyper && t >= 3.74 && t <= 4.04) {
      var pU = (t - 3.74) / 0.30;
      var ringAlpha = (1 - pU) * (1 - pU) * 0.72;
      if (ringAlpha > 0.006) {
        var ringR = baseR * lerp(1.0, 2.25, easeOutCubic(pU));
        this._drawChromaticSparkleOutline(ctx, cx, cy, ringR, ringAlpha, lerp(2.8, 0.9, pU), t, fxMeta, 4.5 * (1 - pU));
      }
    }

    // 星爆跃迁：8 层正置同心棱光穿梭通道（3.74s - 5.36s）
    if (isHyper && t >= 3.74 && t <= 5.36) {
      var dt = clamp(t - 3.74, 0, 1.62);
      var cruisePhase = cruise * 8.47;
      var phase = 3.0 * dt + 3.8 * dt * dt + cruisePhase;
      var emitEndPhase = 3.0 * 1.24 + 3.8 * 1.24 * 1.24 + cruisePhase;
      var maxEmitted = Math.floor(Math.min(phase, emitEndPhase));
      var maxScreenRadius = Math.max(this.width, this.height) * 1.38;
      var burstTailFade = t <= 4.96 ? 1 : 1 - easeInOutCubic(clamp((t - 4.96) / 0.40, 0, 1));
      var renderedLayers = 0;

      for (var n = maxEmitted; n >= 0 && renderedLayers < 8; n--) {
        var age = phase - n;
        if (age < 0 || age > 4.9) continue;

        var scale = Math.pow(1.60, age);
        var rN = baseR * scale;
        if (rN > maxScreenRadius) continue;

        var fadeIn = easeOutCubic(clamp(age / 0.22, 0, 1));
        var distFade = Math.pow(clamp(1 - age / 4.7, 0, 1), 1.32);
        var layerAlpha = fadeIn * distFade * 0.82 * burstTailFade;
        if (layerAlpha <= 0.008) continue;

        renderedLayers++;
        var dofFactor = clamp((age - 1.8) / 2.2, 0, 1);
        var lw = clamp(2.4 - age * 0.18 + dofFactor * 1.15, 0.9, 3.1);
        var blur = clamp(9 + dofFactor * 14, 6, 23);

        if (t <= 4.02 && n <= 3) {
          var cShift = 4.2 * (1 - clamp((t - 3.74) / 0.26, 0, 1));
          this._drawChromaticSparkleOutline(ctx, cx, cy, rN, layerAlpha, lw, t + cruise + n * 0.22, fxMeta, cShift);
        } else {
          this._drawNeonSparkleOutline(ctx, cx, cy, rN, layerAlpha, lw, blur, t + cruise + n * 0.22, fxMeta);
        }

        if (n % 2 === 0 && rN > baseR * 1.25 && layerAlpha > 0.12) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = layerAlpha * 0.24;
          ctx.strokeStyle = Themes.rgbToRgba(fxMeta.coreRgb || [232, 240, 254], 1);
          ctx.lineWidth = 0.85;
          ctx.setLineDash([rN * 0.18, rN * 0.14]);
          ctx.beginPath();
          ctx.arc(cx, cy, rN * 0.92, n * 0.4 + age * 0.35, n * 0.4 + age * 0.35 + Math.PI * 1.75);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    // 柔光淡出模式下的末段穿越柔光脉冲（4.92s - 5.56s）
    if (revealStyle === 'classic-fade' && t >= 4.92 && t <= 5.56) {
      var flashT = (t - 4.92) / 0.64;
      var flashAlpha = Math.sin(flashT * Math.PI) * 0.24;
      if (flashAlpha > 0.004) {
        var maxFlashR = Math.hypot(this.width, this.height) * 0.55;
        var flashR = lerp(baseR * 0.8, maxFlashR, easeOutCubic(flashT));
        var flashGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, flashR);
        flashGrad.addColorStop(0, Themes.rgbToRgba(starMeta.coreRgb || [232, 240, 254], flashAlpha));
        flashGrad.addColorStop(0.35, Themes.rgbToRgba(fxMeta.stops[0], flashAlpha * 0.58));
        flashGrad.addColorStop(0.7, Themes.rgbToRgba(fxMeta.glowRgb, flashAlpha * 0.24));
        flashGrad.addColorStop(1, 'rgba(11, 15, 27, 0)');
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = flashGrad;
        ctx.fillRect(0, 0, this.width, this.height);
        ctx.restore();
      }
    }
  };

  SplashEngine.prototype._drawImplosionAndFUI = function (ctx, cx, cy, baseR, t, fxMeta) {
    var u = clamp((t - 3.38) / 0.36, 0, 1);
    var fadeOut = t <= 3.74 ? 1 : 1 - clamp((t - 3.74) / 0.06, 0, 1);
    if (u <= 0.01 || fadeOut <= 0.01) return;

    var stops = fxMeta.stops;
    var coreRgb = fxMeta.coreRgb || [255, 255, 255];

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';

    for (var i = 0; i < 40; i++) {
      var fil = this._implodeFilaments[i];
      var localU = clamp((u - fil.delay * 0.55) / (1 - fil.delay * 0.55), 0, 1);
      if (localU <= 0.02) continue;
      var pull = Math.pow(localU, 1.85);
      var rOuter = lerp(baseR * fil.rStartMul, baseR * 0.45, pull);
      var rInner = Math.max(baseR * 0.25, rOuter - lerp(baseR * 0.95, baseR * 0.30, pull));
      var alpha = Math.sin(localU * Math.PI) * 0.55 * fadeOut;
      if (alpha <= 0.01) continue;

      var rgb = Themes.sampleStopsRGB(stops, fil.colorU + u * 0.3);
      ctx.strokeStyle = Themes.rgbToRgba(lerpRgb(rgb, coreRgb, pull * 0.45), alpha);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx + fil.cosA * rOuter, cy + fil.sinA * rOuter);
      ctx.lineTo(cx + fil.cosA * rInner, cy + fil.sinA * rInner);
      ctx.stroke();
    }

    var ringEnv = Math.sin(u * Math.PI * 0.85) * fadeOut;
    if (ringEnv > 0.02) {
      var r1 = baseR * lerp(1.92, 1.14, easeOutCubic(u));
      var rot1 = -u * 0.95;
      ctx.strokeStyle = Themes.rgbToRgba(stops[0], 0.48 * ringEnv);
      ctx.lineWidth = 0.95;
      ctx.setLineDash([r1 * 0.42, r1 * 0.22, r1 * 0.14, r1 * 0.22]);
      ctx.beginPath();
      ctx.arc(cx, cy, r1, rot1, rot1 + Math.PI * 2);
      ctx.stroke();

      var r2 = baseR * lerp(1.48, 0.96, easeInOutCubic(u));
      var rot2 = u * 1.25;
      ctx.strokeStyle = Themes.rgbToRgba(coreRgb, 0.36 * ringEnv);
      ctx.lineWidth = 0.85;
      ctx.setLineDash([r2 * 0.22, r2 * 0.34]);
      ctx.beginPath();
      ctx.arc(cx, cy, r2, rot2, rot2 + Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.lineWidth = 1.1;
      ctx.strokeStyle = Themes.rgbToRgba(coreRgb, 0.42 * ringEnv);
      for (var tick = 0; tick < 12; tick++) {
        var ang = (tick / 12) * Math.PI * 2 + rot1 * 0.5;
        var tr1 = r1 * 1.06;
        var tr2 = r1 * (tick % 3 === 0 ? 1.18 : 1.12);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * tr1, cy + Math.sin(ang) * tr1);
        ctx.lineTo(cx + Math.cos(ang) * tr2, cy + Math.sin(ang) * tr2);
        ctx.stroke();
      }
    }

    ctx.restore();
  };

  SplashEngine.prototype._drawPinchCoreGlow = function (ctx, cx, cy, R, alpha, starMeta) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var core = starMeta.coreRgb || [255, 255, 255];
    var grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
    grad.addColorStop(0, Themes.rgbToRgba([255, 255, 255], alpha * 0.9));
    grad.addColorStop(0.32, Themes.rgbToRgba(core, alpha * 0.65));
    grad.addColorStop(0.7, Themes.rgbToRgba(starMeta.glowRgb, alpha * 0.2));
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  SplashEngine.prototype._drawAnamorphicFlare = function (ctx, cx, cy, baseR, t, fxMeta) {
    var u = clamp((t - 3.73) / 0.34, 0, 1);
    if (u <= 0 || u >= 1) return;

    var env = u < 0.16 ? easeOutCubic(u / 0.16) : Math.pow(1 - (u - 0.16) / 0.84, 1.85);
    var halfW = this.width * 0.54 * lerp(0.25, 1.0, easeOutQuart(Math.min(1, u * 2.4)));
    var flareH = Math.max(4, baseR * 0.28 * env);

    var primaryRgb = fxMeta.stops[0];
    var coreRgb = fxMeta.coreRgb || [255, 255, 255];

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    var hGrad = ctx.createLinearGradient(cx - halfW, cy, cx + halfW, cy);
    hGrad.addColorStop(0, Themes.rgbToRgba(primaryRgb, 0));
    hGrad.addColorStop(0.32, Themes.rgbToRgba(primaryRgb, 0.28 * env));
    hGrad.addColorStop(0.5, Themes.rgbToRgba(coreRgb, 0.68 * env));
    hGrad.addColorStop(0.68, Themes.rgbToRgba(primaryRgb, 0.28 * env));
    hGrad.addColorStop(1, Themes.rgbToRgba(primaryRgb, 0));

    ctx.fillStyle = hGrad;
    ctx.beginPath();
    ctx.moveTo(cx - halfW, cy);
    ctx.quadraticCurveTo(cx, cy - flareH, cx + halfW, cy);
    ctx.quadraticCurveTo(cx, cy + flareH, cx - halfW, cy);
    ctx.closePath();
    ctx.fill();

    var coreH = Math.max(1.2, flareH * 0.26);
    var cGrad = ctx.createLinearGradient(cx - halfW * 0.85, cy, cx + halfW * 0.85, cy);
    cGrad.addColorStop(0, Themes.rgbToRgba(coreRgb, 0));
    cGrad.addColorStop(0.42, Themes.rgbToRgba(coreRgb, 0.58 * env));
    cGrad.addColorStop(0.5, Themes.rgbToRgba([255, 255, 255], 0.92 * env));
    cGrad.addColorStop(0.58, Themes.rgbToRgba(coreRgb, 0.58 * env));
    cGrad.addColorStop(1, Themes.rgbToRgba(coreRgb, 0));

    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.moveTo(cx - halfW * 0.85, cy);
    ctx.quadraticCurveTo(cx, cy - coreH, cx + halfW * 0.85, cy);
    ctx.quadraticCurveTo(cx, cy + coreH, cx - halfW * 0.85, cy);
    ctx.closePath();
    ctx.fill();

    if (env > 0.15) {
      var ghostOffsets = [-0.36, -0.18, 0.22, 0.41];
      for (var g = 0; g < ghostOffsets.length; g++) {
        var gx = cx + halfW * ghostOffsets[g];
        var gr = baseR * (0.14 + (g % 2) * 0.12);
        ctx.strokeStyle = Themes.rgbToRgba(primaryRgb, 0.22 * env);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(gx, cy, gr, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.restore();
  };

  SplashEngine.prototype._drawChromaticSparkleOutline = function (ctx, cx, cy, R, alpha, lw, t, meta, shiftPx) {
    if (shiftPx > 0.35) {
      var pair = getChromaticPair(meta);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(1.0, lw * 0.82);

      ctx.globalAlpha = alpha * 0.42;
      ctx.strokeStyle = Themes.rgbToRgba(pair[0], 1);
      traceSparkleClosedPath(ctx, cx - shiftPx, cy, R);
      ctx.stroke();

      ctx.strokeStyle = Themes.rgbToRgba(pair[1], 1);
      traceSparkleClosedPath(ctx, cx + shiftPx, cy, R);
      ctx.stroke();
      ctx.restore();
    }
    this._drawNeonSparkleOutline(ctx, cx, cy, R, alpha, lw, 12, t, meta);
  };

  SplashEngine.prototype._drawWarpSpeedStreaks = function (ctx, cx, cy, baseR, t, fxMeta) {
    var w = this.width;
    var h = this.height;
    var maxDist = Math.hypot(w, h) * 0.64;

    var enter = easeOutCubic(clamp((t - 3.80) / 0.32, 0, 1));
    var exit = 1 - easeInOutCubic(clamp((t - 4.96) / 0.40, 0, 1));
    var env = enter * exit;
    if (env <= 0.005) return;

    var dtBase = t - 3.80;
    var cruise = this._cruiseExtra || 0;
    var streaks = this._warpStreaks;
    var streakCount = streaks.length;
    var stops = fxMeta.stops;
    var coreRgb = fxMeta.coreRgb || [232, 240, 254];

    ctx.save();
    ctx.lineCap = 'round';
    ctx.globalCompositeOperation = 'lighter';

    for (var i = 0; i < streakCount; i++) {
      var st = streaks[i];
      var speedMul = st.nearLayer ? 1.24 : 0.88;
      var cycle = (st.offset + (dtBase + cruise) * st.speed * 0.95 * speedMul + dtBase * dtBase * 0.58 + cruise * 0.76) % 1;

      var rHead = lerp(baseR * 1.12, maxDist, Math.pow(cycle, 1.55));
      var baseLen = st.nearLayer ? 38 + 130 * cycle : 16 + 52 * cycle;
      var streakLen = baseLen * st.lenFactor;
      var rTail = Math.max(baseR * 0.95, rHead - streakLen);

      var alphaBase = st.nearLayer ? 0.44 : 0.24;
      var alpha = Math.sin(cycle * Math.PI) * alphaBase * env;
      if (alpha <= 0.005) continue;

      var rMid = lerp(rTail, rHead, 0.58);
      var x1 = cx + st.cosA * rTail;
      var y1 = cy + st.sinA * rTail;
      var xm = cx + st.cosA * rMid;
      var ym = cy + st.sinA * rMid;
      var x2 = cx + st.cosA * rHead;
      var y2 = cy + st.sinA * rHead;

      var midRgb = Themes.sampleStopsRGB(stops, st.colorU);
      var tipStreakRgb = lerpRgb(midRgb, coreRgb, 0.52);
      ctx.lineWidth = st.nearLayer ? 1.35 + cycle * 1.7 : 0.75 + cycle * 0.85;

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(xm, ym);
      ctx.strokeStyle = Themes.rgbToRgba(midRgb, alpha * 0.62);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(xm, ym);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = Themes.rgbToRgba(tipStreakRgb, alpha * 0.96);
      ctx.stroke();
    }

    ctx.restore();
  };

  SplashEngine.prototype._drawAntigravityShards = function (ctx, cx, cy, baseR, t, fxMeta) {
    var enter = easeOutCubic(clamp((t - 3.78) / 0.24, 0, 1));
    var exit = 1 - easeInOutCubic(clamp((t - 4.96) / 0.40, 0, 1));
    var env = enter * exit;
    if (env <= 0.01) return;

    var dtBase = t - 3.78;
    var cruise = this._cruiseExtra || 0;
    var maxDist = Math.hypot(this.width, this.height) * 0.62;
    var stops = fxMeta.stops;
    var coreRgb = fxMeta.coreRgb || [255, 255, 255];

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < 20; i++) {
      var sh = this._shards[i];
      var cycle = (sh.offset + (dtBase + cruise) * sh.speed * 0.78 + dtBase * dtBase * 0.35 + cruise * 0.48) % 1;
      var rPos = lerp(baseR * 1.35, maxDist, Math.pow(cycle, 1.45));
      var alpha = Math.sin(cycle * Math.PI) * 0.68 * env;
      if (alpha <= 0.01) continue;

      var sx = cx + sh.cosA * rPos;
      var sy = cy + sh.sinA * rPos;
      var shardR = (3.5 + 8.5 * cycle) * sh.sizeMul;
      var rgb = lerpRgb(Themes.sampleStopsRGB(stops, sh.colorU), coreRgb, 0.4);
      var rot = sh.angle + cycle * 1.6;
      var cosR = Math.cos(rot);
      var sinR = Math.sin(rot);
      var c = shardR * GOOGLE_GEMINI_CTRL_RATIO;

      ctx.fillStyle = Themes.rgbToRgba(rgb, alpha);
      ctx.beginPath();
      ctx.moveTo(sx + (-shardR) * sinR, sy - shardR * cosR);
      ctx.bezierCurveTo(
        sx + (-c) * sinR, sy - c * cosR,
        sx + c * cosR, sy + c * sinR,
        sx + shardR * cosR, sy + shardR * sinR
      );
      ctx.bezierCurveTo(
        sx + c * cosR, sy + c * sinR,
        sx - (-c) * sinR, sy + c * cosR,
        sx - shardR * sinR, sy + shardR * cosR
      );
      ctx.bezierCurveTo(
        sx - (-c) * sinR, sy + c * cosR,
        sx - c * cosR, sy - c * sinR,
        sx - shardR * cosR, sy - shardR * sinR
      );
      ctx.bezierCurveTo(
        sx - c * cosR, sy - c * sinR,
        sx + (-c) * sinR, sy - c * cosR,
        sx + (-shardR) * sinR, sy - shardR * cosR
      );
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  };

  SplashEngine.prototype._drawLivingBezelAura = function (ctx, w, h, t, env, fxMeta, edgeDepth) {
    if (env <= 0.005) return;
    var stops = fxMeta.stops;
    var coreRgb = fxMeta.coreRgb || [255, 255, 255];
    var phase = t * 0.45;
    var c1 = Themes.sampleStopsRGB(stops, phase);
    var c2 = Themes.sampleStopsRGB(stops, phase + 0.33);
    var c3 = Themes.sampleStopsRGB(stops, phase + 0.66);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    var edges = [
      { x0: 0, y0: 0, x1: 0, y1: edgeDepth, rx: 0, ry: 0, rw: w, rh: edgeDepth, rgb: c1 },
      { x0: 0, y0: h, x1: 0, y1: h - edgeDepth, rx: 0, ry: h - edgeDepth, rw: w, rh: edgeDepth, rgb: c2 },
      { x0: 0, y0: 0, x1: edgeDepth, y1: 0, rx: 0, ry: 0, rw: edgeDepth, rh: h, rgb: c3 },
      { x0: w, y0: 0, x1: w - edgeDepth, y1: 0, rx: w - edgeDepth, ry: 0, rw: edgeDepth, rh: h, rgb: c1 }
    ];
    for (var i = 0; i < edges.length; i++) {
      var ed = edges[i];
      var g = ctx.createLinearGradient(ed.x0, ed.y0, ed.x1, ed.y1);
      g.addColorStop(0, Themes.rgbToRgba(ed.rgb, 0.38 * env));
      g.addColorStop(0.35, Themes.rgbToRgba(ed.rgb, 0.14 * env));
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(ed.rx, ed.ry, ed.rw, ed.rh);
    }

    var borderGrad = ctx.createLinearGradient(
      w * (0.5 + 0.45 * Math.cos(phase * 2.2)),
      h * (0.5 + 0.45 * Math.sin(phase * 2.2)),
      w * (0.5 - 0.45 * Math.cos(phase * 2.2)),
      h * (0.5 - 0.45 * Math.sin(phase * 2.2))
    );
    borderGrad.addColorStop(0, Themes.rgbToRgba(c1, 0.85 * env));
    borderGrad.addColorStop(0.5, Themes.rgbToRgba(coreRgb, 0.92 * env));
    borderGrad.addColorStop(1, Themes.rgbToRgba(c2, 0.85 * env));

    ctx.strokeStyle = borderGrad;
    ctx.lineWidth = 2.4;
    ctx.strokeRect(1.5, 1.5, w - 3, h - 3);
    ctx.restore();
  };

  SplashEngine.prototype._drawLiquidAuraStage = function (ctx, cx, cy, baseR, t, starMeta, fxMeta) {
    var w = this.width;
    var h = this.height;
    var stops = fxMeta.stops;
    var coreRgb = fxMeta.coreRgb || [255, 255, 255];

    // 1. 蓄力段: 3 团公转融合的棱镜光晕球
    if (t >= 3.38 && t <= 4.10) {
      var orbEnter = easeOutCubic(clamp((t - 3.38) / 0.20, 0, 1));
      var orbExit = 1 - easeInOutCubic(clamp((t - 3.74) / 0.36, 0, 1));
      var orbEnv = orbEnter * orbExit;
      if (orbEnv > 0.01) {
        var orbitR = lerp(baseR * 1.42, baseR * 0.55, easeInOutCubic(clamp((t - 3.38) / 0.36, 0, 1)));
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (var o = 0; o < 3; o++) {
          var ang = t * 1.9 + o * ((Math.PI * 2) / 3);
          var ox = cx + Math.cos(ang) * orbitR;
          var oy = cy + Math.sin(ang) * orbitR;
          var rad = baseR * 1.45;
          var rgbO = Themes.sampleStopsRGB(stops, o * 0.33 + (t - 3.38) * 0.4);
          var og = ctx.createRadialGradient(ox, oy, 0, ox, oy, rad);
          og.addColorStop(0, Themes.rgbToRgba(lerpRgb(rgbO, coreRgb, 0.3), 0.30 * orbEnv));
          og.addColorStop(0.55, Themes.rgbToRgba(rgbO, 0.12 * orbEnv));
          og.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = og;
          ctx.beginPath();
          ctx.arc(ox, oy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // 2. 爆发与流动段: 活体边缘流光 + 5 层玻璃折射柔光星环 + 36 颗景深微尘
    if (t >= 3.74 && t <= 5.36) {
      var dt = t - 3.74;
      var cruise = this._cruiseExtra || 0;
      var enter = easeOutCubic(clamp(dt / 0.28, 0, 1));
      var exit = 1 - easeInOutCubic(clamp((t - 4.92) / 0.44, 0, 1));
      var env = enter * exit;
      if (env <= 0.005) return;

      this._drawLivingBezelAura(ctx, w, h, t + cruise, env * 0.85, fxMeta, Math.min(w, h) * 0.085);

      for (var rIdx = 0; rIdx < 5; rIdx++) {
        var rawAge = dt + cruise - rIdx * 0.16;
        if (rawAge <= 0) continue;
        var rAge = cruise > 0 ? rawAge % 1.15 : rawAge;
        var ru = clamp(rAge / 1.15, 0, 1);
        var radR = baseR * lerp(1.02, 5.2, easeOutCubic(ru));
        var rAlpha = Math.sin(ru * Math.PI) * 0.34 * exit;
        if (rAlpha <= 0.008) continue;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        traceSparkleClosedPath(ctx, cx, cy, radR);
        var rGrad = createSparkleOutlineGradient(ctx, fxMeta, cx, cy, radR, 1, t + cruise + rIdx * 0.3);
        ctx.strokeStyle = rGrad;
        ctx.globalAlpha = rAlpha * 0.45;
        ctx.lineWidth = lerp(18, 8, ru);
        ctx.stroke();

        ctx.strokeStyle = Themes.rgbToRgba(coreRgb, 1);
        ctx.globalAlpha = rAlpha * 0.85;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      }

      var dustDt = dt + cruise;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (var d = 0; d < 36; d++) {
        var sh = this._shards[d];
        var cycle = (sh.offset + dustDt * 0.36 * sh.speed) % 1;
        var dist = lerp(baseR * 0.9, Math.hypot(w, h) * 0.48, easeOutCubic(cycle));
        var px = cx + sh.cosA * dist + sh.driftX * dustDt * 26;
        var py = cy + sh.sinA * dist + sh.driftY * dustDt * 32;
        var pAlpha = Math.sin(cycle * Math.PI) * 0.45 * env;
        if (pAlpha <= 0.01) continue;
        var pRgb = lerpRgb(Themes.sampleStopsRGB(stops, sh.colorU + dustDt * 0.15), coreRgb, 0.45);
        var pr = (1.6 + sh.sizeMul * 2.4) * (0.6 + 0.6 * cycle);

        ctx.fillStyle = Themes.rgbToRgba(pRgb, pAlpha * 0.32);
        ctx.beginPath();
        ctx.arc(px, py, pr * 2.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = Themes.rgbToRgba(coreRgb, pAlpha * 0.88);
        ctx.beginPath();
        ctx.arc(px, py, pr * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  };

  SplashEngine.prototype._drawWindowRevealLayer = function (ctx, w, h, cx, cy, baseR, t, revealStyle) {
    var fxMeta = this.stageThemes.fx;
    var starMeta = this.stageThemes.star;
    var coreRgb = starMeta.coreRgb || [232, 240, 254];
    var primaryRgb = fxMeta.stops[0];

    if (revealStyle === 'supernova-bloom') {
      if (t < 4.74) return;
      var bloomEnv = t <= 5.06
        ? easeOutCubic(clamp((t - 4.74) / 0.32, 0, 1))
        : 1 - easeInOutCubic(clamp((t - 5.06) / 0.70, 0, 1));

      if (bloomEnv > 0.005) {
        var maxBloomR = Math.hypot(w, h) * 0.68;
        var bloomR = lerp(baseR * 1.1, maxBloomR, easeOutCubic(clamp((t - 4.74) / 0.45, 0, 1)));
        var centerTint = lerpRgb(primaryRgb, [255, 255, 255], 0.68);
        var bloomGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, bloomR);
        bloomGrad.addColorStop(0, Themes.rgbToRgba(centerTint, 0.62 * bloomEnv));
        bloomGrad.addColorStop(0.38, Themes.rgbToRgba(coreRgb, 0.44 * bloomEnv));
        bloomGrad.addColorStop(0.75, Themes.rgbToRgba(primaryRgb, 0.22 * bloomEnv));
        bloomGrad.addColorStop(1, 'rgba(11, 15, 27, 0)');

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = bloomGrad;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      if (t >= 4.96 && t <= 5.76) {
        var emberU = (t - 4.96) / 0.80;
        var emberEnv = Math.sin(emberU * Math.PI);
        if (emberEnv > 0.01) {
          var maxD = Math.hypot(w, h) * 0.65;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.lineCap = 'round';
          for (var e = 0; e < 18; e++) {
            var shE = this._warpStreaks[e * 2];
            var travel = Math.pow(clamp(emberU * (0.75 + shE.offset * 0.5), 0, 1), 1.3);
            var r2 = lerp(baseR * 1.8, maxD, travel);
            var r1 = Math.max(baseR * 1.2, r2 - (35 + 85 * travel) * shE.lenFactor);
            var rgbE = lerpRgb(Themes.sampleStopsRGB(fxMeta.stops, shE.colorU), coreRgb, 0.5);
            ctx.strokeStyle = Themes.rgbToRgba(rgbE, 0.42 * emberEnv * (1 - travel * 0.6));
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(cx + shE.cosA * r1, cy + shE.sinA * r1);
            ctx.lineTo(cx + shE.cosA * r2, cy + shE.sinA * r2);
            ctx.stroke();
          }
          ctx.restore();
        }
      }
      return;
    }

    if (revealStyle === 'bezel-wash') {
      if (t < 4.80) return;

      var eraseU = clamp((t - 4.82) / 0.50, 0, 1);
      if (eraseU > 0) {
        var diagHalf = Math.hypot(w, h) * 0.54;
        var featherBand = Math.max(190, Math.min(w, h) * 0.36);
        var innerR = lerp(0, diagHalf * 1.22, easeInOutCubic(eraseU));
        var outerR = innerR + featherBand;

        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        var eraseGrad = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
        eraseGrad.addColorStop(0, 'rgba(0,0,0,1)');
        eraseGrad.addColorStop(0.55, 'rgba(0,0,0,0.65)');
        eraseGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = eraseGrad;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      if (t >= 4.86 && t <= 5.78) {
        var bezelU = (t - 4.86) / 0.92;
        var bezelEnv = bezelU < 0.25
          ? easeOutCubic(bezelU / 0.25)
          : 1 - easeInOutCubic((bezelU - 0.25) / 0.75);
        this._drawLivingBezelAura(ctx, w, h, t * 1.2, bezelEnv, fxMeta, Math.min(w, h) * 0.095);
      }
    }
  };

  SplashEngine.prototype._drawSparkleFill = function (ctx, cx, cy, R, alpha, t, starMeta) {
    if (!this._sparkleSprite || R <= 0.5 || alpha <= 0.004) return;
    var corePulse = 0.94 + 0.06 * Math.sin(t * 5.0);
    var drawSize = R * 2.048;
    ctx.save();
    ctx.globalAlpha = clamp(alpha * corePulse, 0, 1);
    ctx.drawImage(this._sparkleSprite, cx - drawSize * 0.5, cy - drawSize * 0.5, drawSize, drawSize);
    ctx.restore();
  };

  SplashEngine.prototype._drawNeonSparkleOutline = function (
    ctx,
    cx,
    cy,
    R,
    alpha,
    lineWidth,
    blurRadius,
    t,
    meta
  ) {
    if (alpha <= 0.005) return;

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // 纯矢量 3 层柔光描边：兼顾立体霓虹外晕与零高斯模糊开销
    traceSparkleClosedPath(ctx, cx, cy, R);
    var grad = createSparkleOutlineGradient(ctx, meta, cx, cy, R, 1, t);
    ctx.strokeStyle = grad;

    ctx.globalAlpha = alpha * 0.15;
    ctx.lineWidth = lineWidth * 3.1 + blurRadius * 0.45;
    ctx.stroke();

    ctx.globalAlpha = alpha;
    ctx.lineWidth = lineWidth;
    ctx.stroke();

    if (alpha > 0.32) {
      ctx.globalAlpha = alpha * 0.54;
      ctx.strokeStyle = Themes.rgbToRgba(meta.coreRgb || [232, 240, 254], 1);
      ctx.lineWidth = Math.max(0.7, lineWidth * 0.35);
      ctx.stroke();
    }

    ctx.restore();
  };

  SplashEngine.FULL_DURATION = FULL_DURATION;
  SplashEngine.FAST_DURATION = FAST_DURATION;
  SplashEngine.TOTAL_DURATION = FULL_DURATION;
  ns.SplashEngine = SplashEngine;
})(window);
