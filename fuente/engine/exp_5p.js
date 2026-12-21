/* Barrage: ampliación de 5 jugadores — mapa 4-5J (5M+4H+4P+3B), tablero de acciones extra, contratos 5p. */
(function (root) {
'use strict';
const B = (typeof require !== 'undefined') ? require('./core.js') : root.Barrage;
const { RULES, TASK, HANDLE, DATA } = B; const ask = B.ask;
/* ---------- mapa 4-5 jugadores (leído de la imagen 255d7871) ---------- */
const bs = (...r) => r.map(x => ({ red: !!x }));
const M = { areas: DATA.map.areas, basins: {}, headstreams: { HS1: 'M1', HS2: 'M2', HS3: 'M3', HS4: 'M4', HS5: 'M5' }, river: {}, conduits: {} };
for (let i = 1; i <= 5; i++) M.basins['M' + i] = { area: 'M', bases: bs(1, 0), ph: [] };
for (let i = 1; i <= 4; i++) M.basins['H' + i] = { area: 'H', bases: bs(1, 0), ph: bs(1, 0) };
M.basins.P1 = { area: 'P', bases: bs(1, 0), ph: bs(1, 0, 0) }; M.basins.P2 = { area: 'P', bases: bs(1, 0), ph: bs(1, 0) };
M.basins.P3 = { area: 'P', bases: bs(1, 0), ph: bs(1, 0, 0) }; M.basins.P4 = { area: 'P', bases: bs(1, 0), ph: bs(1, 0) };
M.basins.B1 = { area: 'B', bases: [], ph: bs(1, 1, 0) }; M.basins.B2 = { area: 'B', bases: [], ph: bs(1, 0, 0) }; M.basins.B3 = { area: 'B', bases: [], ph: bs(1, 0, 0) };
Object.assign(M.river, { M1: 'H1', M2: 'H2', M3: 'H3', M4: 'P3', M5: 'H4', H1: 'P1', H2: 'P2', H3: 'P3', H4: 'P4', P1: 'B1', P2: 'B2', P3: 'B2', P4: 'B3', B1: null, B2: null, B3: null });
const C = (id, from, to, v) => { M.conduits[id] = { from, to, v }; };
C('M1L', 'M1', 'H1', 3); C('M1R', 'M1', 'P2', 5); C('M2L', 'M2', 'H2', 3); C('M2R', 'M2', 'P3', 5); C('M3L', 'M3', 'P1', 4); C('M3R', 'M3', 'H3', 2);
C('M4L', 'M4', 'H3', 3); C('M4R', 'M4', 'H4', 4); C('M5L', 'M5', 'H2', 5); C('M5R', 'M5', 'B3', 4);
C('H1L', 'H1', 'P1', 3); C('H1R', 'H1', 'P3', 4); C('H2L', 'H2', 'H1', 2); C('H2R', 'H2', 'B1', 5); C('H3L', 'H3', 'P1', 3); C('H3R', 'H3', 'H4', 2); C('H4L', 'H4', 'P3', 3); C('H4R', 'H4', 'P4', 4);
C('P1L', 'P1', 'B1', 3); C('P1R', 'P1', 'P2', 2); C('P2L', 'P2', 'B1', 1); C('P2R', 'P2', 'B3', 2); C('P3L', 'P3', 'B2', 3); C('P3R', 'P3', 'P4', 2); C('P4L', 'P4', 'B2', 3); C('P4R', 'P4', 'B3', 1);
DATA.maps = DATA.maps || { base: DATA.map }; DATA.maps['5p'] = M;

/* ---------- tablero de acciones extra (5J) ---------- */
const rows = DATA.mgmt.rows;
if (!rows.find(r => r.id === 'X5')) {
  rows.push({ id: 'X5', sec: 'extra5', only5: true, act: { type: 'combo5' }, L: { eng: 2 }, R: { eng: 3 } });
  rows.push({ id: 'T0b', sec: 'extra5', only5: true, act: { type: 'produce', bonus: 0 }, L: { eng: 2 }, R: { eng: 3, fee: 3 } });
}
RULES.mgmt = ((prev) => (S, p, a, r, o) => {
  if (a.type === 'combo5') { S.q.push({ t: 'x5', pl: p.i, step: 0 }); return; }
  if (prev) return prev(S, p, a, r, o); throw new Error('mg ' + a.type);
})(RULES.mgmt);
/* Espacios superiores del tablero extra: «elige UNA de las cuatro acciones ilustradas» (Taller, Tienda de maquinaria,
   Gestión del agua, Oficina de contratos) con los mismos efectos que los espacios de la izquierda del tablero principal
   (K1 girar 1 gratis; tienda del tablero extra: 3 créditos → 1 maquinaria a elegir; W1 1 gota inmediata; C1 1 contrato gratis). */
TASK.x5 = (S, t) => {
  const p = S.P[t.pl], o = [];
  o.push({ m: 'rot', txt: 'Taller: girar la rueda 1 segmento' });
  /* Tablero extra (imagen nativa del mod, objeto ae3d91): «3 créditos → 1 Maquinaria» (icono mixto: de cualquier tipo, a elegir) */
  if (p.credits >= 3) { o.push({ m: 'exc', c: 3, txt: 'Tienda: 1 excavadora por 3 créditos' }); o.push({ m: 'mix', c: 3, txt: 'Tienda: 1 hormigonera por 3 créditos' }); }
  o.push({ m: 'wat', txt: 'Agua: 1 gota que fluye de inmediato' });
  if (['green', 'yellow', 'red'].some(k => S.cup[k].length)) o.push({ m: 'ctr', txt: 'Contratos: tomar 1 contrato' });
  ask(S, t.pl, 'x5pick', o);
};
HANDLE.x5pick = (S, pd, o) => {
  const p = S.P[pd.pl];
  if (o.m === 'rot') B.rotateWheel(S, p, 1);
  else if (o.m === 'exc' || o.m === 'mix') { p.credits -= o.c; p[o.m]++; }
  else if (o.m === 'wat') S.q.push({ t: 'wm', pl: pd.pl, left: 1, now: true, first: true });
  else S.q.push({ t: 'ctake', pl: pd.pl, left: 1 });
};
})(typeof window !== 'undefined' ? window : globalThis);
