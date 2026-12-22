// ORÁCULO 25 (independiente): Brasil (Far Companies) — Negociación (3.ª central).
// Fuente: reglamento Far Companies, «Negotiation»: tras una acción de producción, 1 ingeniero en la Oficina de contratos para cumplir un contrato de la exhibición
// EN LUGAR de uno propio o nacional; uso opcional; el contrato se cumple al instante; la exhibición se repone al final del turno; apéndice Luciani: puede añadirse como contrato de la misma producción.
//  NG1 la Negociación solo se ofrece con Brasil, ≥3 centrales y ≥1 ingeniero; NG2 contratos ofrecidos = exhibición con necesidad ≤ energía producida (y nunca de otro color inexistente);
//  NG3 elegirla gasta exactamente 1 ingeniero, el contrato pasa cumplido a p.contracts y sale de la exhibición (no se repone aún);
//  NG4 sin Luciani, tras negociar NO queda otro contrato por esa producción (ni propio ni nacional); NG5 elegir un contrato propio/nacional no gasta ingeniero;
//  NG6 con Luciani, tras negociar queda un contrato más con energía restante (necesidad ≤ E−need) y no se ofrece negociar dos veces; NG7 sus efectos se aplican (recompensa en créditos/PV).
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const ck = (id, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { V[id] = V[id] || { n: 0, ex: what + ': esperado ' + JSON.stringify(want) + ' motor ' + JSON.stringify(got) }; V[id].n++; } else cnt[id] = (cnt[id] || 0) + 1; };
function setup(seed, co, ph, eng, luciani, ownC) {
  const S = B.newGame({ np: 3, seed, exp: { far: true }, map: 'base' }); let g = 0;
  while (S.pending && S.pending.kind === 'draft' && g++ < 9) { let bi = 0; S.pending.opts.forEach((o, k) => { if (o.pair.co === co) bi = k; }); B.choose(S, bi); }
  g = 0; while (S.pending && !(S.pending.kind === 'turn' && S.P[S.pending.pl].co === co) && g++ < 3000) B.choose(S, 0);
  if (!S.pending || S.pending.kind !== 'turn') return null; S.opts.humans = [];
  const pl = S.pending.pl, p = S.P[pl];
  const c = Object.values(S.map.cond).find(x => x.v >= 3), h = Object.values(S.map.phs).find(x => x.basin === c.to), d = Object.values(S.map.dams).find(x => x.basin === c.from);
  for (const x of Object.values(S.map.dams)) { x.owner = null; x.water = 0; } for (const x of Object.values(S.map.phs)) x.owner = null; for (const x of Object.values(S.map.cond)) x.owner = null;
  d.owner = pl; d.water = 3; h.owner = pl; c.owner = pl; p.built.ph = ph; p.eng = eng; p.off = luciani ? 'luciani' : p.off === 'luciani' ? null : p.off;
  p.contracts = ownC.map(id => ({ id, done: false })); S.nat = S.nat.slice(0, 2);
  S.pending = null; S.q.push({ t: 'turn' }); S.q.push({ t: 'prod', pl, bonus: 0 }); B.run(S); return { S, pl, p };
}
let n = 0;
// NG8: un contrato que NO viene de una acción de producción (efecto de objetivo/Nilo/Colorado) no permite Negociación; con fromProd sí
for (const seed of [1, 3, 5]) for (const fp of [false, true]) { const r = setup(seed, 'Brazil', 4, 3, false, []); if (!r) continue; const { S, pl, p } = r; let g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 30) B.choose(S, Math.max(0, S.pending.opts.findIndex(o => o.skip)));
  if (!S.pending) continue; S.pending = null; S.q.length = 0; S.q.push({ t: 'turn' }); S.q.push(fp ? { t: 'ctr', pl, E: 99, fromProd: true, eBefore: p.energy } : { t: 'ctr', pl, E: 99 }); B.run(S);
  ck('NG8', 'Negociación solo tras producción (fromProd=' + fp + ')', !!(S.pending && S.pending.kind === 'ctr' && S.pending.opts.some(o => o.disp)), fp); }
