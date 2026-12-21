/* Factor Geológico: una loseta por cuenca (textos exactos del mod). */
(function (root) {
'use strict';
const B = (typeof require !== 'undefined') ? require('./core.js') : root.Barrage;
const { RULES, TASK, DATA } = B;
const T = {
  b46332: { s: 'base', cr: 3, ben: 'catch1c' },
  '1ff34d': { s: 'base', E: 2, ben: 'drop' },
  '71f7c9': { s: 'cond', eng: 2, ben: 'vp' },
  '54d26d': { s: 'cond', eq: true, ben: 'v1' },
  '33a5f6': { s: 'elev', M: 1, ben: 'c3' },
  '430d97': { s: 'elev', cr: 3, ben: 'edrop' },
  b1e6c0: { s: 'ph', mtn: true, ben: 'p4' },
  cad8fa: { s: 'ph', E: 2, mtn: true, ben: 'p2' },
};
const BLANK = 5;
const on = (S) => S.opts.exp && S.opts.exp.geo;
RULES.setups = RULES.setups || [];
RULES.setups.push((S) => {
  if (!on(S)) return;
  const ids = B.shuffle(S, Object.keys(T).concat(['_', '_', '_', '_', '_']));
  const basins = Object.keys(DATA.map.basins).filter(b => Object.values(S.map.dams).some(d => d.basin === b));
  /* Reglamento (Geological, preparación): «remove 3 empty Geological tiles if you are not playing with the 4-5 player Map» → 13 tiles solo en el mapa de 4-5 jugadores; en el resto 10 (8 con efecto + 2 vacías). */ let blanks = S.opts.map === '5p' ? 5 : 2; const deck = ids.filter(x => x !== '_' || blanks-- > 0 ? true : false);
  S.geo = {};
  basins.forEach((b, i) => { const id = deck[i]; if (!id || id === '_') return; if (T[id].mtn && DATA.map.basins[b].area === 'M') return; S.geo[b] = id; });
});
const geoOf = (S, b) => (S.geo && S.geo[b]) ? T[S.geo[b]] : null;
const basinOf = (S, s, loc) => s === 'cond' ? loc.from : loc.basin;
RULES.costExtra = (S, p, s, loc, v) => {
  if (!on(S) || s === 'bld' || S.noGeo === p.i) return;
  const g = geoOf(S, basinOf(S, s, loc)); if (!g || g.s !== s) return;
  if (g.eq) { v.length = 0; v.push({ E: loc.v, M: loc.v, A: 0 }); /* imagen de la loseta: «1 exc + 1 horm × valor del conducto» (el +1 de valor no afecta al coste del mod: «except for the cost») */ if (B.hasOff && B.hasOff(S, p, 'mcdowell')) v.push({ E: 0, M: loc.v + 1, A: 0 }); return; } // valor +1 (texto: McDowell 3→4 mixers)
  for (const x of v) { x.E += g.E || 0; x.M += g.M || 0; x.cr = (x.cr || 0) + (g.cr || 0); }
};
/* Costes de la loseta geológica también en construcciones gratuitas (efectos): maquinaria a la ficha abierta sin girar; ingenieros a la compañía */
RULES.freeGeo = (S, p, s, loc) => {
  if (!on(S) || s === 'bld' || S.noGeo === p.i) return null;
  const g = geoOf(S, basinOf(S, s, loc)); if (!g || g.s !== s) return null;
  let E = g.E || 0, M = g.M || 0; const cr = g.cr || 0, eng = g.eng || 0;
  if (g.eq) { E = loc.v; M = loc.v; }
  const ok = p.exc >= E && p.mix >= M && p.eng - eng >= 0 && p.credits >= cr;
  const parts = []; if (E) parts.push(E + ' exc'); if (M) parts.push(M + ' horm'); if (cr) parts.push(cr + ' créditos'); if (eng) parts.push(eng + ' ing.');
  return { ok, E, M, cr, eng, txt: parts.length ? 'coste geológico: ' + parts.join(', ') : '' };
};
RULES.extraEng = (S, p, s, loc) => { if (!on(S) || s === 'bld' || S.noGeo === p.i) return 0; const g = geoOf(S, basinOf(S, s, loc)); return g && g.s === s ? (g.eng || 0) : 0; };
RULES.condBonus = (S, c) => { if (!on(S)) return 0; const g = geoOf(S, c.from); return g && g.ben === 'v1' ? 1 : 0; };
RULES.prodGeo = (S, p, x) => {
  if (!on(S)) return null; const ph = S.map.phs[x.ph]; const g = geoOf(S, ph.basin);
  if (!g || g.s !== 'ph') return null; return { gb: g.ben === 'p4' ? 4 : 2, noCtr: g.ben === 'p4' };
};
const prevAfter = RULES.afterProd;
RULES.afterProd = (S, p, x, o, after) => {
  if (prevAfter) prevAfter(S, p, x, o, after);
  if (!on(S)) return;
  for (const id of (x.chain || [x.cond])) { const c = S.map.cond[id]; const g = geoOf(S, c.from); if (g && g.ben === 'vp' && c.owner >= 0) S.P[c.owner].vp += o.n; }
};
RULES.damCatch = (S, d) => { if (!on(S) || d.owner === null || d.owner < 0) return; const g = geoOf(S, d.basin); if (g && g.ben === 'catch1c') S.P[d.owner].credits += 1; };
RULES.placed = (S, p, s, loc) => {
  if (!on(S) || s === 'bld') return;
  const g = geoOf(S, basinOf(S, s, loc)); if (!g || g.s !== s) return;
  if (g.eng) p.eng = Math.max(0, p.eng - g.eng);
  if (g.ben === 'drop') S.q.push({ t: 'geodrop', pl: p.i, dam: loc.id }); /* «you can place a Water Drop»: opcional, decide el jugador */
  else if (g.ben === 'c3') p.credits += 3;
  else if (g.ben === 'edrop') { const n = loc.jonly ? 1 : Math.min(2, loc.elev); S.q.push({ t: 'fx', pl: p.i, list: [{ t: 'now', n }], i: 0 }); } /* icono de la loseta = «gota ↓» (colocar en cabeceras, fluye ya) × nº de elevaciones de la presa */
};
TASK.geodrop = (S, t) => {
  const d = S.map.dams[t.dam]; if (!d || d.owner !== t.pl || d.water >= B.damCap(S, d)) return;
  B.ask(S, t.pl, 'geodrop', [{ yes: true, txt: 'Colocar 1 gota en tu presa ' + d.id + ' (loseta geológica)' }, { skip: true, txt: 'No colocar la gota' }], { dam: d.id });
};
B.HANDLE.geodrop = (S, pd, o) => { if (!o.yes) return; const d = S.map.dams[pd.dam]; if (d && d.owner === pd.pl && d.water < B.damCap(S, d)) d.water++; };
TASK.flowhere = (S, t) => { B.flowDrop(S, t.basin, {}); };
RULES.incomeExtra = (S, p) => {
  if (!on(S)) return;
  for (const d of Object.values(S.map.dams)) if (d.owner === p.i && d.owner >= 0) { const g = geoOf(S, d.basin); if (g && g.ben === 'drop' && d.water < B.damCap(S, d)) S.q.push({ t: 'geodrop', pl: p.i, dam: d.id }); }
};

/* Angelo Alberti: coloca 1 ingeniero adicional (1 vez por ronda) para ignorar el coste extra/modificado de las losetas geológicas en esta construcción */
const prevTE = RULES.turnExtra;
RULES.turnExtra = (S, p, o) => {
  if (prevTE) prevTE(S, p, o);
  if (on(S) && B.hasOff(S, p, 'alberti') && p.albRound !== S.round && S.noGeo !== p.i && p.eng >= 2 && S.geo && Object.keys(S.geo).length)
    o.push({ a: 'alb', free: true, txt: 'Angelo Alberti: 1 ingeniero para ignorar el coste de las losetas geológicas al construir' });
};
const prevTH = RULES.turnHandle;
RULES.turnHandle = (S, p, o) => {
  if (o.a === 'alb') { p.eng -= 1; p.albRound = S.round; S.noGeo = p.i; B.log(S, p.co + ' (Alberti) ignora las losetas geológicas en esta construcción'); S.q.push({ t: 'turn' }); return true; }
  return prevTH ? prevTH(S, p, o) : false;
};
const baseEnd = TASK.endturn;
TASK.endturn = (S, t) => { S.noGeo = null; baseEnd(S, t); };
})(typeof window !== 'undefined' ? window : globalThis);
