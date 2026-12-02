using System.Diagnostics;
using System.Drawing.Drawing2D;
using System.Runtime.InteropServices;

namespace AntigravitySplashOverlay;

internal sealed class TrayWatcherContext : ApplicationContext
{
    private readonly string _pluginRoot;
    private readonly EventWaitHandle _stopEvent;
    private readonly string _selfExe;
    private readonly HashSet<IntPtr> _seenHwnds;
    private readonly System.Windows.Forms.Timer _pollTimer;
    private readonly System.Windows.Forms.Timer _trimTimer;
    private readonly NotifyIcon _trayIcon;
    private readonly Icon? _customIcon;
    private readonly IntPtr _customIconHandle;
    private readonly Win32.WinEventDelegate _winEventProc;
    private readonly IntPtr _showHook;
    private readonly IntPtr _fgHook;

    private DateTime _lastTriggerUtc = DateTime.MinValue;
    private bool _exiting;

    [DllImport("user32.dll")]
    private static extern bool DestroyIcon(IntPtr hIcon);

    public TrayWatcherContext(string pluginRoot, EventWaitHandle stopEvent)
    {
        _pluginRoot = pluginRoot;
        _stopEvent = stopEvent;
        _selfExe = Environment.ProcessPath ?? Path.Combine(AppContext.BaseDirectory, "AntigravitySplashOverlay.exe");
        _seenHwnds = new HashSet<IntPtr>(Win32.FindAntigravityWindows().Select(w => w.Hwnd));

        (_customIcon, _customIconHandle) = CreateSparkleTrayIcon();

        var menu = new ContextMenuStrip();
        var playNowItem = new ToolStripMenuItem("立即在 Antigravity 上方播放");
        playNowItem.Click += (_, _) => TriggerPlay(IntPtr.Zero);

        var statusItem = new ToolStripMenuItem("状态：已开启冷启动自动遮罩") { Enabled = false };
        var exitItem = new ToolStripMenuItem("退出后台监听");
        exitItem.Click += (_, _) => Shutdown();

        menu.Items.Add(playNowItem);
        menu.Items.Add(statusItem);
        menu.Items.Add(new ToolStripSeparator());
        menu.Items.Add(exitItem);

        _trayIcon = new NotifyIcon
        {
            Icon = _customIcon ?? SystemIcons.Application,
            Text = "Antigravity Welcome Splash（冷启动监听运行中）",
            ContextMenuStrip = menu,
            Visible = true
        };
        _trayIcon.DoubleClick += (_, _) => TriggerPlay(IntPtr.Zero);

        // 事件驱动监听窗口显示与前景切换，平时近乎零 CPU 开销
        _winEventProc = OnWinEvent;
        _showHook = Win32.SetWinEventHook(
            Win32.EVENT_OBJECT_SHOW,
            Win32.EVENT_OBJECT_SHOW,
            IntPtr.Zero,
            _winEventProc,
            0,
            0,
            Win32.WINEVENT_OUTOFCONTEXT
        );
        _fgHook = Win32.SetWinEventHook(
            Win32.EVENT_SYSTEM_FOREGROUND,
            Win32.EVENT_SYSTEM_FOREGROUND,
            IntPtr.Zero,
            _winEventProc,
            0,
            0,
            Win32.WINEVENT_OUTOFCONTEXT
        );

        // 500ms 低频定时器仅用于停止信号检测、清理已关闭句柄和兜底巡检
        _pollTimer = new System.Windows.Forms.Timer { Interval = 500 };
        _pollTimer.Tick += PollTimer_Tick;
        _pollTimer.Start();

        // 启动 2 秒后执行首次工作集内存修剪，随后每 60 秒修剪一次
        _trimTimer = new System.Windows.Forms.Timer { Interval = 2000 };
        _trimTimer.Tick += (_, _) =>
        {
            _trimTimer.Interval = 60000;
            GC.Collect(2, GCCollectionMode.Optimized, false);
            Win32.TrimWorkingSet();
        };
        _trimTimer.Start();

        Logger.Info($"TrayWatcher started (event-hook mode). Initial visible Antigravity windows: {_seenHwnds.Count}");
    }

    private void OnWinEvent(IntPtr hWinEventHook, uint eventType, IntPtr hwnd, int idObject, int idChild, uint dwEventThread, uint dwmsEventTime)
    {
        if (_exiting || hwnd == IntPtr.Zero || idObject != Win32.OBJID_WINDOW || idChild != 0) return;
        if (_seenHwnds.Contains(hwnd)) return;

        Win32.GetWindowThreadProcessId(hwnd, out uint pid);
        if (!Win32.IsAntigravityProcess(pid)) return;
        if (!Win32.IsMainChromeWidgetClass(hwnd)) return;

        CheckForNewWindow();
    }

