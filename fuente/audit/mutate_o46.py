import subprocess,shutil,os,sys
R='/home/claude/barrage'
def run(d):
    r=subprocess.run(['node',R+'/audit/oracle46.js'],env=dict(os.environ,ENGINE=d+'/engine'),capture_output=True,text=True,timeout=300); return r.returncode!=0
def fresh(i):
    d='/tmp/m46_%d'%i; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/engine',d+'/engine'); return d
def mut(a,b,fn='core.js'):
    def f(i):
        d=fresh(i); p=d+'/engine/'+fn; s=open(p).read(); assert a in s,a; open(p,'w').write(s.replace(a,b,1)); return d
    return f
M=[
 mut("if (o.side === 'B') { p.eng -= o.n; p.credits += o.n;","if (o.side === 'B') { p.eng -= o.n; p.credits += o.n + 1;"),
 mut("if (o.side === 'B') { p.eng -= o.n; p.credits += o.n;","if (o.side === 'B') { p.eng -= o.n + 1; p.credits += o.n;"),
 mut("  p.credits -= plan.cr;\n  // tecnología a la rueda","  p.credits -= plan.cr + 1;\n  // tecnología a la rueda"),
 mut("HANDLE.discard = (S, pd, o) => { const p = S.P[pd.pl]; const k = p.contracts.findIndex(c => c.id === o.id && !c.done); p.contracts.splice(k, 1); };","HANDLE.discard = (S, pd, o) => { const p = S.P[pd.pl]; const k = p.contracts.findIndex(c => !c.done); p.contracts.splice(k, 1); };"),
 mut("p.contracts.push({ id: o.id, done: false }); };","p.contracts.push({ id: o.id + 'x', done: false }); };"),
 mut("else S.map.hs[o.h]++;","else S.map.hs[o.h] += 2;"),
 mut("p.credits -= pd.cost;","p.credits -= pd.cost + 1;"),
 mut("HANDLE.loan = (S, pd, o) => { const p = S.P[pd.pl]; p.credits -= o.c;","HANDLE.loan = (S, pd, o) => { const p = S.P[pd.pl]; p.credits -= o.c - 1;",'exp_lee.js'),
]
SEL=[int(x) for x in sys.argv[1:]] or range(len(M)); det=0
for i in SEL:
    try: ok=run(M[i](i))
    except AssertionError as e: print('mutante',i,'PATRÓN NO ENCONTRADO',str(e)[:60]); continue
    print('mutante',i,'detectado' if ok else 'NO DETECTADO'); det+=ok
print('detectados %d/%d'%(det,len(SEL)))

