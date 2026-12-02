using System.Diagnostics;
using System.IO.Compression;
using System.Reflection;
using System.Text.Json;
using System.Text.Json.Nodes;

namespace SplashInstaller;

internal static class Program
{
    [STAThread]
    private static int Main(string[] args)
    {
        bool installSilent = HasFlag(args, "--install-silent");
        bool uninstallSilent = HasFlag(args, "--uninstall-silent");

        if (installSilent || uninstallSilent)
        {
            string? explicitDir = GetArgValue(args, "--target-dir");
            string targetDir = !string.IsNullOrWhiteSpace(explicitDir)
                ? Path.GetFullPath(explicitDir)
                : ResolveDefaultPluginDir();
            bool noShortcut = HasFlag(args, "--no-shortcut");

            if (uninstallSilent)
            {
                UninstallPlugin(targetDir, removeShortcut: !noShortcut);
                Console.WriteLine(JsonSerializer.Serialize(new { ok = true, action = "uninstall", targetDir }));
                return 0;
            }

            string mode = GetArgValue(args, "--mode") ?? "zero-daemon";
            mode = string.Equals(mode, "watcher", StringComparison.OrdinalIgnoreCase) ? "watcher" : "zero-daemon";
            InstallPlugin(targetDir, mode, createShortcut: !noShortcut);
            Console.WriteLine(JsonSerializer.Serialize(new { ok = true, action = "install", targetDir, mode }));
            return 0;
        }

        ApplicationConfiguration.Initialize();
        Application.Run(new InstallerForm());
        return 0;
    }

