#!/usr/bin/env python3
"""Barrido rápido de mutación sobre las TABLAS DE DATOS (engine/data.js): cambia una cifra (+1) y ejecuta una batería rápida de oráculos de datos.
Uso: python3 audit/mutate_data.py N semilla. Supervivientes = cifras que ningún oráculo verifica (hueco) o equivalentes."""
import re, random, shutil, subprocess, os, sys, tempfile, json
ROOT='/home/claude/barrage'; N=int(sys.argv[1]); seed=int(sys.argv[2]); F='data.js'
src=open(ROOT+'/engine/'+F).read()
sites=[]
for m in re.finditer(r'(?<![\w."#-])\d+(?![\w."])',src):
    # solo números fuera de cadenas: se comprueba contando comillas antes en la línea
    ls=src.rfind('\n',0,m.start())+1
    if src[ls:m.start()].count('"')%2==0: sites.append((m.start(),m.group()))
random.seed(seed); random.shuffle(sites); sites=sites[:N]
BAT=[('oracle8',[]),('oracle15',[]),('oracle17',[]),('oracle18',[]),('oracle16',[]),('oracle6',['3','0','1500']),('oracle10',['20']),('oracle9',['4','0']),('oracle12',['15']),('oracle2',['4','0','1500']),('oracle19',[]),('oracle20',[])]
surv=[]
for pos,tok in sites:
    d=tempfile.mkdtemp(); e=d+'/e'; shutil.copytree(ROOT+'/engine',e)
    new=str(int(tok)+1); open(e+'/'+F,'w').write(src[:pos]+new+src[pos+len(tok):]); det=None
    ctx=src[max(0,pos-60):pos+12].replace('\n',' ')
    for name,args in BAT:
        try:
            r=subprocess.run(['node',ROOT+'/audit/%s.js'%name]+args,cwd=e,env=dict(os.environ,ENGINE=e),capture_output=True,text=True,timeout=60)
            if r.returncode!=0 and not r.stdout.strip(): det=name+'(exc)'; break
            j=json.loads(r.stdout[r.stdout.index('{'):]); v=j.get('violaciones',{})
            if any((x['n'] if isinstance(x,dict) else x[0])>0 for x in v.values()): det=name; break
        except Exception as ex: det=name+'(exc/timeout)'; break
    if not det:
        a=subprocess.run(['python3',ROOT+'/audit/modcheck.py'],cwd=e,env=dict(os.environ,ENGINE=e),capture_output=True,text=True)
        if 'FALLOS: 0' not in a.stdout: det='modcheck'
    print(('DET      ' if det else 'SOBREVIVE'),tok+'->'+new,'|',ctx,'|',det or '',flush=True)
    if not det: surv.append(ctx)
    shutil.rmtree(d)
print(json.dumps({'mutaciones':len(sites),'supervivientes':len(surv)}))
