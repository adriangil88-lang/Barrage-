import subprocess,shutil,os,sys
R='/home/claude/barrage'
def run(d):
    r=subprocess.run(['node',R+'/audit/oracle49.js'],env=dict(os.environ,ENGINE=d+'/engine'),capture_output=True,text=True,timeout=300); return r.returncode!=0
def fresh(i):
    d='/tmp/m49_%d'%i; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/engine',d+'/engine'); return d
def mut(a,b):
    def f(i):
        d=fresh(i); p=d+'/engine/core.js'; s=open(p).read(); assert a in s,a; open(p,'w').write(s.replace(a,b,1)); return d
    return f
M=[
 mut("function limitOf = (s) => (s === 'ph' ? 4 : 5);","x") if False else mut("const limitOf = (s) => (s === 'ph' ? 4 : 5);","const limitOf = (s) => (s === 'ph' ? 4 : 6);"),
 mut("  p.built[s]++;","  if (s !== 'ph') p.built[s]++;"),
 mut("else loc.elev++; }","else loc.elev += 2; }"),
 mut("  p.built[s]++;","  p.built[s] += (s === 'cond' && p.built.cond === 1 ? 2 : 1);"),
 mut("else if (s === 'cond') { loc.owner = p.i; }","else if (s === 'cond') { loc.owner = p.i; loc.v += 1; }"),
 mut("else loc.owner = p.i;\n  if (p.brPaid)","else { loc.owner = p.i; if (p.built.ph === 2) loc.owner = (p.i + 1) % S.np; }\n  if (p.brPaid)"),
 mut("if (s === 'base') { loc.owner = p.i; loc.elev = 0; loc.water = 0; }","if (s === 'base') { loc.owner = p.i; loc.elev = 0; loc.water = -1; }"),
 mut("else if (s === 'cond') { loc.owner = p.i; }","else if (s === 'cond') { loc.owner = 99; }"),
]
SEL=[int(x) for x in sys.argv[1:]] or range(len(M)); det=0
for i in SEL:
    try: ok=run(M[i](i))
    except AssertionError as e: print('mutante',i,'PATRÓN NO ENCONTRADO',str(e)[:60]); continue
    print('mutante',i,'detectado' if ok else 'NO DETECTADO'); det+=ok
print('detectados %d/%d'%(det,len(SEL)))

