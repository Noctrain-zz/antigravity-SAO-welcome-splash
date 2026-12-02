using System.Runtime.InteropServices;
using System.Text;

namespace AntigravitySplashOverlay;

internal static class Win32
{
    public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
    public delegate void WinEventDelegate(IntPtr hWinEventHook, uint eventType, IntPtr hwnd, int idObject, int idChild, uint dwEventThread, uint dwmsEventTime);

    [StructLayout(LayoutKind.Sequential)]
    public struct RECT
    {
        public int Left;
        public int Top;
        public int Right;
        public int Bottom;

        public int Width => Right - Left;
        public int Height => Bottom - Top;
    }

    [StructLayout(LayoutKind.Sequential)]
    public struct MARGINS
    {
        public int Left;
        public int Right;
        public int Top;
        public int Bottom;
    }

    public const int DWMWA_EXTENDED_FRAME_BOUNDS = 9;
    public const int DWMWA_CLOAKED = 14;
    public const int DWMWA_WINDOW_CORNER_PREFERENCE = 33;
    public const int DWMWCP_DONOTROUND = 1;
    public const int DWMWCP_ROUND = 2;

    public const int GWL_STYLE = -16;
    public const int GWL_EXSTYLE = -20;
    public const long WS_CHILD = 0x40000000L;
    public const long WS_CAPTION = 0x00C00000L;
    public const long WS_THICKFRAME = 0x00040000L;
    public const long WS_MINIMIZEBOX = 0x00020000L;
    public const long WS_MAXIMIZEBOX = 0x00010000L;
    public const int WS_EX_TOPMOST = 0x00000008;
    public const int WS_EX_TRANSPARENT = 0x00000020;
    public const int WS_EX_TOOLWINDOW = 0x00000080;
    public const int WS_EX_NOACTIVATE = 0x08000000;

    public const uint GW_HWNDPREV = 3;
    public const uint GW_OWNER = 4;

    public static readonly IntPtr HWND_TOP = new(0);
    public static readonly IntPtr HWND_TOPMOST = new(-1);
    public const uint SWP_NOSIZE = 0x0001;
    public const uint SWP_NOMOVE = 0x0002;
    public const uint SWP_NOZORDER = 0x0004;
    public const uint SWP_NOACTIVATE = 0x0010;
    public const uint SWP_SHOWWINDOW = 0x0040;
    public const uint SWP_NOOWNERZORDER = 0x0200;

    public const uint EVENT_SYSTEM_FOREGROUND = 0x0003;
    public const uint EVENT_OBJECT_SHOW = 0x8002;
    public const uint WINEVENT_OUTOFCONTEXT = 0x0000;
    public const int OBJID_WINDOW = 0;

    private const uint PROCESS_QUERY_LIMITED_INFORMATION = 0x1000;
    private static readonly object PidCacheLock = new();
    private static readonly Dictionary<uint, bool> PidIsAntigravityCache = new();
    private static readonly uint SelfPid = (uint)Environment.ProcessId;

