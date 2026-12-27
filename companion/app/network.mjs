// Apply the current user's existing network route inside this Node process only.
// Run once before issuing requests. Do not attach secrets or proxy URLs to diagnostics.
import * as http from 'node:http';
import {execFile} from 'node:child_process';
import {win32} from 'node:path';
import {promisify} from 'node:util';

const execute=promisify(execFile);
const localHosts='localhost,localhost.,.localhost,127.0.0.1,127.0.0.0-127.255.255.255,[::1],::1';

// Ask Windows about these two origins only. Neither URI contains a callback,
// account, code, or user input. Never return a credential-bearing proxy URI.
const probe=`
$ErrorActionPreference = 'Stop'
$proxy = [System.Net.WebRequest]::GetSystemWebProxy()
$routes = @(foreach ($site in 'https://auth.openai.com/', 'https://api.openai.com/') {
  $target = [Uri]$site
  $via = $proxy.GetProxy($target)
  if ($null -eq $via -or $via -eq $target) { 'direct'; continue }
  if ($via.Scheme -notin 'http','https' -or $via.UserInfo -or $via.Query -or $via.Fragment -or $via.AbsolutePath -ne '/') { exit 2 }
  $via.AbsoluteUri
})
ConvertTo-Json -Compress -InputObject $routes
`;

async function windowsRoutes(env) {
 const root=env.SystemRoot;
 if(!root||!win32.isAbsolute(root))throw Error('system');
 const exe=win32.join(root,'System32','WindowsPowerShell','v1.0','powershell.exe');
 const {stdout}=await execute(exe,['-NoLogo','-NoProfile','-NonInteractive','-Command',probe],{
  windowsHide:true,shell:false,timeout:3200,maxBuffer:8192,encoding:'utf8',
  cwd:win32.dirname(exe),env:{SystemRoot:root,WINDIR:root,TEMP:env.TEMP,TMP:env.TMP,USERPROFILE:env.USERPROFILE,LOCALAPPDATA:env.LOCALAPPDATA}
 });
 return JSON.parse(stdout.trim());
}

function cleanRoute(value){
 if(typeof value!=='string'||!/^https?:\/\/[^\s\\/?#@]+\/?$/i.test(value))throw Error('proxy');
 const url=new URL(value);
 if(!url.hostname||url.username||url.password||url.port==='0')throw Error('proxy');
 return url.origin;
}

export async function configureNetwork({
 env=process.env,platform=process.platform,discover=windowsRoutes,apply=http.setGlobalProxyFromEnv
}={}){
 try{
  const bypass=(env.no_proxy||env.NO_PROXY||'').trim();
  if(bypass.split(/[,\s]+/).includes('*'))return 'direct';
  const preferred=env.https_proxy||env.HTTPS_PROXY||env.http_proxy||env.HTTP_PROXY;
  let route,mode;
  if(preferred){
   route=cleanRoute(preferred.trim());
   mode='environment';
  }else{
   if(platform!=='win32')return 'direct';
   const routes=await discover(env);
   if(!Array.isArray(routes)||routes.length!==2)return 'unavailable';
   if(routes.every(r=>r==='direct'))return 'direct';
   route=cleanRoute(routes[0]);
   if(route!==cleanRoute(routes[1]))return 'unavailable';
   mode='system';
  }
  if(typeof apply!=='function')return 'unavailable';
  apply({HTTPS_PROXY:route,NO_PROXY:bypass?bypass+','+localHosts:localHosts});
  return mode;
 }catch{
  return 'unavailable';
 }
}
