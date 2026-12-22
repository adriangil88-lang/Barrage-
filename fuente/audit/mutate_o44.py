import subprocess,shutil,os,sys
R='/home/claude/barrage'
def run(d):
    r=subprocess.run(['node',R+'/audit/oracle44.js'],env=dict(os.environ,ENGINE=d+'/engine'),capture_output=True,text=True,timeout=300); return r.returncode!=0
def fresh(i):
    d='/tmp/m44_%d'%i; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/engine',d+'/engine'); return d
def mut(a,b):
    def f(i):
        d=fresh(i); p=d+'/engine/core.js'; s=open(p).read(); assert a in s,a; open(p,'w').write(s.replace(a,b,1)); return d
    return f
M=[
 mut("S.round++; S.phase = 'income';","S.round += (S.round === 2 ? 2 : 1); S.phase = 'income';"),
 mut("S.round++; S.phase = 'income';","S.round++; if (S.round === 3) S.round = 2; S.phase = 'income';"),
 mut("TASK.final = (S) => {","TASK.final = (S) => { S.P[0].vp += 40;"),
 mut("TASK.final = (S) => {","TASK.final = (S) => { for (const p of S.P) p.vp += 500 * p.i;"),
 mut("['USA', 'Italy', 'Germany', 'France']","['USA', 'Italy', 'France']"),
 mut("['USA', 'Italy', 'Germany', 'France'].concat(opts.exp.lee || opts.np === 5 ? ['Netherlands'] : [])","['USA', 'Italy', 'Germany', 'France'].concat(opts.np === 5 ? ['Netherlands'] : [])"),
 mut("TASK.final = (S) => {","TASK.final = (S) => { for (const p of S.P) p.vp = NaN;"),
 mut("TASK.final = (S) => {","TASK.final = (S) => { if (S.np === 2) S.P[1].vp -= 60;"),
]
SEL=[int(x) for x in sys.argv[1:]] or range(len(M)); det=0
for i in SEL:
    try: ok=run(M[i](i))
    except AssertionError as e: print('mutante',i,'PATRÓN NO ENCONTRADO',str(e)[:60]); continue
    print('mutante',i,'detectado' if ok else 'NO DETECTADO'); det+=ok
print('detectados %d/%d'%(det,len(SEL)))

