// Forma Companion for Node.js 22+. All traffic is loopback-only. There is no
// cross-site model endpoint. The GitHub page cannot use a local user's plan.
import {randomBytes} from 'node:crypto';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {homedir} from 'node:os';
import {join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {plan} from './plan.mjs';
import {connectPage,explain} from './connect.mjs';
import {configureNetwork} from './network.mjs';

export const host='127.0.0.1',port=4719,origin='http://'+host+':'+port;
const folder=fileURLToPath(new URL('./public/',import.meta.url));
const publicNames=new Set((
 'companion.css '+
 'index.html app.js apple-touch-icon.png art.js boot.js brand.svg brief.css brief.js connect.css directions.js discover.css discover.js discovery-client.js engine.js explore.css explore.js fusion.css fusion.js handoff.js icon-192.png icon-512.png icons.js lab.css lab.js manifest.webmanifest modes.css preferences.js profile.js qr.svg reverse.css reverse.js story-pictures.js style.css templates.js trip-pictures.js trip-planner.js visual-pictures.js work-pictures.js companion.js'
).split(' '));
const mime={html:'text/html',js:'text/javascript',css:'text/css',webmanifest:'application/manifest+json',svg:'image/svg+xml',png:'image/png'};
const policy=[
 "default-src 'self'","script-src 'self'","style-src 'self' 'unsafe-inline'","img-src 'self' blob: data:",
 "connect-src 'self' https://forma-mirror.wjciajackson.chatgpt.site https://raw.githubusercontent.com https://cdn.jsdelivr.net",
 "object-src 'none'","base-uri 'none'","worker-src 'none'","frame-ancestors 'none'","frame-src 'none'",
 "form-action 'self' https://auth.openai.com https://chatgpt.com"
].join('; ');
const routes=new Set(['status','match','explore','refine','studio']);
const formActions=new Set(['login','test','logout','welcome','diagnose']);
const fresh=()=>randomBytes(32).toString('base64url');
function reject(code){throw Object.assign(new Error(code),{code})}
async function read(req,max){
 if(Number(req.headers['content-length'])>max)reject('size');
 const chunks=[];let count=0;
 for await(const data of req){
  if((count+=data.length)>max)reject('size');
  chunks.push(data);
 }
 return new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks));
}
function validBody(data){
 if(!data||Array.isArray(data)||typeof data!=='object'||Object.hasOwn(data,'key')||Object.hasOwn(data,'token'))return false;
 const queue=[data];
 while(queue.length){
  const obj=queue.pop();
  for(const [key,value] of Object.entries(obj)){
   if(/^(api[-_]?key|authorization|access[-_]?token|refresh[-_]?token|id[-_]?token|password|client[-_]?secret|__proto__|prototype|constructor)$/i.test(key))return false;
   if(value&&typeof value==='object')queue.push(value);
  }
 }
 return true;
}
const codeFor=e=>e?.name==='TimeoutError'?'timeout':e?.code;
const statusFor=code=>({
 size:413,input:400,capability:400,scope:401,signin:401,ineligible:403,rate_limit:429,plan_limit:429,
 timeout:504,plan_unavailable:503
}[code]||502);

