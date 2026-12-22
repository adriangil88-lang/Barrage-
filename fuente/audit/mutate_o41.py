import subprocess,shutil,os,json
R='/home/claude/barrage'
def run(d):
    r=subprocess.run(['node',R+'/audit/oracle41.js'],env=dict(os.environ,ENGINE=d+'/engine'),capture_output=True,text=True,timeout=400); return r.returncode!=0
def fresh(i):
    d='/tmp/m41_%d'%i; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/engine',d+'/engine'); return d
M=[]
def ai(a,b):
    def f(i):
        d=fresh(i); p=d+'/engine/ai.js'; s=open(p).read(); assert a in s,a; open(p,'w').write(s.replace(a,b,1)); return d
    return f
M.append(ai("easy: { tau: 1.2, eps: 0.25, depth: 0 }","easy: { tau: 0.01, eps: 0.25, depth: 0 }"))
M.append(ai("hard: { tau: 0.05, eps: 0, depth: 1 }","hard: { tau: 0.05, eps: 0, depth: 0 }"))
M.append(ai("medium: { tau: 0.18, eps: 0.03, depth: 0 }","medium: { tau: 0.18, eps: 0.5, depth: 0 }"))
M.append(ai("if (n === 1) return 0;","if (n === 1) return 1;"))
M.append(ai("Math.exp((v - mx) / L.tau)","Math.exp((v - mx) / L.tau) * 0 + 1"))
M.append(ai("const NF = 64","const NF = 63") if 'const NF = 64' in open(R+'/engine/ai.js').read() else ai("NF = 64","NF = 63"))
M.append(ai("const err = t - v;","const err = v - t;"))
M.append(ai("return m / 10; }","return NaN; }"))
M.append(ai("if (r() < L.eps) return Math.floor(r() * n);","if (r() < L.eps) return 0;"))
def w1(i):
    d=fresh(i); p=d+'/engine/weights.json'; j=json.load(open(p)); j=list(j.values()) if isinstance(j,dict) else j; j[3]=1e9; json.dump(j,open(p,'w')); return d
M.append(w1)
def w2(i):
    d=fresh(i); p=d+'/engine/weights.json'; j=json.load(open(p)); j=list(j.values()) if isinstance(j,dict) else j; json.dump(j[:30],open(p,'w')); return d
M.append(w2)
M.append(ai("DRAFT.v[k] || 0), 0)","0), 0)") if "(DRAFT.v[k] || 0), 0)" in open(R+'/engine/ai.js').read() else ai("a + (DRAFT.v[k] || 0)","a + 0"))
M.append(ai("while (k < n - 1 && (u -= ex[k]) > 0) k++; return k;\n}\nfunction rollout","return 0;\n}\nfunction rollout"))
det=0
import sys
SEL=[int(x) for x in sys.argv[1:]] or range(len(M))
for i in SEL:
    m=M[i]
    try:
        d=m(i); ok=run(d)
    except AssertionError as e:
        print('mutante',i,'PATRÓN NO ENCONTRADO',e); continue
    print('mutante',i,'detectado' if ok else 'NO DETECTADO'); det+=ok
print('detectados %d/%d'%(det,len(M)))
