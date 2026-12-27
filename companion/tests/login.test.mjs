import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {syncBuiltinESMExports} from 'node:module';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {plan} from '../app/plan.mjs';
import {connectPage} from '../app/connect.mjs';

const issuer='https://auth.openai.com';
const failure=code=>Object.assign(Error('redacted private filename or callback'),{code});
const fixture=()=>({load:()=>({host:'urn:uuid:00000000-0000-4000-8000-000000000001',profiles:[]}),save:()=>{}});
const view=auth=>{
 const profiles=auth.profiles();
 return connectPage({status:auth.status(),profiles,formKey:'form',running:false,revoked:true,invalid:false});
};
function attempt(auth){
 try{auth.start();assert.fail('Expected a local write failure')}
 catch(e){if(e.code==='ERR_ASSERTION')throw e;auth.failed(e)}
}
async function answer(auth,params){
 try{await auth.callback(params)}catch(e){auth.failed(e)}
}
function withPaths(fn){
 const base=fs.mkdtempSync(join(tmpdir(),'forma-test-'));
 const main=join(base,'local'),alternate=join(base,'alt');
 try{return fn(main,alternate)}
 finally{fs.rmSync(base,{recursive:true,force:true,maxRetries:3})}
}
function withLockedRename(folder,fn){
 const original=fs.renameSync;
 fs.renameSync=function(src,dest){
  if(dest===join(folder,'host.json'))throw failure('EBUSY');
  return original(src,dest);
 };
 syncBuiltinESMExports();
 try{return fn()}finally{fs.renameSync=original;syncBuiltinESMExports()}
}

