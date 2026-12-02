/**
 * themes.js
 * Google 官方 Gemini 星光主题色系统与自定义色板引擎。
 * 包含 4 套官方预设 + 1 套自定义色板（移除初代蓝紫，默认 Antigravity 星光蓝）。
 */
(function (global) {
  'use strict';

  var ns = (global.AntigravitySplash = global.AntigravitySplash || {});

  var DEFAULT_CUSTOM_COLORS = {
    primary: '#38BDF8',
    secondary: '#6296EA',
    accent: '#FDE047'
  };

  var BLUE_GOLD_STOPS = [
    [56, 189, 248],  // #38BDF8
    [96, 165, 250],  // #60A5FA
    [125, 211, 252], // #7DD3FC
    [224, 242, 254], // #E0F2FE
    [253, 224, 71],  // #FDE047
    [251, 191, 36],  // #FBBF24
    [125, 211, 252], // #7DD3FC
    [56, 189, 248]
  ];

  var PRESETS = [
    {
      id: 'antigravity-blue',
      name: 'Antigravity 星光蓝',
      badge: '默认 · 客户端同款',
      description: 'Antigravity 与 Google AI Studio 经典纯蓝星光',
      swatches: ['#8AB4F8', '#6296EA', '#4285F4', '#1A73E8'],
      stops: [
        [138, 180, 248],
        [98, 150, 234],
        [66, 133, 244],
        [26, 115, 232],
        [98, 150, 234],
        [138, 180, 248]
      ],
      glowRgb: [98, 150, 234],
      coreRgb: [232, 240, 254],
      isFourColor: false
    },
    {
      id: 'gemini-four-color',
      name: 'Gemini 四色官方',
      badge: '2025–2026 现行',
      description: 'Google 蓝·红·黄·绿四角融光渐变标准版',
      swatches: ['#4285F4', '#34A853', '#FBBC04', '#EA4335'],
      stops: [
        [66, 133, 244],  // 蓝
        [52, 168, 83],   // 绿
        [251, 188, 4],   // 黄
        [234, 67, 53],   // 红
        [251, 188, 4],   // 黄
        [52, 168, 83],   // 绿
        [66, 133, 244]   // 蓝
      ],
      quadrantColors: {
        top: [66, 133, 244],    // #4285F4
        right: [52, 168, 83],   // #34A853
        bottom: [251, 188, 4],  // #FBBC04
        left: [234, 67, 53]     // #EA4335
      },
      glowRgb: [66, 133, 244],
      coreRgb: [255, 253, 245],
      isFourColor: true
    },
    {
      id: 'gemini-advanced',
      name: 'Gemini Advanced 绯红',
      badge: '高阶典藏',
      description: 'Google 蓝紫向珊瑚绯红过渡的经典高阶色调',
      swatches: ['#4285F4', '#9B72CB', '#D96570', '#EE5257'],
      stops: [
        [66, 133, 244],
        [155, 114, 203],
        [217, 101, 112],
        [238, 82, 87],
        [155, 114, 203],
        [66, 133, 244]
      ],
      glowRgb: [217, 101, 112],
      coreRgb: [253, 238, 242],
      isFourColor: false
    },
    {
      id: 'monochrome-frost',
      name: '极简星银',
      badge: '极客纯净',
      description: '高对比度星白银灰渐变，纯粹极简暗色美学',
      swatches: ['#FFFFFF', '#E2E8F0', '#94A3B8', '#CBD5E1'],
      stops: [
        [255, 255, 255],
        [226, 232, 240],
        [148, 163, 184],
        [226, 232, 240],
        [255, 255, 255]
      ],
      glowRgb: [203, 213, 225],
      coreRgb: [255, 255, 255],
      isFourColor: false
    },
    {
      id: 'custom',
      name: '自定义色板',
      badge: '自由调色',
      description: '自选主色、过渡色与强调色实时生成流光渐变',
      swatches: ['#38BDF8', '#6296EA', '#FDE047', '#38BDF8'],
      stops: null,
      glowRgb: null,
      coreRgb: [248, 250, 252],
      isFourColor: false
    }
  ];

  var PRESET_MAP = {};
  for (var i = 0; i < PRESETS.length; i++) {
    PRESET_MAP[PRESETS[i].id] = PRESETS[i];
  }

  function hexToRgb(hex) {
    var clean = String(hex || '').replace('#', '').trim();
    if (clean.length === 3) {
      clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
    }
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
      return [98, 150, 234];
    }
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16)
    ];
  }

  function rgbToRgba(rgb, alpha) {
    var a = Math.max(0, Math.min(1, alpha));
    return 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + a.toFixed(4) + ')';
  }

  function buildCustomStops(customColors) {
    var c = Object.assign({}, DEFAULT_CUSTOM_COLORS, customColors || {});
    var r1 = hexToRgb(c.primary);
    var r2 = hexToRgb(c.secondary);
    var r3 = hexToRgb(c.accent);
    return [r1, r2, r3, r2, r1];
  }

  function getThemeMeta(themeId, customColors) {
    if (themeId === 'blue-gold') {
      return {
        id: 'blue-gold',
        name: '蓝金星光流光',
        stops: BLUE_GOLD_STOPS,
        swatches: ['#38BDF8', '#7DD3FC', '#FDE047', '#FBBF24'],
        glowRgb: [125, 211, 252],
        coreRgb: [255, 253, 240],
        isFourColor: false
      };
    }
    var base = PRESET_MAP[themeId] || PRESET_MAP['antigravity-blue'];
    if (base.id === 'custom') {
      var stops = buildCustomStops(customColors);
      var leadRgb = stops[0];
      var customCore = [
        Math.round(leadRgb[0] + (255 - leadRgb[0]) * 0.72),
        Math.round(leadRgb[1] + (255 - leadRgb[1]) * 0.72),
        Math.round(leadRgb[2] + (255 - leadRgb[2]) * 0.72)
      ];
      return {
        id: 'custom',
        name: base.name,
        stops: stops,
        swatches: [
          (customColors && customColors.primary) || DEFAULT_CUSTOM_COLORS.primary,
          (customColors && customColors.secondary) || DEFAULT_CUSTOM_COLORS.secondary,
          (customColors && customColors.accent) || DEFAULT_CUSTOM_COLORS.accent
        ],
        glowRgb: stops[1],
        coreRgb: customCore,
        isFourColor: false
      };
    }
    return base;
  }

  function sampleStopsRGB(stops, u) {
    if (!stops || stops.length === 0) return [98, 150, 234];
    if (stops.length === 1) return stops[0];
    var wrapped = ((u % 1) + 1) % 1;
    var scaled = wrapped * (stops.length - 1);
    var idx = Math.floor(scaled);
    var frac = scaled - idx;
    var c1 = stops[idx];
    var c2 = stops[Math.min(idx + 1, stops.length - 1)];
    return [
      Math.round(c1[0] + (c2[0] - c1[0]) * frac),
      Math.round(c1[1] + (c2[1] - c1[1]) * frac),
      Math.round(c1[2] + (c2[2] - c1[2]) * frac)
    ];
  }

  function sampleStops(stops, u, alpha) {
    return rgbToRgba(sampleStopsRGB(stops, u), alpha);
  }

  var WARP_STYLES = [
    {
      id: 'hyper-burst',
      name: '星爆跃迁',
      desc: '奇点压缩坍缩、精密锁焦环、变形炫光与 8 层正置棱光高速穿梭（默认）'
    },
    {
      id: 'liquid-aura',
      name: '液态流光',
      desc: '有机弹性呼吸、玻璃折射柔光星环与四边活体流光'
    }
  ];

  var REVEAL_STYLES = [
    {
      id: 'supernova-bloom',
      name: '超新星光幕',
      desc: '主题光辉峰值掩护暗夜退场，余烬流光飘散显露界面（默认）'
    },
    {
      id: 'bezel-wash',
      name: '聚光显露',
      desc: '中心径向羽化散开，光能聚敛至四边棱镜光带后收隐'
    },
    {
      id: 'classic-fade',
      name: '柔光淡出',
      desc: '全画布简洁平稳的柔和透明度淡出'
    }
  ];

  function getDefaultConfig() {
    return {
      nickname: '',
      starTheme: 'antigravity-blue',
      textTheme: 'follow',
      fxTheme: 'follow',
      customColors: Object.assign({}, DEFAULT_CUSTOM_COLORS),
      pacingMode: 'full',
      warpStyle: 'hyper-burst',
      revealStyle: 'supernova-bloom',
      launchMode: 'zero-daemon'
    };
  }

  function resolveConfig(partial) {
    var def = getDefaultConfig();
    var merged = Object.assign({}, def, partial || {});
    merged.customColors = Object.assign({}, def.customColors, (partial && partial.customColors) || {});
    if (typeof merged.nickname !== 'string') merged.nickname = '';
    merged.nickname = merged.nickname.trim().slice(0, 24);
    if (!PRESET_MAP[merged.starTheme]) merged.starTheme = 'antigravity-blue';
    if (merged.textTheme !== 'follow' && merged.textTheme !== 'blue-gold' && !PRESET_MAP[merged.textTheme]) {
      merged.textTheme = 'follow';
    }
    if (merged.fxTheme !== 'follow' && !PRESET_MAP[merged.fxTheme]) {
      merged.fxTheme = 'follow';
    }
    if (['full', 'fast', 'smart'].indexOf(merged.pacingMode) === -1) {
      merged.pacingMode = 'full';
    }
    if (['hyper-burst', 'liquid-aura'].indexOf(merged.warpStyle) === -1) {
      merged.warpStyle = 'hyper-burst';
    }
    if (['supernova-bloom', 'bezel-wash', 'classic-fade'].indexOf(merged.revealStyle) === -1) {
      merged.revealStyle = 'supernova-bloom';
    }
    if (['zero-daemon', 'watcher'].indexOf(merged.launchMode) === -1) {
      merged.launchMode = 'zero-daemon';
    }
    return merged;
  }

  function resolveStageThemes(cfg) {
    var c = resolveConfig(cfg);
    var starMeta = getThemeMeta(c.starTheme, c.customColors);
    var textId = c.textTheme === 'follow' ? c.starTheme : c.textTheme;
    var fxId = c.fxTheme === 'follow' ? c.starTheme : c.fxTheme;
    return {
      star: starMeta,
      text: getThemeMeta(textId, c.customColors),
      fx: getThemeMeta(fxId, c.customColors)
    };
  }

  ns.Themes = {
    PRESETS: PRESETS,
    WARP_STYLES: WARP_STYLES,
    REVEAL_STYLES: REVEAL_STYLES,
    BLUE_GOLD_STOPS: BLUE_GOLD_STOPS,
    DEFAULT_CUSTOM_COLORS: DEFAULT_CUSTOM_COLORS,
    getDefaultConfig: getDefaultConfig,
    resolveConfig: resolveConfig,
    getThemeMeta: getThemeMeta,
    resolveStageThemes: resolveStageThemes,
    sampleStops: sampleStops,
    sampleStopsRGB: sampleStopsRGB,
    hexToRgb: hexToRgb,
    rgbToRgba: rgbToRgba
  };
})(window);
