/* Service worker de Barrage 3D. La versión V es un hash del contenido: cambia en cada subida. */
const V='barrage-cf3fd37531';
const FILES=["./", "./apple-touch-icon.png", "./bundle.js", "./docs/base.pdf", "./docs/colorado.pdf", "./docs/duel.pdf", "./docs/far.pdf", "./docs/geo.pdf", "./docs/index.json", "./docs/leeghwater.pdf", "./docs/nile.pdf", "./icon-192.png", "./icon-512.png", "./index.html", "./lib/OrbitControls.js", "./lib/pdf.min.js", "./lib/pdf.worker.min.js", "./lib/three.module.js", "./manifest.webmanifest", "./map.jpg", "./map_5p.jpg", "./map_colorado.jpg", "./map_duel.jpg", "./map_nile.jpg", "./meshes.js"];
self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const first=!self.registration.active;const cs=first?await clients.matchAll({includeUncontrolled:true}):[];cs.forEach(c=>c.postMessage({t:'progress'}));
    const c=await caches.open(V);
    await c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})));   /* atómico: si falla uno, no se activa a medias */
    cs.forEach(c=>c.postMessage({t:'ready'}));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    for(const k of await caches.keys())if(k!==V&&k.startsWith('barrage-'))await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(V);
    const hit=await c.match(r,{ignoreSearch:true})||(r.mode==='navigate'?await c.match('./index.html'):null);
    if(hit)return hit;
    try{return await fetch(r);}catch(_){return new Response('Sin conexión',{status:503});}
  })());
});
