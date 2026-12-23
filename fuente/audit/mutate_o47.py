import subprocess,shutil,os,sys
R='/home/claude/barrage'
def run(d):
    r=subprocess.run(['node',R+'/audit/oracle47.js'],env=dict(os.environ,ENGINE=d+'/engine'),capture_output=True,text=True,timeout=300); return r.returncode!=0
def fresh(i):
    d='/tmp/m47_%d'%i; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/engine',d+'/engine'); return d
def mut(a,b):
    def f(i):
        d=fresh(i); p=d+'/engine/core.js'; s=open(p).read(); assert a in s,a; open(p,'w').write(s.replace(a,b,1)); return d
    return f
M=[
 mut("(f.n !== undefined ? f.n + ' ' : '') + (FXN[f.t] || f.t))","(f.n !== undefined ? (f.n + 1) + ' ' : '') + (FXN[f.t] || f.t))"),
 mut("'Ronda ' + S.round + ': se añaden","'Ronda ' + (S.round + 1) + ': se añaden"),
 mut("  if (S.round <= 4 && inform(S, t, S.opts.humans[0], 'Ronda '","  if (S.round <= 4) for (const h of Object.keys(S.map.hs)) S.map.hs[h] += (S.hsw[h][S.round - 1] || 0);\n  if (S.round <= 4 && inform(S, t, S.opts.humans[0], 'Ronda '"),
 mut("if (S.round <= 4) for (const h of Object.keys(S.map.hs)) S.map.hs[h] += (S.hsw[h][S.round - 1] || 0) + ((DATA.map.hsExtra || {})[h] || 0);","if (S.round <= 4) for (const h of Object.keys(S.map.hs)) S.map.hs[h] += (S.hsw[h][S.round - 1] || 0);"),
 mut("case 'c': p.credits += f.n; t.i++; break;","case 'c': p.credits += f.n + 1; t.i++; break;"),
 mut("if (S.opts.inform && !t.ok && S.opts.humans.includes(pl))","if (S.opts.inform && !t.ok && !S.opts.humans.includes(pl))"),
 mut("if (S.opts.inform && !t.ok &&","if (!t.ok &&"),
 mut("const p = S.P[t.pl];\n  if (!t.ok && t.list.some(f => f.n !== 0) && inform(","const p = S.P[t.pl];\n  if (!t.ok && S.opts.inform && S.opts.humans.includes(t.pl)) { for (const f of t.list) if (f.t === 'c') p.credits += f.n; }\n  if (!t.ok && t.list.some(f => f.n !== 0) && inform("),
]
SEL=[int(x) for x in sys.argv[1:]] or range(len(M)); det=0
for i in SEL:
    try: ok=run(M[i](i))
    except AssertionError as e: print('mutante',i,'PATRÓN NO ENCONTRADO',str(e)[:60]); continue
    print('mutante',i,'detectado' if ok else 'NO DETECTADO'); det+=ok
print('detectados %d/%d'%(det,len(SEL)))

