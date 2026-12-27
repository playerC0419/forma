// Forma Companion — Sign in with ChatGPT for a user-controlled local runtime.
// Based on Forma's local/plan.mjs. Only registration IDs persist. Authentication
// tokens never leave this process except in requests to OpenAI over HTTPS.
import {createHash,randomBytes,randomUUID,timingSafeEqual,createPublicKey,verify} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync,renameSync,unlinkSync} from 'node:fs';
import {join,dirname} from 'node:path';

const issuer='https://auth.openai.com', root=issuer+'/api/accounts';
const resource='https://api.openai.com/v1';
const redirect_uri='http://127.0.0.1:4719/auth/callback';
const scopes='openid profile email offline_access resource.invoke chatgpt.tokens.use.direct';
const fresh=()=>randomBytes(36).toString('base64url');
const hash=value=>createHash('sha256').update(value).digest('base64url');
function equal(a,b) {
 if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;
 const x=Buffer.from(a),y=Buffer.from(b);
 return x.length===y.length&&timingSafeEqual(x,y);
}
const permitted=scope=>['resource.invoke','chatgpt.tokens.use.direct'].every(s=>String(scope).split(/\s+/).includes(s));
const allowedID=id=>typeof id==='string'&&id!=='dynamic_agent_client'&&/^[\w.-]{5,220}$/.test(id);
const fail=code=>{throw Object.assign(Error(code),{code})};
const safeCodes=new Set(('state profile declined authorize registration exchange scope signin identity signature plan_limit rate_limit plan_unavailable ineligible capability model catalog mismatch incomplete timeout input size format upstream storage_invalid storage_denied storage_full storage_busy storage_path storage_error grant_expired login_denied login_network').split(' '));
export function failureCode(e,stage){
 if(safeCodes.has(e?.code))return e.code;
 if(stage==='storage'){
  if(e instanceof SyntaxError)return 'storage_invalid';
  if(['EACCES','EPERM','EROFS'].includes(e?.code))return 'storage_denied';
  if(['ENOSPC','EDQUOT'].includes(e?.code))return 'storage_full';
  if(['EBUSY','ETXTBSY'].includes(e?.code))return 'storage_busy';
  if(['EISDIR','ENOTDIR','ENOENT','ENAMETOOLONG','EEXIST'].includes(e?.code))return 'storage_path';
  return 'storage_error';
 }
 const reasons=[e?.code,e?.cause?.code,...(Array.isArray(e?.cause?.errors)?e.cause.errors.map(x=>x?.code):[])];
 if(reasons.some(x=>x==='ENOTFOUND'||x==='EAI_AGAIN'))return 'dns';
 if(reasons.some(x=>typeof x==='string'&&/CERT|TLS|SSL|UNABLE_TO_VERIFY|UNABLE_TO_GET_ISSUER/.test(x)))return 'tls';
 if(reasons.includes('ECONNREFUSED'))return 'refused';
 if(e?.name==='TimeoutError'||reasons.some(x=>x==='ETIMEDOUT'||String(x).includes('_TIMEOUT')))return 'timeout';
 if(stage==='identity'&&e instanceof SyntaxError)return 'identity';
 return stage==='prepare'?'prepare':stage==='exchange'||stage==='identity'?'login_network':'network';
}
async function json(res){try{return await res.json()}catch{fail('format')}}
const serviceErrors=new Map([
 ['subscription_sharing_usage_limit_exceeded','plan_limit'],
 ['subscription_sharing_usage_unavailable','plan_unavailable'],
 ['subscription_sharing_user_unavailable','plan_unavailable'],
 ['subscription_sharing_user_not_eligible','ineligible'],
 ['subscription_sharing_invalid_user','signin'],
 ['subscription_sharing_unsupported_capability','capability'],
 ['chatpass_v2_scope_not_authorized','scope'],
 ['chatpass_v2_invalid_authorization_context','scope']
]);
const refreshFailures=new Set(['invalid_grant','invalid_refresh_token','token_expired','refresh_token_expired','refresh_token_invalidated','refresh_token_reused']);
function checkError(code){if(serviceErrors.has(code))fail(serviceErrors.get(code))}
async function checkResponse(response) {
 if(response.ok)return;
 const error=(await response.json().catch(()=>null))?.error;
 checkError(error?.code||error);
 if(response.status===401)fail('signin');
 if(response.status===429)fail('rate_limit');
 if(response.status===403)fail('ineligible');
 if(response.status===503)fail('plan_unavailable');
 fail('upstream');
}

