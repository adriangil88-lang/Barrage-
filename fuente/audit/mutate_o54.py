import subprocess,shutil,os,sys
R='/home/claude/barrage'
def run(d):
    r=subprocess.run(['node',R+'/audit/oracle54.js'],env=dict(os.environ,ENGINE=d+'/engine'),capture_output=True,text=True,timeout=300); return r.returncode!=0
def mut(a,b):
    def f(i):
        d='/tmp/m54_%d'%i; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/engine',d+'/engine'); p=d+'/engine/exp_colorado.js'; s=open(p).read(); assert a in s,a; open(p,'w').write(s.replace(a,b,1)); return d
    return f
M=[
 mut("S.q.push({ t: 'ctr', pl: p.i, E: n }); addEnergy(S, p, n, true);","addEnergy(S, p, n, false);"),
 mut("const n = 3 * (p.built.ph || 0);","const n = 2 * (p.built.ph || 0);"),
 mut("const n = 3 * (p.built.ph || 0);","const n = 3 * (p.built.ph || 0) + 1;"),
 mut("S.q.push({ t: 'ctr', pl: p.i, E: n }); addEnergy","S.q.push({ t: 'ctr', pl: p.i, E: n + 4 }); addEnergy"),
 mut("case 1: fx(S, p, [{ t: 'e', n: 5 }]); break;\n    case 2: fx(S, p, [{ t: 'c', n: 5 }]); break;\n    case 3: fx(S, p, [{ t: 'hs'","case 1: S.q.push({ t: 'ctr', pl: p.i, E: 5 }); fx(S, p, [{ t: 'e', n: 5 }]); break;\n    case 2: fx(S, p, [{ t: 'c', n: 5 }]); break;\n    case 3: fx(S, p, [{ t: 'hs'"),
]
idx=[int(a) for a in sys.argv[1:]] or range(len(M)); ok=0
for i in idx:
    d=M[i](i); k=run(d); ok+=k; print('mutante',i,'detectado' if k else 'NO DETECTADO')
print('mutantes %d/%d'%(ok,len(idx)))
