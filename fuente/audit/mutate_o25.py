import subprocess,shutil,os,sys
R='/home/claude/barrage'; M=[
('exp_far.js',"p.built.ph < 3 || p.eng < 1","p.built.ph < 2 || p.eng < 1"),
('exp_far.js',"p.eng < 1 || t.neg","p.eng < 0 || t.neg"),
('exp_far.js',"B.needOf(S, p, cc) <= t.E","B.needOf(S, p, cc) < t.E"),
('exp_far.js',"['green', 'yellow', 'red']","['green', 'yellow']"),
('core.js',"S.cup[o.k].splice(o.ix, 1); p.eng -= 1;","S.cup[o.k].splice(o.ix, 1); p.eng -= 0;"),
('core.js',"S.cup[o.k].splice(o.ix, 1); p.eng -= 1;","p.eng -= 1;"),
('core.js',"neg: pd.neg || !!o.disp","neg: false"),
('core.js',"E: pd.E - needOf(S, p, cc), prod: pd.prod","E: pd.E, prod: pd.prod"),
('core.js',"if (RULES.ctrDisp && (t.fromProd || t.prod))","if (RULES.ctrDisp)"),
]
det=0
for i,(f,a,b) in enumerate(M):
    d='/tmp/m25_%d'%i; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/engine',d)
    s=open(d+'/'+f).read()
    if a not in s: print(i,'NO APLICA'); continue
    open(d+'/'+f,'w').write(s.replace(a,b,1))
    r=subprocess.run(['node',R+'/audit/oracle25.js'],env=dict(os.environ,ENGINE=d),capture_output=True,text=True)
    ok=r.returncode!=0; det+=ok; print(i,'DETECTADO' if ok else 'NO DETECTADO',b[:50])
print(det,'/',len(M))
