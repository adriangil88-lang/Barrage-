import subprocess,shutil,os,sys
R='/home/claude/barrage'
def run(d):
    r=subprocess.run(['node',R+'/audit/oracle42.js'],env=dict(os.environ,ENGINE=d+'/engine'),capture_output=True,text=True,timeout=300); return r.returncode!=0
def fresh(i):
    d='/tmp/m42_%d'%i; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/engine',d+'/engine'); return d
def mut(a,b):
    def f(i):
        d=fresh(i); p=d+'/engine/core.js'; s=open(p).read(); assert a in s,a; open(p,'w').write(s.replace(a,b,1)); return d
    return f
M=[
 mut("function clone(S) { return JSON.parse(JSON.stringify(S)); }","function clone(S) { const c = JSON.parse(JSON.stringify(S)); c.P = S.P; return c; }"),
 mut("function clone(S) { return JSON.parse(JSON.stringify(S)); }","function clone(S) { const c = JSON.parse(JSON.stringify(S)); c.rng = 0; return c; }"),
 mut("function clone(S) { return JSON.parse(JSON.stringify(S)); }","function clone(S) { const c = JSON.parse(JSON.stringify(S)); c.round = c.round + 0.5 - 0.5 + (c.over ? 0 : 0); delete c.log; return c; }"),
 mut("let t = (S.rng = (S.rng + 0x6D2B79F5) | 0);","let t = (S.rng = (S.rng + 0x6D2B79F5 + (Math.random() < 0.01 ? 1 : 0)) | 0);"),
 mut("let t = (S.rng = (S.rng + 0x6D2B79F5) | 0);","let t = (S.rng = (S.rng + 0x6D2B79F5 + 0 * 1) | 0); S.tmp = S.tmp || {}; S.tmp.f = function () {};"),
 mut("case 'c': p.credits += f.n; t.i++; break;","case 'c': p.credits += f.n * 1.5; t.i++; break;"),
 mut("case 'c': p.credits += f.n; t.i++; break;","case 'c': p.credits += f.n; if (f.n === 3) p.credits = NaN; t.i++; break;"),
 mut("p.credits -= pd.cost;","p.credits -= pd.cost + 100;"),
 mut("rng: opts.seed | 0,","rng: 7,"),
 mut("rng: opts.seed | 0,","rng: (opts.seed | 0) + Date.now() % 2,"),
 mut("over: false, P: [],","over: false, extra: undefined, bad: Infinity, P: [],"),
]
SEL=[int(x) for x in sys.argv[1:]] or range(len(M)); det=0
for i in SEL:
    try: ok=run(M[i](i))
    except AssertionError as e: print('mutante',i,'PATRÓN NO ENCONTRADO',str(e)[:60]); continue
    print('mutante',i,'detectado' if ok else 'NO DETECTADO'); det+=ok
print('detectados %d/%d'%(det,len(SEL)))
