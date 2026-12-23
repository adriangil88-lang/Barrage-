#!/usr/bin/env python3
"""Mutaciones automáticas masivas (técnica 4). Uso: python3 audit/mutate_auto.py N semilla [fichero]
Elige N sitios al azar (operadores de comparación/lógicos y constantes) en core.js (o el fichero dado), aplica UNO cada vez y ejecuta la batería.
Informa de supervivientes (a revisar a mano: muchos son equivalentes)."""
import re, random, shutil, subprocess, os, sys, tempfile, json
ROOT='/home/claude/barrage'; N=int(sys.argv[1]); seed=int(sys.argv[2]); F=sys.argv[3] if len(sys.argv)>3 else 'core.js'
src=open(ROOT+'/engine/'+F).read(); lines=src.split('\n')
sites=[]
for ln,l in enumerate(lines):
    if l.strip().startswith('//') or l.strip().startswith('/*') or 'throw' in l or 'log(' in l or 'txt' in l and 'push' in l: continue
    code=re.sub(r"'[^']*'|\"[^\"]*\"|`[^`]*`",lambda m:' '*len(m.group()),l)
    for m in re.finditer(r'<=|>=|===|!==|&&|\|\||(?<![\w.\[])[1-9](?![\w.\]])|(?<=[^<>=!])<(?![<=])|(?<=[^<>=!-])>(?![>=])',code): sites.append((ln,m.start(),m.group()))
rep={'<=':'<','>=':'>','===':'!==','!==':'===','&&':'||','||':'&&','<':'<=','>':'>='}
random.seed(seed); random.shuffle(sites); sites=sites[:N]
BAT=[('examples_test',[]),('directed2_test',[]),('refgame',['8','0','3000']),('oracle6',['8','0','3000']),('oracle7',['10','0','3000']),('oracle8',[]),('oracle9',['6','0']),('oracle10',['60']),('oracle11',['80']),('oracle12',['40']),('oracle13',['30']),('oracle14',['40']),('oracle15',[]),('oracle16',[]),('oracle17',[]),('oracle18',[]),('oracle19',[]),('oracle20',[]),('oracle22',[]),('oracle23',[]),('oracle24',[]),('oracle25',[]),('oracle26',[]),('oracle27',[]),('oracle28',[]),('oracle29',[]),('oracle30',['300']),('oracle31',['60']),('oracle48',[]),('oracle49',[]),('oracle50',[]),('oracle53',[]),('oracle54',[]),('oracle47',[]),('oracle46',[]),('oracle45',[]),('oracle44',[]),('oracle43',[]),('oracle42',[]),('oracle41',[]),('oracle40',[]),('oracle39',[]),('oracle38',[]),('oracle37',[]),('oracle36',[]),('oracle35',[]),('oracle34',[]),('oracle33',[]),('oracle32',[]),('oracle18',[]),('oracle19',[]),('cost_enum',[]),('objective_enum',[]),('enum_test',[]),('props_test',['10']),('ai_dummy',None),('oracle3',['4','medium','0']),('oracle',['4','medium','0']),('oracle4',['4','medium','0']),('oracle2',['4','medium','0']),('oracle5',['3','medium','0'])]
surv=[]
BASE=json.loads(subprocess.run(['node',ROOT+'/audit/cover.js','50','300','2500'],cwd=ROOT+'/engine',capture_output=True,text=True).stdout.strip().split('\n')[-1])['hash']
for ln,col,tok in sites:
    d=tempfile.mkdtemp(); e=d+'/e'; shutil.copytree(ROOT+'/engine',e)
    l=lines[ln]; new=rep[tok] if tok in rep else str(int(tok)+1)
    ml=l[:col]+new+l[col+len(tok):]; L=lines[:]; L[ln]=ml; open(e+'/'+F,'w').write('\n'.join(L))
    det=None
    for name,args in BAT:
        if args is None: continue
        try:
            if name in ('directed2_test','examples_test','cost_enum','objective_enum','enum_test','props_test'):
                r=subprocess.run(['node',ROOT+'/audit/'+name+'.js']+args,cwd=e,env=dict(os.environ,ENGINE=e,QUICK='1'),capture_output=True,text=True,timeout=90)
                if r.returncode!=0: det=name; break
                continue
            r=subprocess.run(['node',ROOT+'/audit/%s.js'%name]+args,cwd=e,env=dict(os.environ,ENGINE=e),capture_output=True,text=True,timeout=60)
            j=json.loads(r.stdout)
            if any((x['n'] if isinstance(x,dict) else x[0])>0 for x in j['violaciones'].values()): det=name; break
        except Exception: det=name+'(exc/timeout)'; break
    if not det:
        try:
            r=subprocess.run(['node',ROOT+'/audit/cover.js','50','300','2500'],cwd=e,env=dict(os.environ,ENGINE=e),capture_output=True,text=True,timeout=120)
            h=json.loads(r.stdout.strip().split('\n')[-1])['hash']; det=None; diff = (h!=BASE)
        except Exception: diff=True
    tag='DET' if det else ('HUECO' if diff else 'EQUIV?')
    print(f'{tag:9} {F}:{ln+1} {tok}->{new} | {l.strip()[:90]} | {det or ""}',flush=True)
    if not det: surv.append((ln+1,tok,new,l.strip()[:120]))
    shutil.rmtree(d)
print(json.dumps({'mutaciones':len(sites),'supervivientes':len(surv)}))
