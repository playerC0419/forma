using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Net;
using System.Reflection;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Forms;

[assembly: AssemblyTitle("Forma")]
[assembly: AssemblyDescription("Forma 电脑伴侣")]
[assembly: AssemblyProduct("Forma")]
[assembly: AssemblyVersion("1.2.1.0")]

internal sealed class Forma : Form
{
    const string Address = "http://127.0.0.1:4719/";
    readonly Label state = new Label(), info = new Label(), help = new Label();
    readonly Button open = new Button(), closeApp = new Button(), enable = new Button(), disable = new Button();
    Process owned;
    string root;
    bool busy, other, closing;
    static readonly string[] permitted = (
        "runtime/LICENSE runtime/node.exe app/connect.mjs app/plan.mjs app/brain.mjs app/studio.mjs app/server.mjs app/network.mjs app/package.json app/windows-launch.mjs").Split(' ');
    static readonly string[] assets = (
        "app.js apple-touch-icon.png art.js boot.js brand.svg brief.css brief.js companion.css companion.js connect.css directions.js discover.css discover.js discovery-client.js engine.js explore.css explore.js fusion.css fusion.js handoff.js icon-192.png icon-512.png icons.js index.html lab.css lab.js manifest.webmanifest modes.css preferences.js profile.js qr.svg reverse.css reverse.js story-pictures.js style.css templates.js trip-pictures.js trip-planner.js visual-pictures.js work-pictures.js").Split(' ');

    [STAThread]
    static void Main(string[] args)
    {
        if (args.Length==1 && args[0]=="--check-package") {
            try {
                string dir=Prepare();
                if (Ready()) throw new IOException();
                var setup=new ProcessStartInfo(Path.Combine(dir,@"runtime\node.exe"),"app/server.mjs");
                setup.UseShellExecute=false;setup.CreateNoWindow=true;setup.WorkingDirectory=dir;
                using(var child=Process.Start(setup)) {
                    try {
                        for(int i=0;i<35 && !child.HasExited;i++) {
                            System.Threading.Thread.Sleep(200);
                            if (!Ready() || !CurrentVersion() || child.HasExited) continue;
                            var req=(HttpWebRequest)WebRequest.Create(Address+"connect");
                            req.AllowAutoRedirect=false;req.Proxy=null;req.Timeout=3000;
                            using(var res=(HttpWebResponse)req.GetResponse())
                            using(var input=new StreamReader(res.GetResponseStream())) {
                                string page=input.ReadToEnd();
                                if(res.StatusCode==HttpStatusCode.OK && page.Contains("使用 ChatGPT 继续") && page.Contains("本机伴侣 1.2.1")) return;
                            }
                            break;
                        }
                        throw new IOException();
                    } finally {if(!child.HasExited){child.Kill();child.WaitForExit(2500);}}
                }
            } catch {Environment.ExitCode=1;return;}
        }
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(new Forma());
    }

    Forma()
    {
        Text = "Forma · 电脑伴侣 1.2.1";
        Icon = System.Drawing.Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition = FormStartPosition.CenterScreen;
        FormBorderStyle = FormBorderStyle.FixedSingle;
        MaximizeBox = false;
        Font = new Font("Microsoft YaHei UI", 10);
        BackColor = Color.FromArgb(245, 248, 255);
        ForeColor = Color.FromArgb(30, 51, 87);
        AutoScaleMode = AutoScaleMode.Dpi;
        AutoScaleDimensions = new SizeF(96,96);
        ClientSize = new Size(478,326);
        Label logo = new Label();
        logo.Font = new Font(Font.FontFamily, 16, FontStyle.Bold);
        logo.Image = new Bitmap(Icon.ToBitmap(),new Size(30,30));
        logo.ImageAlign = ContentAlignment.MiddleLeft;
        Place(logo, "      Forma", 25, 16, 405, 38);
        state.Font = new Font(Font.FontFamily, 12, FontStyle.Bold);
        Place(state, "正在准备工作台…", 26, 64, 425, 30);
        Place(info, "首次运行会在当前用户的应用数据目录中准备文件。", 26, 98, 428, 46);
        Place(open, "打开登录页", 26, 148, 251, 43);
        open.BackColor = Color.FromArgb(37, 92, 219);
        open.ForeColor = Color.White;
        Place(closeApp, "停止并退出", 289, 148, 162, 43);
        Place(help, "可选 · 允许网页唤起后，便可从 Forma 网站启动伴侣。", 26, 205, 427, 46);
        Place(enable, "允许网页唤起", 26, 257, 202, 39);
        Place(disable, "取消网页唤起", 239, 257, 212, 39);
        open.Click += async delegate { if (Running() || other) OpenLogin(); else await StartService(); };
        enable.Click += async delegate { await Register(true); };
        disable.Click += async delegate { await Register(false); };
        closeApp.Click += delegate { Close(); };
        Shown += async delegate { await StartService(); };
        FormClosing += delegate(object sender, FormClosingEventArgs e) {
            if (busy && e.CloseReason == CloseReason.UserClosing) { e.Cancel = true; return; }
            closing = true;
            StopOwnService();
        };
    }

