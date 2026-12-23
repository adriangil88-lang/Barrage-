import subprocess,shutil,os,sys
R='/home/claude/barrage'
def run(d):
    r=subprocess.run(['node',R+'/audit/oracle53.js'],env=dict(os.environ,ENGINE=d+'/engine'),capture_output=True,text=True,timeout=300); return r.returncode!=0
def fresh(i):
    d='/tmp/m53_%d'%i; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/engine',d+'/engine'); return d
def mut(a,b):
    def f(i):
        d=fresh(i); p=d+'/engine/core.js'; s=open(p).read(); assert a in s,a; open(p,'w').write(s.replace(a,b,1)); return d
    return f
M=[
 mut("    if (p.co === 'Japan') { /* Elevación directa","    if (hasOff(S, p, 'adler') || p.co === 'Japan') { /* Elevación directa"),
 mut("    if (p.co === 'Japan') { /* Elevación directa","    if (true) { /* Elevación directa"),
 mut("    if (p.co === 'Japan') { /* Elevación directa","    if (p.co !== 'USA') { /* Elevación directa"),
 mut("loc.jonly = true; p.jon","loc.jonly = false; p.jon"),
 mut("    if (p.co === 'Japan') { /* Elevación directa","    if (false) { /* Elevación directa"),
]
SEL=[int(x) for x in sys.argv[1:]] or range(len(M)); det=0
for i in SEL:
    try: ok=run(M[i](i))
    except AssertionError as e: print('mutante',i,'PATRÓN NO ENCONTRADO',str(e)[:60]); continue
    print('mutante',i,'detectado' if ok else 'NO DETECTADO'); det+=ok
print('detectados %d/%d'%(det,len(SEL)))

