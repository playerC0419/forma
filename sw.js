const cacheName='forma-gh-pages-d8e8133f4fbed92e', assets=["app.js","apple-touch-icon.png","art.js","boot.js","brand.svg","brief.css","brief.js","companion.css","companion.js","connect.css","directions.js","discover.css","discover.js","discovery-client.js","engine.js","explore.css","explore.js","fusion.css","fusion.js","handoff.js","icon-192.png","icon-512.png","icons.js","index.html","lab.css","lab.js","manifest.webmanifest","modes.css","preferences.js","profile.js","qr.svg","reverse.css","reverse.js","story-pictures.js","style.css","templates.js","trip-pictures.js","trip-planner.js","visual-pictures.js","work-pictures.js"];
// The build prepends cacheName (versioned) and assets (relative paths).
const scopeURL = new URL(self.registration.scope);
const prefix = 'forma-gh-pages:' + encodeURIComponent(scopeURL.pathname) + ':';
const bucket = prefix + cacheName;
const shell = new URL('index.html', scopeURL).href;
const files = new Set();
for (const asset of assets) {
  if (typeof asset !== 'string' || !/^(?:[\w.-]+\/)*[\w.-]+$/.test(asset)) continue;
  if (asset.split('/').some(part => part === '.' || part === '..' || /^api$/i.test(part))) continue;
  const u = new URL(asset, scopeURL);
  if (u.origin === scopeURL.origin && u.pathname.startsWith(scopeURL.pathname)) files.add(u.href);
}

async function installRelease() {
  const cache = await caches.open(bucket);
  await Promise.all(Array.from(files, async url => {
    const response = await fetch(url, { credentials: 'omit', cache: 'reload', redirect: 'error' });
    if (response.status !== 200 || response.url !== url || response.redirected) {
      throw new Error('Invalid Forma asset response');
    }
    await cache.put(url, response);
  }));
  await self.skipWaiting();
}

async function useRelease() {
  for (const name of await caches.keys()) {
    if (name.startsWith(prefix + 'forma-gh-pages-') && name !== bucket) await caches.delete(name);
  }
  await self.clients.claim();
}

self.addEventListener('install', event => event.waitUntil(installRelease()));
self.addEventListener('activate', event => event.waitUntil(useRelease()));
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || req.headers.has('range') || req.headers.has('authorization')) return;
  const url = new URL(req.url);
  url.hash = '';
  if (url.origin !== scopeURL.origin || url.href.includes('?')) return;
  const key = url.href === scopeURL.href ? shell : url.href;
  if (!files.has(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(bucket);
    return (await cache.match(key)) || fetch(req);
  })());
});
