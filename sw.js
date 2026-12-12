const V='cambio-v2';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('cambio-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Responde desde el teléfono al instante y renueva la copia cuando hay internet
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return; // las tasas van directo a la red
  const net=fetch(req.url,{cache:'no-cache'}).then(async res=>{
    if(res.ok)await (await caches.open(V)).put(req,res.clone());
    return res;
  });
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(r=>r||net));
});
