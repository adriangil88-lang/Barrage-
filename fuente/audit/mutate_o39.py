import subprocess,shutil,os,json
R='/home/claude/barrage'
def run(root):
    r=subprocess.run(['node',R+'/audit/oracle39.js'],env=dict(os.environ,UIROOT=root+'/'),capture_output=True,text=True); return r.returncode!=0
def fresh(i):
    d='/tmp/m39_%d'%i; shutil.rmtree(d,ignore_errors=True); os.makedirs(d+'/ui'); 
    for f in os.listdir(R+'/ui'):
        if f.endswith(('.json','.jpg','.html')): shutil.copy(R+'/ui/'+f,d+'/ui/'+f)
    return d
def jmut(i,f,fn):
    d=fresh(i); p=d+'/ui/'+f; j=json.load(open(p)); fn(j); json.dump(j,open(p,'w')); return d
M=[]
def src(a,b):
    def f(i):
        d=fresh(i); p=d+'/ui/src.html'; s=open(p).read(); assert a in s; open(p,'w').write(s.replace(a,b,1)); return d
    return f
M.append(lambda i: src("advfree:'Toma gratis una tecnología avanzada',","")(i))
M.append(lambda i: src("loan:'Préstamo',","")(i))
M.append(lambda i: jmut(i,'anchors.json',lambda j: j['dams'].pop('M1.1')))
M.append(lambda i: jmut(i,'anchors_5p.json',lambda j: j['phs'].pop('H1.p0')))
M.append(lambda i: jmut(i,'anchors.json',lambda j: j['nodes'].pop('H2')))
M.append(lambda i: jmut(i,'anchors_nile.json',lambda j: j['irr'].pop('P')))
M.append(lambda i: jmut(i,'anchors_colorado.json',lambda j: j['col']['st'].pop('ST-M2')))
M.append(lambda i: jmut(i,'anchors_colorado.json',lambda j: j['col']['br'].__setitem__('M',j['col']['br']['M'][:2])))
M.append(lambda i: jmut(i,'anchors_duel.json',lambda j: j.__setitem__('W',1200)))
M.append(lambda i: jmut(i,'anchors_5p.json',lambda j: j['dams'].__setitem__('M1.0',[99999,5])))
M.append(lambda i: jmut(i,'anchors_duel.json',lambda j: j['nodes']['M1'].pop('R')))
def nofile(i):
    d=fresh(i); os.remove(d+'/ui/map_nile.jpg'); return d
M.append(nofile)
det=0
for i,m in enumerate(M):
    ok=run(m(i)); det+=ok; print(i,'DETECTADO' if ok else 'NO DETECTADO')
print(det,'/',len(M))
