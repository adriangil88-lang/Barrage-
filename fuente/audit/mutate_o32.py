import subprocess,shutil,os
R='/home/claude/barrage'; M=[
("if (d.owner !== null && d.water < damCap(S, d)) { d.water++;","if (d.owner !== null && d.water <= damCap(S, d)) { d.water++;"),
("S.map.hs[h] = 0; for (let k = 0; k < n; k++) flowDrop","S.map.hs[h] = 0; for (let k = 0; k < Math.max(0,n-1); k++) flowDrop"),
("if (pd.now || o.immediate) flowDrop(S, DATA.map.headstreams[o.h], {}); else S.map.hs[o.h]++;","if (pd.now || o.immediate) { flowDrop(S, DATA.map.headstreams[o.h], {}); S.map.hs[o.h]++; } else S.map.hs[o.h]++;"),
("if (S.round <= 4) for (const h of Object.keys(S.map.hs))","if (S.round <= 5) for (const h of Object.keys(S.map.hs))"),
("(S.hsw[h][S.round - 1] || 0)","(S.hsw[h][S.round] || 0)"),
("if (!t.first && !t.now) opts.push({ skip: true, txt: 'No colocar más' });","if (false) opts.push({ skip: true, txt: 'No colocar más' });"),
("t.left--; t.first = false; S.q.push(t);","t.left--; t.left--; t.first = false; S.q.push(t);"),
("b = riverNext(b);\n  }\n}\nTASK.water","b = null;\n  }\n}\nTASK.water"),
]
det=0
for i,(a,b) in enumerate(M):
    d='/tmp/m32_%d'%i; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/engine',d)
    s=open(d+'/core.js').read()
    if a not in s: print(i,'NO APLICA'); continue
    open(d+'/core.js','w').write(s.replace(a,b,1))
    r=subprocess.run(['node',R+'/audit/oracle32.js'],env=dict(os.environ,ENGINE=d),capture_output=True,text=True)
    ok=r.returncode!=0; det+=ok; print(i,'DETECTADO' if ok else 'NO DETECTADO')
print(det,'/',len(M))
