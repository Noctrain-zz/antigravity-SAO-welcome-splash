using System.Globalization;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace AntigravitySplashOverlay;

internal sealed class OverlayForm : Form
{
    private readonly string _pluginRoot;
    private readonly IntPtr _preferredHwnd;
    private readonly WebView2 _webView;
    private readonly System.Windows.Forms.Timer _syncTimer;
    private readonly System.Windows.Forms.Timer _hardTimeoutTimer;

    private IntPtr _targetHwnd;
    private Win32.RECT _lastBounds;
    private bool _lastZoomed;
    private bool _hasTarget;
    private bool _clickThrough;
    private bool _perPixelAlphaReady;
    private bool _closing;

    public OverlayForm(string pluginRoot, IntPtr preferredHwnd)
    {
        _pluginRoot = pluginRoot;
        _preferredHwnd = preferredHwnd;

        FormBorderStyle = FormBorderStyle.None;
        ShowInTaskbar = false;
        TopMost = false;
        StartPosition = FormStartPosition.Manual;
        BackColor = Color.Black;
        KeyPreview = true;
        _clickThrough = true;

        _webView = new WebView2
        {
            Dock = DockStyle.Fill,
            DefaultBackgroundColor = Color.Transparent
        };
        Controls.Add(_webView);

        _syncTimer = new System.Windows.Forms.Timer { Interval = 80 };
        _syncTimer.Tick += SyncTimer_Tick;

        _hardTimeoutTimer = new System.Windows.Forms.Timer { Interval = 12000 };
        _hardTimeoutTimer.Tick += (_, _) => SafeClose();

        Shown += OverlayForm_Shown;
        FormClosed += OverlayForm_FormClosed;
        KeyDown += (_, e) =>
        {
            if (e.KeyCode == Keys.Escape)
            {
                SafeClose();
            }
        };
    }

    protected override CreateParams CreateParams
    {
        get
        {
            var cp = base.CreateParams;
            cp.ExStyle |= Win32.WS_EX_TOOLWINDOW | Win32.WS_EX_NOACTIVATE | Win32.WS_EX_TRANSPARENT;
            return cp;
        }
    }

    protected override bool ShowWithoutActivation => true;

    protected override void OnHandleCreated(EventArgs e)
    {
        base.OnHandleCreated(e);
        _perPixelAlphaReady = Win32.EnablePerPixelTransparency(Handle);
        if (!_perPixelAlphaReady)
        {
            Opacity = 0.0;
        }
    }

