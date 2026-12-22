import subprocess,shutil,os
R='/home/claude/barrage'; M=[
("rotateWheel(S, p, p.built.elev - (p.jon || 0))","rotateWheel(S, p, p.built.elev + 1 - (p.jon || 0))"),
("d.owner === p.i && d.water === 0) d.water = 1","d.owner === p.i && d.water <= 1) d.water = 1 + (d.water ? 1 : 0)"),
("d.owner === p.i && d.water === 0) d.water = 1","d.owner !== null && d.water === 0) d.water = 1"),
("p.credits += 2 * loc.v","p.credits += loc.v"),
("E: p.built.base }); addEnergy(S, p, p.built.base, true)","E: p.built.base }); addEnergy(S, p, p.built.base + 1, true)"),
("E: p.built.base }); addEnergy","E: p.built.base + 1 }); addEnergy"),
("loc.water = damCap(S, loc)","loc.water = 1 + loc.elev"),
("bonus: 2, noCost: true","bonus: 1, noCost: true"),
("p.vp += 3 * p.advN","p.vp += 2 * p.advN"),
("filter(d => d.owner === p.i && d.elev >= 1).length","filter(d => d.owner === p.i && d.elev >= 2).length"),
("E: 2 * loc.v }); addEnergy(S, p, 2 * loc.v, true)","E: 2 * loc.v }); addEnergy(S, p, loc.v, true)"),
("p.vp += 3 * p.built.ph; break","p.vp += 3 * (p.built.ph - 1); break"),
]
det=0
for i,(a,b) in enumerate(M):
    d='/tmp/m28_%d'%i; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/engine',d)
    s=open(d+'/core.js').read()
    if a not in s: print(i,'NO APLICA'); continue
    open(d+'/core.js','w').write(s.replace(a,b,1))
    r=subprocess.run(['node',R+'/audit/oracle28.js'],env=dict(os.environ,ENGINE=d),capture_output=True,text=True)
    ok=r.returncode!=0; det+=ok; print(i,'DETECTADO' if ok else 'NO DETECTADO')
print(det,'/',len(M))