    void Place(Control c, string text, int x, int y, int w, int h)
    {
        c.Text = text; c.SetBounds(x,y,w,h);
        if (c is Button) {
            Button b = (Button)c;
            b.FlatStyle = FlatStyle.Flat;
            b.FlatAppearance.BorderColor = Color.FromArgb(204,219,247);
            b.BackColor = Color.White;
            b.Cursor = Cursors.Hand;
        }
        Controls.Add(c);
    }
    static string Digest(Stream s) {
        using (var sha = SHA256.Create()) return BitConverter.ToString(sha.ComputeHash(s)).Replace("-","");
    }
    static void DirectorySafe(string path) {
        var dir = Directory.CreateDirectory(path);
        if ((dir.Attributes & FileAttributes.ReparsePoint) != 0) throw new InvalidDataException();
    }
    static void Check(string path,string fingerprint) {
        if ((File.GetAttributes(path) & FileAttributes.ReparsePoint) != 0) throw new InvalidDataException();
        using (var f = File.OpenRead(path)) if (Digest(f) != fingerprint) throw new InvalidDataException();
    }
    static string Prepare()
    {
        var exe = Assembly.GetExecutingAssembly();
        string expected;
        using (var r = new StreamReader(exe.GetManifestResourceStream("Forma.Hash"))) expected = r.ReadToEnd().Trim();
        using (var stream = exe.GetManifestResourceStream("Forma.Payload")) {
            if (Digest(stream) != expected) throw new InvalidDataException();
            stream.Position = 0;
            var baseDir = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
            if (string.IsNullOrEmpty(baseDir) || !Path.IsPathRooted(baseDir)) throw new IOException();
            foreach (string part in new string[] {"Forma","Desktop","v1.2.1-"+expected.Substring(0,16)}) {
                baseDir = Path.Combine(baseDir,part);
                DirectorySafe(baseDir);
            }
            foreach (string d in new string[] {"runtime","app","app/public"}) DirectorySafe(Path.Combine(baseDir,d));
            var required = new HashSet<string>(permitted,StringComparer.Ordinal);
            foreach (string asset in assets) required.Add("app/public/"+asset);
            using (var z = new ZipArchive(stream,ZipArchiveMode.Read)) {
                foreach (var entry in z.Entries) {
                    string name = entry.FullName;
                    if (name=="Start-Forma.cmd" || name=="Windows-Setup.cmd" || name=="README.txt") continue;
                    if (!required.Remove(name) || entry.Length>160L*1024*1024) throw new InvalidDataException();
                    string path = Path.Combine(baseDir,name.Replace('/','\\'));
                    string fingerprint;
                    using (var s = entry.Open()) fingerprint = Digest(s);
                    if (!File.Exists(path)) {
                        string temporary = path+"."+Guid.NewGuid().ToString("N")+".tmp";
                        try {
                            using (var output = new FileStream(temporary,FileMode.CreateNew,FileAccess.Write,FileShare.None))
                            using (var input = entry.Open()) input.CopyTo(output);
                            Check(temporary,fingerprint);
                            try { File.Move(temporary,path); } catch (IOException) { if (!File.Exists(path)) throw; }
                        } finally { if (File.Exists(temporary)) File.Delete(temporary); }
                    }
                    Check(path,fingerprint);
                }
            }
            if (required.Count != 0) throw new InvalidDataException();
            return baseDir;
        }
    }
    ProcessStartInfo Node(string arguments)
    {
        var config = new ProcessStartInfo(Path.Combine(root,@"runtime\node.exe"), arguments);
        config.UseShellExecute = false;
        config.CreateNoWindow = true;
        config.WorkingDirectory = root;
        foreach (string k in ("NODE_OPTIONS NODE_PATH NODE_DEBUG NODE_DEBUG_NATIVE NODE_EXTRA_CA_CERTS NODE_TLS_REJECT_UNAUTHORIZED NODE_REDIRECT_WARNINGS NODE_V8_COVERAGE NODE_COMPILE_CACHE NODE_REPL_EXTERNAL_MODULE NODE_USE_ENV_PROXY SSLKEYLOGFILE SSL_CERT_FILE SSL_CERT_DIR OPENSSL_CONF OPENSSL_MODULES FORMA_QA FORMA_DATA").Split(' '))
            config.EnvironmentVariables.Remove(k);
        return config;
    }
    bool Running() { return owned != null && !owned.HasExited; }
    void StopOwnService()
    {
        if (owned == null) return;
        try { if (!owned.HasExited) { owned.Kill(); owned.WaitForExit(2000); } }
        catch (InvalidOperationException) {} catch (System.ComponentModel.Win32Exception) {}
        owned.Dispose(); owned = null;
    }
    static bool Ready()
    {
        try {
            var req = (HttpWebRequest)WebRequest.Create(Address);
            req.Proxy = null; req.Timeout = req.ReadWriteTimeout = 550;
            req.AllowAutoRedirect = false;
            using (var res = (HttpWebResponse)req.GetResponse())
            using (var input = new StreamReader(res.GetResponseStream())) {
                if (res.StatusCode != HttpStatusCode.OK || res.ContentLength > 32768) return false;
                char[] chars = new char[16384];
                var html = new string(chars,0,input.ReadBlock(chars,0,chars.Length));
                return html.Contains("Forma") && html.Contains("id=\"pcPlan\"") && html.Contains("companion.css");
            }
        } catch { return false; }
    }
    static bool CurrentVersion()
    {
        try {
            var req=(HttpWebRequest)WebRequest.Create(Address+"companion-version");
            req.Proxy=null;req.Timeout=req.ReadWriteTimeout=1000;req.AllowAutoRedirect=false;
            using(var res=(HttpWebResponse)req.GetResponse())
            using(var input=new StreamReader(res.GetResponseStream())) {
                char[] text=new char[12];
                return res.StatusCode==HttpStatusCode.OK && new string(text,0,input.ReadBlock(text,0,text.Length))=="1.2.1";
            }
        } catch { return false; }
    }
    void Busy(bool value)
    {
        busy = value;
        open.Enabled = closeApp.Enabled = !value;
        enable.Enabled = disable.Enabled = !value && root != null;
    }
    void OpenLogin()
    {
        try { Process.Start(new ProcessStartInfo(Address+"connect") { UseShellExecute=true }); }
        catch { info.Text = "请在浏览器中访问 "+Address+"connect"; }
    }
    async Task StartService()
    {
        Busy(true);
        other = false; state.Text = "正在启动 Forma…";
        try {
            root = await Task.Run(new Func<string>(Prepare));
            if (closing) return;
            other = await Task.Run(new Func<bool>(Ready));
            if (closing) return;
            if (other) {
                if (!await Task.Run(new Func<bool>(CurrentVersion))) {
                    if (closing) return;
                    other=false;
                    state.Text="已有其他版本的伴侣在运行";
                    info.Text="请先在原伴侣窗口停止并退出，再点击下方的重新启动。关闭原伴侣会结束原有登录。";
                    return;
                }
                if (closing) return;
                state.Text = "本机已有伴侣在运行";
                info.Text = "如果这是你已开启的 Forma，请点击打开登录页。退出此窗口不会中断原有服务。";
                open.Text = "打开登录页"; closeApp.Text = "退出窗口"; return;
            }
            StopOwnService();
            owned = Process.Start(Node("app/server.mjs"));
            for (int i=0;i<42;i++) {
                await Task.Delay(180);
                if (closing) return;
                if (!Running()) break;
                bool ready = await Task.Run(new Func<bool>(Ready));
                if (closing) return;
                if (ready && Running() && CurrentVersion()) {
                    state.Text = "本机工作台已就绪";
                    info.Text = "在浏览器中登录 ChatGPT 并授权。使用时请保持本窗口打开，退出将清除本次登录。";
                    open.Text = "重新打开登录页"; closeApp.Text = "停止并退出";
                    OpenLogin(); return;
                }
            }
            throw new IOException();
        } catch (InvalidDataException) {
            state.Text = "伴侣文件未通过校验";
            info.Text = "请使用来自 Forma 发布页的完整文件。";
        } catch {
            state.Text = "暂时无法启动";
            info.Text = "请检查当前用户目录是否可写、是否有其他程序占用本机 4719 端口。";
        } finally {
            if (!closing) {
                if (!other && !Running()) { open.Text = "重新启动"; closeApp.Text = "退出窗口"; }
                Busy(false);
            }
        }
    }
    async Task Register(bool on)
    {
        if (on && MessageBox.Show(this, "允许浏览器通过 forma-companion:// 启动伴侣？此选项仅影响当前 Windows 用户，不会自动授权 ChatGPT。", "允许网页唤起",MessageBoxButtons.YesNo,MessageBoxIcon.Question,MessageBoxDefaultButton.Button2)!=DialogResult.Yes) return;
        Busy(true);
        try {
            string checkedDir = await Task.Run(new Func<string>(Prepare));
            if (closing || checkedDir!=root) return;
            var args=Node("app/windows-launch.mjs "+(on?"--register":"--unregister"));
            using (Process p = Process.Start(args)) {
                if (!await Task.Run<bool>(()=>p.WaitForExit(12000))) throw new IOException();
                if (p.ExitCode==2) { help.Text="已有其他程序或版本在使用此链接。请先从原版本取消关联。";return; }
                if (p.ExitCode!=0) throw new IOException();
                help.Text=on?"网页唤起已开启。以后可在 Forma 网站点击启动伴侣。":"已取消网页唤起。仍可双击 Forma.exe 打开。";
            }
        } catch { help.Text = "操作未完成。你仍可双击 Forma.exe 打开伴侣。"; }
        finally { if (!closing) Busy(false); }
    }
}
