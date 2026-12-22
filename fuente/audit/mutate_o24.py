import shutil,subprocess,os,json,tempfile,sys
ROOT='/home/claude/barrage'; ORA=sys.argv[1] if len(sys.argv)>1 else 'oracle23.js'
src=open(ROOT+'/engine/core.js').read()
M={
 'chain>=2 -> >=1':("if (s2.chain.length >= 2)","if (s2.chain.length >= 1)"),
 'bloqueo ignora neutral':("z.owner !== null && z.owner !== p.i && z.idx < d.idx","z.owner !== null && z.owner >= 0 && z.owner !== p.i && z.idx < d.idx"),
 'bloqueo solo presas inferiores':("z.idx < d.idx /*","z.idx > d.idx /*"),
 'dam intermedia no propia':("if (d.owner === p.i && depth < 6)","if (d.owner !== null && depth < 6)"),
 'central intermedia ajena':("up.owner === p.i && up.basin === d.basin","up.owner !== null && up.basin === d.basin"),
 'presa inicial solo propia':("if ((d.owner === p.i || d.owner === -1) && d.water > 0) res.push","if ((d.owner === p.i) && d.water > 0) res.push"),
 'jap sin 3 centrales':("p.built.ph >= 3;\n  for (const ph","p.built.ph >= 2;\n  for (const ph"),
 'copiedJapan ignorado':("(p.co === 'Japan' || p.copiedJapan) && p.built.ph >= 3","(p.co === 'Japan') && p.built.ph >= 3"),
 'valor solo primer conducto':("v: cs.reduce((a, c) => a + c.v +","v: cs.slice(0,1).reduce((a, c) => a + c.v +"),
 'pago conducto neutral':("c.owner !== p.i && c.owner >= 0)","c.owner !== p.i)"),
}
for n,(a,b) in M.items():
    if src.count(a)!=1: print('NOSITE',n,src.count(a)); continue
    d=tempfile.mkdtemp(); e=d+'/e'; shutil.copytree(ROOT+'/engine',e); open(e+'/core.js','w').write(src.replace(a,b))
    r=subprocess.run(['node',ROOT+'/audit/'+ORA],cwd=e,env=dict(os.environ,ENGINE=e),capture_output=True,text=True,timeout=400)
    try: j=json.loads(r.stdout); print(n,'->','DETECTADO' if j['violaciones'] else 'NO DETECTADO', list(j['violaciones'])[:4],flush=True)
    except Exception: print(n,'-> DETECTADO (excepción)',r.stderr[-100:].replace('\n',' '),flush=True)
    shutil.rmtree(d)
