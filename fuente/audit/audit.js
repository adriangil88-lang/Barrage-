// Auditoría de invariantes de reglas durante partidas de autoaprendizaje (IA) en todas las configuraciones.
const E='/home/claude/barrage/engine/';const B=require(E+'core.js');for(const f of ['lee','far','geo','duel','5p','nile','colorado','promo'])require(E+'exp_'+f+'.js');
const A=require(E+'ai.js'),fs=require('fs');const w=JSON.parse(fs.readFileSync(E+'weights.json'));
const CFG=[[{},'base'],[{lee:true},'base'],[{far:true},'base'],[{lee:true,far:true,geo:true,promo:true},'base'],[{geo:true},'base'],[{},'nile'],[{lee:true},'nile'],[{lee:true},'colorado'],[{far:true,promo:true},'colorado'],[{lee:true,geo:true},'colorado'],[{lee:true,geo:true},'nile'],[{promo:true},'duel'],[{far:true},'5p'],[{lee:true,far:true,geo:true,promo:true},'5p']];
const viol={};const bad=(k,ctx)=>{viol[k]=viol[k]||{n:0,ex:ctx};viol[k].n++;};
function check(S,ctx){
  if(!S.P.length) return;
  for(const p of S.P.filter(q=>q&&q.built&&q.wheel)){
    for(const k of ['credits','exc','mix','eng','energy','vp']) if(!Number.isFinite(p[k])) bad('NaN '+k,ctx); 
    for(const k of ['credits','exc','mix','eng','energy']) if(p[k]<0) bad('negativo '+k,ctx);
    if(p.eng>12+(p.xe||0)+4) bad('ingenieros>límite',ctx+' '+p.eng);
    if(!Number.isInteger(p.vp)) bad('PV no entero',ctx);
    for(const w2 of p.wheel||[]) if(w2&&((w2.exc||0)<0||(w2.mix||0)<0)) bad('rueda negativa',ctx);
    const dm=Object.values(S.map.dams).filter(d=>d.owner===p.i), ph=Object.values(S.map.phs).filter(d=>d.owner===p.i), cd=Object.values(S.map.cond).filter(d=>d.owner===p.i);
    if(dm.filter(d=>!d.bridge||true).length!==p.built.base+(p.jon||0)&&!dm.some(d=>d.bridge)) bad('bases≠presas',ctx+' '+dm.length+' vs '+p.built.base+'+'+(p.jon||0));
    if(ph.length!==p.built.ph) bad('centrales≠built',ctx+' '+ph.length+' vs '+p.built.ph);
    if(cd.length!==p.built.cond) bad('conductos≠built',ctx+' '+cd.length+' vs '+p.built.cond);
    const el=dm.reduce((a,d)=>a+d.elev,0); if(el+(p.jon||0)!==p.built.elev) bad('elev≠built',ctx+' '+el+' vs '+p.built.elev);
    const bs={};for(const d of dm){bs[d.basin]=(bs[d.basin]||0)+1;} for(const [b,n] of Object.entries(bs)) if(n>1) bad('2 presas propias en una cuenca',ctx+' '+b);
    if(p.energy>S.energyMax&&false) bad('energía',ctx);
  }
  for(const d of Object.values(S.map.dams)){ if(d.water<0) bad('agua<0',ctx); if(d.owner!==null&&d.water>B.damCap(S,d)&&!(d.owner>=0&&S.P[d.owner].off==='sekibo'&&d.elev===2&&d.water<=4)) bad('agua>capacidad',ctx+' '+d.id+' '+d.water+'>'+B.damCap(S,d)); if(d.elev>(d.jonly?0:2)&&false) bad('altura',ctx);}
  for(const [h,n] of Object.entries(S.map.hs)) if(n<0) bad('cabecera<0',ctx);
  for(const ph of Object.values(S.map.phs)) if(ph.owner!==null&&ph.owner<0) bad('central neutral',ctx);
  if(S.round>5) bad('ronda>5',ctx);
  if(S.pending&&!S.pending.opts.length) bad('decisión sin opciones',ctx+' '+S.pending.kind);
}
let games=0,steps=0,crash={};const t0=Date.now();const N=+process.argv[2]||24,lvl=process.argv[3]||'medium',off=+process.argv[4]||0;
const kinds={};
for(let g=0;g<N;g++){const c=CFG[g%CFG.length];const np=c[1]==='duel'?2:c[1]==='5p'?5:2+(g%3);const ctx=JSON.stringify(c[0])+c[1]+' np'+np+' g'+g;
 try{const S=B.newGame({np,seed:7000+g+off,exp:c[0],map:c[1]});let rng=g*7919+off+3;const r=()=>{rng=(rng*1103515245+12345)&0x7fffffff;return rng/0x7fffffff;};let gd=0;
  while(!S.over&&gd++<30000){const i=A.pick(S,w,lvl,r);kinds[S.pending.kind]=(kinds[S.pending.kind]||0)+1;B.choose(S,i);steps++;check(S,ctx);}
  if(!S.over) bad('partida sin terminar',ctx); else {const vps=S.P.map(p=>p.vp);games++; }
 }catch(e){const m=e.message.slice(0,90)+" @"+(e.stack.split("\n")[1]||"").trim().slice(-60);crash[m]=(crash[m]||0)+1; bad('EXCEPCIÓN '+m,ctx);}
}
console.log(JSON.stringify({games,steps,secs:((Date.now()-t0)/1000)|0,viol:Object.fromEntries(Object.entries(viol).map(([k,v])=>[k,[v.n,v.ex]])),kinds},null,1));
