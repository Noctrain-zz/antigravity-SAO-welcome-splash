using System.Diagnostics;
using System.Text.Json;
using Microsoft.Win32;

namespace AntigravitySplashOverlay;

internal static class Program
{
    private const string PlayMutexName = @"Local\AntigravityWelcomeSplash_PlayLock";
    private const string WatcherMutexName = @"Local\AntigravityWelcomeSplash_WatcherLock";
    private const string WatcherStopEventName = @"Local\AntigravityWelcomeSplash_WatcherStop";
    private const string RunKeyPath = @"Software\Microsoft\Windows\CurrentVersion\Run";
    private const string RunValueName = "AntigravityWelcomeSplashWatcher";

    [STAThread]
    private static int Main(string[] args)
    {
        string pluginRoot = ResolvePluginRoot(args);

        if (HasFlag(args, "--status"))
        {
            PrintStatus(pluginRoot);
            return 0;
        }

        if (HasFlag(args, "--enable-autostart"))
        {
            SetAutostart(true, pluginRoot);
            return 0;
        }

        if (HasFlag(args, "--disable-autostart"))
        {
            SetAutostart(false, pluginRoot);
            return 0;
        }

        if (HasFlag(args, "--start-watcher"))
        {
            StartWatcherDetached(pluginRoot);
            PrintStatus(pluginRoot);
            return 0;
        }

        if (HasFlag(args, "--stop-watcher"))
        {
            StopWatcher();
            return 0;
        }

        string? dumpPath = GetArgValue(args, "--dump-html");
        if (!string.IsNullOrWhiteSpace(dumpPath))
        {
            string? dir = Path.GetDirectoryName(dumpPath);
            if (!string.IsNullOrEmpty(dir)) Directory.CreateDirectory(dir);
            File.WriteAllText(dumpPath, HtmlBuilder.Build(pluginRoot));
            return 0;
        }

        if (HasFlag(args, "--watch"))
        {
            RunWatcherLoop(pluginRoot);
            return 0;
        }

        IntPtr preferredHwnd = IntPtr.Zero;
        string? hwndArg = GetArgValue(args, "--hwnd");
        if (!string.IsNullOrWhiteSpace(hwndArg) && long.TryParse(hwndArg, out long hwndVal))
        {
            preferredHwnd = new IntPtr(hwndVal);
        }

        RunPlayOnce(pluginRoot, preferredHwnd);
        return 0;
    }

    private static string ResolvePluginRoot(string[] args)
    {
        string? explicitRoot = GetArgValue(args, "--plugin-root");
        if (!string.IsNullOrWhiteSpace(explicitRoot) && Directory.Exists(explicitRoot))
        {
            return Path.GetFullPath(explicitRoot).TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);
        }

