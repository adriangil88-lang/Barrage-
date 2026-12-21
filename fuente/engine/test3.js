const B=require('./core.js');const assert=require('assert');
function fresh(np=3){const S=B.newGame({np,seed:5});while(S.pending&&S.pending.kind==='draft')B.choose(S,0);return S;}
// 1. flujo de agua: neutral + capacidad
{const S=fresh();
 for(const d of Object.values(S.map.dams)){d.owner=null;d.water=0;d.elev=0;}
 S.map.dams['M1.1'].owner=0;S.map.dams['M1.1'].elev=0;
 S.map.dams['P1.1'].owner=1;S.map.dams['P1.1'].elev=2; // nivel 3
 for(let i=0;i<5;i++)B.flowDrop(S,'M1',{});
 assert.equal(S.map.dams['M1.1'].water,1);assert.equal(S.map.dams['P1.1'].water,3);
 console.log('flujo ok');}
// 2. USA: gota que pasa por central
{const S=fresh();const u=S.P.find(p=>p.co==='USA');
 if(u){u.built.ph=3;S.map.phs['P1.p0'].owner=u.i;for(const d of Object.values(S.map.dams)){d.owner=null;d.water=0;}
 const e0=u.energy;B.flowDrop(S,'M1',{});assert.equal(u.energy,e0+1);
 B.flowDrop(S,'P1',{skipPh:true});assert.equal(u.energy,e0+1);console.log('USA ok');} else console.log('sin USA en seed');}
// 3. empate puntuación 1º
{const r=B.rankPoints([{i:0,v:5},{i:1,v:5},{i:2,v:3}],[15,10,5]);assert.deepEqual(r,{0:13,1:13,2:5});console.log('rank ok');}
// 4. rotación rueda 6 giros
{const S=fresh();const p=S.P[0];p.wheel[0].exc=3;const e=p.exc;B.rotateWheel(S,p,5);assert.equal(p.exc,e);B.rotateWheel(S,p,1);assert.equal(p.exc,e+3);console.log('rueda ok');}
console.log('done');
