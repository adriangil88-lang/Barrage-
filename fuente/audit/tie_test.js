// Prueba dirigida FIN4: con PV empatados en cabeza gana quien tenga más energía.
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js');
for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const A = require(E + 'ai.js'), fs = require('fs');
const w = JSON.parse(fs.readFileSync(E + 'weights.json'));
let bad = 0, ties = 0;
for (let k = 0; k < 8; k++) {
  const S = B.newGame({ np: 3, seed: 700 + k, exp: {}, map: 'base' });
  let rng = k + 3; const r = () => { rng = (rng * 1103515245 + 12345) & 0x7fffffff; return rng / 0x7fffffff; };
  let g = 0; while (!(S.pending && S.pending.kind === 'turn') && g++ < 500) B.choose(S, A.pick(S, w, 'easy', r));
  for (const p of S.P) { p.vp = 50; p.credits = 0; p.exc = 0; p.mix = 0; p.energy = (p.i * 3 + k) % 5 + 1; }
  for (const d of Object.values(S.map.dams)) if (d.owner !== null) d.water = 0;
  B.TASK.final(S);
  const mx = Math.max(...S.P.map(p => p.vp)); const top = S.P.filter(p => p.vp === mx);
  if (top.length > 1) { ties++; const exp = top.reduce((a, b) => (b.energy > a.energy ? b : a)); if (S.winner !== exp.i && top.filter(p => p.energy === exp.energy).length === 1) { bad++; console.log('FIN4 violación', k, S.winner, exp.i); } }
}
console.log('empates evaluados', ties, bad ? 'FALLO' : 'TIEBREAK OK');
process.exit(bad || !ties ? 1 : 0);