export async function validateIdentity(token,id,nonce,expected,request){
 const parts=String(token).split('.');
 if(parts.length!==3||parts.some(p=>!p||!/^[a-zA-Z0-9_-]+$/.test(p)))fail('identity');
 const [h,p,s]=parts;
 const parse=x=>JSON.parse(Buffer.from(x,'base64url').toString('utf8'));
 const header=parse(h);
 if(header.alg!=='RS256'||!header.kid||typeof header.kid!=='string'||header.crit)fail('identity');
 const jwks=await json(await request(issuer+'/.well-known/jwks.json'));
 const key=jwks.keys?.find(x=>x.kty==='RSA'&&x.kid===header.kid&&(!x.use||x.use==='sig')&&(!x.alg||x.alg==='RS256'));
 if(!key||!verify('RSA-SHA256',Buffer.from(h+'.'+p),createPublicKey({key,format:'jwk'}),Buffer.from(s,'base64url')))fail('signature');
 const claims=parse(p),now=Date.now()/1000;
 const aud=Array.isArray(claims.aud)?claims.aud:[claims.aud];
 if(claims.iss!==issuer||!aud.includes(id)||((claims.azp!==undefined||aud.length>1)&&claims.azp!==id)||
    !Number.isFinite(claims.exp)||claims.exp<=now||!Number.isFinite(claims.iat)||claims.iat>now+90||
    (claims.nbf!==undefined&&(!Number.isFinite(claims.nbf)||claims.nbf>now+60))||
    typeof claims.sub!=='string'||!claims.sub||!equal(claims.nonce,nonce)||(expected&&expected!==hash(claims.sub)))fail('identity');
 return {subject:hash(claims.sub),email:typeof claims.email==='string'?claims.email:''};
}

export async function readStream(res) {
 await checkResponse(res);
 if(!res.body)fail('incomplete');
 const reader=res.body.getReader(),decoder=new TextDecoder();
 let carry='',text='',size=0,complete=false;
 function line(s){
  if(!s.startsWith('data:'))return;
  const payload=s.slice(5).trim();
  if(!payload||payload==='[DONE]')return;
  let event;
  try{event=JSON.parse(payload)}catch{fail('format')}
  checkError(event.response?.error?.code||event.error?.code||event.code);
  if(event.type==='response.output_text.delta')text+=event.delta||'';
  if(['error','response.incomplete','response.failed','response.refusal.done'].includes(event.type))fail('incomplete');
  if(event.type==='response.completed'){
   if(event.response?.status&&event.response.status!=='completed')fail('incomplete');
   if(!text)text=(event.response?.output||[]).flatMap(m=>m.content||[]).filter(c=>c.type==='output_text').map(c=>c.text).join('');
   complete=true;
  }
 }
 try {
  while(!complete) {
   const {done,value}=await reader.read();
   if(done){line(carry+decoder.decode());break}
   if((size+=value.byteLength)>5*1024*1024)fail('size');
   carry+=decoder.decode(value,{stream:true});
   const lines=carry.split(/\r?\n/);carry=lines.pop();
   for(const s of lines){line(s);if(complete)break}
  }
 } finally {await reader.cancel().catch(()=>{})}
 if(!complete||!text.trim())fail('incomplete');
 return text.trim();
}

// Load only on the first visit to the connection page or a sign-in attempt.
function registrations(folder,alternate){
 const primary=join(folder,'host.json');
 const fallback=alternate&&join(alternate,'host.json');
 let saved,file=primary,persisted=false;
 function read(path){
  try{return JSON.parse(readFileSync(path,'utf8').replace(/^\uFEFF/,''))}
  catch(e){if(e.code==='ENOENT'||e.code==='ENOTDIR')return undefined;throw e}
 }
 function load(){
  if(saved)return saved;
  let x=read(primary);
  if(x===undefined&&fallback){
   x=read(fallback);
   if(x!==undefined)file=fallback;
  }
  if(x===undefined)x={host:'urn:uuid:'+randomUUID(),profiles:[]};
  else persisted=true;
  if(!/^urn:uuid:[a-f0-9-]{36}$/.test(x?.host)||!Array.isArray(x.profiles)||
     !x.profiles.every(p=>allowedID(p?.id)&&/^[A-Za-z0-9_-]{43}$/.test(p.subject)))fail('storage_invalid');
  saved={host:x.host,profiles:x.profiles.map(({id,subject,welcome})=>({id,subject,welcome:welcome===true}))};
  return saved;
 }
 function write(dest,data){
  mkdirSync(dirname(dest),{recursive:true,mode:0o700});
  const tmp=dest+'.'+randomUUID();
  writeFileSync(tmp,JSON.stringify(data),{mode:0o600,flag:'wx'});
  try{renameSync(tmp,dest)}
  catch(e){try{unlinkSync(tmp)}catch{}throw e}
 }
 function save(data){
  // A returning login does not change registration. Never replace an existing
  // host with a new one when a read or a later profile update fails.
  if(persisted&&data===saved)return;
  try{write(file,data)}
  catch(e){
   if(persisted||!fallback||file!==primary||!['EPERM','EACCES','EBUSY','EROFS','ENOENT','EEXIST','ENOTDIR'].includes(e.code))throw e;
   write(fallback,data);file=fallback;
  }
  persisted=true;saved=data;
 }
 return {load,save};
}

