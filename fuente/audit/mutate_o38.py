import subprocess,shutil,os
R='/home/claude/barrage'; M=[
("const inc = (DATA.companies[p.co][s] || {})[String(col)];\n  if (inc) incTasks(S, p, [inc]);","const inc = (DATA.companies[p.co][s] || {})[String(col)];"),
("else for (let k = 0; k < p.built[s]; k++) if (inc[String(k)]) list.push(inc[String(k)]);","else for (let k = 0; k < p.built[s] - 1; k++) if (inc[String(k)]) list.push(inc[String(k)]);"),
("for (const s of ['base', 'elev', 'cond']) {\n    const inc = cd[s] || {};","for (const s of ['base', 'elev']) {\n    const inc = cd[s] || {};"),
("for (let k = 0; k < p.built[s]; k++) if (inc[String(k)]) list.push(inc[String(k)]);","for (let k = 0; k <= p.built[s]; k++) if (inc[String(k)]) list.push(inc[String(k)]);"),
("function expandInc(inc) { const o = []; for (const [k, v] of Object.entries(inc)) if (k !== 'pay') o.push({ t: k, n: v }); return o; }","function expandInc(inc) { const o = []; for (const [k, v] of Object.entries(inc)) if (k !== 'pay') o.push({ t: k, n: v }); return o.slice(0, 1); }"),
("p.built[s]++;\n  const inc","p.built[s]++; if (s === 'ph') p.vp += 1;\n  const inc"),
("let col = p.built[s];","let col = p.built[s] + (s === 'cond' ? 1 : 0);"),
]
det=0;n=0
for i,(a,b) in enumerate(M):
    d='/tmp/m38_%d'%i; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/engine',d)
    s=open(d+'/core.js').read()
    if a not in s: print(i,'NO APLICA'); continue
    n+=1; open(d+'/core.js','w').write(s.replace(a,b,1))
    r=subprocess.run(['node',R+'/audit/oracle38.js'],env=dict(os.environ,ENGINE=d),capture_output=True,text=True)
    ok=r.returncode!=0; det+=ok; print(i,'DETECTADO' if ok else 'NO DETECTADO')
print(det,'/',n)
