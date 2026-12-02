using System.Diagnostics;
using System.Runtime.InteropServices;

namespace AntigravitySplashOverlay;

internal static class ExplorerLauncher
{
    private static readonly Guid CLSID_ShellWindows = new("9BA05972-F6A8-11CF-A442-00A0C90A8F39");
    private static readonly Guid SID_STopLevelBrowser = new("4C96BE40-915C-11CF-99D3-00AA004AE837");
    private static readonly Guid IID_IShellBrowser = new("000214E2-0000-0000-C000-000000000046");
    private static readonly Guid IID_IDispatch = new("00020400-0000-0000-C000-000000000046");

    private const int SWC_DESKTOP = 8;
    private const int SWFO_NEEDDISPATCH = 1;
    private const uint SVGIO_BACKGROUND = 0;

    private const uint CREATE_BREAKAWAY_FROM_JOB = 0x01000000;
    private const uint DETACHED_PROCESS = 0x00000008;
    private const uint CREATE_NO_WINDOW = 0x08000000;

    [ComImport, Guid("85CB6900-4D95-11CF-960C-0080C7F4EE85"), InterfaceType(ComInterfaceType.InterfaceIsDual)]
    private interface IShellWindows
    {
        int Count { get; }
        [return: MarshalAs(UnmanagedType.IDispatch)]
        object Item(object index);
        object _NewEnum();
        void Register([MarshalAs(UnmanagedType.IDispatch)] object pid, int hwnd, int swClass, out int plCookie);
        void RegisterPending(int lThreadId, ref object pvarloc, ref object pvarlocRoot, int swClass, out int plCookie);
        void Revoke(int lCookie);
        void OnNavigate(int lCookie, ref object pvarloc);
        void OnActivated(int lCookie, bool fActive);
        [return: MarshalAs(UnmanagedType.IDispatch)]
        object? FindWindowSW(ref object pvarloc, ref object pvarlocRoot, int swClass, out int pHWND, int swfwOptions);
    }

