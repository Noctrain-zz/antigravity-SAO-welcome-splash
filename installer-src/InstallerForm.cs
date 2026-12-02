using System.Drawing.Drawing2D;

namespace SplashInstaller;

internal sealed class InstallerForm : Form
{
    private readonly string _targetDir;
    private readonly RadioButton _rbZeroDaemon;
    private readonly RadioButton _rbWatcher;
    private readonly Button _btnInstall;
    private readonly Button _btnUninstall;
    private readonly Label _lblPath;
    private readonly Label _lblStatus;

    public InstallerForm()
    {
        _targetDir = Program.ResolveDefaultPluginDir();

        Text = "Antigravity SAO Welcome Splash v1.6.1 — 安装向导";
        ClientSize = new Size(560, 420);
        FormBorderStyle = FormBorderStyle.FixedDialog;
        MaximizeBox = false;
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = Color.FromArgb(11, 15, 27);
        ForeColor = Color.FromArgb(241, 245, 249);
        Font = new Font("Microsoft YaHei UI", 9.5f, FontStyle.Regular);

        var header = new Panel
        {
            Location = new Point(24, 20),
            Size = new Size(512, 68),
            BackColor = Color.Transparent
        };
        header.Paint += (_, e) =>
        {
            e.Graphics.SmoothingMode = SmoothingMode.AntiAlias;
            DrawSparkle(e.Graphics, 24, 34, 18);
        };

        var lblTitle = new Label
        {
            Text = "Antigravity SAO Welcome Splash v1.6.1",
            Location = new Point(56, 12),
            Size = new Size(440, 26),
            Font = new Font("Microsoft YaHei UI", 12.5f, FontStyle.Bold),
            ForeColor = Color.FromArgb(248, 250, 252)
        };
        var lblSub = new Label
        {
            Text = "图形化一键安装与卸载向导（零侵入修改，不改动 Antigravity 本体）",
            Location = new Point(56, 40),
            Size = new Size(440, 20),
            ForeColor = Color.FromArgb(148, 163, 184)
        };
        header.Controls.Add(lblTitle);
        header.Controls.Add(lblSub);
        Controls.Add(header);

        var card = new Panel
        {
            Location = new Point(24, 98),
            Size = new Size(512, 202),
            BackColor = Color.FromArgb(19, 26, 44)
        };
        card.Paint += (_, e) =>
        {
            using var pen = new Pen(Color.FromArgb(42, 255, 255, 255), 1f);
            e.Graphics.DrawRectangle(pen, 0, 0, card.Width - 1, card.Height - 1);
        };

        var lblModeTitle = new Label
        {
            Text = "选择冷启动触发模式：",
            Location = new Point(18, 16),
            Size = new Size(476, 22),
            Font = new Font("Microsoft YaHei UI", 9.5f, FontStyle.Bold),
            ForeColor = Color.FromArgb(226, 232, 240)
        };

        _rbZeroDaemon = new RadioButton
        {
            Text = "零常驻模式（推荐）— 0 后台进程、0 开机自启，创建桌面快捷方式启动",
            Location = new Point(20, 46),
            Size = new Size(474, 36),
            ForeColor = Color.FromArgb(241, 245, 249),
            BackColor = Color.Transparent,
            Checked = true
        };

        _rbWatcher = new RadioButton
        {
            Text = "后台监听模式 — 约 5 MB 轻量托盘守护，从任务栏或任意入口直接触发",
            Location = new Point(20, 86),
            Size = new Size(474, 36),
            ForeColor = Color.FromArgb(203, 213, 225),
            BackColor = Color.Transparent
        };

        _lblPath = new Label
        {
            Text = $"安装目录：{_targetDir}",
            Location = new Point(18, 136),
            Size = new Size(476, 46),
            ForeColor = Color.FromArgb(148, 163, 184)
        };

        card.Controls.Add(lblModeTitle);
        card.Controls.Add(_rbZeroDaemon);
        card.Controls.Add(_rbWatcher);
        card.Controls.Add(_lblPath);
        Controls.Add(card);

        _btnInstall = new Button
        {
            Text = "一键安装 / 更新",
            Location = new Point(24, 318),
            Size = new Size(340, 42),
            FlatStyle = FlatStyle.Flat,
            BackColor = Color.FromArgb(59, 130, 246),
            ForeColor = Color.White,
            Font = new Font("Microsoft YaHei UI", 10f, FontStyle.Bold),
            Cursor = Cursors.Hand
        };
        _btnInstall.FlatAppearance.BorderSize = 0;
        _btnInstall.Click += async (_, _) => await RunActionAsync(isUninstall: false);

        _btnUninstall = new Button
        {
            Text = "彻底卸载",
            Location = new Point(376, 318),
            Size = new Size(160, 42),
            FlatStyle = FlatStyle.Flat,
            BackColor = Color.FromArgb(30, 41, 59),
            ForeColor = Color.FromArgb(226, 232, 240),
            Cursor = Cursors.Hand
        };
        _btnUninstall.FlatAppearance.BorderColor = Color.FromArgb(71, 85, 105);
        _btnUninstall.Click += async (_, _) => await RunActionAsync(isUninstall: true);

        _lblStatus = new Label
        {
            Location = new Point(24, 372),
            Size = new Size(512, 34),
            ForeColor = Color.FromArgb(134, 239, 172),
            Text = string.Empty
        };

        Controls.Add(_btnInstall);
        Controls.Add(_btnUninstall);
        Controls.Add(_lblStatus);

        RefreshState();
    }

