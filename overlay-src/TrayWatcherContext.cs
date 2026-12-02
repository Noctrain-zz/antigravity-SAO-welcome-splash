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

    private const double FreshLaunchCatchUpWindowSeconds = 3.0;

    private DateTime _lastTriggerUtc = DateTime.MinValue;
    private bool _exiting;

    [DllImport("user32.dll")]
    private static extern bool DestroyIcon(IntPtr hIcon);

    public TrayWatcherContext(string pluginRoot, EventWaitHandle stopEvent, bool playIfFresh = false)
    {
        _pluginRoot = pluginRoot;
        _stopEvent = stopEvent;
        _selfExe = Environment.ProcessPath ?? Path.Combine(AppContext.BaseDirectory, "AntigravitySplashOverlay.exe");
        var initialWindows = Win32.FindAntigravityWindows();
        _seenHwnds = new HashSet<IntPtr>(initialWindows.Select(w => w.Hwnd));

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

        Logger.Info($"TrayWatcher started (event-hook mode, playIfFresh={playIfFresh}). Initial visible Antigravity windows: {_seenHwnds.Count}");

        if (playIfFresh && initialWindows.Count > 0)
        {
            TryCatchUpFreshLaunch(initialWindows);
        }
    }

    private void TryCatchUpFreshLaunch(List<Win32.TargetWindowInfo> initialWindows)
    {
        var candidate = initialWindows
            .OrderByDescending(w => w.IsChromeWidget ? 1 : 0)
            .ThenByDescending(w => w.Area)
            .FirstOrDefault();
        if (candidate == null) return;

        if (!Win32.TryGetProcessCreationUtc(candidate.Pid, out DateTime creationUtc))
        {
            Logger.Info($"Skipped startup catch-up: failed to query process creation time for PID={candidate.Pid}");
            return;
        }

        double ageSeconds = (DateTime.UtcNow - creationUtc).TotalSeconds;
        if (ageSeconds < -5.0 || ageSeconds > FreshLaunchCatchUpWindowSeconds)
        {
            Logger.Info($"Skipped startup catch-up: Antigravity PID={candidate.Pid} HWND=0x{candidate.Hwnd.ToInt64():X} age={ageSeconds:F1}s > {FreshLaunchCatchUpWindowSeconds:F0}s.");
            return;
        }

        if (PlayHistory.HasPlayed(candidate.Pid, candidate.Hwnd, creationUtc.Ticks))
        {
            Logger.Info($"Skipped startup catch-up: Antigravity PID={candidate.Pid} HWND=0x{candidate.Hwnd.ToInt64():X} already played.");
            return;
        }

        _lastTriggerUtc = DateTime.UtcNow;
        PlayHistory.RecordPlayed(candidate.Pid, candidate.Hwnd, creationUtc.Ticks);
        Logger.Info($"Catch-up triggered for freshly launched Antigravity window HWND=0x{candidate.Hwnd.ToInt64():X} PID={candidate.Pid} (age={ageSeconds:F1}s) Class={candidate.ClassName} Title=\"{candidate.Title}\" ({candidate.Bounds.Width}x{candidate.Bounds.Height}).");
        TriggerPlay(candidate.Hwnd);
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
                bool hasCreation = Win32.TryGetProcessCreationUtc(newMain.Pid, out DateTime creationUtc);
                long creationTicks = hasCreation ? creationUtc.Ticks : 0;
                PlayHistory.RecordPlayed(newMain.Pid, newMain.Hwnd, creationTicks);

                bool waitForReady = false;
                if (hasCreation && (DateTime.UtcNow - creationUtc).TotalSeconds < 6.0)
                {
                    string signalPath = Path.Combine(
                        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                        "AntigravityWelcomeSplash",
                        "app-ready.signal"
                    );
                    bool alreadyReady = File.Exists(signalPath) && File.GetLastWriteTimeUtc(signalPath) >= creationUtc;
                    waitForReady = !alreadyReady;
                }

                Logger.Info($"Detected new Antigravity window HWND=0x{newMain.Hwnd.ToInt64():X} Class={newMain.ClassName} Title=\"{newMain.Title}\" ({newMain.Bounds.Width}x{newMain.Bounds.Height}, waitForReady={waitForReady}); triggering overlay.");
                TriggerPlay(newMain.Hwnd, waitForReady);
            }
        }
    }

    private void TriggerPlay(IntPtr targetHwnd, bool waitForReady = false)
    {
        try
        {
            string hwndArg = targetHwnd != IntPtr.Zero ? $"--hwnd {targetHwnd.ToInt64()} " : string.Empty;
            string readyArg = waitForReady ? "--wait-for-ready " : string.Empty;
            string cleanRoot = _pluginRoot.TrimEnd('\\', '/');
            Process.Start(new ProcessStartInfo
            {
                FileName = _selfExe,
                Arguments = $"--play-now {hwndArg}{readyArg}--plugin-root \"{cleanRoot}\"",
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
