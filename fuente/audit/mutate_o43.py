import subprocess,shutil,os,sys
R='/home/claude/barrage'
def run(d):
    r=subprocess.run(['node',R+'/audit/oracle43.js'],env=dict(os.environ,ENGINE=d+'/engine'),capture_output=True,text=True,timeout=300); return r.returncode!=0
def fresh(i):
    d='/tmp/m43_%d'%i; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/engine',d+'/engine'); return d
def mut(a,b):
    def f(i):
        d=fresh(i); p=d+'/engine/core.js'; s=open(p).read(); assert a in s,a; open(p,'w').write(s.replace(a,b,1)); return d
    return f
M=[
 mut("function clone(S) { return JSON.parse(JSON.stringify(S)); }","let __n=0; function clone(S) { const c = JSON.parse(JSON.stringify(S)); if (++__n % 997 === 0) c.pending = null; return c; }"),
 mut("function clone(S) { return JSON.parse(JSON.stringify(S)); }","function clone(S) { const c = JSON.parse(JSON.stringify(S)); if (S.pending) c.pending = S.pending; return c; }"),
 mut("HANDLE.incpay = (S, pd, o) => { if (o.skip) return;","HANDLE.incpay = (S, pd, o) => { if (o.skip) return; if (pd.cost === 2) throw new Error('boom');"),
 mut("HANDLE.incpay = (S, pd, o) => { if (o.skip) return;","HANDLE.incpay = (S, pd, o) => { if (o.skip) { S.pending = null; S.q = []; return; }"),
 mut("case 'c': p.credits += f.n; t.i++; break;","case 'c': p.credits += f.n; if (f.n === 4) S.q.push({ t: 'nope' }); t.i++; break;"),
 mut("case 'c': p.credits += f.n; t.i++; break;","case 'c': p.credits += f.n; if (f.n === 3) p.credits = Infinity; t.i++; break;"),
 mut("neg: t.neg, eBefore: t.eBefore","neg: t.neg, eBefore: t.eBefore, bad: function () {}"),
 mut("p.credits -= pd.cost;","p.credits -= pd.cost; if (pd.cost === 2) { S.q.push({ t: 'turn' }); S.q.push({ t: 'fx', pl: 99, list: [{ t: 'c', n: 1 }], i: 0 }); }"),
]
SEL=[int(x) for x in sys.argv[1:]] or range(len(M)); det=0
for i in SEL:
    try: ok=run(M[i](i))
    except AssertionError as e: print('mutante',i,'PATRÓN NO ENCONTRADO',str(e)[:60]); continue
    print('mutante',i,'detectado' if ok else 'NO DETECTADO'); det+=ok
print('detectados %d/%d'%(det,len(SEL)))
