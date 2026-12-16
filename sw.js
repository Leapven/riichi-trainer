const version='riichi-trainer-v2.0.0';
const files=['./','index.html','style.css','mobile.css','manifest.webmanifest','icon-192.png','icon-512.png',
  ...'themes state tiles shanten coach scoring chinitsu defense puzzles game bots ui practice start'.split(' ').map(n=>'js/'+n+'.js')];
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(cache=>cache.addAll(files))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const key of await caches.keys()) if(key.startsWith('riichi-trainer-') && key!==version) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);
  if(req.method!=='GET') return;
  const tile=url.hostname==='cdn.jsdelivr.net' && url.pathname.endsWith('.svg');
  if(!tile && !url.href.startsWith(self.registration.scope)) return;
  e.respondWith((async()=>{
    const store=await caches.open(version);
    const saved=await store.match(req,{ignoreSearch:true});
    if(saved) return saved;
    const res=await fetch(req);
    if(tile && (res.ok||res.type==='opaque')) await store.put(req,res.clone());
    return res;
  })());
});