    private async void OverlayForm_Shown(object? sender, EventArgs e)
    {
        LocateAndAlignTarget(initial: true);
        _syncTimer.Start();
        _hardTimeoutTimer.Start();

        try
        {
            Environment.SetEnvironmentVariable("WEBVIEW2_DEFAULT_BACKGROUND_COLOR", "00000000");

            string userDataDir = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "AntigravityWelcomeSplash",
                "WebView2Cache"
            );
            Directory.CreateDirectory(userDataDir);

            var env = await CoreWebView2Environment.CreateAsync(null, userDataDir);
            await _webView.EnsureCoreWebView2Async(env);

            if (_closing || IsDisposed) return;

            try
            {
                _webView.DefaultBackgroundColor = Color.Transparent;
            }
            catch
            {
                // 忽略部分旧版运行时异常
            }

            var settings = _webView.CoreWebView2.Settings;
            settings.AreDefaultContextMenusEnabled = false;
            settings.AreDevToolsEnabled = false;
            settings.IsStatusBarEnabled = false;
            settings.IsZoomControlEnabled = false;

            _webView.CoreWebView2.WebMessageReceived += CoreWebView2_WebMessageReceived;
            string html = HtmlBuilder.Build(_pluginRoot);
            _webView.NavigateToString(html);
        }
        catch
        {
            SafeClose();
        }
    }

    private void LocateAndAlignTarget(bool initial)
    {
        var target = Win32.FindBestAntigravityWindow(_preferredHwnd);
        if (target != null)
        {
            _targetHwnd = target.Hwnd;
            _hasTarget = true;
            ApplyPhysicalBounds(target.Bounds, Win32.IsZoomed(_targetHwnd));
            return;
        }

        if (initial)
        {
            _hasTarget = false;
            var area = Screen.PrimaryScreen?.WorkingArea ?? new Rectangle(0, 0, 1280, 800);
            int w = Math.Min(1040, Math.Max(640, (int)(area.Width * 0.72)));
            int h = Math.Min(680, Math.Max(420, (int)(area.Height * 0.72)));
            int x = area.Left + (area.Width - w) / 2;
            int y = area.Top + (area.Height - h) / 2;
            var fallbackRect = new Win32.RECT { Left = x, Top = y, Right = x + w, Bottom = y + h };
            ApplyPhysicalBounds(fallbackRect, zoomed: false);
        }
    }

    private void ApplyPhysicalBounds(Win32.RECT bounds, bool zoomed)
    {
        if (bounds.Width <= 0 || bounds.Height <= 0) return;
        bool sameBounds =
            bounds.Left == _lastBounds.Left &&
            bounds.Top == _lastBounds.Top &&
            bounds.Right == _lastBounds.Right &&
            bounds.Bottom == _lastBounds.Bottom;

        var (needsZOrder, insertAfter) = Win32.ResolveOverlayZOrder(Handle, _hasTarget ? _targetHwnd : IntPtr.Zero);

        if (!sameBounds || needsZOrder)
        {
            uint flags = Win32.SWP_NOACTIVATE | Win32.SWP_SHOWWINDOW | Win32.SWP_NOOWNERZORDER;
            if (sameBounds)
            {
                flags |= Win32.SWP_NOMOVE | Win32.SWP_NOSIZE;
            }
            if (!needsZOrder)
            {
                flags |= Win32.SWP_NOZORDER;
            }

            _lastBounds = bounds;
            Win32.SetWindowPos(
                Handle,
                needsZOrder ? insertAfter : IntPtr.Zero,
                bounds.Left,
                bounds.Top,
                bounds.Width,
                bounds.Height,
                flags
            );
        }

        if (zoomed != _lastZoomed || !sameBounds)
        {
            _lastZoomed = zoomed;
            Win32.SetCornerPreference(Handle, zoomed ? Win32.DWMWCP_DONOTROUND : Win32.DWMWCP_ROUND);
        }
    }

    private void SyncTimer_Tick(object? sender, EventArgs e)
    {
        if (_closing || IsDisposed || !_hasTarget) return;

        if (!Win32.IsWindow(_targetHwnd) || !Win32.IsWindowVisible(_targetHwnd) || Win32.IsIconic(_targetHwnd))
        {
            SafeClose();
            return;
        }

        if (Win32.TryGetExtendedBounds(_targetHwnd, out var rect))
        {
            ApplyPhysicalBounds(rect, Win32.IsZoomed(_targetHwnd));
        }
    }

    private void CoreWebView2_WebMessageReceived(object? sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        if (_closing || IsDisposed) return;

        string msg;
        try
        {
            msg = e.TryGetWebMessageAsString();
        }
        catch
        {
            return;
        }

        if (msg == "SPLASH_READY")
        {
            if (!_perPixelAlphaReady)
            {
                Opacity = 1.0;
            }
            if (_clickThrough)
            {
                _clickThrough = false;
                Win32.SetClickThrough(Handle, false);
            }
            return;
        }

        if (msg == "SPLASH_DONE")
        {
            if (!_perPixelAlphaReady)
            {
                Opacity = 0.0;
            }
            SafeClose();
            return;
        }

        if (msg.StartsWith("REVEAL:", StringComparison.Ordinal))
        {
            if (double.TryParse(msg.AsSpan(7), NumberStyles.Float, CultureInfo.InvariantCulture, out double progress))
            {
                progress = Math.Clamp(progress, 0.0, 1.0);
                if (_perPixelAlphaReady)
                {
                    bool wantClickThrough = progress >= 0.25;
                    if (wantClickThrough != _clickThrough)
                    {
                        _clickThrough = wantClickThrough;
                        Win32.SetClickThrough(Handle, _clickThrough);
                    }
                }
                else
                {
                    double opFallback = Math.Clamp(1.0 - progress, 0.0, 1.0);
                    Opacity = opFallback;
                    bool wantClickThrough = opFallback < 0.55;
                    if (wantClickThrough != _clickThrough)
                    {
                        _clickThrough = wantClickThrough;
                        Win32.SetClickThrough(Handle, _clickThrough);
                    }
                }
            }
            return;
        }

        if (msg.StartsWith("OPACITY:", StringComparison.Ordinal))
        {
            if (double.TryParse(msg.AsSpan(8), NumberStyles.Float, CultureInfo.InvariantCulture, out double op))
            {
                op = Math.Clamp(op, 0.0, 1.0);
                if (!_perPixelAlphaReady)
                {
                    Opacity = op;
                }
                bool wantClickThrough = op < 0.55;
                if (wantClickThrough != _clickThrough)
                {
                    _clickThrough = wantClickThrough;
                    Win32.SetClickThrough(Handle, _clickThrough);
                }
            }
        }
    }

    private void SafeClose()
    {
        if (_closing) return;
        _closing = true;
        _syncTimer.Stop();
        _hardTimeoutTimer.Stop();
        if (!IsDisposed)
        {
            Close();
        }
    }

    private void OverlayForm_FormClosed(object? sender, FormClosedEventArgs e)
    {
        _syncTimer.Dispose();
        _hardTimeoutTimer.Dispose();
        _webView.Dispose();
    }
}
