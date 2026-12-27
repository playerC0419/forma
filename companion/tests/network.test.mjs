import test from 'node:test';
import assert from 'node:assert/strict';
import {configureNetwork} from '../app/network.mjs';

// Never run external programs, configure a live proxy, or inspect the host environment.
const a='http://proxy.example:8100',b='https://gateway.example:8443';
async function simulate({env={},routes=['direct','direct'],platform='win32',override}={}){
 const calls=[];
 let reads=0;
 const result=await configureNetwork({
  env:Object.freeze({...env}),platform,
  discover:async()=>{reads++;if(routes instanceof Error)throw routes;return routes},
  apply:override===undefined?params=>calls.push(params):override
 });
 return {result,calls,reads};
}

test('direct routing needs no configuration and only checks Windows when appropriate',async()=>{
 assert.deepEqual(await simulate(),{result:'direct',calls:[],reads:1});
 assert.deepEqual(await simulate({platform:'linux'}),{result:'direct',calls:[],reads:0});
 assert.deepEqual(await simulate({env:{NO_PROXY:'*',HTTPS_PROXY:a}}),{result:'direct',calls:[],reads:0});
});

test('environment takes priority and local destinations are excluded without changing user exclusions',async()=>{
 const env={https_proxy:a,HTTPS_PROXY:b,http_proxy:b,no_proxy:'.example.net,api.openai.com:443',NO_PROXY:'ignored'};
 const {result,calls,reads}=await simulate({env});
 assert.equal(result,'environment');
 assert.equal(reads,0);
 assert.equal(calls.length,1);
 assert.equal(calls[0].HTTPS_PROXY,a);
 assert(calls[0].NO_PROXY.startsWith(env.no_proxy+','));
 for(const host of ['localhost','127.0.0.1','[::1]'])assert(calls[0].NO_PROXY.split(',').includes(host));
 assert.equal((await simulate({env:{HTTP_PROXY:b}})).calls[0].HTTPS_PROXY,b);
});

test('only a matching pair of safe Windows proxy origins is used',async()=>{
 const {result,reads,calls}=await simulate({routes:['https://GATEWAY.EXAMPLE:8443/',b],env:{NO_PROXY:'example.net'}});
 assert.equal(result,'system');
 assert.equal(reads,1);
 assert.equal(calls.length,1);
 assert.equal(calls[0].HTTPS_PROXY,b);
 assert(calls[0].NO_PROXY.startsWith('example.net,'));
 assert.deepEqual(Object.keys(calls[0]).sort(),['HTTPS_PROXY','NO_PROXY']);
});

test('conflicts, incomplete lookup and unsafe proxy URIs are rejected without exposing the route',async()=>{
 const invalid=['http://user:demo@proxy.example','http://proxy.example/foo','https://proxy.example?secret','http://proxy.example#fragment','socks://proxy.example','http://proxy.example:0','invalid'];
 for(const routes of [[a,b],['direct',b],[a,'direct'],[a],null,new Error('internal') ,...invalid.map(x=>[x,x])]){
  assert.deepEqual(await simulate({routes}),{result:'unavailable',calls:[],reads:1});
 }
 for(const x of invalid)assert.deepEqual(await simulate({env:{HTTPS_PROXY:x}}),{result:'unavailable',calls:[],reads:0});
});

test('unsupported and failing Node dispatchers produce one stable non-sensitive result',async()=>{
 for(const override of [null,()=>{throw new Error('internal')}]) {
  assert.deepEqual(await simulate({env:{HTTPS_PROXY:a},override}),{result:'unavailable',calls:[],reads:0});
 }
});
