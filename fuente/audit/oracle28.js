// ORÁCULO 28 (independiente): efectos especiales de las Tecnologías Avanzadas (Apéndice 4 del reglamento + texto del mod).
// Cada efecto se dispara directamente (TASK techfx) sobre estados aleatorios y se compara con la fórmula del reglamento, calculada aquí:
//  TF1 Elevación-rueda: gira la rueda 1 segmento por cada Elevación construida (incluida la actual); la maquinaria/tecnologías que salen vuelven a la reserva/suministro (se conserva todo)
//  TF2 Base-agua: 1 gota en TODAS tus presas vacías; nunca en presas con ≥1 gota, neutrales ni de otros   TF3 Conducto-créditos: +2×valor del conducto
//  TF4 Base-energía: energía = nº de Bases (incluida la actual), usable para contratos   TF5 Elevación-llenar: la presa queda al máximo de su capacidad (Graziano del Monte: presa de nivel 3 → 4, según el texto del apéndice y «copiar a Graziano Del Monte»)
//  TF6 Central-producción: producción inmediata con bonus +2, con cualquier central (energía = gotas×valor + 2 + bonus de centrales) y sin coste extra
//  TF7 Tec. avanzadas: 3 PV por cada Tec. avanzada adquirida (suministro + rueda)   TF8 Elevación-PV: 3 PV por cada presa con ≥1 elevación   TF9 Conducto-energía: 2×valor, usable para contratos
//  TF10 Central-PV: 3 PV por cada central construida.
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const ck = (id, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { V[id] = V[id] || { n: 0, ex: what + ': esperado ' + JSON.stringify(want) + ' motor ' + JSON.stringify(got) }; V[id].n++; } else cnt[id] = (cnt[id] || 0) + 1; };
let s = 4242; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, ri = (n) => Math.floor(rnd() * n);
const ADV = { rot: '27bbfd', water: '5f585f', cred: 'abea08', baseE: '59fb2d', fill: 'f2c498', prod: 'd96674', advvp: '554898', elevvp: 'ab9588', condE: 'febab3', phvp: '967a21' };
function mk(seed) {
  const S = B.newGame({ np: 3, seed, companies: ['USA', 'Italy', 'Germany'], map: 'base' }); let g = 0; while (S.pending && S.pending.kind === 'draft' && g++ < 30) B.choose(S, 0);
  g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 3000) B.choose(S, 0); S.opts.humans = []; const pl = S.pending.pl, p = S.P[pl]; p.off = null;
  for (const x of Object.values(S.map.dams)) { x.owner = null; x.water = 0; x.elev = 0; } for (const x of Object.values(S.map.phs)) x.owner = null; for (const x of Object.values(S.map.cond)) x.owner = null;
  return { S, pl, p };
}
function fire(S, pl, eff, s2, loc) { S.pending = null; S.q.length = 0; S.q.push({ t: 'turn' }); S.q.push({ t: 'techfx', pl, eff, s: s2, loc }); B.run(S); }
let N = 0;
for (let it = 0; it < 900; it++) {
  const { S, pl, p } = mk(1 + ri(8)); N++;
  const dams = Object.values(S.map.dams), conds = Object.values(S.map.cond), phs = Object.values(S.map.phs);
  p.built.elev = ri(6); p.built.base = 1 + ri(5); p.built.ph = 1 + ri(4); p.vp = 10 + ri(20); p.credits = 5 + ri(10); p.energy = ri(10);
  for (const d of dams) { const r = rnd(); d.owner = r < .4 ? pl : r < .55 ? -1 : r < .7 ? (pl + 1) % 3 : null; d.elev = ri(3); d.water = d.owner === null ? 0 : ri(2 + d.elev); }
  const c = conds[ri(conds.length)], myDam = dams.find(d => d.owner === pl) || (dams[0].owner = pl, dams[0]);
  p.techs = []; p.advN = ri(5); p.wheel.forEach(w => { w.tech = null; w.exc = ri(3); w.mix = ri(2); w.xm = 0; });
  const kind = Object.keys(ADV)[it % 10], eff = ADV[kind];
  const snap = { vp: p.vp, cr: p.credits, en: p.energy, wat: dams.map(d => d.water), res: p.exc + p.mix + (p.xm || 0) + p.wheel.reduce((a, w) => a + w.exc + w.mix + (w.xm || 0), 0), wheel: JSON.parse(JSON.stringify(p.wheel)), exc: p.exc, mix: p.mix };
  if (kind === 'rot') { fire(S, pl, eff, 'elev', myDam.id); const n = p.built.elev; const exp = snap.wheel.slice(); let ex = snap.exc, mx = snap.mix;
    for (let i = 0; i < n; i++) { const last = exp.pop(); exp.unshift({ tech: null, exc: 0, mix: 0 }); ex += last.exc; mx += last.mix; }
    ck('TF1', 'rueda tras ' + n + ' giros', p.wheel.map(w => [w.exc, w.mix, !!w.tech]), exp.map(w => [w.exc, w.mix, !!w.tech])); ck('TF1', 'reserva', [p.exc, p.mix], [ex, mx]); ck('TF1', 'maquinaria total conservada', p.exc + p.mix + (p.xm || 0) + p.wheel.reduce((a, w) => a + w.exc + w.mix + (w.xm || 0), 0), snap.res); }
  if (kind === 'water') { fire(S, pl, eff, 'base', myDam.id); dams.forEach((d, i) => ck('TF2', 'presa ' + d.id + ' owner ' + d.owner + ' agua ' + snap.wat[i], d.water, d.owner === pl && snap.wat[i] === 0 ? 1 : snap.wat[i])); }
  if (kind === 'cred') { fire(S, pl, eff, 'cond', c.id); ck('TF3', 'créditos', p.credits, snap.cr + 2 * c.v); }
  if (kind === 'baseE') { fire(S, pl, eff, 'base', myDam.id); const ctr = S.pending && S.pending.kind === 'ctr' ? S.pending.E : null; ck('TF4', 'energía', p.energy, snap.en + p.built.base); if (ctr !== null) ck('TF4', 'E del contrato', ctr, p.built.base); else cnt.TF4_noctr = (cnt.TF4_noctr || 0) + 1; }
  if (kind === 'fill') { const adler = rnd() < .4; if (adler) p.off = 'delmonte'; myDam.elev = ri(3); myDam.water = 0; fire(S, pl, eff, 'elev', myDam.id); const lvl = 1 + myDam.elev; ck('TF5', 'agua al máximo (nivel ' + lvl + (adler ? ' Graziano del Monte' : '') + ')', myDam.water, adler && lvl === 3 ? 4 : lvl); }
  if (kind === 'advvp') { fire(S, pl, eff, 'ph', phs[0].id); ck('TF7', 'PV', p.vp, snap.vp + 3 * p.advN); }
  if (kind === 'elevvp') { fire(S, pl, eff, 'elev', myDam.id); ck('TF8', 'PV', p.vp, snap.vp + 3 * dams.filter(d => d.owner === pl && d.elev >= 1).length); }
  if (kind === 'condE') { fire(S, pl, eff, 'cond', c.id); const ctr = S.pending && S.pending.kind === 'ctr' ? S.pending.E : null; ck('TF9', 'energía', p.energy, snap.en + 2 * c.v); if (ctr !== null) ck('TF9', 'E del contrato', ctr, 2 * c.v); }
  if (kind === 'phvp') { fire(S, pl, eff, 'ph', phs[0].id); ck('TF10', 'PV', p.vp, snap.vp + 3 * p.built.ph); }
  if (kind === 'prod') { // central propia + conducto propio + presa propia con agua
    const cc = conds.find(x => phs.some(h => h.basin === x.to) && dams.some(d => d.basin === x.from)); const h = phs.find(h => h.basin === cc.to), d = dams.find(d => d.basin === cc.from);
    dams.forEach(x => { if (x !== d) x.water = 0; }); h.owner = pl; cc.owner = pl; d.owner = pl; d.elev = 2; d.water = 3; fire(S, pl, eff, 'ph', h.id);
    const pd = S.pending; if (!pd || pd.kind !== 'prodsel') { ck('TF6', 'se ofrece producir', pd && pd.kind, 'prodsel'); continue; }
    const o = pd.opts.find(o => o.x); B.choose(S, pd.opts.indexOf(o)); const pn = S.pending; if (pn.kind !== 'prodn') { ck('TF6', 'elegir gotas', pn.kind, 'prodn'); continue; }
    const bonusPh = p.built.ph >= 4 ? 3 : p.built.ph >= 2 ? 1 : 0;
    pn.opts.forEach(q => ck('TF6', q.n + ' gotas ×' + cc.v + ' ph' + p.built.ph, q.e, q.n * cc.v + 2 + bonusPh + (cc.gb || 0))); }
}
const k = Object.keys(V); console.log('oráculo 28 (Tecnologías avanzadas): ' + N + ' escenarios; comprobaciones ok: ' + Object.values(cnt).reduce((a, b) => a + b, 0) + '; violaciones: ' + k.length); k.forEach(x => console.log('  ' + x + ' (' + V[x].n + '): ' + V[x].ex)); process.exit(k.length ? 1 : 0);
