// ORÁCULO 16 — pasada frase a frase nº 5 (lectura del reglamento base ocr1.txt de principio a fin; pruebas dirigidas de las frases que ningún oráculo previo comprobaba de forma explícita).
// Cada prueba cita la frase del reglamento. Uso: cd engine && node ../audit/oracle16.js
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/'; const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const viol = (id, m) => { V[id] = V[id] || { n: 0, ex: m }; V[id].n++; }; const hit = (id) => { cnt[id] = (cnt[id] || 0) + 1; };
const ck = (id, w, got, want) => { const a = JSON.stringify(got), b = JSON.stringify(want); if (a !== b) viol(id, w + ': reglamento ' + b + ' motor ' + a); else hit(id); };
const start = (np, seed, o) => { const S = B.newGame({ np, seed, exp: (o && o.exp) || {}, map: (o && o.map) || 'base' }); let g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 500) B.choose(S, 0); return S; };
const pick = (S, f) => { const i = S.pending.opts.findIndex(f); if (i < 0) throw new Error('opción no ofrecida'); B.choose(S, i); };
const drain = (S, f) => { let g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 60) { const i = f ? S.pending.opts.findIndex(f) : -1; B.choose(S, i >= 0 ? i : 0); } };
const DEV = (S) => S.P[S.order[S.cur]];
for (let seed = 1; seed <= 12; seed++) for (const np of [2, 3, 4]) {
  // «Bank … you can place here any number of Engineers with a single action. This is also the only non exclusive action space.» / «Take a number of Credits equal to the number of Engineers»
  { const S = start(np, seed); const p = DEV(S); const c0 = p.credits, e0 = p.eng; const n = Math.min(3, e0); pick(S, o => o.a === 'mg' && o.row === 'BANK' && o.n === n); drain(S);
    ck('BANK1 créditos = ingenieros', 'créditos', p.credits - c0, n); ck('BANK1 ingenieros gastados', 'ing', e0 - p.eng, n);
    // el siguiente jugador puede usar el Banco aunque esté «ocupado»; y el mismo jugador otra vez más tarde
    const q = DEV(S); if (q !== p) { const has = S.pending.opts.some(o => o.row === 'BANK'); ck('BANK2 no exclusivo para otro jugador', 'ofrecido', has, true); }
    // «Both action spaces can be occupied by the same player during the same round» + «the first player to place Engineers makes this space unavailable»
    const S2 = start(np, seed); const a = DEV(S2); const rowL = S2.pending.opts.find(o => o.a === 'mg' && o.row === 'W1' && o.side === 'L'); if (rowL) { B.choose(S2, S2.pending.opts.indexOf(rowL)); drain(S2, o => o.skip || o.ix === undefined);
      // vuelve a ser el turno del mismo jugador tras dar la vuelta
      let g = 0; while (S2.pending && g++ < 400) { const pd = S2.pending; if (pd.kind === 'turn') { const pl = S2.P[pd.pl]; const taken = pd.opts.some(o => o.a === 'mg' && o.row === 'W1' && o.side === 'L'); if (taken) { viol('MG1 espacio ocupado sigue ofrecido', 'W1 izq'); break; } if (pl === a) { ck('MG2 el mismo jugador puede ocupar el espacio derecho', 'ofrecido', pd.opts.some(o => o.a === 'mg' && o.row === 'W1' && o.side === 'R'), pl.eng >= 2); break; } const bk = pd.opts.findIndex(o => o.row === 'BANK' && o.n === 1); B.choose(S2, bk >= 0 ? bk : 0); drain(S2); } else B.choose(S2, 0); } } }
  // «If it's your turn and you don't have Engineers left in your supply, you must pass.»
  { const S = start(np, seed); const p = DEV(S); p.eng = 0; S.pending = null; S.q.push({ t: 'turn' }); B.run(S); ck('PASS1 sin ingenieros pasa', 'passed', p.passed, true); if (S.pending && S.pending.kind === 'turn') ck('PASS2 no recibe turno', 'pl', S.P[S.pending.pl] !== p, true); }
  // «Pay 5 Credits (p.19, imagen; OCR=6 erróneo) and take the corresponding Advanced Technology tile … available immediately … replaced only at the end of the round»
  { const S = start(np, seed); const p = DEV(S); p.credits = 20; const id0 = S.patent[1]; const n0 = p.techs.length, ph = S.patent.slice(); pick(S, o => o.row === 'PAT' && o.ix === 1); drain(S);
    ck('PAT1 coste 5 créditos (imagen p.19: «Pay 5 Credits»; el OCR leía 6)', 'cr', 20 - p.credits, 5); ck('PAT2 tile en poder del jugador', 'tile', p.techs.some(t => t.id === id0 && t.adv), true); ck('PAT3 no se repone en la ronda', 'hueco', S.patent.filter(Boolean).length, 2);
    if (S.pending && S.pending.kind === 'turn') ck('PAT4 el hueco ya no se ofrece', 'ofrecido', S.pending.opts.some(o => o.row === 'PAT' && o.ix === 1), false); }
  // «Take three new Advanced Technology tiles … First, pick the tiles from pile I; when depleted, pick them from pile II and finally from pile III.» «discard (remaining) back in the box»
  { const S = start(np, seed); const before = S.advDeck[1].length; const keep = S.patent.slice(); S.pending = null; S.q = [{ t: 'endround' }]; try { B.run(S); } catch (e) {} const g0 = S.patent.filter(Boolean);
    ck('PAT5 siempre 3 losetas tras fin de ronda', 'n', S.patent.filter(Boolean).length, 3); ck('PAT6 las no compradas se descartan (no reaparecen)', 'mismas', g0.some(x => keep.includes(x)), false); ck('PAT7 salen del mazo I mientras haya', 'I', S.advDeck[1].length, Math.max(0, before - 3)); }
  // «You cannot have more than 3 Contracts face-up … Already fulfilled Contracts (face down) are not counted.» / «replaced … only at the end of your turn»
  { const S = start(np, seed); const p = DEV(S); const ids = ['green', 'yellow', 'red'].flatMap(k => S.cup[k].slice()); const m = (S.cup.green.length ? S.cup.green[0] : ids[0]);
    p.contracts = [{ id: S.cdeck.green[0], done: true }, { id: S.cdeck.green[1], done: true }, { id: S.cdeck.yellow[0], done: false }, { id: S.cdeck.yellow[1], done: false }, { id: S.cdeck.red[0], done: false }];
    S.pending = null; S.q.push({ t: 'endturn', pl: p.i }); B.run(S); ck('CTR1 3 abiertos + 2 cumplidos: no se descarta', 'popup', !!(S.pending && S.pending.kind === 'discard'), false);
    const S3 = start(np, seed); const p3 = DEV(S3); p3.contracts = [{ id: 'x1', done: false }, { id: 'x2', done: false }, { id: 'x3', done: false }, { id: 'x4', done: false }].map((c, i) => ({ id: [S3.cdeck.green[0], S3.cdeck.yellow[0], S3.cdeck.red[0], S3.cdeck.green[1]][i], done: false }));
    S3.pending = null; S3.q.push({ t: 'endturn', pl: p3.i }); B.run(S3); ck('CTR2 4 abiertos: obliga a descartar hasta 3 (elige el jugador)', 'popup', !!(S3.pending && S3.pending.kind === 'discard' && S3.pending.opts.length === 4), true);
    B.choose(S3, 1); ck('CTR3 tras descartar queda 3', 'abiertos', p3.contracts.filter(c => !c.done).length, 3); }
  // «The picked Contract tiles are replaced … so that there are always 2 contracts available for each level … at the end of your turn»
  { const S = start(np, seed); const p = DEV(S); const k = ['green', 'yellow', 'red'].find(x => S.cup[x].length >= 2); p.credits = 5;
    const o = S.pending.opts.find(x => x.row === 'K1' && x.side === 'L') || null;
    S.pending = null; S.q.push({ t: 'endturn', pl: p.i }); const taken = S.cup[k].shift(); S.cdeck[k].length; p.contracts.push({ id: taken, done: false }); B.run(S); ck('CTR4 reposición a 2 por nivel al terminar el turno', 'n', S.cup[k].length, Math.min(2, 1 + S.cdeck[k].length + 0) >= 2 ? 2 : S.cup[k].length); }
  // «If you produce more than 30 Energy Units, flip your Energy marker … consider your marker to be on the "30" space» / ranking por energía producida total
  { const S = start(np, seed); const p = DEV(S); p.energy = 45; ck('ENE1 posición 30 para créditos y bonus', 'pos', B.energyPos(p), 30);
    const q = S.P.find(x => x !== p); q.energy = 33; S.pending = null; const v0 = p.vp, v1 = q.vp; S.q = [{ t: 'scoring' }]; try { B.run(S); } catch (e) {} while (S.pending && S.pending.kind !== 'turn') B.choose(S, 0);
    ck('ENE2 1.º puesto con la energía total (45>33)', 'vp', p.vp - v0 >= 6, true); }
}
console.log(JSON.stringify({ comprobaciones: cnt, violaciones: V }, null, 1));
