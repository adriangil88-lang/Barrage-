import re,glob,os,collections,sys
sys.path.insert(0,'/tmp')
NUMW={'one':1,'two':2,'three':3,'four':4,'five':5,'six':6,'seven':7,'eight':8,'nine':9,'ten':10}
def lines(t): return [l for l in t.split('\n') if len(re.findall(r'[A-Za-z]{3,}',l))>=3]
def byctx(t):
    m=collections.defaultdict(set)
    for l in lines(t):
        ws=re.findall(r"[A-Za-z]+|\d+",l.lower())
        for i,w in enumerate(ws):
            if w.isdigit() or w in NUMW:
                ctx=' '.join(ws[max(0,i-2):i]+['_']+ws[i+1:i+3]); m[ctx].add(str(NUMW.get(w,w)))
    return m
bad=collections.defaultdict(list)
for r,d in [('r1','img1'),('r2','img2'),('r3','img3'),('r7','img7')]:
    for f in sorted(glob.glob(f'/tmp/ocr2/{r}-*.png')):
        k=int(re.search(r'-(\d+)\.png',f).group(1))
        A=byctx(open(f+'.a.txt').read()); C=byctx(open(f'/tmp/ocr3/{r}-{k:02d}.png.c.txt').read() if os.path.exists(f'/tmp/ocr3/{r}-{k:02d}.png.c.txt') else open(glob.glob(f'/tmp/ocr3/{r}-{k}*.c.txt')[0]).read())
        O=None
        for c in (f'/home/claude/barrage_work/pdf/{d}/p-{k:02d}.txt',f'/home/claude/barrage_work/pdf/{d}/p-{k}.txt'):
            if os.path.exists(c): O=byctx(open(c).read()); break
        for x,y,n in ((A,C,'a-c'),(A,O,'a-o'),(C,O,'c-o')):
            for ctx in set(x)&set(y):
                if x[ctx]!=y[ctx]: bad[(r,k,ctx)].append((n,sorted(x[ctx]),sorted(y[ctx])))
print(len(bad))
for (r,k,ctx),v in sorted(bad.items()): print(r,k,'|',ctx,'|',v)
