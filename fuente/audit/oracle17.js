// ORÁCULO 17 (independiente): TABLAS DE CONDUCTOS Y RÍOS DE LOS 5 MAPAS (base, Nile, Colorado, Duel, 5 jugadores).
// Hueco que cerró: ningún oráculo anterior comprobaba el valor de producción ni el destino de cada conducto (descubierto por mutación: cambiar un valor del mapa de Nile sobrevivía a los 16 oráculos).
// Fuente: imágenes nativas de los mapas del mod (2466×3499): base a6d20be1/map_base.png, Nile 2efd6437, Colorado eb1af2dd, Duel 338eb3e9, 5 jug. 255d7871 (ver urls/save.json: Tags Map/Nile/Colorado/DuelMap).
// Cada conducto se leyó con DOS canales independientes: el dígito de la etiqueta de salida y el color del tubo (rojo 5, naranja 4, amarillo 3, verde 2, gris 1); el destino se siguió con la vista hasta la caja de centrales de la cuenca de llegada.
// Uso: cd engine && node ../audit/oracle17.js
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/'; const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const viol = (id, m) => { V[id] = V[id] || { n: 0, ex: m }; V[id].n++; }; const hit = (id) => { cnt[id] = (cnt[id] || 0) + 1; };
const COLOR = { 5: 'rojo', 4: 'naranja', 3: 'amarillo', 2: 'verde', 1: 'gris' };
// "origenLado:destino=valor" de arriba abajo, L = puerto izquierdo, R = derecho
const parse = (s) => Object.fromEntries(s.split(' ').map(t => { const [id, r] = t.split(':'); const [to, v] = r.split('='); return [id, { to, v: +v }]; }));
const IMG = {
  base: { conduits: parse('M1L:P1=5 M1R:H1=4 M2L:H2=3 M2R:P3=5 M3L:H1=4 M3R:H2=3 M4L:H3=3 M4R:B2=5 H1L:P1=3 H1R:P3=4 H2L:P2=4 H2R:H3=2 H3L:P3=2 H3R:B2=3 P1L:B1=3 P1R:P2=2 P2L:B1=1 P2R:B2=3 P3L:B1=2 P3R:B2=1'),
          river: { M1: 'P1', M2: 'H1', M3: 'H2', M4: 'H3', H1: 'P2', H2: 'P3', H3: 'P3', P1: 'B1', P2: 'B1', P3: 'B2', B1: null, B2: null } },
  nile: { conduits: parse('M1L:P1=3 M1R:H2=4 M2L:H1=2 M2R:H3=3 M3L:P2=4 M3R:H2=3 M4L:H3=3 M4R:P3=5 H1L:B1=5 H1R:P1=4 H2L:H1=3 H2R:P3=2 H3L:P2=3 H3R:B2=4 P1L:B1=3 P1R:B2=2 P2L:P1=2 P2R:B2=1 P3L:B1=1 P3R:B2=3'),
          river: { M1: 'H1', M2: 'H2', M3: 'H3', M4: 'H3', H1: 'P1', H2: 'P2', H3: 'P3', P1: 'B1', P2: 'B1', P3: 'B2', B1: null, B2: null } },
  colorado: { conduits: parse('M1L:H1=2 M1R:H2=4 M2L:H1=3 M2R:H3=5 M3L:H1=4 M3R:H2=3 M4L:H3=3 M4R:P3=5 H1L:B1=5 H1R:P2=4 H2L:P1=3 H2R:P3=2 H3L:P2=3 H3R:B2=4 P1L:B1=3 P1R:B2=1 P2L:P1=2 P2R:B3=3 P3L:B2=2 P3R:B3=1'),
          river: { M1: 'H1', M2: 'H2', M3: 'H3', M4: 'H3', H1: 'P1', H2: 'P2', H3: 'P3', P1: 'B1', P2: 'B2', P3: 'B3', B1: null, B2: null, B3: null } },
  duel: { conduits: parse('M1L:P1=4 M1R:H2=2 M2L:H1=3 M2R:P2=5 M3L:H2=4 M3R:H3=3 H1L:B1=5 H1R:P1=1 H2L:H1=3 H2R:H3=4 H3L:P2=2 H3R:B2=4 P1L:B1=3 P1R:B2=1 P2L:P1=3 P2R:B2=2'),
          river: { M1: 'H1', M2: 'H2', M3: 'P2', H1: 'P1', H2: 'P1', H3: 'P2', P1: 'B1', P2: 'B2', B1: null, B2: null } },
  '5p': { conduits: parse('M1L:H1=3 M1R:P2=5 M2L:H2=3 M2R:P3=5 M3L:P1=4 M3R:H3=2 M4L:H3=3 M4R:H4=4 M5L:H2=5 M5R:B3=4 H1L:P1=3 H1R:P3=4 H2L:H1=2 H2R:B1=5 H3L:P1=3 H3R:H4=2 H4L:P3=3 H4R:P4=4 P1L:B1=3 P1R:P2=2 P2L:B1=1 P2R:B3=2 P3L:B2=3 P3R:P4=2 P4L:B2=3 P4R:B3=1'),
          river: { M1: 'H1', M2: 'H2', M3: 'H3', M4: 'P3', M5: 'H4', H1: 'P1', H2: 'P2', H3: 'P3', H4: 'P4', P1: 'B1', P2: 'B2', P3: 'B2', P4: 'B3', B1: null, B2: null, B3: null } },
};
const NCOND = { base: 20, nile: 20, colorado: 20, duel: 16, '5p': 26 };
for (const [mp, I] of Object.entries(IMG)) {
  const m = B.DATA.maps[mp]; if (!m) { viol('MAP existe', mp); continue; }
  // 1) tabla de conductos casilla a casilla
  const ids = new Set([...Object.keys(I.conduits), ...Object.keys(m.conduits)]);
  if (Object.keys(I.conduits).length !== NCOND[mp]) viol('COND nº transcrito', mp + ' ' + Object.keys(I.conduits).length);
  for (const id of ids) { const a = I.conduits[id], b = m.conduits[id];
    if (!a || !b) { viol('COND presencia', mp + ' ' + id + ' imagen ' + JSON.stringify(a) + ' motor ' + JSON.stringify(b)); continue; }
    if (b.v !== a.v) viol('COND valor', mp + ' ' + id + ': imagen ' + a.v + ' (' + COLOR[a.v] + ') motor ' + b.v); else hit('COND valor ' + mp);
    if (b.to !== a.to) viol('COND destino', mp + ' ' + id + ': imagen →' + a.to + ' motor →' + b.to); else hit('COND destino ' + mp);
    if (b.from !== id.slice(0, 2)) viol('COND origen', mp + ' ' + id + ' origen ' + b.from); else hit('COND origen ' + mp);
    if (a.to === id.slice(0, 2)) viol('COND no se conecta a sí misma', mp + ' ' + id); }
  // 2) ríos
  for (const k of new Set([...Object.keys(I.river), ...Object.keys(m.river)])) { if ((m.river[k] === undefined ? '∅' : m.river[k]) !== (I.river[k] === undefined ? '∅' : I.river[k])) viol('RIO', mp + ' ' + k + ': imagen →' + I.river[k] + ' motor →' + m.river[k]); else hit('RIO ' + mp); }
  // 3) coherencia de la imagen: cada cuenca con 2 espacios de conducto (L y R) tiene sus dos conductos, y el destino siempre está más abajo en el mapa (M→H/P/B, H→H/P/B, P→P/B)
  const rank = (c) => ({ M: 0, H: 1, P: 2, B: 3 }[c[0]]);
  for (const [id, c] of Object.entries(I.conduits)) { const from = id.slice(0, 2); if (rank(c.to) < rank(from)) viol('COND sube de nivel', mp + ' ' + id); else hit('COND baja ' + mp); }
  for (const [bn, b] of Object.entries(m.basins)) { if (b.area === 'B') continue; for (const L of ['L', 'R']) if (!I.conduits[bn + L]) viol('COND falta puerto', mp + ' ' + bn + L); else hit('COND puertos ' + mp); }
}
// 4) el motor USA la tabla en partida: la copia del mapa de una partida nueva y la producción real (energía por gota = valor del conducto de la imagen)
const EXPS = { base: {}, nile: { nile: true }, colorado: { colorado: true }, duel: { duel: true }, '5p': {} };
for (const [mp, I] of Object.entries(IMG)) {
  const S = B.newGame({ np: mp === '5p' ? 5 : mp === 'duel' ? 2 : 3, seed: 11, exp: EXPS[mp], map: mp }); let gg = 0; while (S.pending && S.pending.kind !== 'turn' && gg++ < 500) B.choose(S, 0);
  for (const [id, c] of Object.entries(I.conduits)) { const g = S.map.cond[id]; if (!g) { viol('USO falta conducto en partida', mp + ' ' + id); continue; }
    ck('USO valor en partida ' + mp, g.v, c.v); ck('USO destino en partida ' + mp, g.to, c.to);
    // producción real: central propia en la cuenca de llegada, presa propia con 1 gota en la de salida, conducto propio
    const p = S.P[0]; for (const d of Object.values(S.map.dams)) { d.water = 0; } for (const x of Object.values(S.map.phs)) x.owner = null; for (const x of Object.values(S.map.cond)) x.owner = null;
    const ph = Object.values(S.map.phs).find(x => x.basin === c.to), dam = Object.values(S.map.dams).find(x => x.basin === id.slice(0, 2)); if (!ph || !dam) { hit('USO sin hueco ' + mp); continue; }
    const od = dam.owner; dam.owner = p.i; dam.water = 1; ph.owner = p.i; g.owner = p.i;
    const cands = B.prodCandidates(S, p); const k = cands.find(x => x.cond === id);
    if (!k) viol('USO producción posible', mp + ' ' + id + ' no sale como candidato'); else ck('USO candidato usa el conducto ' + mp, k.dam, dam.id);
    if (k) { const e = B.prodEnergy(S, p, 5, g, 0, true); ck('USO energía = 5 gotas × valor ' + mp, e, 5 * c.v); }
    dam.owner = od; ph.owner = null; g.owner = null; dam.water = 0; }
}
function ck(id, got, want) { if (got !== want) viol(id, 'esperado ' + want + ' motor ' + got); else hit(id); }
console.log(JSON.stringify({ comprobaciones: cnt, violaciones: V }, null, 1));
