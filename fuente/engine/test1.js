const B=require('./core.js');
function play(seed,np,pick){
  const S=B.newGame({np,seed});
  let steps=0;
  while(!S.over){
    if(!S.pending) throw new Error('sin pending y no over; q='+JSON.stringify(S.q.slice(-3)));
    const n=S.pending.opts.length; if(n<1) throw new Error('opts vacío '+S.pending.kind);
    B.choose(S,pick(S,n)); if(++steps>20000) throw new Error('demasiados pasos');
  }
  return S;
}
let r=1;const rr=()=>{r=(r*1103515245+12345)&0x7fffffff;return r/0x7fffffff;};
for(let seed=1;seed<=30;seed++){
  for(const np of [2,3,4]){
    try{ const S=play(seed,np,(S,n)=>Math.floor(rr()*n)); if(seed<=2)console.log(seed,np,S.P.map(p=>p.co+':'+p.vp).join(' '),'w',S.winner,S.log.length);}
    catch(e){console.log('ERR',seed,np,e.message.slice(0,300),e.stack.split('\n')[1]);process.exit(1);}
  }
}
console.log('ok');
