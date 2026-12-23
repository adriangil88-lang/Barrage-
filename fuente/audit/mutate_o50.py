import subprocess,shutil,os,sys
R='/home/claude/barrage'
def run(d):
    r=subprocess.run(['node',R+'/audit/oracle50.js'],env=dict(os.environ,ENGINE=d+'/engine'),capture_output=True,text=True,timeout=300); return r.returncode!=0
def fresh(i):
    d='/tmp/m50_%d'%i; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/engine',d+'/engine'); return d
def mut(a,b):
    def f(i):
        d=fresh(i); p=d+'/engine/core.js'; s=open(p).read(); assert a in s,a; open(p,'w').write(s.replace(a,b,1)); return d
    return f
M=[
 mut("S.round++; S.phase = 'income';","S.round += (S.round === 2 ? -1 : 1); S.phase = 'income';"),
 mut("function log(S, m) { S.log.push(m);","function log(S, m) { if (S.log.length > 5 && S.log.length % 7 === 0) S.log[2] = 'x'; S.log.push(m);"),
 mut("  p.built[s]++;","  p.built[s]++; if (p.built.elev === 2) p.built.elev = 0;"),
 mut("else p.contracts.find(c => c.id === o.id && !c.done).done = true;","else { p.contracts.find(c => c.id === o.id && !c.done).done = true; if (p.contracts.length > 1 && p.contracts.filter(c => c.done).length > 1) p.contracts.find(c => c.done).done = false; }"),
 mut("S.over = true;","S.over = true; S.pending = S.pending || null; if (S.np === 3) S.over = false;"),
 mut("if (!opts.length) { p.passed = true;","if (!opts.length) { p.passed = true; if (S.round === 3) p.passed = false;"),
 mut("p.sekN++; p.copied = o.off;","p.sekN = p.sekN > 0 ? 0 : p.sekN + 1; p.copied = o.off;"),
 mut("  p.built[s]++;","  p.built[s]++; if (S.map.dams && p.built.base === 2) delete S.map.dams[Object.keys(S.map.dams)[0]];"),
]
SEL=[int(x) for x in sys.argv[1:]] or range(len(M)); det=0
for i in SEL:
    try: ok=run(M[i](i))
    except AssertionError as e: print('mutante',i,'PATRÓN NO ENCONTRADO',str(e)[:60]); continue
    print('mutante',i,'detectado' if ok else 'NO DETECTADO'); det+=ok
print('detectados %d/%d'%(det,len(SEL)))