    private void PollTimer_Tick(object? sender, EventArgs e)
    {
        if (_exiting) return;

        if (_stopEvent.WaitOne(0))
        {
            Logger.Info("Stop event signaled; exiting TrayWatcher.");
            Shutdown();
            return;
        }

        CheckForNewWindow();
    }

    private void CheckForNewWindow()
    {
        if (_exiting) return;

        var current = Win32.FindAntigravityWindows();
        var activeSet = new HashSet<IntPtr>(current.Select(w => w.Hwnd));
        _seenHwnds.RemoveWhere(h => !activeSet.Contains(h));

        var newMain = current
            .Where(w => !_seenHwnds.Contains(w.Hwnd))
            .OrderByDescending(w => w.IsChromeWidget ? 1 : 0)
            .ThenByDescending(w => w.Area)
            .FirstOrDefault();

        if (newMain != null)
        {
            foreach (var w in current) _seenHwnds.Add(w.Hwnd);

            if ((DateTime.UtcNow - _lastTriggerUtc).TotalSeconds >= 4.0)
            {
                _lastTriggerUtc = DateTime.UtcNow;
                Logger.Info($"Detected new Antigravity window HWND=0x{newMain.Hwnd.ToInt64():X} Class={newMain.ClassName} Title=\"{newMain.Title}\" ({newMain.Bounds.Width}x{newMain.Bounds.Height}); triggering overlay.");
                TriggerPlay(newMain.Hwnd);
            }
        }
    }

    private void TriggerPlay(IntPtr targetHwnd)
    {
        try
        {
            string hwndArg = targetHwnd != IntPtr.Zero ? $"--hwnd {targetHwnd.ToInt64()} " : string.Empty;
            string cleanRoot = _pluginRoot.TrimEnd('\\', '/');
            Process.Start(new ProcessStartInfo
            {
                FileName = _selfExe,
                Arguments = $"--play-now {hwndArg}--plugin-root \"{cleanRoot}\"",
                UseShellExecute = false,
                CreateNoWindow = true
            });
        }
        catch (Exception ex)
        {
            Logger.Info($"TriggerPlay error: {ex.Message}");
        }
    }

    private void Shutdown()
    {
        if (_exiting) return;
        _exiting = true;

        if (_showHook != IntPtr.Zero) Win32.UnhookWinEvent(_showHook);
        if (_fgHook != IntPtr.Zero) Win32.UnhookWinEvent(_fgHook);

        _pollTimer.Stop();
        _pollTimer.Dispose();
        _trimTimer.Stop();
        _trimTimer.Dispose();
        _trayIcon.Visible = false;
        _trayIcon.Dispose();
        _customIcon?.Dispose();
        if (_customIconHandle != IntPtr.Zero)
        {
            DestroyIcon(_customIconHandle);
        }
        ExitThread();
    }

    private static (Icon? icon, IntPtr handle) CreateSparkleTrayIcon()
    {
        try
        {
            using var bmp = new Bitmap(32, 32);
            using (var g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                g.Clear(Color.Transparent);

                const float s = 32f / 24f;
                const float c = 6.627f;
                using var path = new GraphicsPath();
                path.AddBezier(12 * s, 0 * s, 12 * s, c * s, c * s, 12 * s, 0 * s, 12 * s);
                path.AddBezier(0 * s, 12 * s, c * s, 12 * s, 12 * s, (24f - c) * s, 12 * s, 24 * s);
                path.AddBezier(12 * s, 24 * s, 12 * s, (24f - c) * s, (24f - c) * s, 12 * s, 24 * s, 12 * s);
                path.AddBezier(24 * s, 12 * s, (24f - c) * s, 12 * s, 12 * s, c * s, 12 * s, 0 * s);
                path.CloseFigure();

                using var brush = new LinearGradientBrush(
                    new PointF(4, 4),
                    new PointF(28, 28),
                    Color.FromArgb(138, 180, 248),
                    Color.FromArgb(66, 133, 244)
                );
                g.FillPath(brush, path);
            }
            IntPtr hIcon = bmp.GetHicon();
            return (Icon.FromHandle(hIcon), hIcon);
        }
        catch
        {
            return (null, IntPtr.Zero);
        }
    }
}
