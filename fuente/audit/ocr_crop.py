import sys,subprocess,re
from PIL import Image
f,phrase,out=sys.argv[1:4]
tsv=subprocess.run(['tesseract',f,'-','--psm','3','tsv'],capture_output=True,text=True).stdout.split('\n')
rows=[l.split('\t') for l in tsv[1:] if l.count('\t')>=11]
words=[(r[11],int(r[6]),int(r[7]),int(r[8]),int(r[9]),r[2:5]) for r in rows if r[11].strip()]
ph=phrase.lower().split()
for i in range(len(words)-len(ph)):
    if all(ph[j] in words[i+j][0].lower() for j in range(len(ph))):
        x,y=words[i][1],words[i][2]; im=Image.open(f); W,H=im.size
        im.crop((max(0,x-250),max(0,y-130),min(W,x+900),min(H,y+170))).save(out); print('ok',x,y); break
else: print('no encontrado')
