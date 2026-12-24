#!/usr/bin/env python3
"""Genera ../pwa/ : la app lista para GitHub Pages, con modo sin conexión y auto-actualización.
Uso: python3 build_pwa.py   (antes: build_bundle.py && build_html.py)
La versión del service worker es un hash del contenido: cambia sola en CADA modificación."""
import os, shutil, hashlib, json, re
from PIL import Image, ImageDraw
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'..','pwa')
FILES=['index.html','bundle.js','meshes.js','map.jpg','map_5p.jpg','map_colorado.jpg','map_duel.jpg','map_nile.jpg']
DIRS=['lib','docs']
if os.path.isdir(OUT): shutil.rmtree(OUT)
os.makedirs(OUT)
for f in FILES: shutil.copy(os.path.join(HERE,f),OUT)
for d in DIRS: shutil.copytree(os.path.join(HERE,d),os.path.join(OUT,d))
# iconos
def icon(n,path):
    im=Image.new('RGB',(n,n),'#16222c');d=ImageDraw.Draw(im);u=n/100
    d.rectangle([0,70*u,n,n],fill='#2b7bbf')
    d.polygon([(18*u,70*u),(30*u,28*u),(70*u,28*u),(82*u,70*u)],fill='#d9c9a3')
    d.rectangle([30*u,40*u,70*u,48*u],fill='#a89870')
    d.polygon([(44*u,70*u),(48*u,48*u),(52*u,48*u),(56*u,70*u)],fill='#2b7bbf')
    d.ellipse([44*u,14*u,56*u,26*u],fill='#ffd35a')
    im.save(path)
icon(192,os.path.join(OUT,'icon-192.png'));icon(512,os.path.join(OUT,'icon-512.png'));icon(180,os.path.join(OUT,'apple-touch-icon.png'))
json.dump({"name":"Barrage 3D","short_name":"Barrage","start_url":"./","scope":"./","display":"standalone","orientation":"any","background_color":"#16222c","theme_color":"#16222c","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}]},open(os.path.join(OUT,'manifest.webmanifest'),'w'),indent=1)
# lista de ficheros y versión por hash de contenido
allf=[]
for r,_,fs in os.walk(OUT):
    for f in fs:
        p=os.path.relpath(os.path.join(r,f),OUT).replace(os.sep,'/')
        allf.append(p)
allf.sort()
h=hashlib.sha256()
for p in allf: h.update(p.encode());h.update(open(os.path.join(OUT,p),'rb').read())
V='barrage-'+h.hexdigest()[:10]
# index.html: manifest, iconos, registro y barra de actualización
reg=r"""
<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="apple-touch-icon.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="theme-color" content="#16222c">
"""
script=r"""<script>
(function(){
 if(!('serviceWorker' in navigator)||!/^https?:$/.test(location.protocol))return;
 var hadCtl=!!navigator.serviceWorker.controller,shown=false;
 function bar(msg,btn,fn){var b=document.getElementById('updBar');if(!b){b=document.createElement('div');b.id='updBar';b.style.cssText='position:fixed;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:99;background:#1b242d;color:#fff;border:2px solid #ffd35a;border-radius:14px;padding:10px 12px;display:flex;gap:10px;align-items:center;font:15px system-ui';document.body.appendChild(b);}
  b.innerHTML='';var t=document.createElement('span');t.style.flex='1';t.textContent=msg;b.appendChild(t);
  if(btn){var u=document.createElement('button');u.textContent=btn;u.style.cssText='background:#ffd35a;color:#222;font-weight:700;border:0;border-radius:10px;padding:8px 14px';u.onclick=fn;b.appendChild(u);}
  var x=document.createElement('button');x.textContent='✕';x.style.cssText='background:none;color:#fff;border:0;font-size:18px';x.onclick=function(){b.remove();};b.appendChild(x);return b;}
 navigator.serviceWorker.addEventListener('controllerchange',function(){if(!hadCtl){hadCtl=true;return;}if(shown)return;shown=true;
  var inMenu=function(){var s=document.getElementById('setup');return !s||getComputedStyle(s).display!=='none';};
  if(inMenu()){bar('Actualizando a la versión nueva…');setTimeout(function(){location.reload();},700);return;}
  bar('Hay una versión nueva: se aplicará sola al volver al menú','Actualizar ya',function(){location.reload();});
  var iv=setInterval(function(){if(inMenu()){clearInterval(iv);location.reload();}},2000);});
 navigator.serviceWorker.addEventListener('message',function(e){if(e.data&&e.data.t==='ready'){var b=bar('✔ Instalación completa: ya puedes jugar sin conexión');setTimeout(function(){if(b.isConnected)b.remove();},4000);}else if(e.data&&e.data.t==='progress'){bar('Descargando para jugar sin conexión… no cierres la app');}});
 navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(function(reg){
  var chk=function(){try{reg.update();}catch(e){}};
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')chk();});
  addEventListener('pageshow',chk);addEventListener('focus',chk);addEventListener('online',chk);setInterval(chk,10*60*1000);chk();
 }).catch(function(){});
})();
</script>"""
ix=open(os.path.join(OUT,'index.html'),encoding='utf8').read()
assert '</head>' in ix and '</body>' in ix
ix=ix.replace('</head>',reg+'</head>',1)
i=ix.rindex('</body>');ix=ix[:i]+script+ix[i:]
open(os.path.join(OUT,'index.html'),'w',encoding='utf8').write(ix)
# hash final (index cambió) → versión definitiva
h=hashlib.sha256()
for p in allf: h.update(p.encode());h.update(open(os.path.join(OUT,p),'rb').read())
V='barrage-'+h.hexdigest()[:10]
pre=['./']+['./'+p for p in allf if p!='sw.js']
sw="""/* Service worker de Barrage 3D. La versión V es un hash del contenido: cambia en cada subida. */
const V='%s';
const FILES=%s;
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
"""%(V,json.dumps(pre))
open(os.path.join(OUT,'sw.js'),'w').write(sw)
sz=sum(os.path.getsize(os.path.join(OUT,p)) for p in allf)
print('PWA lista en',os.path.abspath(OUT),'| versión',V,'|',len(pre),'ficheros |',round(sz/1e6,1),'MB')
