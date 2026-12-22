import subprocess,shutil,os
R='/home/claude/barrage'; M=[
("credits: 6, exc: 6, mix: 4, eng: 12","credits: 5, exc: 6, mix: 4, eng: 12"),
("credits: 6, exc: 6, mix: 4, eng: 12","credits: 6, exc: 6, mix: 5, eng: 12"),
("energy: 0, vp: 10,","energy: 0, vp: 9,"),
("S.order = S.draftOrder.slice().reverse();","S.order = S.draftOrder.slice();"),
("for (let k = 0; k < S.np; k++) S.draftOrder.push((first + k) % S.np);","for (let k = 0; k < S.np; k++) S.draftOrder.push((first + 2 * k) % S.np);"),
("S.np >= 5 ? 3 : S.np - 1)","S.np >= 5 ? 3 : S.np)"),
("S.bonus = shuffle(S, bonus).slice(0, 5);","S.bonus = shuffle(S, bonus).slice(0, 4);"),
("S.cup[t].push(S.cdeck[t].pop(), S.cdeck[t].pop());","S.cup[t].push(S.cdeck[t].pop());"),
("const lv = [1, 2, 3];","const lv = [1, 1, 3];"),
("d.owner = -1; d.elev = lv[ri] - 1; d.water = 1;","d.owner = -1; d.elev = lv[ri] - 1; d.water = 0;"),
("for (const t of ['B', 'E', 'C', 'P']) p.techs.push(","for (const t of ['B', 'E', 'C']) p.techs.push("),
("while (S.patent.length < 3) {","while (S.patent.length < 2) {"),
("p.eng = 12; p.cb = 0;","p.eng = 11; p.cb = 0;"),
("S.startPool = shuffle(S, starts.map(c => c.id)).slice(0, S.np);","S.startPool = shuffle(S, starts.map(c => c.id)).slice(0, 1);"),
]
det=0;n=0
for i,(a,b) in enumerate(M):
    d='/tmp/m36_%d'%i; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/engine',d)
    s=open(d+'/core.js').read()
    if a not in s: print(i,'NO APLICA'); continue
    n+=1; open(d+'/core.js','w').write(s.replace(a,b,1))
    r=subprocess.run(['node',R+'/audit/oracle36.js'],env=dict(os.environ,ENGINE=d),capture_output=True,text=True)
    ok=r.returncode!=0; det+=ok; print(i,'DETECTADO' if ok else 'NO DETECTADO')
print(det,'/',n)
