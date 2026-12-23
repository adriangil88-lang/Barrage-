import subprocess,shutil,os,sys
R='/home/claude/barrage'
def run(d):
    r=subprocess.run(['node',R+'/audit/oracle48.js'],env=dict(os.environ,ENGINE=d+'/engine'),capture_output=True,text=True,timeout=300); return r.returncode!=0
def fresh(i):
    d='/tmp/m48_%d'%i; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/engine',d+'/engine'); return d
def mut(a,b,fn='core.js'):
    def f(i):
        d=fresh(i); p=d+'/engine/'+fn; s=open(p).read(); assert a in s,a; open(p,'w').write(s.replace(a,b,1)); return d
    return f
M=[
 mut("for (let n = 1; n <= p.eng; n++) out.push({ a: 'mg', row: r.id, side: 'B'","for (let n = 1; n <= p.eng + 1; n++) out.push({ a: 'mg', row: r.id, side: 'B'"),
 mut("if (p.eng >= 2 && B.canMach(p, e.exc, e.mix)) o.push({ a: 'ew', ix, id, txt:","if (p.eng >= 0 && B.canMach(p, e.exc, e.mix)) o.push({ a: 'ew', ix, id, txt:",'exp_lee.js'),
 mut("p.credits >= PT.cost) out.push","p.credits >= PT.cost - 3) out.push"),
 mut("p.credits -= plan.cr;\n  // tecnología a la rueda","p.credits -= plan.cr * 3;\n  // tecnología a la rueda"),
 mut("p.eng -= o.n; p.credits += o.n;","p.eng -= o.n * 2; p.credits += o.n;"),
 mut("function bzCanPay(p, ex) { const xe = Math.max(0, ex.E - p.exc), xm = Math.max(0, ex.M - p.mix); return xe + xm <= (p.xm || 0); }","function bzCanPay(p, ex) { return true; }"),
 mut("p.exc -= plan.exc - xe;","p.exc -= plan.exc - xe + 5;"),
 mut("else S.map.hs[o.h]++;","else S.map.hs[o.h] = -1;"),
]
SEL=[int(x) for x in sys.argv[1:]] or range(len(M)); det=0
for i in SEL:
    try: ok=run(M[i](i))
    except AssertionError as e: print('mutante',i,'PATRÓN NO ENCONTRADO',str(e)[:60]); continue
    print('mutante',i,'detectado' if ok else 'NO DETECTADO'); det+=ok
print('detectados %d/%d'%(det,len(SEL)))