    public static string ResolveDefaultPluginDir()
    {
        string pluginsRoot = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.UserProfile),
            ".gemini",
            "config",
            "plugins"
        );
        string primary = Path.Combine(pluginsRoot, "antigravity-SAO-welcome-splash");
        if (Directory.Exists(primary)) return primary;

        string legacy = Path.Combine(pluginsRoot, "antigravity-welcome-splash");
        if (Directory.Exists(legacy)) return legacy;

        return primary;
    }

    public static bool IsPluginInstalled(string targetDir) =>
        File.Exists(Path.Combine(targetDir, "plugin.json"))
        && File.Exists(Path.Combine(targetDir, "server", "mcp-server.mjs"));

    public static string ReadInstalledLaunchMode(string targetDir)
    {
        try
        {
            string cfgPath = Path.Combine(targetDir, "config.json");
            if (!File.Exists(cfgPath)) return "zero-daemon";
            using var doc = JsonDocument.Parse(File.ReadAllText(cfgPath));
            if (doc.RootElement.TryGetProperty("launchMode", out var lm) && lm.ValueKind == JsonValueKind.String)
            {
                string val = lm.GetString() ?? "zero-daemon";
                return string.Equals(val, "watcher", StringComparison.OrdinalIgnoreCase) ? "watcher" : "zero-daemon";
            }
        }
        catch
        {
            // Fallback to default mode.
        }
        return "zero-daemon";
    }

    public static void InstallPlugin(string targetDir, string launchMode, bool createShortcut = true)
    {
        StopRunningOverlay(targetDir);
        Directory.CreateDirectory(targetDir);

        ExtractEmbeddedPayload(targetDir);
        UpdateLaunchModeConfig(targetDir, launchMode);

        string overlayExe = Path.Combine(targetDir, "overlay", "AntigravitySplashOverlay.exe");
        if (File.Exists(overlayExe) && createShortcut)
        {
            if (launchMode == "watcher")
            {
                RunOverlayCli(overlayExe, $"--ensure-watcher --plugin-root \"{targetDir}\"");
            }
            else
            {
                RunOverlayCli(overlayExe, $"--disable-watcher-mode --plugin-root \"{targetDir}\"");
                RunOverlayCli(overlayExe, $"--create-shortcut --plugin-root \"{targetDir}\"");
            }
        }
    }

    public static void UninstallPlugin(string targetDir, bool removeShortcut = true)
    {
        StopRunningOverlay(targetDir);

        if (removeShortcut)
        {
            string desktopDir = Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory);
            if (string.IsNullOrWhiteSpace(desktopDir))
            {
                desktopDir = Environment.GetFolderPath(Environment.SpecialFolder.Desktop);
            }
            string lnkPath = Path.Combine(desktopDir, "Antigravity (Link Start).lnk");
            if (File.Exists(lnkPath))
            {
                try { File.Delete(lnkPath); } catch { }
            }
        }

        if (Directory.Exists(targetDir))
        {
            Directory.Delete(targetDir, recursive: true);
        }
    }

    private static void ExtractEmbeddedPayload(string targetDir)
    {
        using Stream? stream = Assembly.GetExecutingAssembly().GetManifestResourceStream("plugin-payload.zip");
        if (stream == null)
        {
            throw new InvalidOperationException("Missing embedded plugin-payload.zip resource.");
        }

        string normalizedRoot = Path.GetFullPath(targetDir).TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar)
            + Path.DirectorySeparatorChar;

        using var archive = new ZipArchive(stream, ZipArchiveMode.Read);
        foreach (var entry in archive.Entries)
        {
            if (string.IsNullOrEmpty(entry.Name))
            {
                string dirPath = Path.GetFullPath(Path.Combine(targetDir, entry.FullName));
                if (dirPath.StartsWith(normalizedRoot, StringComparison.OrdinalIgnoreCase))
                {
                    Directory.CreateDirectory(dirPath);
                }
                continue;
            }

            string destPath = Path.GetFullPath(Path.Combine(targetDir, entry.FullName));
            if (!destPath.StartsWith(normalizedRoot, StringComparison.OrdinalIgnoreCase))
            {
                throw new InvalidOperationException($"Unsafe archive path: {entry.FullName}");
            }

            string? parent = Path.GetDirectoryName(destPath);
            if (!string.IsNullOrEmpty(parent))
            {
                Directory.CreateDirectory(parent);
            }

            entry.ExtractToFile(destPath, overwrite: true);
        }
    }

    private static void UpdateLaunchModeConfig(string targetDir, string launchMode)
    {
        string cfgPath = Path.Combine(targetDir, "config.json");
        string examplePath = Path.Combine(targetDir, "config.example.json");

        JsonObject rootObj;
        if (File.Exists(cfgPath))
        {
            try
            {
                rootObj = JsonNode.Parse(File.ReadAllText(cfgPath))?.AsObject() ?? new JsonObject();
            }
            catch
            {
                rootObj = new JsonObject();
            }
        }
        else if (File.Exists(examplePath))
        {
            try
            {
                rootObj = JsonNode.Parse(File.ReadAllText(examplePath))?.AsObject() ?? new JsonObject();
            }
            catch
            {
                rootObj = new JsonObject();
            }
        }
        else
        {
            rootObj = new JsonObject();
        }

        rootObj["launchMode"] = launchMode;
        string json = rootObj.ToJsonString(new JsonSerializerOptions { WriteIndented = true });
        File.WriteAllText(cfgPath, json);
    }

    private static void StopRunningOverlay(string targetDir)
    {
        string overlayExe = Path.Combine(targetDir, "overlay", "AntigravitySplashOverlay.exe");
        if (File.Exists(overlayExe))
        {
            RunOverlayCli(overlayExe, $"--disable-watcher-mode --plugin-root \"{targetDir}\"");
        }

        foreach (var proc in Process.GetProcessesByName("AntigravitySplashOverlay"))
        {
            try
            {
                proc.Kill(entireProcessTree: false);
                proc.WaitForExit(1000);
            }
            catch
            {
                // Ignore already exited processes.
            }
            finally
            {
                proc.Dispose();
            }
        }
    }

    private static void RunOverlayCli(string exePath, string arguments)
    {
        try
        {
            using var proc = Process.Start(new ProcessStartInfo
            {
                FileName = exePath,
                Arguments = arguments,
                UseShellExecute = false,
                CreateNoWindow = true
            });
            proc?.WaitForExit(5000);
        }
        catch
        {
            // Do not crash installer if optional overlay CLI exits with warning.
        }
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
}
