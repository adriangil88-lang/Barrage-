const B=require('../engine/core.js');require('../engine/exp_lee.js');require('../engine/exp_far.js');
let ok=false;
for(let seed=1;seed<300&&!ok;seed++){
  const S=B.newGame({np:3,seed,exp:{lee:true,far:true},map:'base'});
  while(S.pending&&S.pending.kind==='draft')B.choose(S,0);
  const p=S.P.find(q=>q.co==='Netherlands'); if(!p) continue; ok=true;
  const ds=Object.values(S.map.dams).filter(d=>d.owner===null||d.owner===-1).slice(0,3);
  ds.forEach((d,i)=>{d.owner=p.i;d.water=i===2?B.damCap(S,d):0;d.elev=0;});
  p.built.ph=3;
  S.pending=null;S.q.push({t:'nether',pl:p.i,dam:ds[0].id});
  // avanzar hasta decisión
  B.run(S);
  console.log(S.pending.kind,JSON.stringify(S.pending.opts.slice(0,5)));const o=S.pending.opts;
  const ids=o.filter(x=>!x.skip).map(x=>x.dam);
  const assert=require('assert');
  assert(!ids.includes(ds[0].id),'incluye presa usada');
  assert(!ids.includes(ds[2].id),'incluye presa llena');
  assert(ids.includes(ds[1].id),'falta presa válida');
  assert(S.pending.pl===p.i);
  const w=ds[1].water;B.choose(S,o.findIndex(x=>x.dam===ds[1].id));assert.equal(ds[1].water,w+1);
  console.log('NL directo OK seed',seed);
}
if(!ok)console.log('sin Países Bajos en semillas');