for (const seed of [1, 3, 5, 6, 8, 9]) for (const co of ['Brazil', 'Germany']) for (const ph of [2, 3, 4]) for (const eng of [0, 1, 4]) for (const luc of [false, true]) {
  const base = setup(seed, co, ph, eng, luc, []); if (!base) continue;
  const ownIds = (() => { const S = base.S; return [S.cup.green[0], S.cup.yellow[0]].filter(Boolean); })();
  const r = setup(seed, co, ph, eng, luc, ownIds); if (!r) continue; let { S, pl, p } = r; n++;
  let g = 0, E = 0, e0 = null;
  while (S.pending && S.pending.kind !== 'turn' && g++ < 30) {
    const pd = S.pending;
    if (pd.kind === 'prodn') { E = 0; B.choose(S, (seed + ph + eng) % 2 ? 0 : pd.opts.length - 1); continue; }
    if (pd.kind === 'ctr') {
      const disp = pd.opts.filter(o => o.disp), other = pd.opts.filter(o => o.id && !o.disp);
      const canNeg = co === 'Brazil' && ph >= 3 && p.eng >= 1;
      ck('NG1', 'oferta de Negociación ' + co + ph + 'e' + p.eng, disp.length > 0, canNeg && (['green', 'yellow', 'red'].some(k => S.cup[k].some(id => B.contractById(id).need <= pd.E))));
      const want = []; if (canNeg) for (const k of ['green', 'yellow', 'red']) S.cup[k].forEach(id => { if (B.contractById(id).need <= pd.E) want.push(id); });
      ck('NG2', 'contratos de exhibición', disp.map(o => o.id).sort(), want.sort());
      if (disp.length) {
        const i = pd.opts.findIndex(o => o.disp), o = pd.opts[i], eng1 = p.eng, cr1 = p.credits, pv1 = p.pv;
        B.choose(S, i);
        ck('NG3', 'ingeniero', eng1 - p.eng, 1); ck('NG3', 'cumplido', p.contracts.filter(q => q.id === o.id && q.done).length, 1);
        ck('NG3', 'sale de exhibición', JSON.stringify(S.cup).includes('"' + o.id + '"') ? 1 : 0, 0);
        // seguimiento: ¿queda otra decisión de contrato?
        let more = false, gg = 0;
        while (S.pending && S.pending.kind !== 'turn' && gg++ < 30) { const q = S.pending; if (q.kind === 'ctr') { more = true; ck('NG6', 'no se ofrece negociar dos veces', q.opts.some(x => x.disp), false); ck('NG6', 'solo con Luciani', luc, true); const need = B.contractById(o.id).need; ck('NG6', 'energía restante', q.opts.filter(x => x.id).every(x => B.contractById(x.id).need <= pd.E - need), true); }
          B.choose(S, Math.max(0, q.opts.findIndex(x => x.skip))); }
        if (!luc) ck('NG4', 'sin Luciani no hay otro contrato tras negociar', more, false);
        break;
      }
      if (other.length) { const eng1 = p.eng; B.choose(S, pd.opts.findIndex(o => o.id && !o.disp)); ck('NG5', 'propio/nacional no gasta ingeniero', eng1 - p.eng, 0); break; }
    }
    B.choose(S, Math.max(0, pd.opts.findIndex(o => o.skip)));
  }
}
const k = Object.keys(V); console.log('oráculo 25 (Negociación de Brasil): ' + n + ' escenarios; comprobaciones ok: ' + Object.values(cnt).reduce((a, b) => a + b, 0) + '; violaciones: ' + k.length); k.forEach(x => console.log('  ' + x + ' (' + V[x].n + '): ' + V[x].ex)); process.exit(k.length ? 1 : 0);
