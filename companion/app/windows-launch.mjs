// Run manually from Windows-Setup.cmd or the desktop app's opt-in buttons.
// The URL handler points directly to
// node.exe and server.mjs, never to this setup program or a shell.
import {execFileSync,spawn} from 'node:child_process';
import {createInterface} from 'node:readline/promises';
import {win32 as path,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

export function handlerCommand(node,server){
 for(const endpoint of [node,server]){
  if(typeof endpoint!=='string'||!/^[A-Za-z]:\\/.test(endpoint)||path.normalize(endpoint)!==endpoint||
     /[%"*?<>\x00-\x1f|:]/.test(endpoint.slice(2)))throw Error('unsafe-path');
 }
 if(path.basename(node).toLowerCase()!=='node.exe'||path.basename(server)!=='server.mjs'||
    path.basename(path.dirname(server))!=='app')throw Error('unexpected-file');
 return '"'+node+'" "'+server+'" --connect';
}

// Only fixed key names are used. No URL, user text or file path is evaluated
// as PowerShell code. The command line is stored as literal REG_SZ data.
export const registryScript=String.raw`
$ErrorActionPreference = 'Stop'
$slug = 'forma-companion'
$path = 'Software\Classes\' + $slug
$command = $env:FORMA_REG_COMMAND
$owner = 'Forma.Companion.1'
$label = 'URL:Forma Companion'
$kind = [Microsoft.Win32.RegistryValueKind]::String
$user = [Microsoft.Win32.Registry]::CurrentUser
function Test-FormaRegistryString($key,$name,$value) {
    return ($key.GetValueNames() -contains $name -and $key.GetValueKind($name) -eq $kind -and $key.GetValue($name) -ceq $value)
}
function Test-FormaRegistration($key) {
    if ($null -eq $key -or $key.ValueCount -ne 3 -or $key.SubKeyCount -ne 1) { return $false }
    if (!(Test-FormaRegistryString $key '' $label)) { return $false }
    if (!(Test-FormaRegistryString $key 'URL Protocol' '')) { return $false }
    if (!(Test-FormaRegistryString $key 'FormaOwner' $owner)) { return $false }
    foreach ($name in @('shell','shell\open','shell\open\command')) {
        $part = $key.OpenSubKey($name)
        if ($null -eq $part) { return $false }
        try {
            if ($name -eq 'shell\open\command') {
                return ($part.SubKeyCount -eq 0 -and $part.ValueCount -eq 1 -and (Test-FormaRegistryString $part '' $command))
            }
            if ($part.SubKeyCount -ne 1 -or $part.ValueCount -ne 0) { return $false }
        } finally { $part.Dispose() }
    }
    return $false
}
function Set-FormaRegistration {
    if (!$command) { return 'error' }
    $key = $user.OpenSubKey($path)
    if ($null -ne $key) {
        try { if (!(Test-FormaRegistration $key)) { return 'conflict' } }
        finally { $key.Dispose() }
    }
    if ($env:FORMA_REG_ACTION -eq 'remove') {
        if ($null -eq $key) { return 'missing' }
        foreach ($suffix in @('\shell\open\command','\shell\open','\shell','')) {
            $user.DeleteSubKey($path + $suffix)
        }
        return 'removed'
    }
    if ($env:FORMA_REG_ACTION -ne 'enable') { return 'error' }
    if ($null -ne [Microsoft.Win32.Registry]::LocalMachine.OpenSubKey($path)) { return 'conflict' }
    $choice = $user.OpenSubKey('Software\Microsoft\Windows\Shell\Associations\UrlAssociations\' + $slug + '\UserChoice')
    if ($null -ne $choice -and $choice.GetValue('ProgId','') -notin @('',$slug)) { return 'conflict' }
    $merged = [Microsoft.Win32.Registry]::ClassesRoot.OpenSubKey($slug)
    if ($null -ne $merged) {
        if ($null -eq $key -or !(Test-FormaRegistration $merged)) { return 'conflict' }
        return 'exists'
    }
    if ($null -ne $key) { return 'conflict' }
    $key = $user.CreateSubKey($path)
    try {
        if ($key.SubKeyCount -ne 0 -or $key.ValueCount -ne 0) { return 'conflict' }
        $key.SetValue('FormaOwner',$owner,$kind)
        $key.SetValue('',$label,$kind)
        $key.SetValue('URL Protocol','',$kind)
        $leaf = $key.CreateSubKey('shell\open\command')
        try {
            if ($leaf.SubKeyCount -ne 0 -or $leaf.ValueCount -ne 0) { return 'conflict' }
            $leaf.SetValue('',$command,$kind)
        } finally { $leaf.Dispose() }
        if (!(Test-FormaRegistration $key)) { return 'error' }
    } finally { $key.Dispose() }
    return 'enabled'
}
Set-FormaRegistration
`;

function register(action,command){
 const system=path.join(process.env.SystemRoot,'System32');
 const exe=path.join(system,'WindowsPowerShell','v1.0','powershell.exe');
 return execFileSync(exe,['-NoLogo','-NoProfile','-NonInteractive','-Command',registryScript],{
  shell:false,windowsHide:true,cwd:system,timeout:15000,encoding:'utf8',
  env:{...process.env,FORMA_REG_ACTION:action,FORMA_REG_COMMAND:command},
  stdio:['ignore','pipe','pipe']
 }).trim();
}

function openConnection(){
 const system=path.join(process.env.SystemRoot,'System32');
 const target='http://127.0.0.1:4719/connect';
 console.log('浏览器没有自动打开时，请在这台电脑访问 '+target);
 const proc=spawn(path.join(system,'rundll32.exe'),['url.dll,FileProtocolHandler',target],
  {cwd:system,shell:false,windowsHide:true,detached:true,stdio:'ignore'});
 proc.on('error',()=>console.warn('请在自己的浏览器中手动打开上面的网址。'));
 proc.unref();
}

export async function runSetup(choice,{command,change,start,open}){
 const action=choice.trim().toUpperCase();
 if(!['Y','R'].includes(action))return 'cancel';
 const outcome=change(action==='R'?'remove':'enable',command);
 if(action==='Y'&&['enabled','exists'].includes(outcome)){
  const server=await start();
  // Only our own successful bind may open a page, never an unknown listener.
  if(server.listening)open();
  else server.once('listening',open);
 }
 return outcome;
}

export function desktopSetup(args,command,change){
 if(args.length!==1||!['--register','--unregister'].includes(args[0]))throw Error('setup');
 const result=change(args[0]==='--register'?'enable':'remove',command);
 if(result==='conflict')return {result,code:2};
 if(['enabled','exists','removed','missing'].includes(result))return {result,code:0};
 return {result:'error',code:1};
}
async function main(){
 if(process.platform!=='win32'||!process.env.SystemRoot)throw Error('setup');
 const command=handlerCommand(process.execPath,fileURLToPath(new URL('./server.mjs',import.meta.url)));
 if(process.argv.length>2){
  const {result,code}=desktopSetup(process.argv.slice(2),command,register);
  console.log(result);process.exitCode=code;return;
 }
 if(!process.stdin.isTTY)throw Error('setup');
 const {start}=await import('./server.mjs');
 console.log('Forma · 电脑伴侣  |  Windows 当前用户');
 console.log('启用后，网页可请求通过 forma-companion://start 打开此电脑的 Forma 服务。');
 console.log('唤起不会自动登录、调用模型或传入网页数据。不会添加开机启动项。');
 console.log('首次启用会启动服务并打开本机连接页，由你决定是否登录。');
 console.log('请保留此目录。移动或删除前，再次运行此程序并输入 R 移除关联。');
 console.log('将要使用的启动命令\n'+command);
 const prompt=createInterface({input:process.stdin,output:process.stdout});
 let choice;
 try {choice=await prompt.question('输入 Y 同意启用并启动，R 移除关联，直接回车取消  ')}
 finally {prompt.close()}
 const result=await runSetup(choice,{command,change:register,start,open:openConnection});
 const messages={
  enabled:'已启用。请保持窗口开启，按 Ctrl+C 停止本次服务。',
  exists:'此目录已经启用。若伴侣已在运行，请返回原来的本机工作台。',
  removed:'已移除本目录的协议关联。正在运行的伴侣可单独关闭。',
  missing:'当前用户没有设置这项关联。',
  conflict:'发现其他程序、其他目录或不匹配的协议关联，已停止操作。请在原目录移除旧关联。',
  cancel:'已取消。'
 };
 console.log(messages[result]||'未能确认设置结果。请使用 Start-Forma.cmd 手动启动。');
 if(!messages[result]||result==='conflict')process.exitCode=1;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 main().catch(()=>{if(process.argv.length>2)console.log('error');else console.error('设置未完成。请使用本地固定目录，路径中不含百分号。也可双击 Start-Forma.cmd 手动启动。');process.exitCode=1});
}
