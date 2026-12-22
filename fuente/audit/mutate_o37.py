import subprocess,shutil,os
R='/home/claude/barrage'; M=[
("case 'vp': p.vp += f.n; t.i++; break;","case 'vp': p.vp += f.n + 1; t.i++; break;"),
("case 'c': p.credits += f.n; t.i++; break;","case 'c': p.credits += f.n - 1; t.i++; break;"),
("case 'exc': p.exc += f.n; t.i++; break;","case 'exc': p.mix += f.n; t.i++; break;"),
("case 'mix': p.mix += f.n; t.i++; break;","case 'mix': p.exc += f.n; t.i++; break;"),
("case 'rot': rotateWheel(S, p, f.n); t.i++; break;","case 'rot': rotateWheel(S, p, f.n - 1); t.i++; break;"),
("case 'e': addEnergy(S, p, f.n, false); t.i++; break;","case 'e': addEnergy(S, p, f.n + 1, false); t.i++; break;"),
("S.q.push(t); f.n--; ask(S, t.pl, 'mach',","S.q.push(t); f.n -= 2; ask(S, t.pl, 'mach',"),
("case 'now': {\n        S.q.push(t); f.n--;","case 'now': {\n        S.q.push(t); f.n -= 2;"),
("HANDLE.mach = (S, pd, o) => { const p = S.P[pd.pl]; p[o.m]++; };","HANDLE.mach = (S, pd, o) => { const p = S.P[pd.pl]; p.exc++; };"),
("const areas = /Plains or Hills/.test(note) ? ['P', 'H', 'B'] : /Plains/.test(note) ? ['P', 'B'] : null;","const areas = /Plains or Hills/.test(note) ? ['P', 'H', 'B'] : null;"),
("(!vmax || c.v + (RULES.condBonus ? RULES.condBonus(S, c) : 0) <= +vmax)","(true)"),
("if ((s === 'base' || s === 'ph') && loc.red) p.credits -= 3;","if ((s === 'base' || s === 'ph') && loc.red) p.credits -= 0;"),
("function addEnergy(S, p, n, elig) { p.energy += n; }","function addEnergy(S, p, n, elig) { p.energy += n; if (n >= 5) p.energy--; }"),
]
det=0;n=0
for i,(a,b) in enumerate(M):
    d='/tmp/m37_%d'%i; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/engine',d)
    s=open(d+'/core.js').read()
    if a not in s: print(i,'NO APLICA'); continue
    n+=1; open(d+'/core.js','w').write(s.replace(a,b,1))
    r=subprocess.run(['node',R+'/audit/oracle37.js'],env=dict(os.environ,ENGINE=d),capture_output=True,text=True)
    ok=r.returncode!=0; det+=ok; print(i,'DETECTADO' if ok else 'NO DETECTADO')
print(det,'/',n)