test('local file errors are distinguishable before any request and omit private details',()=>{
 for(const [code,label] of Object.entries({EACCES:'DENIED',EPERM:'DENIED',EBUSY:'BUSY',EROFS:'DENIED',ENOSPC:'FULL',ENOENT:'PATH',EISDIR:'PATH',UNKNOWN:'ERROR'})){
  let calls=0;
  const auth=plan('',{store:{...fixture(),save(){throw failure(code)}},transport:()=>{calls++}});
  attempt(auth);
  const page=view(auth);
  assert.equal(calls,0);
  assert.ok(page.includes('AUTH-STORAGE-'+label));
  assert.ok(page.includes('本机登记遇到问题')&&page.includes('使用 ChatGPT 继续'));
  assert.doesNotMatch(page,/redacted private|暂时无法完成连接|检查登录网络/);
 }
});
test('an existing locked registration needs no rewrite before redirect',()=>withPaths((main,alternate)=>{
 const initial=new URL(plan(main,{alternate}).start()).searchParams.get('ext_agent_host_id');
 withLockedRename(main,()=>{
  const same=new URL(plan(main,{alternate}).start());
  assert.ok(same.origin===issuer&&same.searchParams.get('ext_agent_host_id')===initial);
  assert.ok(!fs.existsSync(alternate));
 });
}));
test('first write failure persists a stable ID in the alternate folder and cleans up temporary files',()=>withPaths((main,alternate)=>{
 const first=withLockedRename(main,()=>new URL(plan(main,{alternate}).start()));
 assert.deepEqual(fs.readdirSync(main),[]);
 assert.deepEqual(fs.readdirSync(alternate),['host.json']);
 const next=new URL(plan(main,{alternate}).start());
 assert.ok(first.searchParams.get('ext_agent_host_id')===next.searchParams.get('ext_agent_host_id'));
 assert.deepEqual(fs.readdirSync(main),[]);
}));
test('corrupt existing registration is reported on the login page without overwriting or replacing it',()=>withPaths((main,alternate)=>{
 fs.mkdirSync(main);
 const path=join(main,'host.json');
 for(const contents of ['{broken','null','{"host":false}']){
  fs.writeFileSync(path,contents);
  const auth=plan(main,{alternate});
  assert.match(view(auth),/AUTH-STORAGE-INVALID/);
  attempt(auth);
  assert.equal(fs.readFileSync(path,'utf8'),contents);
  assert.equal(fs.existsSync(alternate),false);
 }
}));
test('an expired grant offers a fresh sign-in for the issued client without replaying the previous code',async()=>{
 let requests=0;
 const auth=plan('',{store:fixture(),transport:async(url,init)=>{
  requests++;
  assert.equal(url,issuer+'/api/accounts/oauth/token');
  assert.equal(init.redirect,'error');
  return Response.json({error:'invalid_grant'},{status:400});
 }});
 const a=new URL(auth.start()).searchParams;
 await answer(auth,new URLSearchParams({code:'test-only',state:a.get('state'),client_id:'client-one'}));
 const page=view(auth);
 assert.match(page,/AUTH-EXCHANGE-GRANT-EXPIRED/);
 assert.match(page,/重试刚才的授权/);
 assert.doesNotMatch(page,/test-only/);
 const b=new URL(auth.start(auth.status().retryId)).searchParams;
 assert.ok(b.get('client_id')==='client-one'&&!b.has('agent_name_hint'));
 assert.ok(['state','nonce','code_challenge'].every(key=>a.get(key)!==b.get(key)));
 assert.equal(requests,1);
 await auth.logout();
 assert.equal(auth.status().retryId,'');
});
test('state mismatches cannot create a suggested client or trigger any outgoing request',async()=>{
 let calls=0;
 const auth=plan('',{store:fixture(),transport:async()=>{calls++}});
 auth.start();
 await answer(auth,new URLSearchParams({code:'test-only',state:'wrong',client_id:'client-one'}));
 assert.equal(calls,0);
 assert.equal(auth.status().retryId,'');
 assert.match(view(auth),/AUTH-CONSENT-STATE/);
});
test('network errors have safe codes, and diagnostics only fetch public configuration',async()=>{
 for(const [actual,code] of Object.entries({ENOTFOUND:'DNS',CERT_HAS_EXPIRED:'TLS',ECONNREFUSED:'REFUSED',UND_ERR_CONNECT_TIMEOUT:'TIMEOUT'})){
  let calls=0;
  const auth=plan('',{store:fixture(),transport:async(url,init)=>{
   calls++;
   if(calls===1)throw new TypeError('sample sensitive details',{cause:failure(actual)});
   assert.equal(url,issuer+'/.well-known/openid-configuration');
   assert.equal(init.credentials,'omit');
   assert.ok(!init.body&&!init.headers&&!init.method);
   return Response.json({issuer});
  }});
  const params=new URL(auth.start()).searchParams;
  await answer(auth,new URLSearchParams({state:params.get('state'),client_id:'test-client',code:'test-only'}));
  assert.ok(view(auth).includes('AUTH-EXCHANGE-'+code));
  assert.doesNotMatch(view(auth),/sensitive|redacted private|test-only/);
  await auth.diagnose();
  assert.equal(calls,2);
  assert.equal(auth.status().check,'ok');
  assert.equal(auth.status().signed,false);
  assert.ok(view(auth).includes('AUTH-EXCHANGE-'+code));
 }
});
test('mocked callback validates identity and grants before listing models and testing plan',async()=>{
 const events=[],device=fixture().load();
 const store={load:()=>device,save:next=>Object.assign(device,next)};
 const auth=plan('',{store,identify:async()=>{
  events.push('identity');return {subject:'test-subject',email:'fake@example.invalid'};
 },transport:async url=>{
  if(url===issuer+'/api/accounts/oauth/token'){
   events.push('exchange');
   return Response.json({access_token:'mock-only',expires_in:3600,token_type:'bearer',scope:'resource.invoke chatgpt.tokens.use.direct'});
  }
  if(url==='https://api.openai.com/v1/models'){
   events.push('models');return Response.json({models:[{slug:'sample',visibility:'list'}]});
  }
  if(url==='https://api.openai.com/v1/responses'){
   events.push('test');return new Response('data: {"type":"response.output_text.delta","delta":"FORMA_OK"}\n\ndata: {"type":"response.completed"}\n\n');
  }
  throw Error('Unexpected request');
 }});
 const state=new URL(auth.start()).searchParams.get('state');
 await auth.callback(new URLSearchParams({state,client_id:'test-client',code:'sample'}));
 assert.deepEqual(events,['exchange','identity','models','test']);
 assert.equal(auth.status().available,true);
 assert.equal(auth.status().retryId,'');
 assert.doesNotMatch(JSON.stringify(device),/mock-only|fake@example/);
});
