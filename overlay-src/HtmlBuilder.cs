using System.Text.Json;

namespace AntigravitySplashOverlay;

internal static class HtmlBuilder
{
    private static string ReadAsset(string pluginRoot, string relativePath)
    {
        string primary = Path.Combine(pluginRoot, relativePath);
        if (File.Exists(primary))
        {
            return File.ReadAllText(primary);
        }

        throw new FileNotFoundException($"Missing animation asset: {primary}");
    }

    private static string ReadCleanConfigJson(string pluginRoot)
    {
        var clean = new Dictionary<string, object?>
        {
            ["nickname"] = "",
            ["starTheme"] = "antigravity-blue",
            ["textTheme"] = "follow",
            ["fxTheme"] = "follow",
            ["customColors"] = new Dictionary<string, string>
            {
                ["primary"] = "#38BDF8",
                ["secondary"] = "#6296EA",
                ["accent"] = "#FDE047"
            },
            ["pacingMode"] = "full",
            ["warpStyle"] = "hyper-burst",
            ["revealStyle"] = "supernova-bloom"
        };

        string cfgPath = Path.Combine(pluginRoot, "config.json");
        if (File.Exists(cfgPath))
        {
            try
            {
                using var doc = JsonDocument.Parse(File.ReadAllText(cfgPath));
                var root = doc.RootElement;
                if (root.TryGetProperty("nickname", out var nick) && nick.ValueKind == JsonValueKind.String)
                    clean["nickname"] = nick.GetString() ?? "";
                if (root.TryGetProperty("starTheme", out var st) && st.ValueKind == JsonValueKind.String)
                    clean["starTheme"] = st.GetString() ?? "antigravity-blue";
                if (root.TryGetProperty("textTheme", out var tt) && tt.ValueKind == JsonValueKind.String)
                    clean["textTheme"] = tt.GetString() ?? "follow";
                if (root.TryGetProperty("fxTheme", out var ft) && ft.ValueKind == JsonValueKind.String)
                    clean["fxTheme"] = ft.GetString() ?? "follow";
                if (root.TryGetProperty("pacingMode", out var pm) && pm.ValueKind == JsonValueKind.String)
                    clean["pacingMode"] = pm.GetString() ?? "full";
                if (root.TryGetProperty("warpStyle", out var ws) && ws.ValueKind == JsonValueKind.String)
                    clean["warpStyle"] = ws.GetString() ?? "hyper-burst";
                if (root.TryGetProperty("revealStyle", out var rs) && rs.ValueKind == JsonValueKind.String)
                    clean["revealStyle"] = rs.GetString() ?? "supernova-bloom";
                if (root.TryGetProperty("customColors", out var cc) && cc.ValueKind == JsonValueKind.Object)
                {
                    var customDict = new Dictionary<string, string>
                    {
                        ["primary"] = cc.TryGetProperty("primary", out var p) && p.ValueKind == JsonValueKind.String ? (p.GetString() ?? "#38BDF8") : "#38BDF8",
                        ["secondary"] = cc.TryGetProperty("secondary", out var s) && s.ValueKind == JsonValueKind.String ? (s.GetString() ?? "#6296EA") : "#6296EA",
                        ["accent"] = cc.TryGetProperty("accent", out var a) && a.ValueKind == JsonValueKind.String ? (a.GetString() ?? "#FDE047") : "#FDE047"
                    };
                    clean["customColors"] = customDict;
                }
            }
            catch
            {
                // 回退默认配置
            }
        }

        return JsonSerializer.Serialize(clean).Replace("</script", "<\\/script", StringComparison.OrdinalIgnoreCase);
    }

    public static string Build(string pluginRoot, bool waitForReady = false)
    {
        string themesJs = ReadAsset(pluginRoot, Path.Combine("launcher", "themes.js"))
            .Replace("</script", "<\\/script", StringComparison.OrdinalIgnoreCase);
        string cursiveJs = ReadAsset(pluginRoot, Path.Combine("launcher", "cursivePath.js"))
            .Replace("</script", "<\\/script", StringComparison.OrdinalIgnoreCase);
        string splashJs = ReadAsset(pluginRoot, Path.Combine("launcher", "splashAnimation.js"))
            .Replace("</script", "<\\/script", StringComparison.OrdinalIgnoreCase);
        string configJson = ReadCleanConfigJson(pluginRoot);
        string waitFlag = waitForReady ? "true" : "false";

        return $@"<!DOCTYPE html>
<html lang=""zh-CN"">
<head>
<meta charset=""UTF-8"" />
<meta name=""viewport"" content=""width=device-width, initial-scale=1.0"" />
<title>Antigravity SAO Welcome Splash Overlay</title>
<style>
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  html, body {{
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: transparent;
    user-select: none;
    font-family: ""Segoe UI"", ""PingFang SC"", ""Microsoft YaHei"", sans-serif;
  }}
  .stage {{
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: transparent;
    cursor: pointer;
  }}
  #splash-canvas {{
    width: 100%;
    height: 100%;
    display: block;
    background: transparent;
    opacity: 0;
  }}
  .skip-hint {{
    position: absolute;
    bottom: 18px;
    left: 50%;
    transform: translateX(-50%);
    padding: 5px 13px;
    border-radius: 999px;
    font-size: 11.5px;
    color: rgba(226, 232, 240, 0.72);
    background: rgba(11, 15, 27, 0.56);
    border: 1px solid rgba(255, 255, 255, 0.12);
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.2s ease;
  }}
