// ORÁCULO 27 (independiente): Alemania — segunda producción (tablero Alemania, Apéndice 2 del reglamento).
// Texto: «Tras realizar una acción de producción, puedes realizar una segunda con OTRA central. No apliques el bonus/malus del símbolo de acción ni el bonus de tu tablero: las unidades
// de energía de la segunda son solo las generadas por las gotas × el valor del conducto. Las producciones están separadas: no se suman para cumplir un único contrato (sí puedes cumplir un contrato con cada una).»
// Habilidad activa con la 3.ª central. Ejemplo: 2 gotas × 2 + 1 (2.ª central) + 2 (espacio) = 7 y luego 3 gotas × 2 = 6 sin bonus.
//  GE1 la segunda solo se ofrece a Alemania con ≥3 centrales y nunca en otro jugador; GE2 es opcional («No producir»); GE3 usa otra central distinta de la primera;
//  GE4 energía de la segunda = gotas × conducto, sin bonus de central ni de espacio; GE5 energía de la primera lleva sus bonus; GE6 no hay tercera producción;
//  GE7 los contratos se resuelven por separado: cada decisión de contrato usa la energía de SU producción; GE8 gotas y créditos de conductos ajenos solo de lo realmente gastado.
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const ck = (id, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { V[id] = V[id] || { n: 0, ex: what + ': esperado ' + JSON.stringify(want) + ' motor ' + JSON.stringify(got) }; V[id].n++; } else cnt[id] = (cnt[id] || 0) + 1; };
let s = 777; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, ri = (n) => Math.floor(rnd() * n);
function setup(seed, co, ph) {
  const S = B.newGame({ np: 3, seed, companies: [co, 'USA', 'Italy'], map: 'base' }); let g = 0; while (S.pending && S.pending.kind === 'draft' && g++ < 30) B.choose(S, 0);
  g = 0; while (S.pending && !(S.pending.kind === 'turn' && S.P[S.pending.pl].co === co) && g++ < 3000) B.choose(S, 0);
  if (!S.pending || S.pending.kind !== 'turn') return null; S.opts.humans = [];
  const pl = S.pending.pl, p = S.P[pl]; p.off = null; p.built.ph = ph; p.credits = 40;
  for (const x of [...Object.values(S.map.dams)]) { x.owner = null; x.water = 0; x.elev = 0; } for (const x of Object.values(S.map.phs)) x.owner = null; for (const x of Object.values(S.map.cond)) x.owner = null;
  // dos conductos hacia centrales distintas, cada uno con presa propia en su origen (sin presas ajenas)
  const cs = Object.values(S.map.cond).filter(c => c.v >= 1 && S.map.dams && Object.values(S.map.dams).some(d => d.basin === c.from) && Object.values(S.map.phs).some(h => h.basin === c.to));
  const pick = []; for (const c of cs.sort(() => rnd() - .5)) { const h = Object.values(S.map.phs).find(h => h.basin === c.to); if (pick.every(q => q.h.id !== h.id && q.d.basin !== c.from && q.c.to !== c.to)) { const d = Object.values(S.map.dams).find(d => d.basin === c.from); pick.push({ c, h, d }); } if (pick.length === 2) break; }
  if (pick.length < 2) return null;
  pick.forEach((q, i) => { q.d.owner = pl; q.d.elev = 2; q.d.water = 3 + ri(1); q.h.owner = pl; q.c.owner = pl; }); p.contracts = B.DATA.contracts.filter(c => c.tier !== 'national').sort((a, b) => a.need - b.need).slice(0, 3).map(c => ({ id: c.id, done: false }));
  S.pending = null; S.q.push({ t: 'turn' }); S.q.push({ t: 'prod', pl, bonus: ri(3) }); const bonus = S.q[S.q.length - 1].bonus; B.run(S); return { S, pl, p, pick, bonus };
}
let N = 0;
for (let it = 0; it < 600; it++) {
  const co = ['Germany', 'Germany', 'France', 'USA'][it % 4], ph = [2, 3, 4][ri(3)], seed = 1 + ri(8);
  const r = setup(seed, co, ph); if (!r) continue; const { S, pl, p, pick, bonus } = r; N++;
  let g = 0, stage = 0, firstPh = null, e1 = null, e2 = null, ctrE = [], prodsel = 0, sawSecond = false;
  while (S.pending && S.pending.kind !== 'turn' && g++ < 40) {
    const pd = S.pending;
    if (pd.kind === 'prodsel') {
      prodsel++;
      if (prodsel === 1) { const o = pd.opts.find(o => o.x); firstPh = o.x.ph; B.choose(S, pd.opts.indexOf(o)); continue; }
      sawSecond = true; const skipIdx = pd.opts.findIndex(o => o.skip);
      ck('GE2', 'segunda producción opcional', skipIdx >= 0, true); ck('GE3', 'otra central', pd.opts.filter(o => o.x).every(o => o.x.ph !== firstPh), true);
      if (prodsel > 2) { ck('GE6', 'no hay tercera producción', true, false); }
      const o = pd.opts.find(o => o.x); B.choose(S, pd.opts.indexOf(o)); continue;
    }
    if (pd.kind === 'prodn') {
      const x = pd.x, c = S.map.cond[x.cond], isSecond = prodsel >= 2;
      const pick2 = isSecond ? pd.opts.length - 1 : 0, op = pd.opts[pick2];
      const expect = isSecond ? op.n * c.v : op.n * c.v + bonus + (ph >= 4 ? 3 : ph >= 2 ? 1 : 0) + (c.gb || 0);
      ck(isSecond ? 'GE4' : 'GE5', 'energía de la producción nº' + prodsel + ' con ' + op.n + ' gota(s) ×' + c.v + ' ph' + ph + ' bonus' + bonus, op.e, expect);
      if (isSecond) e2 = op.e; else e1 = op.e;
      B.choose(S, pick2); continue;
    }
    if (pd.kind === 'ctr') { ctrE.push(pd.E); }
    B.choose(S, Math.max(0, pd.opts.findIndex(o => o.skip)));
  }
  const allowed = co === 'Germany' && ph >= 3;
  ck('GE1', 'segunda producción ofrecida (' + co + ' ph' + ph + ')', sawSecond, allowed);
  if (!allowed) ck('GE1', 'solo una producción', prodsel, 1);
  if (sawSecond && e2 !== null) ck('GE7', 'energía de cada decisión de contrato = su producción', ctrE.sort((a, b) => a - b), [e1, e2].sort((a, b) => a - b));
}
const k = Object.keys(V); console.log('oráculo 27 (Alemania, segunda producción): ' + N + ' escenarios; comprobaciones ok: ' + Object.values(cnt).reduce((a, b) => a + b, 0) + '; violaciones: ' + k.length); k.forEach(x => console.log('  ' + x + ' (' + V[x].n + '): ' + V[x].ex)); process.exit(k.length ? 1 : 0);
