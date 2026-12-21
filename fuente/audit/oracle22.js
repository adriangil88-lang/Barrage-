// ORÁCULO 22 (independiente): (PR) límite de la acción Producir: se puede producir si da ≥1 energía (1 gota por un conducto de valor 1 = 1 energía);
// (FB) construcción gratis por contrato (Elevación/Base/Central/Conducto): solo opciones legales según reglamento (Elevación solo sobre MIS presas con <2 elevaciones y sin Puente; Base solo en cuencas sin presa mía, sobre espacio libre).
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const ck = (id, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { V[id] = V[id] || { n: 0, ex: what + ': esperado ' + JSON.stringify(want) + ' motor ' + JSON.stringify(got) }; V[id].n++; } else cnt[id] = (cnt[id] || 0) + 1; };
function mk(seed, np) { const S = B.newGame({ np, seed, map: 'base' }); let g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 500) B.choose(S, 0); S.opts.humans = []; return S; }
for (let seed = 1; seed <= 8; seed++) {
  const S = mk(seed, 3), p = S.P[S.order[S.cur]];
  // ---- PR: producción mínima de 1 energía
  for (const d of Object.values(S.map.dams)) { d.water = 0; } for (const x of Object.values(S.map.phs)) x.owner = null; for (const x of Object.values(S.map.cond)) x.owner = null;
  const g1 = Object.values(S.map.cond).find(c => c.v === 1);
  const ph = Object.values(S.map.phs).find(x => x.basin === g1.to), dam = Object.values(S.map.dams).find(x => x.basin === g1.from.slice(0, 2));
  dam.owner = p.i; ph.owner = p.i; g1.owner = p.i; p.credits = 20;
  dam.water = 1; ck('PR1', '1 gota × conducto de valor 1 = 1 energía → se puede producir', B.canProduce(S, p, 0, null, true), true);
  dam.water = 0; ck('PR2', 'sin agua no se puede producir', B.canProduce(S, p, 0, null, true), false);
  // ---- FB: construir gratis una Elevación (contrato)
  const ds = Object.values(S.map.dams); for (const d of ds) { d.owner = null; d.elev = 0; d.bridge = false; d.water = 0; }
  const q = S.P.find(x => x.i !== p.i);
  ds[0].owner = p.i; ds[0].elev = 0; ds[1].owner = p.i; ds[1].elev = 2; ds[2].owner = q.i; ds[2].elev = 0; ds[3].owner = p.i; ds[3].elev = 1;
  p.built.elev = 0; p.eng = 12; p.credits = 80; p.exc = 40; p.mix = 40;
  S.pending = null; S.q = [{ t: 'freebuild', pl: p.i, s: 'elev', note: '' }]; B.run(S);
  const got = S.pending && S.pending.opts ? S.pending.opts.map(o => o.loc).sort() : [];
  ck('FB1', 'Elevación gratis solo en mis presas con elev<2', got, [ds[0].id, ds[3].id].sort());
}

// ---- PA: habilidades de producción de compañía (apéndice 2): Italia +3 energía tras producir con ≥3 Centrales; Alemania 2.ª producción con ≥3 Centrales; (bono +1 con ≥2 centrales)
function prodRun(co, nph, seed) {
  const S = mk(seed, 3), p = S.P[S.order[S.cur]]; p.co = co;
  for (const d of Object.values(S.map.dams)) d.water = 0; for (const x of Object.values(S.map.phs)) x.owner = null; for (const x of Object.values(S.map.cond)) x.owner = null;
  const g1 = Object.values(S.map.cond).find(c => c.v === 1), ph = Object.values(S.map.phs).find(x => x.basin === g1.to), dam = Object.values(S.map.dams).find(x => x.basin === g1.from.slice(0, 2));
  dam.owner = p.i; ph.owner = p.i; g1.owner = p.i; dam.water = 3; p.credits = 20; p.built.ph = nph; p.energy = 0;
  S.pending = null; S.q = [{ t: 'prod', pl: p.i, bonus: 0 }]; B.run(S); let secondOffer = 0, h = 0, prodsel = 0;
  while (S.pending && S.pending.kind !== 'turn' && h++ < 12) { if (S.pending.kind === 'prodsel') prodsel++; const o = S.pending.opts; const i = o.findIndex(x => /No cumplir|No producir/.test(x.txt || '')); B.choose(S, i < 0 ? 0 : i); }
  return { energy: p.energy, prodsel };
}
for (let seed = 1; seed <= 4; seed++) {
  const base2 = prodRun('USA', 2, seed).energy;           // 1 gota × valor 1 + bono +1 (2.ª Central) = 2
  ck('PA1', 'USA con 2 centrales: 1 gota → 2 energía', base2, 2);
  ck('PA2', 'Italia con 2 centrales: sin +3', prodRun('Italy', 2, seed).energy, 2);
  ck('PA3', 'Italia con 3 centrales: +3 energía extra', prodRun('Italy', 3, seed).energy, 5);
  ck('PA4', 'Alemania con 2 centrales: sin 2.ª producción', prodRun('Germany', 2, seed).prodsel, 1);
  ck('PA5', 'Alemania con 3 centrales: ofrece 2.ª producción', prodRun('Germany', 3, seed).prodsel, 2);
}
// ---- FB2: Base gratis por contrato: un espacio rojo cuesta 3 créditos (coste del espacio rojo); con 3 créditos se ofrece, con 2 no
for (let seed = 1; seed <= 4; seed++) for (const cr of [2, 3]) {
  const S = mk(seed, 3), p = S.P[S.order[S.cur]]; for (const d of Object.values(S.map.dams)) { d.owner = null; d.elev = 0; } p.credits = cr; p.eng = 12;
  S.pending = null; S.q = [{ t: 'freebuild', pl: p.i, s: 'base', note: '' }]; B.run(S);
  const got = S.pending && S.pending.opts ? S.pending.opts.map(o => o.loc).sort() : [];
  const want = Object.values(S.map.dams).filter(d => !d.red || cr >= 3).map(d => d.id).sort();
  ck('FB2', 'Base gratis con ' + cr + ' créditos: rojos solo si ≥3', got, want);
}
console.log(JSON.stringify({ comprobaciones: cnt, violaciones: V }, null, 1));
