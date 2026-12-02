using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Runtime.InteropServices.ComTypes;
using System.Text;
using System.Text.Json;
using Microsoft.Win32;

namespace AntigravitySplashOverlay;

/// <summary>
/// Helpers for Zero-Daemon Mode: locating Antigravity.exe, creating the independent desktop shortcut,
/// and persisting recent window bounds for instant pre-window alignment.
/// </summary>
internal static class LauncherHelper
{
    private static readonly object BoundsSync = new();
    private static readonly string LastBoundsPath = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "AntigravityWelcomeSplash",
        "last-bounds.json"
    );

    internal sealed record LaunchSpec(
        string ExecutablePath,
        string Arguments,
        string WorkingDirectory,
        IReadOnlyList<string> SourceShortcuts,
        IReadOnlyList<string> PassthroughArguments);

    private sealed record RawShortcutInfo(
        string Path,
        string TargetPath,
        string Arguments,
        string WorkingDirectory,
        DateTime LastWriteUtc);

    private sealed class SavedBounds
    {
        public int Left { get; set; }
        public int Top { get; set; }
        public int Right { get; set; }
        public int Bottom { get; set; }
        public bool Zoomed { get; set; }
    }

    public static LaunchSpec? ResolveAntigravityLaunchSpec(IReadOnlyList<string>? passthroughArgs = null)
    {
        IReadOnlyList<string> cleanPassthrough = passthroughArgs ?? Array.Empty<string>();
        var shortcutPaths = DiscoverOfficialShortcutPaths();
        var validShortcuts = new List<RawShortcutInfo>();

        foreach (string lnkPath in shortcutPaths)
        {
            if (TryReadShortcutRaw(lnkPath, out var raw) && raw != null)
            {
                validShortcuts.Add(raw);
            }
        }

        // Most recently modified shortcut wins if multiple shortcuts specify the same --key=... flag.
        validShortcuts.Sort((a, b) => b.LastWriteUtc.CompareTo(a.LastWriteUtc));

        if (validShortcuts.Count > 0)
        {
            var primary = validShortcuts[0];
            string mergedArgs = MergeArguments(cleanPassthrough, validShortcuts.Select(s => s.Arguments));
            return new LaunchSpec(
                primary.TargetPath,
                mergedArgs,
                primary.WorkingDirectory,
                validShortcuts.Select(s => s.Path).ToList(),
                cleanPassthrough
            );
        }

        string? directExe = FindAntigravityExecutable();
        if (!string.IsNullOrWhiteSpace(directExe))
        {
            string mergedArgs = MergeArguments(cleanPassthrough, Array.Empty<string>());
            return new LaunchSpec(
                directExe,
                mergedArgs,
                Path.GetDirectoryName(directExe) ?? string.Empty,
                Array.Empty<string>(),
                cleanPassthrough
            );
        }

        return null;
    }

    private static List<string> DiscoverOfficialShortcutPaths()
    {
        var results = new List<string>();
        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        void TryAddFile(string? path)
        {
            if (string.IsNullOrWhiteSpace(path) || !File.Exists(path)) return;
            string fileName = Path.GetFileName(path);
            if (string.Equals(fileName, "Antigravity (Link Start).lnk", StringComparison.OrdinalIgnoreCase)) return;
            string full = Path.GetFullPath(path);
            if (seen.Add(full))
            {
                results.Add(full);
            }
        }

        string appData = Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData);
        string commonAppData = Environment.GetFolderPath(Environment.SpecialFolder.CommonApplicationData);
        string userDesktop = Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory);
        string commonDesktop = Environment.GetFolderPath(Environment.SpecialFolder.CommonDesktopDirectory);

        TryAddFile(Path.Combine(appData, "Microsoft", "Windows", "Start Menu", "Programs", "Antigravity.lnk"));
        TryAddFile(Path.Combine(commonAppData, "Microsoft", "Windows", "Start Menu", "Programs", "Antigravity.lnk"));

        foreach (string subDir in new[]
        {
            Path.Combine(appData, "Microsoft", "Windows", "Start Menu", "Programs", "Antigravity"),
            Path.Combine(commonAppData, "Microsoft", "Windows", "Start Menu", "Programs", "Antigravity")
        })
        {
            if (Directory.Exists(subDir))
            {
                try
                {
                    foreach (string f in Directory.GetFiles(subDir, "Antigravity*.lnk", SearchOption.TopDirectoryOnly))
                    {
                        TryAddFile(f);
                    }
                }
                catch
                {
                    // Ignore inaccessible directories.
                }
            }
        }

        TryAddFile(Path.Combine(appData, "Microsoft", "Internet Explorer", "Quick Launch", "User Pinned", "TaskBar", "Antigravity.lnk"));
        TryAddFile(Path.Combine(userDesktop, "Antigravity.lnk"));
        TryAddFile(Path.Combine(commonDesktop, "Antigravity.lnk"));

        return results;
    }

    private static bool TryReadShortcutRaw(string lnkPath, out RawShortcutInfo? raw)
    {
        raw = null;
        IShellLinkW? link = null;
        try
        {
            link = (IShellLinkW)new ShellLink();
            ((IPersistFile)link).Load(lnkPath, 0);

            var targetBuf = new StringBuilder(520);
            link.GetPath(targetBuf, targetBuf.Capacity, IntPtr.Zero, 0);
            string targetPath = targetBuf.ToString().Trim();

            if (string.IsNullOrWhiteSpace(targetPath)
                || !File.Exists(targetPath)
                || !string.Equals(Path.GetFileName(targetPath), "Antigravity.exe", StringComparison.OrdinalIgnoreCase)
                || targetPath.Contains("AntigravitySplashOverlay", StringComparison.OrdinalIgnoreCase))
            {
                return false;
            }

            var argsBuf = new StringBuilder(1024);
            link.GetArguments(argsBuf, argsBuf.Capacity);
            string arguments = argsBuf.ToString().Trim();

            var workBuf = new StringBuilder(520);
            link.GetWorkingDirectory(workBuf, workBuf.Capacity);
            string workingDir = workBuf.ToString().Trim();
            if (string.IsNullOrWhiteSpace(workingDir) || !Directory.Exists(workingDir))
            {
                workingDir = Path.GetDirectoryName(targetPath) ?? string.Empty;
            }

            DateTime lastWriteUtc = File.GetLastWriteTimeUtc(lnkPath);
            raw = new RawShortcutInfo(lnkPath, targetPath, arguments, workingDir, lastWriteUtc);
            return true;
        }
        catch
        {
            return false;
        }
        finally
        {
            if (link != null && Marshal.IsComObject(link))
            {
                Marshal.FinalReleaseComObject(link);
            }
        }
    }

    private static string MergeArguments(IReadOnlyList<string> passthroughArgs, IEnumerable<string> shortcutArgStrings)
    {
        var seenKeys = new HashSet<string>(StringComparer.Ordinal);
        var mergedTokens = new List<string>();

        void AddToken(string token)
        {
            if (string.IsNullOrWhiteSpace(token)) return;
            string dedupKey;
            if (token.StartsWith('-'))
            {
                int eqIdx = token.IndexOf('=');
                dedupKey = eqIdx > 1
                    ? "kv:" + token[..eqIdx].ToLowerInvariant()
                    : "flag:" + token.ToLowerInvariant();
            }
            else
            {
                dedupKey = "pos:" + token.ToLowerInvariant();
            }

            if (seenKeys.Add(dedupKey))
            {
                mergedTokens.Add(QuoteIfNeeded(token));
            }
        }

        foreach (string token in passthroughArgs)
        {
            AddToken(token);
        }

        foreach (string rawArgs in shortcutArgStrings)
        {
            foreach (string token in SplitCommandLine(rawArgs))
            {
                AddToken(token);
            }
        }

        return string.Join(' ', mergedTokens);
    }

    private static List<string> SplitCommandLine(string commandLine)
    {
        var tokens = new List<string>();
        if (string.IsNullOrWhiteSpace(commandLine)) return tokens;

        var current = new StringBuilder();
        bool inQuotes = false;
        bool hasToken = false;

        for (int i = 0; i < commandLine.Length; i++)
        {
            char c = commandLine[i];
            if (c == '\\' && i + 1 < commandLine.Length && commandLine[i + 1] == '"')
            {
                current.Append('"');
                i++;
                hasToken = true;
                continue;
            }

            if (c == '"')
            {
                inQuotes = !inQuotes;
                hasToken = true;
                continue;
            }

            if (!inQuotes && char.IsWhiteSpace(c))
            {
                if (hasToken)
                {
                    tokens.Add(current.ToString());
                    current.Clear();
                    hasToken = false;
                }
                continue;
            }

            current.Append(c);
            hasToken = true;
        }

        if (hasToken)
        {
            tokens.Add(current.ToString());
        }

        return tokens;
    }

    private static string QuoteIfNeeded(string token)
    {
        if (token.Length == 0) return "\"\"";
        bool needsQuotes = token.Any(ch => char.IsWhiteSpace(ch) || ch == '"');
        if (!needsQuotes) return token;

        string escaped = token.Replace("\"", "\\\"");
        if (escaped.EndsWith('\\'))
        {
            escaped += "\\";
        }
        return $"\"{escaped}\"";
    }

    public static string? FindAntigravityExecutable()
    {
        var candidates = new List<string>
        {
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Programs", "antigravity", "Antigravity.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Antigravity", "Antigravity.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), "Antigravity", "Antigravity.exe")
        };

        foreach (string path in candidates)
        {
            if (!string.IsNullOrWhiteSpace(path) && File.Exists(path))
            {
                return path;
            }
        }

        foreach (var proc in Process.GetProcessesByName("Antigravity"))
        {
            try
            {
                string? exePath = proc.MainModule?.FileName;
                if (!string.IsNullOrWhiteSpace(exePath) && File.Exists(exePath))
                {
                    return exePath;
                }
            }
            catch
            {
                // Ignore protected processes.
            }
            finally
            {
                proc.Dispose();
            }
        }

        foreach (var root in new[] { Registry.CurrentUser, Registry.LocalMachine })
        {
            string? fromReg = FindAntigravityInUninstallRegistry(root);
            if (!string.IsNullOrWhiteSpace(fromReg))
            {
                return fromReg;
            }
        }

        return null;
    }

    private static string? FindAntigravityInUninstallRegistry(RegistryKey root)
    {
        const string uninstallKeyPath = @"Software\Microsoft\Windows\CurrentVersion\Uninstall";
        try
        {
            using var uninstallKey = root.OpenSubKey(uninstallKeyPath, writable: false);
            if (uninstallKey == null) return null;

            foreach (string subName in uninstallKey.GetSubKeyNames())
            {
                try
                {
                    using var sub = uninstallKey.OpenSubKey(subName, writable: false);
                    if (sub == null) continue;

                    if (sub.GetValue("DisplayIcon") is string iconVal && !string.IsNullOrWhiteSpace(iconVal))
                    {
                        string cleaned = CleanIconOrPath(iconVal);
                        if (cleaned.EndsWith("Antigravity.exe", StringComparison.OrdinalIgnoreCase) && File.Exists(cleaned))
                        {
                            return cleaned;
                        }
                    }

                    if (sub.GetValue("InstallLocation") is string loc && !string.IsNullOrWhiteSpace(loc))
                    {
                        string exe = Path.Combine(loc.Trim('"'), "Antigravity.exe");
                        if (File.Exists(exe))
                        {
                            return exe;
                        }
                    }
                }
                catch
                {
                    // Skip unreadable subkeys.
                }
            }
        }
        catch
        {
            // Ignore registry enumeration errors.
        }

        return null;
    }

    private static string CleanIconOrPath(string raw)
    {
        string trimmed = raw.Trim();
        int commaIdx = trimmed.LastIndexOf(',');
        if (commaIdx > 0 && int.TryParse(trimmed[(commaIdx + 1)..].Trim(), out _))
        {
            trimmed = trimmed[..commaIdx];
        }
        return trimmed.Trim().Trim('"');
    }

    public static void CreateDesktopShortcut(string pluginRoot, out string shortcutPath, out string? antigravityExe)
    {
        string desktopDir = Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory);
        if (string.IsNullOrWhiteSpace(desktopDir))
        {
            desktopDir = Environment.GetFolderPath(Environment.SpecialFolder.Desktop);
        }

        shortcutPath = Path.Combine(desktopDir, "Antigravity (Link Start).lnk");
        string cleanRoot = pluginRoot.TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);
        string selfExe = Environment.ProcessPath ?? Path.Combine(AppContext.BaseDirectory, "AntigravitySplashOverlay.exe");
        string workingDir = Path.GetDirectoryName(selfExe) ?? AppContext.BaseDirectory;
        antigravityExe = FindAntigravityExecutable();

        var link = (IShellLinkW)new ShellLink();
        try
        {
            link.SetPath(selfExe);
            link.SetArguments($"--launch --plugin-root \"{cleanRoot}\"");
            link.SetWorkingDirectory(workingDir);
            link.SetDescription("Antigravity (Link Start!) - Zero-Daemon Splash Launcher");
            link.SetIconLocation(!string.IsNullOrWhiteSpace(antigravityExe) ? antigravityExe : selfExe, 0);

            var file = (IPersistFile)link;
            file.Save(shortcutPath, true);
        }
        finally
        {
            if (Marshal.IsComObject(link))
            {
                Marshal.FinalReleaseComObject(link);
            }
        }
    }

    public static void SaveLastBounds(Win32.RECT bounds, bool zoomed)
    {
        if (bounds.Width < 480 || bounds.Height < 320) return;

        try
        {
            lock (BoundsSync)
            {
                string? dir = Path.GetDirectoryName(LastBoundsPath);
                if (!string.IsNullOrEmpty(dir))
                {
                    Directory.CreateDirectory(dir);
                }

                var payload = new SavedBounds
                {
                    Left = bounds.Left,
                    Top = bounds.Top,
                    Right = bounds.Right,
                    Bottom = bounds.Bottom,
                    Zoomed = zoomed
                };
                File.WriteAllText(LastBoundsPath, JsonSerializer.Serialize(payload));
            }
        }
        catch
        {
            // Ignore persistence errors.
        }
    }

    public static bool TryLoadLastBounds(out Win32.RECT bounds, out bool zoomed)
    {
        bounds = default;
        zoomed = false;

        try
        {
            lock (BoundsSync)
            {
                if (!File.Exists(LastBoundsPath)) return false;
                string json = File.ReadAllText(LastBoundsPath);
                if (string.IsNullOrWhiteSpace(json)) return false;

                var saved = JsonSerializer.Deserialize<SavedBounds>(json);
                if (saved == null) return false;

                var rect = new Win32.RECT
                {
                    Left = saved.Left,
                    Top = saved.Top,
                    Right = saved.Right,
                    Bottom = saved.Bottom
                };
                if (rect.Width < 480 || rect.Height < 320) return false;

                var candidateBox = new Rectangle(rect.Left, rect.Top, rect.Width, rect.Height);
                bool intersectsAnyScreen = Screen.AllScreens.Any(s => s.WorkingArea.IntersectsWith(candidateBox));
                if (!intersectsAnyScreen) return false;

                bounds = rect;
                zoomed = saved.Zoomed;
                return true;
            }
        }
        catch
        {
            return false;
        }
    }

    [ComImport]
    [Guid("00021401-0000-0000-C000-000000000046")]
    private class ShellLink
    {
    }

    [ComImport]
    [InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    [Guid("000214F9-0000-0000-C000-000000000046")]
    private interface IShellLinkW
    {
        void GetPath([Out, MarshalAs(UnmanagedType.LPWStr)] StringBuilder pszFile, int cchMaxPath, IntPtr pfd, int fFlags);
        void GetIDList(out IntPtr ppidl);
        void SetIDList(IntPtr pidl);
        void GetDescription([Out, MarshalAs(UnmanagedType.LPWStr)] StringBuilder pszName, int cchMaxName);
        void SetDescription([MarshalAs(UnmanagedType.LPWStr)] string pszName);
        void GetWorkingDirectory([Out, MarshalAs(UnmanagedType.LPWStr)] StringBuilder pszDir, int cchMaxPath);
        void SetWorkingDirectory([MarshalAs(UnmanagedType.LPWStr)] string pszDir);
        void GetArguments([Out, MarshalAs(UnmanagedType.LPWStr)] StringBuilder pszArgs, int cchMaxPath);
        void SetArguments([MarshalAs(UnmanagedType.LPWStr)] string pszArgs);
        void GetHotkey(out short pwHotkey);
        void SetHotkey(short wHotkey);
        void GetShowCmd(out int piShowCmd);
        void SetShowCmd(int iShowCmd);
        void GetIconLocation([Out, MarshalAs(UnmanagedType.LPWStr)] StringBuilder pszIconPath, int cchIconPath, out int piIcon);
        void SetIconLocation([MarshalAs(UnmanagedType.LPWStr)] string pszIconPath, int iIcon);
        void SetRelativePath([MarshalAs(UnmanagedType.LPWStr)] string pszPathRel, int dwReserved);
        void Resolve(IntPtr hwnd, int fFlags);
        void SetPath([MarshalAs(UnmanagedType.LPWStr)] string pszFile);
    }
}
