import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtemp,rm} from 'node:fs/promises';
import {Agent,createServer,request} from 'node:http';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {plan} from '../app/plan.mjs';
import {handler} from '../app/server.mjs';

// Connect only to an ephemeral loopback port. Reproduce the browser's fixed
// Host and Origin headers without binding the installed companion's port.
const address='127.0.0.1',host=address+':4719',origin='http://'+host;

async function withFolder(run){
 const folder=await mkdtemp(join(tmpdir(),'forma-first-login-'));
 try{return await run(folder)}
 finally{await rm(folder,{recursive:true,force:true,maxRetries:3})}
}

async function withCompanion(folder,run,store){
 let outbound=0;
 const auth=plan(folder,{store,transport:async()=>{outbound++;throw Error('Outbound request blocked')}});
 const server=createServer(handler({auth}));
 const agent=new Agent({keepAlive:false,proxyEnv:{}});
 try{
  server.listen(0,address);
  await once(server,'listening');
  const port=server.address().port;
  // node:http does not follow redirects. Never send Location to a client or log it.
  function send(path,key,from=origin){
   const post=key!==undefined,body=post?new URLSearchParams({formKey:key}).toString():'';
   const headers={Host:host,Origin:from,'Sec-Fetch-Site':'same-origin'};
   if(post){
    headers['Content-Type']='application/x-www-form-urlencoded';
    headers['Content-Length']=Buffer.byteLength(body);
   }
   return new Promise((resolve,reject)=>{
    const failed=()=>reject(Error('Loopback request failed'));
    const req=request({host:address,port,agent,path,method:post?'POST':'GET',headers},res=>{
     let text='';
     res.setEncoding('utf8');
     res.on('data',chunk=>{text+=chunk});
     res.once('error',failed);
     res.once('end',()=>resolve({status:res.statusCode,location:res.headers.location,text}));
    });
    req.once('error',failed);
    req.setTimeout(5000,()=>req.destroy(Error('Loopback timeout')));
    req.end(body);
   });
  }
  const page=await send('/connect');
  assert.equal(page.status,200);
  const form=page.text.match(/<form\b(?=[^>]*method="post")(?=[^>]*action="\/auth\/login")[^>]*>([\s\S]*?)<\/form>/i)?.[1];
  const key=form?.match(/<input\b[^>]*name="formKey"[^>]*value="([\w-]+)"/i)?.[1];
  assert.ok(key,'Missing login form or form key');
  return await run(key,(formKey,from)=>send('/auth/login',formKey,from),()=>send('/connect'));
 }finally{
  agent.destroy();
  if(server.listening)await new Promise(resolve=>server.close(resolve));
  assert.equal(outbound,0);
 }
}

async function startLogin(key,submit){
 const {status,location}=await submit(key);
 assert.equal(status,303);
 // Boolean assertions keep authorization parameters out of test reports.
 assert.ok(URL.canParse(location),'Missing authorization redirect');
 const target=new URL(location);
 assert.ok(target.origin==='https://auth.openai.com'&&target.pathname==='/api/accounts/authorize'&&
  !target.username&&!target.password&&!target.hash,'Unexpected authorization endpoint');
 const query=target.searchParams;
 assert.ok(query.get('redirect_uri')===origin+'/auth/callback','Unexpected callback');
 assert.ok(query.get('response_type')==='code'&&query.get('code_challenge_method')==='S256');
 assert.ok(!query.has('code_verifier'),'PKCE verifier must stay local');
 const hostId=query.get('ext_agent_host_id'),state=query.get('state'),challenge=query.get('code_challenge');
 assert.ok(/^urn:uuid:[\da-f-]{36}$/i.test(hostId),'Missing host ID');
 assert.ok(/^[\w-]{32,}$/.test(state),'Missing state');
 assert.ok(/^[\w-]{43}$/.test(challenge),'Missing PKCE challenge');
 return {hostId,state,challenge};
}

test('first login and restart keep the host ID but renew state and PKCE',()=>withFolder(async folder=>{
 const first=await withCompanion(folder,startLogin);
 const next=await withCompanion(folder,startLogin);
 assert.ok(first.hostId===next.hostId,'Host ID changed after restart');
 assert.ok(first.state!==next.state,'State was reused');
 assert.ok(first.challenge!==next.challenge,'PKCE challenge was reused');
}));

test('login rejects a foreign origin and an invalid or replayed form key',()=>withFolder(folder=>
 withCompanion(folder,async(key,submit)=>{
  const foreign=await submit(key,'https://foreign.invalid');
  assert.equal(foreign.status,403);
  assert.ok(!foreign.location,'Unexpected redirect for foreign origin');
  const invalid=await submit(key+'x');
  assert.equal(invalid.status,303);
  assert.ok(invalid.location==='/connect?expired','Invalid form key accepted');
  await startLogin(key,submit);
  const replay=await submit(key);
  assert.equal(replay.status,303);
  assert.ok(replay.location==='/connect?expired','Used form key accepted');
 })
));

test('a failed local write returns a private, actionable error and retry can redirect',()=>withFolder(folder=>{
 let locked=true;
 const store={load:()=>({host:'urn:uuid:00000000-0000-4000-8000-000000000001',profiles:[]}),
  save(){if(locked)throw Object.assign(Error('sensitive-path'),{code:'EACCES'})}};
 return withCompanion(folder,async(key,submit,reload)=>{
  const response=await submit(key);
  assert.equal(response.status,303);
  assert.ok(response.location==='/connect');
  const page=await reload();
  assert.equal(page.status,200);
  assert.match(page.text,/AUTH-STORAGE-DENIED/);
  assert.doesNotMatch(page.text,/sensitive-path|暂时无法完成连接/);
  const next=page.text.match(/name="formKey" value="([\w-]+)"/)?.[1];
  assert.ok(next&&next!==key);
  locked=false;
  await startLogin(next,submit);
 },store);
}));
