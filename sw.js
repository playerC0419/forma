const cacheName='forma-gh-pages-ab26d572b97f916a', assets=["app.js?v=ab26d572b97f916a","apple-touch-icon.png","art.js","boot.js?v=ab26d572b97f916a","brand.svg","brief.css","brief.js","companion.css?v=ab26d572b97f916a","companion.js?v=ab26d572b97f916a","connect.css","directions.js","discover.css","discover.js","discovery-client.js","engine.js","explore.css","explore.js","fusion.css","fusion.js","handoff.js","icon-192.png","icon-512.png","icons.js","index.html","lab.css","lab.js","manifest.webmanifest","modes.css","preferences.js","profile.js","qr.svg","reverse.css","reverse.js","story-pictures.js","style.css","templates.js","trip-pictures.js","trip-planner.js","visual-pictures.js","work-pictures.js","login.html"];
// Keep the home page current. Versioned assets still work without a network.
const scopeURL=new URL(self.registration.scope);
const prefix='forma-gh-pages:'+encodeURIComponent(scopeURL.pathname)+':';
const bucket=prefix+cacheName;
const shell=new URL('index.html',scopeURL).href;
const login=new URL('login.html',scopeURL).href;
const files=new Set(assets.map(name=>new URL(name,scopeURL).href));
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(bucket);
 await Promise.all([...files].map(async url=>{
   const res=await fetch(url,{credentials:'omit',cache:'reload',redirect:'error'});
   if(res.status!==200||res.redirected||res.url!==url)throw Error('Missing release file');
   await cache.put(url,res);
 }));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim();
 for(const key of await caches.keys())if(key.startsWith(prefix+'forma-gh-pages-')&&key!==bucket)await caches.delete(key);
})()));
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET'||r.headers.has('range')||r.headers.has('authorization'))return;
 const u=new URL(r.url);
 if(u.origin!==scopeURL.origin||!u.pathname.startsWith(scopeURL.pathname))return;
 u.hash='';
 const clean=new URL(u);clean.search='';
 const home=clean.href===scopeURL.href||clean.href===shell;
 if((home||clean.href===login)&&(r.mode==='navigate'||r.destination==='document'||!u.search)){
   e.respondWith((async()=>{
     const deadline=new AbortController();
     const timer=setTimeout(()=>deadline.abort(),4500);
     try{
       const res=await fetch(r,{cache:'no-store',signal:deadline.signal});
       if(res.ok||res.status===200)return res;
     }catch{}finally{clearTimeout(timer)}
     const offline=await (await caches.open(bucket)).match(home?shell:login);
     return offline||fetch(r);
   })());return;
 }
 if(!files.has(u.href))return;
 e.respondWith((async()=>await (await caches.open(bucket)).match(u.href)||fetch(r))());
});
