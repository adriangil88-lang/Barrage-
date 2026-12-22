import subprocess,shutil,os
R='/home/claude/barrage'; M=[
('core.js',"(p.copied === 'tommaso' && p.off !== 'tommaso')","(false)"),
('core.js',"if ((p.off === 'tommaso' && !p.archUsed)","if ((p.off === 'tommaso')"),
('core.js',"if (o.arch) { p.archUsed = true; S.extra = p.i; }","if (o.arch) { p.archUsed = true; }"),
('core.js',"if (x.eng1) o.push(Object.assign({}, x, { arch: true","if (x.eng1 || x.a === 'mg') o.push(Object.assign({}, x, { arch: true"),
('core.js',"|| p.lucTemp) ? 4 : 3","|| false) ? 4 : 3"),
('core.js',"if (p.lucTemp) p.lucTemp = false;","if (false) p.lucTemp = false;"),
('core.js',"(p.copied === 'luciani' && p.turbine)","(p.copied === 'luciani')"),
('core.js',"(p.copied === 'luciani' && p.turbine)","(false)"),
('core.js',"p.turbine = true; S.q.push({ t: 'prod'","S.q.push({ t: 'prod'"),
('core.js',"p.contracts.filter(c => !c.done).length >= 4) p.lucTemp","p.contracts.filter(c => !c.done).length >= 5) p.lucTemp"),
('exp_lee.js',"if (p.copied === 'margot' && p.off !== 'margot' && p.eng >= 1)","if (false)"),
('exp_lee.js',"if (!o.copy) p.margotUsed = true;","p.margotUsed = true;"),
('exp_lee.js',"if (p.copied === 'leslie' && p.off !== 'leslie')","if (false)"),
('exp_lee.js',"const tech = o.lcopy ? null : p.techs.splice(i, 1)[0];","const tech = p.techs.splice(i, 1)[0] || null;"),
('exp_lee.js',"if (p.eng >= 2 && !p.wheel[0].tech && B.canMach(p, e.exc, e.mix)) o.push({ a: 'ew', ix, id, leslie: true, lcopy: true","if (p.eng >= 1 && !p.wheel[0].tech && B.canMach(p, e.exc, e.mix)) o.push({ a: 'ew', ix, id, leslie: true, lcopy: true"),
]
det=0
for i,(f,a,b) in enumerate(M):
    d='/tmp/m29_%d'%i; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/engine',d)
    s=open(d+'/'+f).read()
    if a not in s: print(i,'NO APLICA'); continue
    open(d+'/'+f,'w').write(s.replace(a,b,1))
    r=subprocess.run(['node',R+'/audit/oracle29.js'],env=dict(os.environ,ENGINE=d),capture_output=True,text=True)
    ok=r.returncode!=0; det+=ok; print(i,'DETECTADO' if ok else 'NO DETECTADO',b[:50])
print(det,'/',len(M))
