import subprocess,shutil,os,sys
R='/home/claude/barrage'
def run(d):
    r=subprocess.run(['node',R+'/audit/oracle45.js'],env=dict(os.environ,ENGINE=d+'/engine'),capture_output=True,text=True,timeout=300); return r.returncode!=0
def fresh(i):
    d='/tmp/m45_%d'%i; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/engine',d+'/engine'); return d
def mut(a,b,fn='core.js'):
    def f(i):
        d=fresh(i); p=d+'/engine/'+fn; s=open(p).read(); assert a in s,a; open(p,'w').write(s.replace(a,b,1)); return d
    return f
M=[
 mut("f.t === 'fulfill' ? 'cumplir contratos'","f.t === 'fulfillX' ? 'cumplir contratos'"),
 mut("f.t === 'adv' ? 'tecnología avanzada gratis'","f.t === 'advX' ? 'tecnología avanzada gratis'"),
 mut("(f.n !== undefined ? f.n + ' ' : '') + (FXN[f.t] || f.t)","f.n + ' ' + (FXN[f.t] || f.t)"),
 mut("txt: 'Descartar contrato (' + contractById(c.id).need + '): ' + contractById(c.id).raw }","txt: 'Descartar contrato ' + contractById(c.id).need }"),
 mut("' + contrato inicial (' + contractById(sc).need + '): ' + contractById(sc).raw","' + contrato ' + contractById(sc).need"),
 mut("txt: 'OK' }","txt: '' }"),
 mut("txt: 'Pagar ' + t.cost + ' créditos para recibir el ingreso'","txt: 'Pagar ' + t.costo + ' créditos para recibir el ingreso'"),
 mut("txt: 'Cabecera ","txt: 'undefined Cabecera "),
 mut("txt: 'Cabecera ' + h }","txt: 'hsdrop' }"),
 mut("S.log.push(","S.log.push(NaN + "),
 mut("' créditos (' + e.exc + ' exc, ' + e.mix + ' horm → ' + extRew(e) + ')' }","' créditos' }",'exp_lee.js'),
]
SEL=[int(x) for x in sys.argv[1:]] or range(len(M)); det=0
for i in SEL:
    try: ok=run(M[i](i))
    except AssertionError as e: print('mutante',i,'PATRÓN NO ENCONTRADO',str(e)[:60]); continue
    print('mutante',i,'detectado' if ok else 'NO DETECTADO'); det+=ok
print('detectados %d/%d'%(det,len(SEL)))