export function plan(folder,{alternate,store=registrations(folder,alternate),transport=fetch,identify=validateIdentity,network=()=> 'direct'}={}){
 let session=null,pending=null,error='',step='idle',model='',verified=false;
 let failureStage='',retryId='',check='';
 const request=(url,init={})=>transport(url,{signal:AbortSignal.timeout(22000),...init,credentials:'omit',redirect:'error',cache:'no-store'});
 const post=(url,params)=>request(url,{method:'POST',body:new URLSearchParams(params)});
 const bearer=key=>({Authorization:'Bearer '+key});
 function drop(s){
  if(!s||session!==s)return;
  s.stop.abort();session=null;model='';verified=false;
 }
 function start(profile=''){
  if(session)fail('state');
  pending=null;step='storage';check='';
  const device=store.load(),saved=device.profiles.find(p=>p.id===profile)||(profile&&retryId===profile?{id:retryId}:null);
  if(profile&&!saved)fail('profile');
  store.save(device);
  step='prepare';failureStage='';
  pending={state:fresh(),nonce:fresh(),verifier:fresh(),expires:Date.now()+600000,saved};
  const params={client_id:saved?.id||'dynamic_agent_client',ext_agent_host_id:device.host,response_type:'code',
   redirect_uri,scope:scopes,resource,state:pending.state,nonce:pending.nonce,
   code_challenge_method:'S256',code_challenge:hash(pending.verifier)};
  if(!saved)params.agent_name_hint='Forma';
  step='consent';error='';
  return root+'/authorize?'+new URLSearchParams(params);
 }
 async function exchange(params,active){
  const response=await post(root+'/oauth/token',{...params,resource});
  if(!response.ok){
   const detail=(await response.json().catch(()=>null))?.error;
   if(active&&refreshFailures.has(detail?.code||detail)){drop(active);fail('signin')}
   if(!active&&(detail?.code||detail)==='invalid_grant')fail('grant_expired');
   if(response.status===429)fail('rate_limit');
   if(response.status===403)fail('login_denied');
   fail(response.status>=500?'plan_unavailable':'exchange');
  }
  const data=await json(response);
  if(!data.access_token||typeof data.access_token!=='string'||!Number.isFinite(data.expires_in)||
     data.expires_in<=0||!/^bearer$/i.test(data.token_type))fail('exchange');
  return data;
 }
 async function credential(s){
  if(!s||s!==session)fail('signin');
  if(s.until>Date.now()+60000)return s.access;
  if(!s.refresh){
   if(s.until>Date.now())return s.access;
   drop(s);fail('signin');
  }
  if(!s.refreshing)s.refreshing=(async()=>{
   const d=await exchange({grant_type:'refresh_token',client_id:s.id,refresh_token:s.refresh},s);
   const scope=d.scope??s.scope;
   if(!permitted(scope)){drop(s);fail('scope')}
   Object.assign(s,{access:d.access_token,refresh:d.refresh_token||s.refresh,scope,until:Date.now()+d.expires_in*1000});
   if(s!==session)fail('signin');
   return s.access;
  })().finally(()=>{s.refreshing=null});
  return s.refreshing;
 }
 async function ask(instructions,content,{signal}={}){
  const s=session,choice=model;
  if(!s||!s.models.some(m=>m.slug===choice))fail('catalog');
  const key=await credential(s);
  if(session!==s||model!==choice)fail('signin');
  const controls=[s.stop.signal,AbortSignal.timeout(85000)];
  if(signal)controls.push(signal);
  const body={model:choice,stream:true,store:false,instructions,input:[{role:'user',content}]};
  try{
   const response=await request(resource+'/responses',{method:'POST',headers:{...bearer(key),'Content-Type':'application/json',Accept:'text/event-stream'},
    body:JSON.stringify(body),signal:AbortSignal.any(controls)});
   const reply=await readStream(response);
   if(s!==session||model!==choice)fail('signin');
   return reply;
  }catch(e){
   if(e.code==='signin'||e.code==='scope')drop(s);
   if(session===s&&['plan_limit','ineligible'].includes(e.code)){verified=false;failed(e)}
   throw e;
  }
 }
 async function test(){
  const s=session;if(!s)fail('signin');
  step='models';verified=false;error='';failureStage='';check='';
  const response=await request(resource+'/models',{headers:bearer(await credential(s))});
  await checkResponse(response);
  const data=await json(response);
  if(s!==session)fail('signin');
  const models=(data.models||[]).filter(m=>m?.visibility==='list'&&typeof m.slug==='string'&&m.slug.length>0&&m.slug.length<=200)
    .map(m=>({slug:m.slug,name:typeof m.display_name==='string'?m.display_name:m.slug}));
  if(!models.length)fail('catalog');
  s.models=models;
  model=models.find(m=>m.slug===model)?.slug||models[0].slug;
  step='testing';
  const reply=await ask('Return only the exact requested text.','Say exactly: FORMA_OK');
  if(s!==session)fail('signin');
  if(reply!=='FORMA_OK')fail('mismatch');
  verified=true;step='ok';
 }
 async function callback(q){
  if(session||!pending||pending.expires<=Date.now()||q.getAll('state').length!==1||!equal(q.get('state'),pending.state))fail('state');
  const a=pending;pending=null;
  if(q.has('error')){retryId='';fail(q.get('error')==='access_denied'?'declined':'authorize')}
  const id=q.get('client_id')||a.saved?.id;
  if(q.getAll('code').length!==1||!q.get('code')||q.getAll('client_id').length>1||!allowedID(id)||(a.saved&&a.saved.id!==id))fail('registration');
  // Only keep the issued public client ID for a fresh sign-in. Never replay a code.
  retryId=id;step='exchange';
  const d=await exchange({grant_type:'authorization_code',client_id:id,code:q.get('code'),code_verifier:a.verifier,redirect_uri});
  step='storage';
  const device=store.load(),profile=device.profiles.find(p=>p.id===id);
  step='identity';
  const user=await identify(d.id_token,id,a.nonce,profile?.subject,request);
  if(!permitted(d.scope))fail('scope');
  step='storage';
  if(!profile)store.save({...device,profiles:[...device.profiles,{id,subject:user.subject,welcome:false}]});
  retryId='';
  session={id,...user,access:d.access_token,refresh:d.refresh_token,scope:d.scope,until:Date.now()+d.expires_in*1000,
   models:[],stop:new AbortController(),welcome:!profile?.welcome};model='';verified=false;
  await test();
 }
 async function logout(){
  const old=session;drop(old);pending=null;step='idle';verified=false;error='';retryId='';failureStage='';check='';
  if(!old?.refresh)return true;
  if(old.refreshing)await old.refreshing.catch(()=>{});
  try{
   const cfg=await json(await request(issuer+'/.well-known/openid-configuration'));
   const endpoint=new URL(cfg.revocation_endpoint);
   if(endpoint.origin!==issuer||endpoint.username||endpoint.password)return false;
   for(let i=0;i<2;i++){
    try{
     const r=await post(endpoint,{token:old.refresh,token_type_hint:'refresh_token',client_id:old.id});
     if(r.status===200)return true;
     if(r.status<500)return false;
    }catch{}
    if(!i)await new Promise(done=>setTimeout(done,750));
   }
  }catch{}
  return false;
 }
 function dismiss(){
  if(!session?.welcome)return;
  step='storage';
  const x=store.load();
  store.save({...x,profiles:x.profiles.map(p=>p.id===session.id?{...p,welcome:true}:p)});
  session.welcome=false;step='ok';error='';failureStage='';
 }
 function failed(e){
  if(e?.code==='signin'||e?.code==='scope')drop(session);
  if(step!=='failed')failureStage=step;
  error=failureCode(e,failureStage);step='failed';
 }
 function profiles(){
  try{return store.load().profiles.map(p=>p.id)}
  catch(e){step='storage';failed(e);return []}
 }
 async function diagnose(){
  check='checking';
  try{
   const response=await request(issuer+'/.well-known/openid-configuration',{signal:AbortSignal.timeout(8500)});
   if(!response.ok)fail(response.status===403?'login_denied':'upstream');
   const info=await json(response);
   check=info?.issuer===issuer?'ok':'format';
  }catch(e){check=failureCode(e,'exchange')}
 }
 function status(){
  if(session&&!session.refresh&&session.until<=Date.now()){drop(session);error='signin'}
  return {available:!!(session&&verified),signed:!!session,model,account:session?.email||'',models:session?.models||[],
   welcome:!!(session?.welcome&&verified),step,error,failureStage,retryId,check,network:network()};
 }
 return {start,callback,ask,test,logout,status,dismiss,profiles,diagnose,failed,
  choose(v){if(!session?.models.some(m=>m.slug===v))fail('model');model=v;verified=false}};
}

