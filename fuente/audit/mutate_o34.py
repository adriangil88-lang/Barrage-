import subprocess,shutil,os
R='/home/claude/barrage'; M=[
("p.credits -= (sp.fee || 0) + (a.cost || 0);","p.credits -= (a.cost || 0);"),
("p.credits -= (sp.fee || 0) + (a.cost || 0);","p.credits -= (sp.fee || 0);"),
("case 'buy': p.exc += a.exc; p.mix += a.mix;","case 'buy': p.exc += a.mix; p.mix += a.exc;"),
("if (o.side === 'B') { p.eng -= o.n; p.credits += o.n;","if (o.side === 'B') { p.eng -= o.n; p.credits += o.n + 1;"),
("p.eng -= PT.eng; p.credits -= PT.cost;","p.eng -= PT.eng; p.credits -= PT.cost - 1;"),
("if (last.tech) p.techs.push(last.tech);","if (false) p.techs.push(last.tech);"),
("p.exc += last.exc; p.mix += last.mix;","p.exc += last.exc; p.mix += 0;"),
("if (sp.eng > p.eng || cost > p.credits) continue;","if (sp.eng > p.eng || cost > p.credits + 1) continue;"),
("(st[side] !== null && !r.multi)","(false)"),
("p.eng -= sp.eng; if (!r.multi) S.mg[r.id][o.side] = p.i;","p.eng -= sp.eng;"),
("const last = p.wheel.pop(); p.wheel.unshift(","const last = p.wheel.shift(); p.wheel.push("),
]
det=0;n=0
for i,(a,b) in enumerate(M):
    d='/tmp/m34_%d'%i; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/engine',d)
    s=open(d+'/core.js').read()
    if a not in s: print(i,'NO APLICA'); continue
    n+=1; open(d+'/core.js','w').write(s.replace(a,b,1))
    r=subprocess.run(['node',R+'/audit/oracle34.js'],env=dict(os.environ,ENGINE=d),capture_output=True,text=True)
    ok=r.returncode!=0; det+=ok; print(i,'DETECTADO' if ok else 'NO DETECTADO')
print(det,'/',n)
