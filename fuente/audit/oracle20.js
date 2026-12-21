// ORÁCULO 20 (independiente): oficial Wu Fang (promo). Fuente: texto del mod (save.json, ficha "Wu Fang"):
// "Use this personal action space to produce Energy units equal to the number of Water Drops in your Dams (do not move the water). You may use this energy to fulfill a Contract."
// Personal action space = 1 ingeniero, una vez por ronda (un hueco admite un ingeniero). Con Sekibo (copia) la acción sustituye al hueco del banco: sin ingeniero extra (BUG 14).
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const viol = (id, m) => { V[id] = V[id] || { n: 0, ex: m }; V[id].n++; }; const ck = (id, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) viol(id, what + ': esperado ' + JSON.stringify(want) + ' motor ' + JSON.stringify(got)); else cnt[id] = (cnt[id] || 0) + 1; };
function mk(seed, setup) {
  const S = B.newGame({ np: 3, seed, exp: { promo: 1 }, map: 'base' }); let g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 400) B.choose(S, 0);
  S.opts.humans = []; const p = S.P[S.order[S.cur]]; p.off = 'wufang'; p.copied = null; p.wuRound = undefined; const ds = Object.values(S.map.dams); for (const d of ds) { d.owner = null; d.water = 0; }
  setup(S, p, ds); turn(S); return { S, p, ds };
}
function turn(S) { S.pending = null; S.q = [{ t: 'turn' }]; B.run(S); }
const wuIdx = (S) => S.pending && S.pending.kind === 'turn' ? S.pending.opts.findIndex(o => o.a === 'wu') : -2;
function finish(S) { let h = 0; while (S.pending && S.pending.kind !== 'turn' && h++ < 40) { const o = S.pending.opts; let i = o.findIndex(x => /No cumplir/.test(x.txt || '')); B.choose(S, i < 0 ? 0 : i); } }
for (let seed = 1; seed <= 12; seed++) {
  // WU1 ofrecida con agua e ingeniero; coste 1; energía = suma de gotas de TODAS mis presas; agua intacta; presas ajenas no cuentan
  { const { S, p, ds } = mk(seed, (S, p, ds) => { ds[0].owner = p.i; ds[0].water = 3; ds[1].owner = p.i; ds[1].water = 2; ds[2].owner = (p.i + 1) % 3; ds[2].water = 4; p.eng = 7; p.energy = 0; });
    ck('WU1', 'ofrecida', wuIdx(S) >= 0, true);
    const i = wuIdx(S); if (i >= 0) { const w0 = ds.map(d => d.water); B.choose(S, i);
      ck('WU2', 'ingenieros tras Wu Fang', p.eng, 6);
      const info = S.pending && S.pending.kind === 'info'; if (info) B.choose(S, 0);
      ck('WU3', 'energía = gotas propias (3+2)', p.energy, 5);
      ck('WU4', 'agua sin mover', ds.map(d => d.water), w0);
      ck('WU5', 'ofrece contrato con E=5 o ninguno', !S.pending || S.pending.kind === 'ctr' || S.pending.kind === 'turn', true);
      finish(S);
      // WU6 una vez por ronda: el mismo jugador vuelve a tener turno en la misma ronda → no ofrecida
      p.eng = 5; S.cur = S.order.indexOf(p.i); turn(S); ck('WU6', 'no repetida en la misma ronda', wuIdx(S), -1);
      // WU7 ronda siguiente: ofrecida de nuevo
      S.round++; ds[0].water = 1; turn(S); ck('WU7', 'ofrecida en ronda nueva', wuIdx(S) >= 0, true); } }
  // WU8 sin agua en mis presas: no ofrecida
  { const { S } = mk(seed, (S, p, ds) => { ds[0].owner = p.i; ds[0].water = 0; ds[1].owner = (p.i + 1) % 3; ds[1].water = 5; p.eng = 7; }); ck('WU8', 'sin gotas propias', wuIdx(S), -1); }
  // WU9 sin ingenieros: no ofrecida
  { const { S } = mk(seed, (S, p, ds) => { ds[0].owner = p.i; ds[0].water = 2; p.eng = 0; }); ck('WU9', 'sin ingenieros', wuIdx(S), -1); }
  // WU10 no es Wu Fang: no ofrecida
  { const { S } = mk(seed, (S, p, ds) => { ds[0].owner = p.i; ds[0].water = 2; p.eng = 7; p.off = 'delmonte'; }); ck('WU10', 'otro oficial', wuIdx(S), -1); }
  // WU11 copiada por Sekibo: ofrecida aun con 0 ingenieros y no resta ingenieros
  { const { S, p } = mk(seed, (S, p, ds) => { ds[0].owner = p.i; ds[0].water = 2; p.off = 'sekibo'; p.copied = 'wufang'; p.eng = 0; p.energy = 0; });
    ck('WU11', 'copia ofrecida con 0 ing', wuIdx(S) >= 0, true); const i = wuIdx(S); if (i >= 0) { B.choose(S, i); const info = S.pending && S.pending.kind === 'info'; if (info) B.choose(S, 0); ck('WU12', 'copia sin coste de ingeniero', p.eng, 0); ck('WU13', 'copia energía', p.energy, 2); finish(S); } }
}

// ---- COLORADO: efecto «Elevación gratis» (obra externa colElev): solo sobre MIS presas, elev<2 (Japón <1), sin límite de elevaciones agotado ----
for (let seed = 1; seed <= 6; seed++) {
  const S = B.newGame({ np: 3, seed, exp: { colorado: 1 }, map: 'colorado' }); let g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 400) B.choose(S, 0); S.opts.humans = [];
  const p = S.P[S.order[S.cur]]; const q = S.P.find(x => x.i !== p.i); const ds = Object.values(S.map.dams);
  for (const d of ds) { d.owner = null; d.elev = 0; d.water = 0; d.bridge = false; delete d.jonly; delete d.blocked; }
  ds[0].owner = p.i; ds[0].elev = 0; ds[1].owner = p.i; ds[1].elev = 2; ds[2].owner = q.i; ds[2].elev = 0; ds[3].owner = p.i; ds[3].elev = 1;
  p.built.elev = 0; p.eng = 12; p.credits = 80; p.exc = 40; p.mix = 40;
  S.pending = null; S.q = [{ t: 'colelev', pl: p.i }]; B.run(S);
  const got = S.pending && S.pending.kind === 'colelev' ? S.pending.opts.map(o => o.dam).sort() : null;
  const want = ds.filter(d => d.owner === p.i && d.elev < (p.co === 'Japan' ? 1 : 2)).map(d => d.id).sort();
  ck('COL1', 'opciones de elevación gratis = mis presas con elev<' + (p.co === 'Japan' ? 1 : 2), got, want);
}
console.log(JSON.stringify({ comprobaciones: cnt, violaciones: V }, null, 1));
