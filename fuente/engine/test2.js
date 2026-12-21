const B=require('./core.js');require('./exp_lee.js');require('./exp_far.js');require('./exp_geo.js');require('./exp_duel.js'); require('./exp_5p.js'); require('./exp_nile.js'); require('./exp_colorado.js'); require('./exp_promo.js');const EXP=process.argv[2]?JSON.parse(process.argv[2]):{};const OPTS=process.argv[3]?JSON.parse(process.argv[3]):{};
let r=7;const rr=()=>{r=(r*1103515245+12345)&0x7fffffff;return r/0x7fffffff;};
const stat={};
for(let seed=1;seed<=60;seed++){
 for(const np of (OPTS.map==='duel'?[2]:[2,3,4])){
  const S=B.newGame(Object.assign({np,seed,exp:EXP},OPTS));let st=0;
  while(!S.over){
    const pd=S.pending;let idx;
    if(pd.kind==='turn'){
      const bl=pd.opts.map((o,i)=>[o,i]).filter(([o])=>o.a==='build'||o.a==='ew'||o.a==='pb'||(o.a==='mg'&&/^T/.test(o.row)));
      idx=(bl.length&&rr()<0.85)?bl[Math.floor(rr()*bl.length)][1]:Math.floor(rr()*pd.opts.length);
    } else idx=Math.floor(rr()*pd.opts.length);
    stat[pd.kind]=(stat[pd.kind]||0)+1;
    B.choose(S,idx); if(++st>30000)throw new Error('long');
  }
  // invariantes
  for(const p of S.P){ if(p.credits<0||p.exc<0||p.mix<0||p.eng<0) throw new Error('neg '+JSON.stringify([p.credits,p.exc,p.mix,p.eng]));
    const w=p.wheel.reduce((a,x)=>a+x.exc+x.mix,0); if(p.exc+p.mix+w!==undefined&&false);}
  if(seed%20==0)console.log(seed,np,S.P.map(p=>p.co+':'+p.vp+'/b'+Object.values(p.built).join(',')).join(' '));
 }}
console.log(stat);