</style>
</head>
<body>
<div id=""stage"" class=""stage"">
  <canvas id=""splash-canvas""></canvas>
  <div id=""skip-hint"" class=""skip-hint"">单击画面或按 Space / Esc 跳过</div>
</div>

<script>{themesJs}</script>
<script>{cursiveJs}</script>
<script>{splashJs}</script>
<script>
(function () {{
  'use strict';

  function notifyHost(msg) {{
    try {{
      if (window.chrome && window.chrome.webview && typeof window.chrome.webview.postMessage === 'function') {{
        window.chrome.webview.postMessage(String(msg));
      }}
    }} catch (e) {{
      // 忽略宿主消息异常
    }}
  }}

  var ns = window.AntigravitySplash;
  if (!ns || !ns.Themes || !ns.SplashEngine) {{
    notifyHost('SPLASH_DONE');
    return;
  }}

  var Themes = ns.Themes;
  var cfg = Themes.resolveConfig({configJson});
  var params = new URLSearchParams(window.location.search);
  var seekParam = params.get('t');
  var seekTime = seekParam !== null && seekParam !== '' ? parseFloat(seekParam) : NaN;
  if (params.has('nickname')) cfg.nickname = params.get('nickname') || '';
  if (params.has('theme')) cfg.starTheme = params.get('theme') || cfg.starTheme;
  if (params.has('pacing')) cfg.pacingMode = params.get('pacing') || cfg.pacingMode;
  if (params.has('warp')) cfg.warpStyle = params.get('warp') || cfg.warpStyle;
  if (params.has('reveal')) cfg.revealStyle = params.get('reveal') || cfg.revealStyle;
  cfg = Themes.resolveConfig(cfg);

  var canvas = document.getElementById('splash-canvas');
  var stage = document.getElementById('stage');
  var skipHint = document.getElementById('skip-hint');
  var readySent = false;
  var isSkipping = false;
  var lastOpacity = 1.0;
  var lastReveal = 0.0;

  function markReady() {{
    if (!readySent) {{
      readySent = true;
      notifyHost('SPLASH_READY');
    }}
  }}

  var engine = new ns.SplashEngine(canvas, {{
    config: cfg,
    forcePacing: params.get('pacing') || null,
    ignoreReducedMotion: !isNaN(seekTime),
    waitForReady: {waitFlag},
    maxHoldSeconds: 8.0,
    onRevealProgress: function (reveal) {{
      if (skipHint && reveal > 0.08) {{
        skipHint.style.opacity = String(Math.max(0, 1 - reveal * 2.4).toFixed(3));
      }}
      if (!isSkipping && cfg.revealStyle !== 'classic-fade') {{
        if (reveal === 0 || reveal === 1 || Math.abs(reveal - lastReveal) >= 0.012) {{
          lastReveal = reveal;
          notifyHost('REVEAL:' + reveal.toFixed(4));
        }}
      }} else {{
        var op = Math.max(0, Math.min(1, 1 - reveal));
        if (op === 0 || op === 1 || Math.abs(op - lastOpacity) >= 0.012) {{
          lastOpacity = op;
          notifyHost('OPACITY:' + op.toFixed(4));
        }}
      }}
    }},
    onComplete: function () {{
      notifyHost('OPACITY:0.0000');
      notifyHost('SPLASH_DONE');
    }}
  }});

  function triggerSkip() {{
    isSkipping = true;
    if (skipHint) skipHint.style.opacity = '0';
    engine.skip();
  }}

  stage.addEventListener('click', triggerSkip);
  window.addEventListener('keydown', function (e) {{
    if (e.key === ' ' || e.key === 'Escape') {{
      e.preventDefault();
      triggerSkip();
    }}
  }});

  window.__SPLASH_NOTIFY_APP_READY__ = function () {{
    engine.notifyAppReady();
  }};

  var resizeTimer = null;
  function handleResize() {{
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {{
      var w = stage.clientWidth || 0;
      var h = stage.clientHeight || 0;
      if (Math.abs(w - engine.width) >= 4 || Math.abs(h - engine.height) >= 4) {{
        engine.resize();
      }}
    }}, 64);
  }}
  window.addEventListener('resize', handleResize);
  if (typeof ResizeObserver !== 'undefined') {{
    new ResizeObserver(handleResize).observe(stage);
  }}

  if (!isNaN(seekTime)) {{
    canvas.style.opacity = '1';
    if (skipHint) skipHint.style.opacity = '0';
    engine.seek(seekTime);
    markReady();
  }} else {{
    engine.warmup();
    engine.renderAt(0);
    requestAnimationFrame(function () {{
      requestAnimationFrame(function () {{
        canvas.style.opacity = '1';
        if (skipHint) skipHint.style.opacity = '1';
        markReady();
        engine.start();
      }});
    }});
  }}
}})();
</script>
</body>
</html>";
    }
}
