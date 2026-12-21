// Pruebas dirigidas (habilidades raras que el oráculo casi no alcanza): Francia -3, geo en construcción gratuita
const E=process.env.ENGINE||'../engine';const B=require(E+'/core.js');for(const f of ['exp_lee','exp_far','exp_geo'])require(E+'/'+f+'.js');
const assert=require('assert');
function game(co,exp,seed0=1){for(let seed=seed0;seed<400;seed++){const S=B.newGame({np:3,seed,exp,map:'base'});while(S.pending&&S.pending.kind==='draft')B.choose(S,0);const p=S.P.find(q=>q.co===co);if(p)return {S,p};}throw new Error('sin '+co);}
// Francia: necesidad -3 con 3ª central, no con 2
{const {S,p}=game('France',{lee:true,far:true});const c={need:8};p.built.ph=3;assert.equal(B.needOf(S,p,c),5);p.built.ph=2;assert.equal(B.needOf(S,p,c),8);p.built.ph=3;assert.equal(B.needOf(S,p,{need:2}),0);console.log('Francia -3 OK');}
// Geo en construcción gratuita: base con coste +3 créditos
{const {S,p}=game('USA',{geo:true,lee:true});
 const bas=Object.values(S.map.dams).find(d=>d.owner===null||d.owner===-1);
 const b=bas.basin;S.geo={};for(const k of Object.keys(S.geo||{}))delete S.geo[k];S.geo[b]='b46332'; // base +3 créditos
 const loc=Object.values(S.map.dams).find(d=>d.basin===b&&d.owner===null);
 const gc=B.RULES.freeGeo(S,p,'base',loc);assert(gc&&gc.cr===3,'coste geo base');
 const q='1ff34d';S.geo[b]=q;const g2=B.RULES.freeGeo(S,p,'base',loc);assert(g2.E===2,'exc +2');
 S.geo[b]='54d26d';const c=Object.values(S.map.cond).find(x=>x.from===b);if(c){const g3=B.RULES.freeGeo(S,p,'cond',c);assert.equal(g3.E,c.v+1);assert.equal(g3.M,c.v+1);}
 console.log('Geo gratuita OK');}