    [DllImport("user32.dll")]
    public static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);

    [DllImport("user32.dll")]
    public static extern bool IsWindow(IntPtr hWnd);

    [DllImport("user32.dll")]
    public static extern bool IsWindowVisible(IntPtr hWnd);

    [DllImport("user32.dll")]
    public static extern bool IsIconic(IntPtr hWnd);

    [DllImport("user32.dll")]
    public static extern bool IsZoomed(IntPtr hWnd);

    [DllImport("user32.dll")]
    public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    public static extern int GetClassName(IntPtr hWnd, StringBuilder lpClassName, int nMaxCount);

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    public static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);

    [DllImport("user32.dll")]
    public static extern bool GetWindowRect(IntPtr hWnd, out RECT lpRect);

    [DllImport("user32.dll")]
    public static extern IntPtr GetWindow(IntPtr hWnd, uint uCmd);

    [DllImport("user32.dll")]
    public static extern bool SetWindowPos(IntPtr hWnd, IntPtr hWndInsertAfter, int X, int Y, int cx, int cy, uint uFlags);

    [DllImport("user32.dll")]
    public static extern IntPtr SetWinEventHook(uint eventMin, uint eventMax, IntPtr hmodWinEventProc, WinEventDelegate lpfnWinEventProc, uint idProcess, uint idThread, uint dwFlags);

    [DllImport("user32.dll")]
    public static extern bool UnhookWinEvent(IntPtr hWinEventHook);

    [DllImport("user32.dll", EntryPoint = "GetWindowLongPtrW")]
    private static extern IntPtr GetWindowLongPtr64(IntPtr hWnd, int nIndex);

    [DllImport("user32.dll", EntryPoint = "GetWindowLongW")]
    private static extern int GetWindowLong32(IntPtr hWnd, int nIndex);

    [DllImport("user32.dll", EntryPoint = "SetWindowLongPtrW")]
    private static extern IntPtr SetWindowLongPtr64(IntPtr hWnd, int nIndex, IntPtr dwNewLong);

    [DllImport("user32.dll", EntryPoint = "SetWindowLongW")]
    private static extern int SetWindowLong32(IntPtr hWnd, int nIndex, int dwNewLong);

    [DllImport("kernel32.dll")]
    private static extern IntPtr OpenProcess(uint dwDesiredAccess, bool bInheritHandle, uint dwProcessId);

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode)]
    private static extern bool QueryFullProcessImageNameW(IntPtr hProcess, uint dwFlags, StringBuilder lpExeName, ref uint lpdwSize);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool GetProcessTimes(
        IntPtr hProcess,
        out long lpCreationTime,
        out long lpExitTime,
        out long lpKernelTime,
        out long lpUserTime);

    [DllImport("kernel32.dll")]
    private static extern IntPtr GetCurrentProcess();

    [DllImport("kernel32.dll")]
    private static extern bool CloseHandle(IntPtr hObject);

    [DllImport("psapi.dll")]
    private static extern bool EmptyWorkingSet(IntPtr hProcess);

    public static IntPtr GetWindowLongPtr(IntPtr hWnd, int nIndex) =>
        IntPtr.Size == 8 ? GetWindowLongPtr64(hWnd, nIndex) : new IntPtr(GetWindowLong32(hWnd, nIndex));

    public static IntPtr SetWindowLongPtr(IntPtr hWnd, int nIndex, IntPtr dwNewLong) =>
        IntPtr.Size == 8 ? SetWindowLongPtr64(hWnd, nIndex, dwNewLong) : new IntPtr(SetWindowLong32(hWnd, nIndex, dwNewLong.ToInt32()));

    [DllImport("dwmapi.dll")]
    public static extern int DwmGetWindowAttribute(IntPtr hwnd, int dwAttribute, out RECT pvAttribute, int cbAttribute);

    [DllImport("dwmapi.dll")]
    public static extern int DwmGetWindowAttribute(IntPtr hwnd, int dwAttribute, out int pvAttribute, int cbAttribute);

    [DllImport("dwmapi.dll")]
    public static extern int DwmSetWindowAttribute(IntPtr hwnd, int dwAttribute, ref int pvAttribute, int cbAttribute);

    [DllImport("dwmapi.dll")]
    private static extern int DwmExtendFrameIntoClientArea(IntPtr hWnd, ref MARGINS pMarInset);

    public static bool EnablePerPixelTransparency(IntPtr hwnd)
    {
        if (hwnd == IntPtr.Zero) return false;
        try
        {
            var margins = new MARGINS { Left = -1, Right = -1, Top = -1, Bottom = -1 };
            return DwmExtendFrameIntoClientArea(hwnd, ref margins) == 0;
        }
        catch
        {
            return false;
        }
    }

    public static void TrimWorkingSet()
    {
        try
        {
            EmptyWorkingSet(GetCurrentProcess());
        }
        catch
        {
            // 忽略修剪异常
        }
    }

    public static void SetCornerPreference(IntPtr hwnd, int preference)
    {
        try
        {
            DwmSetWindowAttribute(hwnd, DWMWA_WINDOW_CORNER_PREFERENCE, ref preference, sizeof(int));
        }
        catch
        {
            // 非 Win11 系统忽略圆角设置
        }
    }

    public static void SetClickThrough(IntPtr hwnd, bool enable)
    {
        if (hwnd == IntPtr.Zero) return;
        long ex = GetWindowLongPtr(hwnd, GWL_EXSTYLE).ToInt64();
        long next = enable ? (ex | WS_EX_TRANSPARENT) : (ex & ~WS_EX_TRANSPARENT);
        if (next != ex)
        {
            SetWindowLongPtr(hwnd, GWL_EXSTYLE, new IntPtr(next));
        }
    }

    public static bool TryGetExtendedBounds(IntPtr hwnd, out RECT rect)
    {
        if (DwmGetWindowAttribute(hwnd, DWMWA_EXTENDED_FRAME_BOUNDS, out rect, Marshal.SizeOf<RECT>()) == 0
            && rect.Width > 0 && rect.Height > 0)
        {
            return true;
        }
        return GetWindowRect(hwnd, out rect) && rect.Width > 0 && rect.Height > 0;
    }

    private static bool IsWindowCloaked(IntPtr hwnd)
    {
        try
        {
            return DwmGetWindowAttribute(hwnd, DWMWA_CLOAKED, out int cloaked, sizeof(int)) == 0 && cloaked != 0;
        }
        catch
        {
            return false;
        }
    }

    public static bool IsAntigravityProcess(uint pid)
    {
        if (pid == 0 || pid == SelfPid) return false;

        lock (PidCacheLock)
        {
            if (PidIsAntigravityCache.TryGetValue(pid, out bool cached))
            {
                return cached;
            }
            if (PidIsAntigravityCache.Count > 512)
            {
                PidIsAntigravityCache.Clear();
            }
        }

        bool isTarget = false;
        IntPtr hProc = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid);
        if (hProc != IntPtr.Zero)
        {
            try
            {
                var sb = new StringBuilder(512);
                uint len = (uint)sb.Capacity;
                if (QueryFullProcessImageNameW(hProc, 0, sb, ref len) && len > 0)
                {
                    string fileName = Path.GetFileName(sb.ToString(0, (int)len));
                    isTarget = string.Equals(fileName, "Antigravity.exe", StringComparison.OrdinalIgnoreCase);
                }
            }
            catch
            {
                isTarget = false;
            }
            finally
            {
                CloseHandle(hProc);
            }
        }

        lock (PidCacheLock)
        {
            PidIsAntigravityCache[pid] = isTarget;
        }
        return isTarget;
    }

    /// <summary>
    /// Queries a process creation timestamp in UTC using limited query access.
    /// </summary>
    public static bool TryGetProcessCreationUtc(uint pid, out DateTime creationUtc)
    {
        creationUtc = default;
        if (pid == 0) return false;

        IntPtr hProc = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid);
        if (hProc == IntPtr.Zero) return false;

        try
        {
            if (GetProcessTimes(hProc, out long creationFileTime, out _, out _, out _) && creationFileTime > 0)
            {
                creationUtc = DateTime.FromFileTimeUtc(creationFileTime);
                return true;
            }
        }
        catch
        {
            return false;
        }
        finally
        {
            CloseHandle(hProc);
        }

        return false;
    }

    internal sealed record TargetWindowInfo(IntPtr Hwnd, uint Pid, string ClassName, string Title, RECT Bounds, bool IsChromeWidget)
    {
        public long Area => (long)Bounds.Width * Bounds.Height;
    }

    public static bool IsWindowTopMost(IntPtr hwnd)
    {
        if (hwnd == IntPtr.Zero) return false;
        long ex = GetWindowLongPtr(hwnd, GWL_EXSTYLE).ToInt64();
        return (ex & WS_EX_TOPMOST) != 0;
    }

    public static bool IsMainChromeWidgetClass(IntPtr hwnd)
    {
        if (hwnd == IntPtr.Zero) return false;
        var clsBuf = new StringBuilder(64);
        int len = GetClassName(hwnd, clsBuf, clsBuf.Capacity);
        if (len <= 0) return false;
        return string.Equals(clsBuf.ToString(), "Chrome_WidgetWin_1", StringComparison.OrdinalIgnoreCase);
    }

    public static bool IsCandidateMainWindow(IntPtr hwnd, out TargetWindowInfo? info)
    {
        info = null;
        if (hwnd == IntPtr.Zero || !IsWindowVisible(hwnd) || IsIconic(hwnd)) return false;

        GetWindowThreadProcessId(hwnd, out uint pid);
        if (!IsAntigravityProcess(pid)) return false;
        if (IsWindowCloaked(hwnd)) return false;

        // 排除带 Owner 的弹出框/IME 候选窗/悬浮辅助窗
        if (GetWindow(hwnd, GW_OWNER) != IntPtr.Zero) return false;

        long exStyle = GetWindowLongPtr(hwnd, GWL_EXSTYLE).ToInt64();
        if ((exStyle & (WS_EX_TOOLWINDOW | WS_EX_NOACTIVATE)) != 0) return false;

        long style = GetWindowLongPtr(hwnd, GWL_STYLE).ToInt64();
        if ((style & WS_CHILD) != 0) return false;
        if ((style & (WS_THICKFRAME | WS_MINIMIZEBOX | WS_MAXIMIZEBOX | WS_CAPTION)) == 0) return false;

        var clsBuf = new StringBuilder(128);
        GetClassName(hwnd, clsBuf, clsBuf.Capacity);
        string cls = clsBuf.ToString();
        if (!string.Equals(cls, "Chrome_WidgetWin_1", StringComparison.OrdinalIgnoreCase)) return false;

        if (!TryGetExtendedBounds(hwnd, out RECT rect)) return false;
        if (rect.Width < 480 || rect.Height < 320) return false;

        var titleBuf = new StringBuilder(128);
        GetWindowText(hwnd, titleBuf, titleBuf.Capacity);
        string title = titleBuf.ToString();
        if (string.IsNullOrWhiteSpace(title) && (rect.Width < 600 || rect.Height < 400)) return false;
        if (string.Equals(title, "DevTools", StringComparison.OrdinalIgnoreCase)
            || title.StartsWith("Developer Tools", StringComparison.OrdinalIgnoreCase)
            || title.StartsWith("DevTools -", StringComparison.OrdinalIgnoreCase))
        {
            return false;
        }

        info = new TargetWindowInfo(hwnd, pid, cls, title, rect, true);
        return true;
    }

    public static (bool needsChange, IntPtr insertAfter) ResolveOverlayZOrder(IntPtr overlayHwnd, IntPtr targetHwnd)
    {
        if (targetHwnd == IntPtr.Zero)
        {
            return (true, HWND_TOP);
        }

        IntPtr above = GetWindow(targetHwnd, GW_HWNDPREV);
        if (above == overlayHwnd)
        {
            return (false, IntPtr.Zero);
        }

        if (above == IntPtr.Zero)
        {
            return (true, IsWindowTopMost(targetHwnd) ? HWND_TOPMOST : HWND_TOP);
        }

        if (!IsWindowTopMost(targetHwnd) && IsWindowTopMost(above))
        {
            return (true, HWND_TOP);
        }

        return (true, above);
    }

    public static List<TargetWindowInfo> FindAntigravityWindows()
    {
        var results = new List<TargetWindowInfo>();

        EnumWindows((hwnd, _) =>
        {
            if (IsCandidateMainWindow(hwnd, out var info) && info != null)
            {
                results.Add(info);
            }
            return true;
        }, IntPtr.Zero);

        return results;
    }

    public static TargetWindowInfo? FindBestAntigravityWindow(IntPtr preferredHwnd)
    {
        var windows = FindAntigravityWindows();
        if (windows.Count == 0) return null;

        if (preferredHwnd != IntPtr.Zero)
        {
            var match = windows.FirstOrDefault(w => w.Hwnd == preferredHwnd);
            if (match != null) return match;
        }

        return windows
            .OrderByDescending(w => w.IsChromeWidget ? 1 : 0)
            .ThenByDescending(w => w.Area)
            .FirstOrDefault();
    }
}