export function handler({auth,respond,loadAsset=name=>readFile(join(folder,name))}){
 let formKey=fresh(),busy=false,active=0,revoked=true,generation=0;
 const run=(job)=>{
  busy=true;
  Promise.resolve().then(job).catch(err=>auth.failed(err)).finally(()=>{busy=false});
 };
 return async (req,res)=>{
  const h=req.headers,method=req.method,received=generation;
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('X-Frame-Options','DENY');
  res.setHeader('Referrer-Policy',req.url?.startsWith('/auth/callback')?'no-referrer':'same-origin');
  res.setHeader('Cross-Origin-Resource-Policy','same-origin');
  res.setHeader('Content-Security-Policy',policy);
  res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');
  const send=(status,data={},type='application/json')=>{
   if(res.destroyed||res.writableEnded)return;
   res.writeHead(status,{'Content-Type':type+(type==='image/png'?'':'; charset=utf-8')});
   res.end(method==='HEAD'?undefined:typeof data==='string'||Buffer.isBuffer(data)?data:JSON.stringify(data));
  };
  const error=(code,msg)=>send(code,{error:msg});
  const redirect=(where='/connect')=>{res.writeHead(303,{Location:where});res.end()};
  try {
   if(h.host!==host+':'+port||!req.url.startsWith('/')||req.url.startsWith('//')||req.url.includes('\\'))return send(403);
   if(method==='OPTIONS'||h.authorization!==undefined||h['proxy-authorization']!==undefined||h['x-api-key']!==undefined||
     Object.keys(h).some(k=>k.startsWith('x-forma-')))return send(403);
   const url=new URL(req.url,origin),path=url.pathname;
   if(url.origin!==origin||url.hash||req.url.split('?')[0]!==path)return send(403);
   if(path==='/forma-ready'){
    // This constant is the only resource the public mirror can read.
    if(method!=='GET'||req.url!==path||h.origin!=='https://playerc0419.github.io'||h.cookie!==undefined)return send(403);
    res.setHeader('Access-Control-Allow-Origin','https://playerc0419.github.io');
    res.setHeader('Vary','Origin');
    res.setHeader('Cross-Origin-Resource-Policy','cross-origin');
    return send(200,'forma-desktop-ready-v1','text/plain');
   }
   if(method==='GET'||method==='HEAD'){
    const external=(h.origin!==undefined&&h.origin!==origin)||
     (h['sec-fetch-site']&&!['same-origin','none'].includes(h['sec-fetch-site']));
    if(external&&(h['sec-fetch-mode']!=='navigate'||!['/','/index.html','/connect','/auth/callback'].includes(path)))return send(403);
    if(path==='/companion-version')return send(200,'1.2.1','text/plain');
    if(path==='/connect'){
     const profiles=busy||auth.status().signed?[]:auth.profiles();
     return send(200,connectPage({status:auth.status(),profiles,formKey,running:busy,revoked,invalid:url.searchParams.has('expired')}),'text/html');
    }
    if(path==='/auth/callback'&&method==='GET'){
     if(busy||auth.status().signed)return redirect();
     run(()=>auth.callback(url.searchParams));
     return redirect();
    }
    const name=path==='/'?'index.html':path.slice(1);
    if(!publicNames.has(name))return send(404);
    return send(200,await loadAsset(name),mime[name.split('.').pop()]);
   }
   if(method!=='POST')return send(405);
   if(url.search||req.url!==path)return send(400);
   if(h.origin!==origin||(h['sec-fetch-site']&&h['sec-fetch-site']!=='same-origin'))return send(403);
   const type=h['content-type']?.split(';')[0].trim().toLowerCase();
   const action=path.slice('/auth/'.length);
   if(path.startsWith('/auth/')&&formActions.has(action)){
    if(type!=='application/x-www-form-urlencoded')return send(415);
    const params=new URLSearchParams(await read(req,8192));
    if(params.get('formKey')!==formKey||params.getAll('formKey').length!==1)return redirect('/connect?expired');
    if(busy||active&&action!=='logout')return redirect();
    const signed=auth.status().signed;
    formKey=fresh();
    try{
     if(action==='login'&&!signed){generation++;revoked=true;return redirect(auth.start(params.get('profile')||''))}
     if(action==='diagnose'){
      run(()=>auth.diagnose());
     }else if(action==='logout'){
      generation++;
      run(async()=>{revoked=await auth.logout()});
     }else if(action==='welcome'&&signed){
      auth.dismiss();
     }else if(action==='test'&&signed){
      generation++;
      if(params.get('model'))auth.choose(params.get('model'));
      run(()=>auth.test());
     }
    }catch(e){auth.failed(e)}
    return redirect();
   }
   const route=path.slice('/api/local/'.length);
   if(!path.startsWith('/api/local/')||!routes.has(route))return send(404);
   if(type!=='application/json')return send(415);
   if(h.cookie!==undefined)return send(403);
   const approvedAtStart=!busy&&auth.status().available;
   const data=JSON.parse(await read(req,route==='studio'?2*1024*1024:route==='status'?256:120000));
   if(!validBody(data))return error(400,'请求内容无效，请勿在套餐请求中附加凭据。');
   const s=auth.status();
   if(route==='status'){
    if(Object.keys(data).length)return send(400);
    const available=Boolean(!busy&&s.signed&&s.available);
    return send(200,{available,signed:!!s.signed,model:available?s.model:'',studio:true,matching:true});
   }
   if(busy||active>=4)return error(409,'已有操作正在进行，请稍后再试。');
   if(received!==generation||!approvedAtStart||!s.signed||!s.available)return error(401,'请在本机连接 ChatGPT 并验证套餐。');
   const stop=new AbortController();
   const cancel=()=>{if(!res.writableEnded)stop.abort()};
   res.once('close',cancel);
   active++;
   try{
    const result=await respond('/api/'+route,data,{
     ask:(instructions,content)=>{
      if(received!==generation||stop.signal.aborted||!auth.status().available)reject('signin');
      return auth.ask(instructions,content,{signal:stop.signal});
     }
    });
    if(received!==generation||!auth.status().available)return error(401,'连接已更改，请检查本机套餐状态。');
    return send(200,result);
   }catch(e){
    const code=codeFor(e);
    return error(statusFor(code),explain(code));
   }finally{
    res.off('close',cancel);active--;
   }
  }catch(e){
   if(e?.code==='ENOENT')return send(404);
   if(e?.code==='size')return error(413,explain('size'));
   return error(400,'无法处理请求。请检查内容与本机数据目录。');
  }
 };
}

function openBrowser(target='/'){
 const args=process.platform==='win32'
  ?[join(process.env.SystemRoot||'C:\\Windows','System32','rundll32.exe'),['url.dll,FileProtocolHandler',origin+target]]
  :[process.platform==='darwin'?'open':'xdg-open',[origin+target]];
 const child=spawn(...args,{windowsHide:true,detached:true,stdio:'ignore'});
 child.once('error',()=>console.warn('请在浏览器中手动打开 '+origin+'/'));
 child.unref();
}
export async function start(){
 const base=join(process.env.LOCALAPPDATA||join(homedir(),'.local','share'),'Forma');
 let ready,mode='direct';
 const auth=plan(join(base,'Companion'),{
  alternate:join(base,'Desktop','Identity'),network:()=>mode,
  async transport(...args){
   ready??=configureNetwork();
   mode=await ready;
   return fetch(...args);
  }
 });
 const {respond}=await import('./brain.mjs');
 const server=createServer(handler({auth,respond}));
 server.requestTimeout=120000;server.headersTimeout=15000;
 server.on('error',err=>{
  console.error(err.code==='EADDRINUSE'?'4719 端口已被占用。请查看是否已经启动 Forma 本机伴侣。':'无法启动本机服务，请检查权限与本机端口。');
  process.exitCode=1;
 });
 server.listen(port,host,()=>{
  console.log('Forma · 本机工作台 '+origin+'/');
  console.log('请保持窗口打开。关闭后会清除当前登录。');
  if(process.argv.includes('--connect'))openBrowser('/connect');
  else if(process.argv.includes('--open'))openBrowser();
 });
 return server;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 start().catch(()=>{console.error('启动失败，请确认文件已完整解压并使用 Node.js 22 或更高版本。');process.exitCode=1});
}

