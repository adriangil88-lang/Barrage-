// ORÁCULO 18 (independiente): ESPACIOS DE CONSTRUCCIÓN, ÁREAS Y CABECERAS DE LOS MAPAS Nile, Colorado, Duel y 5 jugadores (el base lo comprueba el oráculo 8).
// Hueco que cerró: ningún oráculo comprobaba cuántos espacios de central/presa tiene cada cuenca de estos mapas ni cuáles tienen icono de borde rojo (3 créditos extra). Fuente: imágenes nativas de los mapas del mod (ver oracle17).
// Transcripción por cuenca: área, nº de espacios de presa (rojos), nº de espacios de central (rojos). En cada cuenca M/H/P hay 2 espacios de base: 1 con borde rojo (arriba) y 1 normal. Las cuencas B (fondo) no tienen bases.
// Uso: cd engine && node ../audit/oracle18.js
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/'; const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const viol = (id, m) => { V[id] = V[id] || { n: 0, ex: m }; V[id].n++; }; const hit = (id) => { cnt[id] = (cnt[id] || 0) + 1; };
// 'cuenca: centrales(rojas)'  — M: sin centrales
const P = (s) => Object.fromEntries(s.split(' ').map(t => { const [b, r] = t.split(':'); const m = r.match(/^(\d)\((\d)\)$/); return [b, { ph: +m[1], phRed: +m[2] }]; }));
const IMG = {
  nile: P('M1:0(0) M2:0(0) M3:0(0) M4:0(0) H1:2(1) H2:2(1) H3:2(1) P1:2(1) P2:3(1) P3:2(1) B1:3(1) B2:4(3)'),
  colorado: P('M1:0(0) M2:0(0) M3:0(0) M4:0(0) H1:2(1) H2:2(1) H3:2(1) P1:3(1) P2:3(2) P3:3(2) B1:3(2) B2:3(1) B3:3(2)'),
  duel: P('M1:0(0) M2:0(0) M3:0(0) H1:2(1) H2:2(1) H3:2(1) P1:2(1) P2:2(1) B1:2(1) B2:2(1)'),
  '5p': P('M1:0(0) M2:0(0) M3:0(0) M4:0(0) M5:0(0) H1:2(1) H2:2(1) H3:2(1) H4:2(1) P1:3(1) P2:2(1) P3:3(1) P4:2(1) B1:3(2) B2:3(1) B3:3(1)'),
};
const AREA = (b) => b[0];
// cabeceras: nº de losetas por mapa y cuenca a la que vierte cada una (imagen: 4 cabeceras arriba; en Duel la 4.ª vierte en la cuenca de colinas H3; en 5 jugadores hay 5)
const HS = { nile: { HS1: 'M1', HS2: 'M2', HS3: 'M3', HS4: 'M4' }, colorado: { HS1: 'M1', HS2: 'M2', HS3: 'M3', HS4: 'M4' }, duel: { HS1: 'M1', HS2: 'M2', HS3: 'M3', HS4: 'H3' }, '5p': { HS1: 'M1', HS2: 'M2', HS3: 'M3', HS4: 'M4', HS5: 'M5' } };
for (const [mp, I] of Object.entries(IMG)) {
  const m = B.DATA.maps[mp]; if (!m) { viol('MAPA existe', mp); continue; }
  const got = Object.keys(m.basins).sort().join(','), want = Object.keys(I).sort().join(','); if (got !== want) viol('CUENCAS conjunto', mp + ' imagen ' + want + ' motor ' + got); else hit('CUENCAS conjunto ' + mp);
  for (const [b, w] of Object.entries(I)) { const x = m.basins[b]; if (!x) continue;
    if (x.area !== AREA(b)) viol('AREA', mp + ' ' + b + ' ' + x.area); else hit('AREA ' + mp);
    const nb = x.bases.length, rb = x.bases.filter(s => s.red).length, exp = AREA(b) === 'B' ? [0, 0] : [2, 1];
    if (nb !== exp[0] || rb !== exp[1]) viol('PRESAS espacios', mp + ' ' + b + ' imagen ' + exp + ' motor ' + [nb, rb]); else hit('PRESAS espacios ' + mp);
    const np = x.ph.length, rp = x.ph.filter(s => s.red).length; if (np !== w.ph || rp !== w.phRed) viol('CENTRALES espacios', mp + ' ' + b + ' imagen ' + w.ph + '(' + w.phRed + ') motor ' + np + '(' + rp + ')'); else hit('CENTRALES espacios ' + mp); }
  // cabeceras
  const hs = m.headstreams; for (const k of new Set([...Object.keys(HS[mp]), ...Object.keys(hs)])) { if (hs[k] !== HS[mp][k]) viol('CABECERA destino', mp + ' ' + k + ' imagen ' + HS[mp][k] + ' motor ' + hs[k]); else hit('CABECERA ' + mp); }
  // totales de piezas del mapa (suma de la imagen) = piezas en una partida nueva
  const S = B.newGame({ np: mp === '5p' ? 5 : mp === 'duel' ? 2 : 3, seed: 5, exp: { nile: mp === 'nile', colorado: mp === 'colorado', duel: mp === 'duel' }, map: mp }); let g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 500) B.choose(S, 0);
  const totPh = Object.values(I).reduce((a, x) => a + x.ph, 0), totRed = Object.values(I).reduce((a, x) => a + x.phRed, 0);
  const phs = Object.values(S.map.phs); if (phs.length !== totPh || phs.filter(x => x.red).length !== totRed) viol('PARTIDA centrales totales', mp + ' imagen ' + totPh + '/' + totRed + ' partida ' + phs.length + '/' + phs.filter(x => x.red).length); else hit('PARTIDA centrales totales ' + mp);
  const nb = Object.values(I).filter((x, i) => AREA(Object.keys(I)[i]) !== 'B').length * 2; const ds = Object.values(S.map.dams); if (ds.length !== nb) viol('PARTIDA presas totales', mp + ' imagen ' + nb + ' partida ' + ds.length); else hit('PARTIDA presas totales ' + mp);
}
console.log(JSON.stringify({ comprobaciones: cnt, violaciones: V }, null, 1));
