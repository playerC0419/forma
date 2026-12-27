// Only text chosen by the user crosses this channel. It cannot perform a model request.
export const localBase='http://127.0.0.1:4719';
export const webBase='https://playerc0419.github.io';
export const isLocal=location.origin===localBase;
export const website=webBase+'/forma/';
export const usage='https://chatgpt.com/settings/usage';
export const source='https://github.com/playerC0419/forma/archive/refs/heads/main.zip';
const zero=()=>({available:false,signed:false,model:'',studio:true,matching:true});
export async function localStatus(signal){
 if(!isLocal)return zero();
 try {
  const res=await fetch('/api/local/status',{method:'POST',body:'{}',headers:{'Content-Type':'application/json'},mode:'same-origin',referrerPolicy:'origin',redirect:'error',credentials:'omit',cache:'no-store',signal});
  if(!res.ok)throw Error();
  const s=await res.json();
  const signed=s.signed===true;
  const model=typeof s.model==='string'&&/^[a-zA-Z0-9/_.:-]{1,160}$/.test(s.model)?s.model:'';
  return {...zero(),signed,available:!!(signed&&model&&s.available===true),model};
 }catch{return {...zero(),stopped:true}}
}
export async function runLocal(path,body,signal){
 if(!isLocal||!/^\/api\/(refine|match|explore|studio)$/.test(path))throw Error('请从本机工作台发起创作。');
 return fetch(path.replace('/api/','/api/local/'),{method:'POST',body,signal,mode:'same-origin',referrerPolicy:'origin',redirect:'error',credentials:'omit',cache:'no-store',headers:{'Content-Type':'application/json'}});
}
export const partNames={role:'角色',goal:'目标',method:'执行方法',deliver:'交付形式',checks:'验收标准'};
export function transferData(value){
 if(!value||typeof value!=='object')return null;
 const text=(x,max)=>typeof x==='string'?x.slice(0,max):'';
 const idea=text(value.idea,4800),extra=text(value.extra,2000);
 const sections={},origins={};
 for(const key of Object.keys(partNames)){
  sections[key]=text(value.sections?.[key],6500);
  origins[key]=['ai','manual','template'].includes(value.origins?.[key])?value.origins[key]:'manual';
 }
 if(!idea.trim()&&!Object.values(sections).some(s=>s.trim()))return null;
 return {idea,extra,sections,origins};
}
export function describe(data){
 return [data.idea,data.extra?'补充要求\n'+data.extra:'',...Object.entries(data.sections).map(([k,v])=>v?'【'+partNames[k]+'】\n'+v:'')].filter(Boolean).join('\n\n')
}
export function connectTabs({incoming,connected,notify}){
 let channel=null,waiting=null,timeout,ackTimer;
 const clear=()=>{
  clearTimeout(timeout);clearTimeout(ackTimer);
  channel?.close();channel=null;waiting=null;
 };
 function attach(port){
  channel=port;
  port.onmessage=({data})=>{
    if(channel!==port||!data)return;
    if(data.type==='received'){clearTimeout(ackTimer);notify('已送达镜像，请回到原标签页查看。');return}
    if(data.type==='bye'){clear();connected(false);return}
    if(data.type!==(isLocal?'draft':'result'))return;
    const value=transferData(data.value);
    if(value){incoming(value);port.postMessage({type:'received'})}
  };
  connected(true);
 }
 window.addEventListener('pagehide',()=>{channel?.postMessage({type:'bye'});clear();connected(false)});
 if(isLocal){
  const id=location.hash.match(/^#from-forma=([0-9a-f-]{36})$/)?.[1];
  if(id){
   history.replaceState(null,'',location.pathname);
   if(window.opener){
    const peer=window.opener;window.opener=null;
    const mc=new MessageChannel();
    mc.port1.onmessage=e=>{
     if(e.data?.type!=='ready'||e.data.id!==id)return;
     clearTimeout(timeout);attach(mc.port1);
     if(e.data.draft){const d=transferData(e.data.draft);if(d)incoming(d)}
    };
    timeout=setTimeout(()=>mc.port1.close(),60000);
    peer.postMessage({type:'forma-local-ready',id},webBase,[mc.port2]);
   }
  }
 } else if(location.origin===webBase&&location.pathname.startsWith('/forma/')){
  window.addEventListener('message',e=>{
   if(e.origin!==localBase||!waiting||e.source!==waiting.win||e.data?.type!=='forma-local-ready'||e.data.id!==waiting.id||e.ports.length!==1)return;
   const {id,draft}=waiting;
   waiting=null;clearTimeout(timeout);
   const port=e.ports[0];attach(port);port.postMessage({type:'ready',id,draft});
  });
 }
 return {
  launch(value,unavailable){
   if(isLocal||location.origin!==webBase||!location.pathname.startsWith('/forma/'))return false;
   channel?.postMessage({type:'bye'});clear();
   const id=crypto.randomUUID();
   const win=window.open(localBase+'/#from-forma='+id,'_blank');
   if(!win)return false;
   waiting={id,win,draft:transferData(value)};
   timeout=setTimeout(()=>{waiting=null;unavailable()},30000);
   return true;
  },
  send(value){
   const safe=transferData(value);
   if(!isLocal||!channel||!safe)return false;
   clearTimeout(ackTimer);
   channel.postMessage({type:'result',value:safe});
   ackTimer=setTimeout(()=>notify('镜像页没有回应，作品仍在本机。请从镜像重新打开。'),6000);
   return true;
  }
 }
}

