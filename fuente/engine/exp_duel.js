/* Barrage: Duel — mapa Duel (2 jugadores) y tablero Duel (3 pistas, fase de comprobación). */
(function (root) {
'use strict';
const B = (typeof require !== 'undefined') ? require('./core.js') : root.Barrage;
const { RULES, TASK, HANDLE, DATA } = B; const ask = B.ask;
/* ---------- mapa Duel (leído de la imagen) ---------- */
const bs = (n) => Array.from({ length: n }, (_, i) => ({ red: i === 0 }));
const M = { areas: DATA.map.areas, basins: {}, headstreams: { HS1: 'M1', HS2: 'M2', HS3: 'M3', HS4: 'H3' }, river: {}, conduits: {} };
for (const b of ['M1', 'M2', 'M3']) M.basins[b] = { area: 'M', bases: bs(2), ph: [] };
for (const b of ['H1', 'H2', 'H3', 'P1', 'P2']) M.basins[b] = { area: b[0], bases: bs(2), ph: bs(2) };
for (const b of ['B1', 'B2']) M.basins[b] = { area: 'B', bases: [], ph: bs(2) };
Object.assign(M.river, { M1: 'H1', M2: 'H2', M3: 'P2', H1: 'P1', H2: 'P1', H3: 'P2', P1: 'B1', P2: 'B2', B1: null, B2: null });
const C = (id, from, to, v) => { M.conduits[id] = { from, to, v }; };
C('M1L', 'M1', 'P1', 4); C('M1R', 'M1', 'H2', 2); C('M2L', 'M2', 'H1', 3); C('M2R', 'M2', 'P2', 5); C('M3L', 'M3', 'H2', 4); C('M3R', 'M3', 'H3', 3);
C('H1L', 'H1', 'B1', 5); C('H1R', 'H1', 'P1', 1); C('H2L', 'H2', 'H1', 3); C('H2R', 'H2', 'H3', 4); C('H3L', 'H3', 'P2', 2); C('H3R', 'H3', 'B2', 4);
C('P1L', 'P1', 'B1', 3); C('P1R', 'P1', 'B2', 1); C('P2L', 'P2', 'P1', 3); C('P2R', 'P2', 'B2', 2);
DATA.maps = DATA.maps || { base: DATA.map }; DATA.maps.duel = M;

/* ---------- preparación del mapa Duel ---------- */
const DAMAREAS = ['M1', 'M2', 'M3', 'H1', 'H2', 'H3', 'P1', 'P2'];
const PHAREAS = ['H1', 'H2', 'H3', 'P1', 'P2', 'B1', 'B2'];
RULES.duelNeutral = (S) => {
  const t = B.shuffle(S, [1, 2, 3, 4, 5, 6, 7, 8]);
  const nd = (n) => S.map.dams[DAMAREAS[n - 1] + '.1'];
  let d = nd(t[0]); d.owner = -1; d.elev = 0; d.water = 1;
  d = nd(t[1]); d.owner = -1; d.elev = 1; d.water = 1;
  // fichas de preparación: bloquean la construcción en su espacio (mod + reglamento actualizado)
  S.map.cond[DAMAREAS[t[2] - 1] + 'L'].blocked = true;
  S.map.cond[DAMAREAS[t[3] - 1] + 'R'].blocked = true;
  S.map.dams[DAMAREAS[t[4] - 1] + '.0'].blocked = true;
  S.map.dams[DAMAREAS[t[5] - 1] + '.1'].blocked = true;
  if (PHAREAS[t[6] - 1]) S.map.phs[PHAREAS[t[6] - 1] + '.p0'].blocked = true;
  if (PHAREAS[t[7] - 1]) S.map.phs[PHAREAS[t[7] - 1] + '.p1'].blocked = true;
};
/* ---------- tablero Duel ---------- */
const VP = [15, 9, 6, 4, 2, 1, 0, 1, 2, 4, 6, 9, 15]; // offset -6..+6
const AW1 = [
  { fx: [{ t: 'e', n: 2 }, { t: 'mix', n: 1 }], txt: 'Energía +2 y 1 Hormigonera' },
  { fx: [{ t: 'e', n: 4 }], txt: 'Energía +4' },
  { fx: [{ t: 'now', n: 2 }], txt: '2 gotas en cabeceras (fluyen ya)' },
  { fx: [{ t: 'rot', n: 2 }], txt: 'Girar rueda 2' },
  { fx: [{ t: 'vp', n: 3 }, { t: 'exc', n: 1 }], txt: '3 PV y 1 Excavadora' },
  { fx: [{ t: 'c', n: 5 }], txt: '5 créditos' },
  { fx: [{ t: 'c', n: 3 }, { t: 'rot', n: 1 }], txt: '3 créditos y girar rueda 1' },
  { fx: [{ t: 'exc', n: 1 }, { t: 'mix', n: 1 }], txt: '1 Excavadora y 1 Hormigonera' },
];
AW1[0].fx = [{ t: 'e', n: 2 }, { t: 'mix', n: 1 }];
B.duelAW = AW1;
const CONDS = [
  { id: 'cred', txt: 'Cada 3 créditos' }, { id: 'drops', txt: 'Cada gota en tus presas' }, { id: 'ctr', txt: 'Valor de contratos cumplidos esta ronda' },
  { id: 'en', txt: 'Cada 4 pasos de tu marcador de energía' }, { id: 'pairs', txt: 'Cada pareja Excavadora+Hormigonera fuera de la rueda' }, { id: 'ext', txt: 'Maquinaria gastada en obras externas esta ronda' },
];
const on = (S) => S.opts.duelBoard || S.opts.map === 'duel';
RULES.setups = RULES.setups || [];
RULES.setups.push((S) => {
  if (!on(S) || S.np !== 2) return;
  const lee = S.opts.exp && S.opts.exp.lee;
  const conds = B.shuffle(S, CONDS.filter(c => lee || c.id !== 'ext').map(c => c.id)).slice(0, 3);
  const a1 = B.shuffle(S, AW1.map((_, i) => i)).slice(0, 6);
  S.duel = { cond: conds, pos: [0, 0, 0], aw: [0, 1, 2].map(k => ({ '-3': a1[k * 2], '3': a1[k * 2 + 1], '-5': 'II', '5': 'II' })) };
});
const prev = RULES.contractDone;
RULES.contractDone = (S, p, id) => { if (prev) prev(S, p, id); const t = B.contractById(id).tier; p.ctrVal = (p.ctrVal || 0) + ({ national: 4, red: 3, yellow: 2 }[t] || 1); };
const prevNR = RULES.newround;
RULES.newround = (S) => { if (prevNR) prevNR(S); for (const p of S.P) { p.ctrVal = 0; p.extMach = 0; } };
function value(S, p, c) {
  switch (c) {
    case 'cred': return Math.floor(p.credits / 3);
    case 'drops': return Object.values(S.map.dams).filter(d => d.owner === p.i).reduce((a, d) => a + d.water, 0);
    case 'ctr': return p.ctrVal || 0;
    case 'en': return Math.floor(B.energyPos(p) / 4);
    case 'pairs': return Math.min(p.exc, p.mix);
    case 'ext': return p.extMach || 0;
  }
  /* c8 ignore next */
  return 0; // condición desconocida: no puntúa
}
TASK.check = (S, t) => {
  const i = t.i || 0; if (i >= 3) return;
  const c = S.duel.cond[i]; const v0 = value(S, S.P[0], c), v1 = value(S, S.P[1], c);
  S.q.push({ t: 'check', i: i + 1 });
  if (v0 === v1) { B.log(S, 'Duel pista ' + (i + 1) + ': empate (' + v0 + ')'); return; }
  const w = v0 > v1 ? 0 : 1, d = Math.abs(v0 - v1);
  S.q.push({ t: 'duelmove', pl: w, tr: i, n: d });
};
TASK.duelmove = (S, t) => {
  const dir = t.pl === 0 ? -1 : 1; const pos = S.duel.pos; const aw = S.duel.aw[t.tr];
  if (B.inform && B.inform(S, t, t.pl, 'Pista ' + (t.tr + 1) + ': avanzas ' + t.n + ' casilla(s) hacia tu lado')) return;
  for (let k = 0; k < t.n; k++) {
    const np = pos[t.tr] + dir; if (Math.abs(np) > 6) break; pos[t.tr] = np;
    const key = String(np); if (aw[key] !== undefined) {
      const a = aw[key]; delete aw[key];
      const fx = a === 'II' ? [{ t: 'vp', n: 7 }] : AW1[a].fx;
      S.q.push({ t: 'fx', pl: t.pl, list: fx.map(f => Object.assign({}, f)), i: 0 });
    }
  }
};
const prevFinal = RULES.final;
RULES.final = (S) => {
  if (prevFinal) prevFinal(S);
  if (!S.duel) return;
  S.duel.pos.forEach(p => { const o = Math.abs(p); const side = p < 0 ? 0 : p > 0 ? 1 : -1; if (side >= 0) S.P[side].vp += VP[6 + p]; });
};
})(typeof window !== 'undefined' ? window : globalThis);
