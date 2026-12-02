using System.Text.Json;

namespace AntigravitySplashOverlay;

/// <summary>
/// Persists recent played Antigravity window signatures to avoid duplicate cold-start catch-up replays.
/// </summary>
internal static class PlayHistory
{
    private const int MaxEntries = 8;
    private static readonly TimeSpan RetentionWindow = TimeSpan.FromHours(24);
    private static readonly TimeSpan SameProcessWindow = TimeSpan.FromSeconds(15);
    private static readonly object Sync = new();
    private static readonly string HistoryPath = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "AntigravityWelcomeSplash",
        "last-played.json"
    );

    private sealed class PlayRecord
    {
        public uint Pid { get; set; }
        public long Hwnd { get; set; }
        public long ProcessCreationUtcTicks { get; set; }
        public long PlayedUtcTicks { get; set; }
    }

    public static bool HasPlayed(uint pid, IntPtr hwnd, long processCreationUtcTicks)
    {
        try
        {
            lock (Sync)
            {
                var records = LoadRecordsUnsafe();
                long nowTicks = DateTime.UtcNow.Ticks;
                long hwndVal = hwnd.ToInt64();

                foreach (var r in records)
                {
                    if (r.Pid != pid) continue;

                    bool sameWindow = r.Hwnd == hwndVal
                        && (processCreationUtcTicks == 0
                            || r.ProcessCreationUtcTicks == 0
                            || r.ProcessCreationUtcTicks == processCreationUtcTicks);
                    if (sameWindow)
                    {
                        return true;
                    }

                    bool recentSameProcess = processCreationUtcTicks > 0
                        && r.ProcessCreationUtcTicks == processCreationUtcTicks
                        && (nowTicks - r.PlayedUtcTicks) <= SameProcessWindow.Ticks;
                    if (recentSameProcess)
                    {
                        return true;
                    }
                }
            }
        }
        catch
        {
            // Ignore IO/parse failures so playback deduplication never blocks watcher startup.
        }

        return false;
    }

    public static void RecordPlayed(uint pid, IntPtr hwnd, long processCreationUtcTicks)
    {
        try
        {
            lock (Sync)
            {
                long nowTicks = DateTime.UtcNow.Ticks;
                long cutoffTicks = nowTicks - RetentionWindow.Ticks;
                long hwndVal = hwnd.ToInt64();

                var records = LoadRecordsUnsafe()
                    .Where(r => r.PlayedUtcTicks >= cutoffTicks && !(r.Pid == pid && r.Hwnd == hwndVal))
                    .ToList();

                records.Add(new PlayRecord
                {
                    Pid = pid,
                    Hwnd = hwndVal,
                    ProcessCreationUtcTicks = processCreationUtcTicks,
                    PlayedUtcTicks = nowTicks
                });

                if (records.Count > MaxEntries)
                {
                    records = records
                        .OrderByDescending(r => r.PlayedUtcTicks)
                        .Take(MaxEntries)
                        .ToList();
                }

                string? dir = Path.GetDirectoryName(HistoryPath);
                if (!string.IsNullOrEmpty(dir))
                {
                    Directory.CreateDirectory(dir);
                }

                File.WriteAllText(HistoryPath, JsonSerializer.Serialize(records));
            }
        }
        catch
        {
            // Ignore persistence errors.
        }
    }

    private static List<PlayRecord> LoadRecordsUnsafe()
    {
        if (!File.Exists(HistoryPath))
        {
            return new List<PlayRecord>();
        }

        string json = File.ReadAllText(HistoryPath);
        if (string.IsNullOrWhiteSpace(json))
        {
            return new List<PlayRecord>();
        }

        return JsonSerializer.Deserialize<List<PlayRecord>>(json) ?? new List<PlayRecord>();
    }
}
