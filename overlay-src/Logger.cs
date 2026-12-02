namespace AntigravitySplashOverlay;

internal static class Logger
{
    private static readonly object Sync = new();
    private static readonly string LogPath = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "AntigravityWelcomeSplash",
        "watcher.log"
    );

    public static void Info(string message)
    {
        try
        {
            lock (Sync)
            {
                string? dir = Path.GetDirectoryName(LogPath);
                if (!string.IsNullOrEmpty(dir))
                {
                    Directory.CreateDirectory(dir);
                }

                if (File.Exists(LogPath) && new FileInfo(LogPath).Length > 32 * 1024)
                {
                    File.WriteAllText(LogPath, string.Empty);
                }

                string line = $"[{DateTime.Now:yyyy-MM-dd HH:mm:ss.fff}] {message}{Environment.NewLine}";
                File.AppendAllText(LogPath, line);
            }
        }
        catch
        {
            // 日志写入失败不影响主流程
        }
    }
}
