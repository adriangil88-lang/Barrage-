import subprocess,shutil,os,re
R='/home/claude/barrage'
def run(env):
    r=subprocess.run(['node',R+'/audit/oracle40.js'],env=dict(os.environ,**env),capture_output=True,text=True,timeout=300); return r.returncode!=0
def fresh(i):
    d='/tmp/m40_%d'%i; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/pwa',d); return d
def sw(i,a,b):
    d=fresh(i); s=open(d+'/sw.js').read(); assert a in s,a; open(d+'/sw.js','w').write(s.replace(a,b,1)); return {'PWAROOT':d,'NOBUILD':'1'}
def html(i,a,b):
    d=fresh(i); s=open(d+'/index.html').read(); assert a in s,a; open(d+'/index.html','w').write(s.replace(a,b,1)); return {'PWAROOT':d,'NOBUILD':'1'}
def rm(i,f):
    d=fresh(i); os.remove(d+'/'+f); return {'PWAROOT':d,'NOBUILD':'1'}
def addf(i):
    d=fresh(i); open(d+'/extra.js','w').write('x'); return {'PWAROOT':d,'NOBUILD':'1'}
def man(i,a,b):
    d=fresh(i); s=open(d+'/manifest.webmanifest').read(); assert a in s; open(d+'/manifest.webmanifest','w').write(s.replace(a,b,1)); return {'PWAROOT':d,'NOBUILD':'1'}
def bp(i,a,b):
    d='/tmp/m40_ui_%d'%i; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/ui',d); s=open(d+'/build_pwa.py').read(); assert a in s; k=s.rindex(a); open(d+'/build_pwa.py','w').write(s[:k]+b+s[k+len(a):]); return {'UIDIR':d}
M=[
lambda i: sw(i,"self.skipWaiting()","0"),
lambda i: sw(i,"await c.addAll(","await c.add("),
lambda i: sw(i,"k.startsWith('barrage-')","true"),
lambda i: sw(i,"{ignoreSearch:true}","{}"),
lambda i: sw(i,"status:503","status:200"),
lambda i: sw(i,"await self.clients.claim();","0;"),
lambda i: sw(i,"new URL(r.url).origin!==location.origin","false"),
lambda i: sw(i,'"./map_nile.jpg", ',''),
lambda i: rm(i,'map_duel.jpg'),
lambda i: addf(i),
lambda i: html(i,"updateViaCache:'none'",""),
lambda i: html(i,"Hay una versión nueva","Nueva"),
lambda i: html(i,"./lib/three.module.js","https://unpkg.com/three/build/three.module.js"),
lambda i: html(i,'<link rel="manifest" href="manifest.webmanifest">',''),
lambda i: man(i,'"display": "standalone"','"display": "browser"'),
lambda i: man(i,'"sizes": "512x512"','"sizes": "256x256"'),
lambda i: rm(i,'lib/OrbitControls.js'),
lambda i: bp(i,"V='barrage-'+h.hexdigest()[:10]","V='barrage-fijo'"),
]
det=0
for i,m in enumerate(M):
    env=m(i); ok=run(env); det+=ok; print(i,'DETECTADO' if ok else 'NO DETECTADO')
print(det,'/',len(M))
