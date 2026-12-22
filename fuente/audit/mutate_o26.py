import subprocess,shutil,os
R='/home/claude/barrage'; M=[
("o.co === 'USA' && o.built.ph >= 3","o.co === 'USA' && o.built.ph >= 2"),
("o.co === 'USA' && o.built.ph >= 3","o.co === 'USA' && o.built.ph >= 4"),
("addEnergy(S, o, 1, false); }\n      }\n    }\n    first = false;","addEnergy(S, o, 2, false); }\n      }\n    }\n    first = false;"),
("if (!(first && fl.skipPh)) {\n      for (const ph","if (true) {\n      for (const ph"),
("d.owner !== null && d.water < damCap(S, d)) { d.water++; if (RULES.damCatch)","d.owner !== null && d.water <= damCap(S, d)) { d.water++; if (RULES.damCatch)"),
("ph.basin === b && ph.owner !== null) {\n        const o = S.P[ph.owner];\n        if (o.co === 'USA'","ph.basin === b) {\n        const o = S.P[ph.owner||0];\n        if (o.co === 'USA'"),
("b = riverNext(b);\n  }\n}\nTASK.water","b = null;\n  }\n}\nTASK.water"),
]
det=0
for i,(a,b) in enumerate(M):
    d='/tmp/m26_%d'%i; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/engine',d)
    s=open(d+'/core.js').read()
    if a not in s: print(i,'NO APLICA'); continue
    open(d+'/core.js','w').write(s.replace(a,b,1))
    r=subprocess.run(['node',R+'/audit/oracle26.js'],env=dict(os.environ,ENGINE=d),capture_output=True,text=True)
    ok=r.returncode!=0; det+=ok; print(i,'DETECTADO' if ok else 'NO DETECTADO')
print(det,'/',len(M))
