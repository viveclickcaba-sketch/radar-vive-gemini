/* Radar VIVE: abre rápido y funciona con poca señal.
   Siempre intenta traer la versión nueva; si tarda o no hay internet, usa la guardada. */
const CACHE='radar-vive-v8';
const BASE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','fondo-caba.webp','fondo-mdp.webp','fondo-lp.webp'];
self.addEventListener('install',e=>{ self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c=>c.addAll(BASE)).catch(()=>{})); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET') return;
  const u=new URL(req.url); if(u.origin!==location.origin) return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const net=fetch(req).then(r=>{ if(r.ok) cache.put(req,r.clone()); return r; });
    const timeout=new Promise(res=>setTimeout(()=>res(null),2500));
    try{
      const r=await Promise.race([net,timeout]);
      if(r) return r;
    }catch(err){}
    const c=await cache.match(req)||await cache.match('index.html');
    return c||net;
  })());
});
