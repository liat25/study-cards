/* newest version when online, saved copy when offline or slow */
const C='cards-v1', FILES=['./','app.bin','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(C), saved=await c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)e.waitUntil(c.put(e.request.url.split('?')[0],r.clone()));return r});
    if(!saved)return net;
    return Promise.race([net.then(r=>r.ok?r:saved),new Promise(r=>setTimeout(()=>r(saved),4000))]).catch(()=>saved)})())});
