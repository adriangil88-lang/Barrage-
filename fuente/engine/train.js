const A=require('./ai.js'),fs=require('fs');require('./exp_lee.js');require('./exp_far.js');require('./exp_geo.js');require('./exp_duel.js');require('./exp_5p.js');require('./exp_nile.js');require('./exp_colorado.js');require('./exp_promo.js');
const CFG=[[{},'base'],[{lee:true},'base'],[{far:true},'base'],[{lee:true,far:true,geo:true,promo:true},'base'],[{geo:true},'base'],[{},'nile'],[{lee:true},'colorado'],[{lee:true,far:true},'nile'],[{far:true,promo:true},'colorado'],[{promo:true},'duel'],[{far:true},'5p']];
let w=fs.existsSync('weights.json')?JSON.parse(fs.readFileSync('weights.json')):A.defaultW();
while(w.length<A.NF)w.push(0);
if(fs.existsSync('draft.json'))A.setDraft(JSON.parse(fs.readFileSync('draft.json')));
const N=+process.argv[2]||20,lvl=process.argv[3]||'medium';
const t0=Date.now();
for(let g=0;g<N;g++){const c=CFG[g%CFG.length];const np=c[1]==='duel'?2:c[1]==='5p'?5:2+(g%3);const res=A.selfplay(w,np,1000+g+(+process.argv[4]||0),lvl,true,c[0],c[1]);A.learn(w,res,0.002);
 if(g%5==0)console.log(g,np,res.S.P.map(p=>p.vp).join(','),((Date.now()-t0)/1000).toFixed(0)+'s',res.samples.length);}
fs.writeFileSync('weights.json',JSON.stringify(w));fs.writeFileSync('draft.json',JSON.stringify(A.getDraft()));console.log('guardado');
