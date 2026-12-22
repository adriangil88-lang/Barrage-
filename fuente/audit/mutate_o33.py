import subprocess,shutil,os
R='/home/claude/barrage'; M=[
("if (p.energy < 6) continue;","if (p.energy < 5) continue;"),
("p.vp += Math.max(0, bonusValue(S, p, bid) - 4 * behind);","p.vp += Math.max(0, bonusValue(S, p, bid) - 3 * behind);"),
("p.vp += Math.max(0, bonusValue(S, p, bid) - 4 * behind);","p.vp += bonusValue(S, p, bid) - 4 * behind;"),
("const behind = Math.max(0, (S.round - 1) - sectionOf(energyPos(p)));","const behind = Math.max(0, (S.round) - sectionOf(energyPos(p)));"),
("if (pos === 0) p.vp += DATA.energy.vpAt0;","if (pos === 0) p.vp += 0;"),
("const act = P.filter(p => p.energy >= 1);","const act = P.filter(p => p.energy >= 0);"),
("Math.ceil((DATA.energy.first + DATA.energy.second) / first.length)","Math.floor((DATA.energy.first + DATA.energy.second) / first.length)"),
("|| idx(b) - idx(a));","|| idx(a) - idx(b));"),
("b.vp - a.vp || b.energy - a.energy","b.vp - a.vp || a.energy - b.energy"),
("for (const d of Object.values(S.map.dams)) if (d.owner !== null && d.owner >= 0) S.P[d.owner].vp += d.water;","for (const d of Object.values(S.map.dams)) if (d.owner !== null) S.P[Math.max(0,d.owner)].vp += d.water;"),
("Math.floor((p.credits + p.exc + p.mix + (p.xm || 0)) / 5)","Math.floor((p.credits + p.exc + p.mix) / 5)"),
("Math.floor((p.credits + p.exc + p.mix + (p.xm || 0)) / 5)","Math.floor((p.credits + p.exc + p.mix + (p.xm || 0)) / 4)"),
("const vals = ","const vals = "),
]
det=0;n=0
for i,(a,b) in enumerate(M):
    if a==b: continue
    d='/tmp/m33_%d'%i; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/engine',d)
    s=open(d+'/core.js').read()
    if a not in s: print(i,'NO APLICA'); continue
    n+=1; open(d+'/core.js','w').write(s.replace(a,b,1))
    r=subprocess.run(['node',R+'/audit/oracle33.js'],env=dict(os.environ,ENGINE=d),capture_output=True,text=True)
    ok=r.returncode!=0; det+=ok; print(i,'DETECTADO' if ok else 'NO DETECTADO')
print(det,'/',n)
