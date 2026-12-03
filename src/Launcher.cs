using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;

[assembly: AssemblyTitle("Bob's Island")]
[assembly: AssemblyProduct("Bob's Island")]
[assembly: AssemblyVersion("1.0.0.0")]

static class IslandLauncher
{
    [STAThread]
    static int Main(string[] args)
    {
        string dir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "BobsIsland");
        Directory.CreateDirectory(dir);
        string file = Path.Combine(dir, "BobsIsland.html");
        using (Stream src = Assembly.GetExecutingAssembly().GetManifestResourceStream("BobsIsland.html"))
        using (FileStream dst = File.Create(file))
            src.CopyTo(dst);
        if (args.Length > 0 && args[0] == "--extract") return 0;

        string url = new Uri(file).AbsoluteUri;
        string[] roots = {
            Environment.GetEnvironmentVariable("ProgramFiles(x86)"),
            Environment.GetEnvironmentVariable("ProgramFiles"),
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData)
        };
        string[] browsers = { @"Microsoft\Edge\Application\msedge.exe", @"Google\Chrome\Application\chrome.exe" };
        foreach (string browser in browsers)
            foreach (string root in roots)
            {
                if (string.IsNullOrEmpty(root)) continue;
                string exe = Path.Combine(root, browser);
                if (!File.Exists(exe)) continue;
                Process.Start(exe, "--app=\"" + url + "\" --window-size=1186,759");
                return 0;
            }
        Process.Start(file); // no Edge or Chrome: open in the default browser
        return 0;
    }
}
