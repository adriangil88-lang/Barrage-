// Fuzzer de cobertura: partidas con decisiones aleatorias + IA (3 niveles) sobre TODAS las combinaciones de mapa/expansión/jugadores.
// Uso: cd engine && NODE_V8_COVERAGE=/tmp/cov/v8 node ../audit/cover.js [partidas] [offset] [maxPasos]
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const A = require(E + 'ai.js'), fs = require('fs'); const W = JSON.parse(fs.readFileSync(E + 'weights.json'));
const N = +process.argv[2] || 50, off = +process.argv[3] || 0, MAXS = +process.argv[4] || 4000;
const mkr = (seed) => { let r = seed; return () => { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; }; };
const MAPS = ['base', 'nile', 'colorado', 'duel', '5p'], LV = ['easy', 'medium'];
const TG = ['usa','italy','germany','france','netherlands','japan','brazil','adler','delmonte','fiesler','mcdowell','jordan','krylov','sekibo','leslie','margot','luciani','tommaso','alberti','amir','franz','gennaro','octavius','wufang','audia'];
let HASH = 0; const HS = [];
let err = 0, steps = 0, done = 0;
for (let g = 0; g < N; g++) {
  const rr = mkr(777 + g + off); const map = MAPS[Math.floor(rr() * MAPS.length)];
  const np = map === 'duel' ? 2 : map === '5p' ? 5 : 2 + Math.floor(rr() * 4 > 3 ? 3 : rr() * 3 | 0) % 4;
  const exp = { lee: rr() < .5, far: rr() < .5, geo: rr() < .5, promo: rr() < .5 };
  const pRand = rr() * 0.9, lvl = LV[Math.floor(rr() * 2)];
  const tg = rr() < 0.8 ? [TG[Math.floor(rr() * TG.length)], TG[Math.floor(rr() * TG.length)]] : [];
  try {
    const S = B.newGame({ np: Math.min(np, map === '5p' ? 5 : 4), seed: 9000 + g + off, exp, map }); let n = 0;
    while (S.pending && !S.over && n++ < MAXS) {
      const pd = S.pending; let i;
      if (pd.kind === 'draft' && tg.length) { let bi = -1, bs = 0; pd.opts.forEach((o, k) => { const sc = tg.reduce((a, w) => a + ((o.pair && (o.pair.co.toLowerCase() === w || o.pair.off.toLowerCase() === w)) ? 1 : 0), 0); if (sc > bs) { bs = sc; bi = k; } }); if (bi >= 0) { B.choose(S, bi); continue; } }
      if (rr() < pRand) i = Math.floor(rr() * pd.opts.length); else { try { i = A.pick(S, W, lvl, rr); } catch (e) { i = 0; } }
      if (!(i >= 0 && i < pd.opts.length)) i = 0; B.choose(S, i);
    }
    steps += n; if (S.over) done++; HASH = (HASH * 31 + JSON.stringify(S.P.map(p => [p.vp, p.credits, p.energy, p.built])).split('').reduce((a, c) => (a * 33 + c.charCodeAt(0)) | 0, 7)) | 0; HS.push(S.P.map(p => p.vp).join('/'));
  } catch (e) { err++; console.log('EXC g' + g, map, JSON.stringify(exp), String(e.stack).split('\n').slice(0, 3).join(' | ')); }
}
console.log(JSON.stringify({ partidas: N, terminadas: done, pasos: steps, excepciones: err, hash: HASH }));
