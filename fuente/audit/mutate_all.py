#!/usr/bin/env python3
"""Batería de mutaciones (técnica 4). Cada mutación rompe UNA regla en core.js; debe ser detectada por algún oráculo.
Uso: python3 audit/mutate_all.py [N partidas] [lista de índices]"""
import subprocess, shutil, os, sys, json, tempfile
ROOT='/home/claude/barrage'; N=sys.argv[1] if len(sys.argv)>1 else '6'
M=[
('M01-empate-1.º-redondeo-abajo',"Math.ceil((DATA.energy.first + DATA.energy.second) / first.length)","Math.floor((DATA.energy.first + DATA.energy.second) / first.length)"),
('M02-bonus-desde-7',"if (p.energy < 6) continue;","if (p.energy <= 6) continue;"),
('M03-PV-por-recursos-/4',"Math.floor((p.credits + p.exc + p.mix) / 5)","Math.floor((p.credits + p.exc + p.mix) / 4)"),
('M04-ingenieros-3.ª-construccion',"const spaceEng = [1, 2, 3, 3];","const spaceEng = [1, 2, 2, 3];"),
('M05-central-sin-coste-creciente',"M: 2 + p.built.ph, A: 0","M: 2, A: 0"),
('M06-conducto-coste-1x',"let e = 2 * loc.v;","let e = 1 * loc.v;"),
('M07-presa-llena-acepta-1-mas',"d.water < damCap(S, d)) { d.water++","d.water <= damCap(S, d)) { d.water++"),
('M08-empate-orden-sin-invertir',"|| idx(b) - idx(a))","|| idx(a) - idx(b))"),
('M09-conducto-ajeno-sin-PV',"for (const ow of xc(S, p, x).foreign) { p.credits -= o.n; S.P[ow].credits += o.n; S.P[ow].vp += o.n; }","for (const ow of xc(S, p, x).foreign) { p.credits -= o.n; S.P[ow].credits += o.n; }"),
('M10-4.ª-construccion-gratis',"const feeSpace = (!noEngTech(tk.eff) && p.cb === 3) ? 3 : 0;","const feeSpace = 0;"),
('M11-banco-2-por-ingeniero',"p.eng -= o.n; p.credits += o.n;","p.eng -= o.n; p.credits += o.n + (o.n > 2 ? 1 : 0);"),
('M12-base-llanura-4',"AREA_EXC = { P: 3,","AREA_EXC = { P: 4,"),
('M13-elevacion-montana-3',"AREA_MIX = { P: 2, H: 3, M: 4,","AREA_MIX = { P: 2, H: 3, M: 3,"),
('M14-objetivo-red-cuenta-todo',"case '8f70b6': return pieces.filter(x => x.red && (x.t === 'base' || x.t === 'ph')).length;","case '8f70b6': return pieces.filter(x => x.red).length;"),
('M15-nacionales-4',".slice(0, S.np >= 5 ? 3 : S.np - 1)",".slice(0, S.np >= 5 ? 4 : S.np - 1)"),
('M16-energia-0-sin-malus',"if (pos === 0) p.vp += DATA.energy.vpAt0;","if (pos === 0) p.vp += 0;"),
('M17-neutral-dam-sin-agua',"d.owner = -1; d.elev = lv[ri] - 1; d.water = 1;","d.owner = -1; d.elev = lv[ri] - 1; d.water = 0;"),
('M18-2.º-empate-2.º-da-2',"sec.length > 1 ? 1 :","sec.length > 1 ? 2 :"),
('M19-1.º-valor-5',"first[0].vp += DATA.energy.first;","first[0].vp += DATA.energy.first - 1;"),
('M20-credito-extra-por-orden',"p.credits += creditsFor(pos);","p.credits += creditsFor(pos) + (pos === 30 ? 1 : 0);"),
]
sel=[int(x) for x in sys.argv[2:]] or range(len(M))
ORACLES=['examples_test','oracle3','oracle','oracle2','oracle4','oracle5']
res=[]
for i in sel:
    name,a,b=M[i]; d=tempfile.mkdtemp(); e=d+'/e'; shutil.copytree(ROOT+'/engine',e)
    s=open(e+'/core.js').read()
    if a not in s: print(name,'NO APLICA (texto no encontrado)'); continue
    open(e+'/core.js','w').write(s.replace(a,b,1)); det=None
    for o in ORACLES:
        if o=='examples_test':
            r=subprocess.run(['node',ROOT+'/audit/examples_test.js'],cwd=e,env=dict(os.environ,ENGINE=e),capture_output=True,text=True,timeout=60)
            if r.returncode!=0 or 'FALLA' in r.stdout: det=(o,r.stdout.split('FALLA')[1][:50] if 'FALLA' in r.stdout else 'error'); break
            continue
        try:
            r=subprocess.run(['node',ROOT+'/audit/%s.js'%o,N,'medium','0'],cwd=e,env=dict(os.environ,ENGINE=e),capture_output=True,text=True,timeout=170)
            j=json.loads(r.stdout); v=sum((x['n'] if isinstance(x,dict) else x[0]) for x in j['violaciones'].values())
            if v>0: det=(o,list(j['violaciones'])[:2]); break
        except Exception as ex: det=(o,'excepción '+str(ex)[:40]); break
    print(name,'DETECTADA por',det if det else '— SUPERVIVIENTE'); sys.stdout.flush()
    shutil.rmtree(d)
