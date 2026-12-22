import subprocess,shutil,os
R='/home/claude/barrage'; M=[
("S.cup[o.k].splice(o.ix, 1); p.contracts.push({ id: o.id, done: false });","S.cup[o.k].splice(o.ix, 1); p.contracts.push({ id: o.id, done: true });"),
("t.left--; S.q.push(t);\n  ask(S, t.pl, 'ctake'","t.left -= 2; S.q.push(t);\n  ask(S, t.pl, 'ctake'"),
("S.cup[k].length < 2 && S.cdeck[k].length) S.cup[k].push(S.cdeck[k].pop());\n  const lim","S.cup[k].length < 1 && S.cdeck[k].length) S.cup[k].push(S.cdeck[k].pop());\n  const lim"),
("S.cup[k].length < 2 && S.cdeck[k].length) S.cup[k].push(S.cdeck[k].pop());\n  const lim","S.cup[k].length < 3 && S.cdeck[k].length) S.cup[k].push(S.cdeck[k].pop());\n  const lim"),
("|| p.lucTemp) ? 4 : 3;","|| p.lucTemp) ? 4 : 4;"),
("|| p.lucTemp) ? 4 : 3;","|| p.lucTemp) ? 4 : 2;"),
("const open = p.contracts.filter(c => !c.done);\n  if (open.length > lim)","const open = p.contracts;\n  if (open.length > lim)"),
("if (a.type === 'contract') return ['green', 'yellow', 'red'].some(k => S.cup[k].length);","if (a.type === 'contract') return true;"),
("for (const k of ['green', 'yellow', 'red']) S.cup[k].forEach((id, ix) => opts.push(","for (const k of ['green', 'yellow']) S.cup[k].forEach((id, ix) => opts.push("),
("HANDLE.discard = (S, pd, o) => { const p = S.P[pd.pl]; const k = p.contracts.findIndex(c => c.id === o.id && !c.done);","HANDLE.discard = (S, pd, o) => { const p = S.P[pd.pl]; const k = p.contracts.findIndex(c => !c.done);"),
]
det=0;n=0
for i,(a,b) in enumerate(M):
    d='/tmp/m35_%d'%i; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/engine',d)
    s=open(d+'/core.js').read()
    if a not in s: print(i,'NO APLICA'); continue
    n+=1; open(d+'/core.js','w').write(s.replace(a,b,1))
    r=subprocess.run(['node',R+'/audit/oracle35.js'],env=dict(os.environ,ENGINE=d),capture_output=True,text=True)
    ok=r.returncode!=0; det+=ok; print(i,'DETECTADO' if ok else 'NO DETECTADO')
print(det,'/',n)