        string exeDir = AppContext.BaseDirectory.TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);
        string parent = Directory.GetParent(exeDir)?.FullName ?? exeDir;
        if (File.Exists(Path.Combine(parent, "plugin.json")))
        {
            return parent.TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);
        }

        string pluginsDir = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.UserProfile),
            ".gemini", "config", "plugins"
        );
        string saoDir = Path.Combine(pluginsDir, "antigravity-SAO-welcome-splash");
        if (Directory.Exists(saoDir))
        {
            return saoDir;
        }
        return Path.Combine(pluginsDir, "antigravity-welcome-splash");
    }

    private static bool HasFlag(string[] args, string flag) =>
        args.Any(a => string.Equals(a, flag, StringComparison.OrdinalIgnoreCase));

    private static string? GetArgValue(string[] args, string key)
    {
        for (int i = 0; i < args.Length - 1; i++)
        {
            if (string.Equals(args[i], key, StringComparison.OrdinalIgnoreCase))
            {
                return args[i + 1];
            }
        }
        return null;
    }

    private static void RunPlayOnce(string pluginRoot, IntPtr preferredHwnd)
    {
        using var playLock = new Mutex(false, PlayMutexName, out bool createdNew);
        bool acquired = false;
        try
        {
            acquired = createdNew || playLock.WaitOne(0);
        }
        catch (AbandonedMutexException)
        {
            acquired = true;
        }

        if (!acquired) return;

        try
        {
            ApplicationConfiguration.Initialize();
            Application.Run(new OverlayForm(pluginRoot, preferredHwnd));
        }
        finally
        {
            try { playLock.ReleaseMutex(); } catch { }
        }
    }

    private static void StartWatcherDetached(string pluginRoot)
    {
        if (IsWatcherRunning()) return;

        string cleanRoot = pluginRoot.TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);
        string selfExe = Environment.ProcessPath ?? Path.Combine(AppContext.BaseDirectory, "AntigravitySplashOverlay.exe");
        string workingDir = Path.GetDirectoryName(selfExe) ?? AppContext.BaseDirectory;
        string args = $"--watch --plugin-root \"{cleanRoot}\"";

        ExplorerLauncher.LaunchDetached(selfExe, args, workingDir);

        for (int i = 0; i < 15; i++)
        {
            Thread.Sleep(100);
            if (IsWatcherRunning()) break;
        }
    }

    private static void RunWatcherLoop(string pluginRoot)
    {
        using var watcherMutex = new Mutex(false, WatcherMutexName, out bool createdNew);
        bool owns = false;
        try
        {
            owns = createdNew || watcherMutex.WaitOne(0);
        }
        catch (AbandonedMutexException)
        {
            owns = true;
        }

        if (!owns) return;

        using var stopEvent = new EventWaitHandle(false, EventResetMode.ManualReset, WatcherStopEventName);
        stopEvent.Reset();

        try
        {
            ApplicationConfiguration.Initialize();
            Application.Run(new TrayWatcherContext(pluginRoot, stopEvent));
        }
        finally
        {
            try { watcherMutex.ReleaseMutex(); } catch { }
        }
    }

    private static void StopWatcher()
    {
        try
        {
            if (EventWaitHandle.TryOpenExisting(WatcherStopEventName, out var stopEvent))
            {
                using (stopEvent)
                {
                    stopEvent.Set();
                }
                for (int i = 0; i < 8; i++)
                {
                    Thread.Sleep(80);
                    if (!IsWatcherRunning()) return;
                }
            }
        }
        catch
        {
            // 忽略无事件情况
        }

        int selfPid = Environment.ProcessId;
        if (IsWatcherRunning())
        {
            foreach (var proc in Process.GetProcessesByName("AntigravitySplashOverlay"))
            {
                try
                {
                    if (proc.Id != selfPid)
                    {
                        proc.Kill(entireProcessTree: false);
                    }
                }
                catch
                {
                    // 忽略已退出进程
                }
                finally
                {
                    proc.Dispose();
                }
            }
        }
    }

    private static bool IsWatcherRunning()
    {
        try
        {
            if (Mutex.TryOpenExisting(WatcherMutexName, out var existing))
            {
                existing.Dispose();
                return true;
            }
        }
        catch
        {
            // 不存在
        }
        return false;
    }

    private static bool IsAutostartEnabled(string pluginRoot)
    {
        try
        {
            using var key = Registry.CurrentUser.OpenSubKey(RunKeyPath, writable: false);
            if (key?.GetValue(RunValueName) is not string s || string.IsNullOrWhiteSpace(s))
            {
                return false;
            }
            string exePath = Environment.ProcessPath ?? Path.Combine(AppContext.BaseDirectory, "AntigravitySplashOverlay.exe");
            string cleanRoot = pluginRoot.TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);
            return s.IndexOf(exePath, StringComparison.OrdinalIgnoreCase) >= 0
                && s.IndexOf(cleanRoot, StringComparison.OrdinalIgnoreCase) >= 0;
        }
        catch
        {
            return false;
        }
    }

    private static void SetAutostart(bool enable, string pluginRoot)
    {
        using var key = Registry.CurrentUser.OpenSubKey(RunKeyPath, writable: true)
            ?? Registry.CurrentUser.CreateSubKey(RunKeyPath, writable: true);
        if (key == null) return;

        if (enable)
        {
            string cleanRoot = pluginRoot.TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);
            string exePath = Environment.ProcessPath ?? Path.Combine(AppContext.BaseDirectory, "AntigravitySplashOverlay.exe");
            key.SetValue(RunValueName, $"\"{exePath}\" --watch --plugin-root \"{cleanRoot}\"", RegistryValueKind.String);
        }
        else
        {
            key.DeleteValue(RunValueName, throwOnMissingValue: false);
        }
    }

    private static void PrintStatus(string pluginRoot)
    {
        var payload = new
        {
            watcherRunning = IsWatcherRunning(),
            autostartEnabled = IsAutostartEnabled(pluginRoot)
        };
        Console.WriteLine(JsonSerializer.Serialize(payload));
    }
}