    [ComImport, Guid("6D5140C1-7436-11CE-8034-00AA006009FA"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    private interface IServiceProvider
    {
        [PreserveSig]
        int QueryService(ref Guid guidService, ref Guid riid, [MarshalAs(UnmanagedType.IUnknown)] out object? ppvObject);
    }

    [ComImport, Guid("000214E2-0000-0000-C000-000000000046"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    private interface IShellBrowser
    {
        void GetWindow(out IntPtr phwnd);
        void ContextSensitiveHelp(bool fEnterMode);
        void InsertMenusSB(IntPtr hmenuShared, IntPtr lpMenuWidths);
        void SetMenuSB(IntPtr hmenuShared, IntPtr holemenuRes, IntPtr hwndActiveObject);
        void RemoveMenusSB(IntPtr hmenuShared);
        void SetStatusTextSB([MarshalAs(UnmanagedType.LPWStr)] string pszStatusText);
        void EnableModelessSB(bool fEnable);
        void TranslateAcceleratorSB(IntPtr lpmsg, ushort wID);
        void BrowseObject(IntPtr pidl, uint wFlags);
        void GetViewStateStream(uint grfMode, out IntPtr ppStrm);
        void GetControlWindow(uint id, out IntPtr lphwnd);
        void SendControlMsg(uint id, uint uMsg, IntPtr wParam, IntPtr lParam, out IntPtr pret);
        void QueryActiveShellView([MarshalAs(UnmanagedType.Interface)] out IShellView? ppshv);
    }

    [ComImport, Guid("000214E3-0000-0000-C000-000000000046"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    private interface IShellView
    {
        void GetWindow(out IntPtr phwnd);
        void ContextSensitiveHelp(bool fEnterMode);
        void TranslateAccelerator(IntPtr pmsg);
        void EnableModeless(bool fEnable);
        void UIActivate(uint uState);
        void Refresh();
        void CreateViewWindow(IntPtr psvPrevious, IntPtr pfs, IntPtr psb, ref object prcView, out IntPtr phWnd);
        void DestroyViewWindow();
        void GetCurrentInfo(IntPtr pfs);
        void AddPropertySheetPages(uint dwReserved, IntPtr lpfn, IntPtr lparam);
        void SaveViewState();
        void SelectItem(IntPtr pidlItem, uint uFlags);
        void GetItemObject(uint uItem, ref Guid riid, [MarshalAs(UnmanagedType.IDispatch)] out object? ppv);
    }

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    private struct STARTUPINFO
    {
        public int cb;
        public string? lpReserved;
        public string? lpDesktop;
        public string? lpTitle;
        public int dwX;
        public int dwY;
        public int dwXSize;
        public int dwYSize;
        public int dwXCountChars;
        public int dwYCountChars;
        public int dwFillAttribute;
        public int dwFlags;
        public short wShowWindow;
        public short cbReserved2;
        public IntPtr lpReserved2;
        public IntPtr hStdInput;
        public IntPtr hStdOutput;
        public IntPtr hStdError;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct PROCESS_INFORMATION
    {
        public IntPtr hProcess;
        public IntPtr hThread;
        public uint dwProcessId;
        public uint dwThreadId;
    }

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern bool CreateProcessW(
        string? lpApplicationName,
        string lpCommandLine,
        IntPtr lpProcessAttributes,
        IntPtr lpThreadAttributes,
        bool bInheritHandles,
        uint dwCreationFlags,
        IntPtr lpEnvironment,
        string? lpCurrentDirectory,
        ref STARTUPINFO lpStartupInfo,
        out PROCESS_INFORMATION lpProcessInformation
    );

    [DllImport("kernel32.dll")]
    private static extern bool CloseHandle(IntPtr hObject);

    public static bool LaunchDetached(string exePath, string arguments, string workingDir)
    {
        if (TryLaunchViaExplorerCom(exePath, arguments, workingDir))
        {
            Logger.Info($"LaunchDetached succeeded via Explorer COM: {arguments}");
            return true;
        }

        if (TryCreateProcessBreakaway(exePath, arguments, workingDir, breakaway: true))
        {
            Logger.Info($"LaunchDetached succeeded via CREATE_BREAKAWAY_FROM_JOB: {arguments}");
            return true;
        }

        if (TryCreateProcessBreakaway(exePath, arguments, workingDir, breakaway: false))
        {
            Logger.Info($"LaunchDetached succeeded via DETACHED_PROCESS fallback: {arguments}");
            return true;
        }

        try
        {
            Process.Start(new ProcessStartInfo
            {
                FileName = exePath,
                Arguments = arguments,
                WorkingDirectory = workingDir,
                UseShellExecute = false,
                CreateNoWindow = true
            });
            Logger.Info($"LaunchDetached succeeded via Process.Start fallback: {arguments}");
            return true;
        }
        catch (Exception ex)
        {
            Logger.Info($"LaunchDetached failed completely: {ex.Message}");
            return false;
        }
    }

    private static bool TryLaunchViaExplorerCom(string exePath, string arguments, string workingDir)
    {
        object? shellWindowsObj = null;
        try
        {
            Type? shellWinType = Type.GetTypeFromCLSID(CLSID_ShellWindows);
            if (shellWinType == null) return false;
            shellWindowsObj = Activator.CreateInstance(shellWinType);
            if (shellWindowsObj is not IShellWindows shellWindows) return false;

            object empty1 = Type.Missing;
            object empty2 = Type.Missing;
            object? desktopDisp = shellWindows.FindWindowSW(ref empty1, ref empty2, SWC_DESKTOP, out _, SWFO_NEEDDISPATCH);
            if (desktopDisp is not IServiceProvider sp) return false;

            Guid sid = SID_STopLevelBrowser;
            Guid iidBrowser = IID_IShellBrowser;
            if (sp.QueryService(ref sid, ref iidBrowser, out object? browserObj) != 0 || browserObj is not IShellBrowser browser)
                return false;

            browser.QueryActiveShellView(out IShellView? shellView);
            if (shellView == null) return false;

            Guid iidDispatch = IID_IDispatch;
            shellView.GetItemObject(SVGIO_BACKGROUND, ref iidDispatch, out object? dispFolderView);
            if (dispFolderView == null) return false;

            dynamic folderView = dispFolderView;
            dynamic shellApp = folderView.Application;
            shellApp.ShellExecute(exePath, arguments, workingDir, "open", 0);
            return true;
        }
        catch (Exception ex)
        {
            Logger.Info($"Explorer COM launch fallback triggered: {ex.GetType().Name} - {ex.Message}");
            return false;
        }
        finally
        {
            if (shellWindowsObj != null && Marshal.IsComObject(shellWindowsObj))
            {
                try { Marshal.FinalReleaseComObject(shellWindowsObj); } catch { }
            }
        }
    }

    private static bool TryCreateProcessBreakaway(string exePath, string arguments, string workingDir, bool breakaway)
    {
        var si = new STARTUPINFO { cb = Marshal.SizeOf<STARTUPINFO>() };
        string cmdLine = $"\"{exePath}\" {arguments}";
        uint flags = DETACHED_PROCESS | CREATE_NO_WINDOW | (breakaway ? CREATE_BREAKAWAY_FROM_JOB : 0u);

        bool ok = CreateProcessW(
            null,
            cmdLine,
            IntPtr.Zero,
            IntPtr.Zero,
            false,
            flags,
            IntPtr.Zero,
            workingDir,
            ref si,
            out PROCESS_INFORMATION pi
        );
        if (!ok) return false;

        if (pi.hThread != IntPtr.Zero) CloseHandle(pi.hThread);
        if (pi.hProcess != IntPtr.Zero) CloseHandle(pi.hProcess);
        return true;
    }
}
