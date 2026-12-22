import shutil,subprocess,os,json,tempfile,sys
ROOT='/home/claude/barrage'; ORA=sys.argv[1] if len(sys.argv)>1 else 'oracle23.js'
src=open(ROOT+'/engine/core.js').read()
M={
 'bzIdx &&->||':("(p.co === 'Brazil' && p.bzSel && p.bzSel[s] !== undefined)","(p.co === 'Brazil' || p.bzSel && p.bzSel[s] !== undefined)"),
 'extra col3 exc->0':("n === 2 ? { E: 1, M: 0 }","n === 2 ? { E: 0, M: 0 }"),
 'extra col5 sin M':("n === 4 ? { E: 1, M: 1 }","n === 4 ? { E: 1, M: 0 }"),
 'bzFree ignora usadas':("if (!(p.bz && p.bz[s] && p.bz[s][c])) f.push(c)","f.push(c)"),
 'no pierde exc (placePiece)':("w.exc = Math.max(0, w.exc - ex.E); w.mix = Math.max(0, w.mix - ex.M); } }\n  let col","w.mix = Math.max(0, w.mix - ex.M); } }\n  let col"),
 'canPay holgura':("return xe + xm <= (p.xm || 0)","return xe + xm <= (p.xm || 0) + 9"),
}
for n,(a,b) in M.items():
    if src.count(a)!=1: print('NOSITE',n,src.count(a)); continue
    d=tempfile.mkdtemp(); e=d+'/e'; shutil.copytree(ROOT+'/engine',e); open(e+'/core.js','w').write(src.replace(a,b))
    r=subprocess.run(['node',ROOT+'/audit/'+ORA],cwd=e,env=dict(os.environ,ENGINE=e),capture_output=True,text=True,timeout=400)
    try: j=json.loads(r.stdout); print(n,'->','DETECTADO' if j['violaciones'] else 'NO DETECTADO', list(j['violaciones'])[:4],flush=True)
    except Exception: print(n,'-> DETECTADO (excepción)',r.stderr[-100:].replace('\n',' '),flush=True)
    shutil.rmtree(d)
