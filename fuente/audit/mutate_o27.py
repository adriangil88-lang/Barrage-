import subprocess,shutil,os
R='/home/claude/barrage'; M=[
('core.js',"p.co === 'Germany' && p.built.ph >= 3 && !t.second","p.co === 'Germany' && p.built.ph >= 2 && !t.second"),
('core.js',"p.co === 'Germany' && p.built.ph >= 3 && !t.second","p.co === 'Germany' && p.built.ph >= 3"),
('core.js',"noBonus: true, second: true, optional: true, excludePh: x.ph","noBonus: false, second: true, optional: true, excludePh: x.ph"),
('core.js',"noBonus: true, second: true, optional: true, excludePh: x.ph","noBonus: true, second: true, optional: false, excludePh: x.ph"),
('core.js',"noBonus: true, second: true, optional: true, excludePh: x.ph","noBonus: true, second: true, optional: true"),
('core.js',"if (!noBonus) e += bonus + phBonus(p) + (c.gb || 0);","e += bonus + phBonus(p) + (c.gb || 0);"),
('core.js',"if (p.co === 'Germany' &&","if ((p.co === 'Germany' || p.co === 'France') &&"),
('core.js',"after.push({ t: 'ctr', pl: p.i, E: e,","after.push({ t: 'ctr', pl: p.i, E: e + (t.second ? 0 : 0) + (p.co === 'Germany' && t.second ? 1 : 0),"),
]
det=0
for i,(f,a,b) in enumerate(M):
    d='/tmp/m27_%d'%i; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/engine',d)
    s=open(d+'/'+f).read()
    if a not in s: print(i,'NO APLICA'); continue
    open(d+'/'+f,'w').write(s.replace(a,b,1))
    r=subprocess.run(['node',R+'/audit/oracle27.js'],env=dict(os.environ,ENGINE=d),capture_output=True,text=True)
    ok=r.returncode!=0; det+=ok; print(i,'DETECTADO' if ok else 'NO DETECTADO')
print(det,'/',len(M))