    private void RefreshState()
    {
        bool installed = Program.IsPluginInstalled(_targetDir);
        _btnUninstall.Enabled = installed;
        _btnInstall.Text = installed ? "更新配置 / 重新安装" : "一键安装";
        if (installed)
        {
            string mode = Program.ReadInstalledLaunchMode(_targetDir);
            _rbZeroDaemon.Checked = mode != "watcher";
            _rbWatcher.Checked = mode == "watcher";
            _lblStatus.ForeColor = Color.FromArgb(148, 163, 184);
            _lblStatus.Text = "检测到已安装，可直接切换模式更新或点击右侧彻底卸载。";
        }
        else
        {
            _lblStatus.ForeColor = Color.FromArgb(148, 163, 184);
            _lblStatus.Text = "准备就绪：点击「一键安装」完成部署，之后在 Antigravity 插件中启用即可。";
        }
    }

    private async Task RunActionAsync(bool isUninstall)
    {
        _btnInstall.Enabled = false;
        _btnUninstall.Enabled = false;
        string mode = _rbWatcher.Checked ? "watcher" : "zero-daemon";

        try
        {
            _lblStatus.ForeColor = Color.FromArgb(147, 197, 253);
            _lblStatus.Text = isUninstall ? "正在清理守护进程并卸载..." : "正在解压插件并配置启动入口...";

            await Task.Run(() =>
            {
                if (isUninstall)
                {
                    Program.UninstallPlugin(_targetDir, removeShortcut: true);
                }
                else
                {
                    Program.InstallPlugin(_targetDir, mode, createShortcut: true);
                }
            });

            _lblStatus.ForeColor = Color.FromArgb(134, 239, 172);
            if (isUninstall)
            {
                _lblStatus.Text = "已完成彻底卸载，后台守护与快捷方式已全部清理。";
            }
            else if (mode == "watcher")
            {
                _lblStatus.Text = "安装完成！已开启后台轻量守护，请在 Antigravity 中启用本插件。";
            }
            else
            {
                _lblStatus.Text = "安装完成！已在桌面生成「Antigravity (Link Start)」，并在插件面板启用即可。";
            }
        }
        catch (Exception ex)
        {
            _lblStatus.ForeColor = Color.FromArgb(252, 165, 165);
            _lblStatus.Text = $"操作失败：{ex.Message}";
        }
        finally
        {
            _btnInstall.Enabled = true;
            _btnUninstall.Enabled = Program.IsPluginInstalled(_targetDir);
            _btnInstall.Text = Program.IsPluginInstalled(_targetDir) ? "更新配置 / 重新安装" : "一键安装";
        }
    }

    private static void DrawSparkle(Graphics g, float cx, float cy, float R)
    {
        float c = R * (1f - 6.627f / 12f);
        using var path = new GraphicsPath();
        path.AddBezier(cx, cy - R, cx, cy - c, cx + c, cy, cx + R, cy);
        path.AddBezier(cx + R, cy, cx + c, cy, cx, cy + c, cx, cy + R);
        path.AddBezier(cx, cy + R, cx, cy + c, cx - c, cy, cx - R, cy);
        path.AddBezier(cx - R, cy, cx - c, cy, cx, cy - c, cx, cy - R);
        path.CloseFigure();

        using var brush = new LinearGradientBrush(
            new PointF(cx - R, cy - R),
            new PointF(cx + R, cy + R),
            Color.FromArgb(138, 180, 248),
            Color.FromArgb(66, 133, 244)
        );
        g.FillPath(brush, path);
    }
}
