import json
A='/home/claude/barrage_assets/'
names={'dam_USA':'a793cc2caaecae05','elev_USA':'1a243e2cefd130df','ph_USA':'010894006cc81e9d','cond_USA':'f81b457dce8a794e',
'dam_Italy':'d44d029d78ff7da5','ph_Italy':'9f6ad137a062eafd','cond_Italy':'fcbe7f4ad33f246c',
'dam_Germany':'39268765d660f8ce','ph_Germany':'50f5be14b0107da3','cond_Germany':'bc6860348f8e0b3e',
'dam_France':'bc6a8a5d7527acf9','ph_France':'66080e6d38a24666','cond_France':'e3c6d31117a832e6',
'dam_Netherlands':'65b6ffe0b46ff6dd','ph_Netherlands':'6f69901ae8302ab4','cond_Netherlands':'f4a351cd87139d01',
'dam_Brazil':'0ddc4fdb91cc340b','ph_Brazil':'af0f93ae50f6f95b','cond_Brazil':'eb634ec01550a3bc',
'dam_Japan':'982c93e6b1c84525','elev_Japan':'a8094fb24b2ac8d9','ph_Japan':'f25c38869cf0e5db','cond_Japan':'3a563ba47764687a',
'dam_N':'9d6a8b1eb436f813'}
out={}
for k,h in names.items():
    V=[];F=[]
    for l in open(A+h+'.bin',errors='ignore'):
        if l.startswith('v '): V.append(tuple(map(float,l.split()[1:4])))
        elif l.startswith('f '):
            ix=[int(t.split('/')[0])-1 for t in l.split()[1:]]
            for i in range(1,len(ix)-1): F+= [ix[0],ix[i],ix[i+1]]
    xs=[v[0] for v in V];ys=[v[1] for v in V];zs=[v[2] for v in V]
    bb=[min(xs),max(xs),min(ys),max(ys),min(zs),max(zs)]
    cx=(bb[0]+bb[1])/2;cz=(bb[4]+bb[5])/2;y0=bb[2]
    flat=[]
    for v in V: flat+= [round(v[0]-cx,3),round(v[1]-y0,3),round(v[2]-cz,3)]
    out[k]={'v':flat,'f':F,'size':[round(bb[1]-bb[0],2),round(bb[3]-bb[2],2),round(bb[5]-bb[4],2)]}
    print(k,len(V),len(F)//3,out[k]['size'])
open('meshes.js','w').write('window.MESH='+json.dumps(out,separators=(',',':'))+';')
