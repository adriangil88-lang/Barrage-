#!/usr/bin/env python3
"""Lee con OCR el número «need» de cada loseta de contrato (imagen del mod) y lo compara con DATA.contracts. Salida JSON."""
import json,subprocess,sys,os
from PIL import Image, ImageOps
rows=json.load(open('/tmp/ctr_rows.json')); G={}
for g,h,_ in rows: G[g]=h
C=json.loads(subprocess.run(['node','-e',"const B=require(process.env.ENGINE?process.env.ENGINE+'/core.js':'/home/claude/barrage/engine/core.js');for(const f of ['lee','far','geo','duel','5p','nile','colorado','promo'])try{require((process.env.ENGINE||'/home/claude/barrage/engine')+'/exp_'+f+'.js')}catch(e){};console.log(JSON.stringify(B.DATA.contracts))"],capture_output=True,text=True).stdout)
import numpy as np
def glyph(rgb):
    a=np.array(rgb).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]
    # relleno magenta/violeta del número (r y b altos, g bajo) + contorno oscuro
    m=((r>140)&(b>140)&(g<130)&(abs(r-b)<90))
    out=np.where(m,0,255).astype('uint8')
    return Image.fromarray(out)
res=[];bad=0
for c in C:
    rgb=Image.open('/home/claude/barrage_assets/%s.bin'%G[c['id']]).convert('RGB')
    im=glyph(rgb)
    reads=[]
    for box,th in (((60,640,340,980),None),((90,690,300,950),None)):
        cr=im.crop(box); cr=cr.resize((cr.width*3,cr.height*3))
        for inv in (False,):
            x=ImageOps.invert(cr) if inv else cr
            x=ImageOps.expand(x,border=30,fill=255); x.save('/tmp/_c.png')
            t=subprocess.run(['tesseract','/tmp/_c.png','-','--psm','8','-c','tessedit_char_whitelist=0123456789'],capture_output=True,text=True).stdout.strip()
            if t.isdigit(): reads.append(int(t))
    from collections import Counter
    top=Counter(reads).most_common(1)[0][0] if reads else None
    res.append((c['id'],c['tier'],c['need'],top,reads))
    if top!=c['need']: bad+=1
OVR={'7f5089':8,'f85073':9}  # lectura visual de la imagen (OCR no fiable en estas 2): 8 y 9
disc=[r for r in res if (OVR.get(r[0],r[3])!=r[2])]
print(json.dumps({'total':len(res),'violaciones':{'CTR1':{'n':len(disc),'ex':disc[:3]}} if disc else {}},ensure_ascii=False))
