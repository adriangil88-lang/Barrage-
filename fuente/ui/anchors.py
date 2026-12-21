import json
S=3.0  # escala 822 -> 2466
cx={'M1':150,'M2':315,'M3':480,'M4':645,'H1':275,'H2':445,'H3':615,'P1':185,'P2':350,'P3':545}
dy={'M':(262,355),'H':(578,668),'P':(868,958)}
A={'dams':{},'phs':{},'cond':{}}
for b,x in cx.items():
    t=b[0]
    A['dams'][b+'.0']=[x,dy[t][0]]; A['dams'][b+'.1']=[x,dy[t][1]]
# centrales
ph={'H1':[(262,458),(262,490)],'H2':[(440,458),(440,490)],'H3':[(612,458),(612,490)],
 'P1':[(170,745),(200,745),(170,775)],'P2':[(335,745),(365,745),(350,775)],'P3':[(520,745),(552,745),(520,775)],
 'B1':[(245,1062),(245,1085),(300,1062),(300,1085)],'B2':[(560,1062),(560,1085),(625,1062),(625,1085)]}
for b,l in ph.items():
    for i,p in enumerate(l): A['phs'][f'{b}.p{i}']=list(p)
json.dump(A,open('anchors.json','w'))
from PIL import Image,ImageDraw
im=Image.open('/home/claude/barrage_work/v/map_small.png').convert('RGB'); d=ImageDraw.Draw(im)
for k,p in A['dams'].items(): d.ellipse((p[0]-9,p[1]-9,p[0]+9,p[1]+9),outline=(255,0,0),width=3); d.text((p[0]+10,p[1]),k,fill=(255,255,0))
for k,p in A['phs'].items(): d.rectangle((p[0]-9,p[1]-9,p[0]+9,p[1]+9),outline=(0,255,0),width=3); d.text((p[0]+10,p[1]),k,fill=(255,255,255))
im.save('/home/claude/barrage_work/v/anchors_check.png')
