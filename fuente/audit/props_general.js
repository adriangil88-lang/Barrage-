// Pruebas de propiedades generales tras CADA decisión de partidas aleatorias sobre todas las configuraciones; si una propiedad falla
// se reduce el caso al prefijo mínimo de decisiones (la partida es determinista dado seed+decisiones) y se imprime para reproducirlo.
// Uso: cd engine && node ../audit/props_general.js [partidas] [offset]
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const A = require(E + 'ai.js'), fs = require('fs'); const W = JSON.parse(fs.readFileSync(E + 'weights.json'));
const mkr = (seed) => { let r = seed; return () => { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; }; };
const N = +process.argv[2] || 60, off = +process.argv[3] || 0;
const MAPS = ['base', 'nile', 'colorado', 'duel', '5p'];
const LIM = { base: 5, elev: 5, cond: 5, ph: 4 };
function props(S) { // devuelve la primera propiedad violada o null
  for (let i = 0; i < S.np; i++) if (!S.P[i]) return null;
  for (const p of S.P) {
    if (![p.credits, p.exc, p.mix, p.eng, p.energy, p.vp].every(Number.isInteger)) return 'P1 contador no entero J' + p.i;
    if (p.exc < 0 || p.mix < 0 || p.eng < 0) return 'P2 recurso negativo J' + p.i + ' exc' + p.exc + ' mix' + p.mix + ' eng' + p.eng;
    if (p.credits < 0 && S.phase !== 'scoring' && S.phase !== 'income') return 'P3 créditos negativos J' + p.i + ' ' + p.credits;
    if (p.energy < 0) return 'P4 energía negativa';
  }
  for (const d of Object.values(S.map.dams)) {
    if (d.water < 0 || d.water > B.damCap(S, d) + 0) return 'P5 presa ' + d.id + ' agua ' + d.water + ' > capacidad ' + B.damCap(S, d);
    if (d.owner === null && (d.water !== 0 || d.elev !== 0)) return 'P6 presa sin dueño con agua/elevación ' + d.id;
    if (d.owner !== null && d.owner >= S.np) return 'P7 dueño inválido ' + d.id;
  }
  for (const p of S.P) {
    const c = { base: 0, elev: 0, cond: 0, ph: 0 };
    for (const d of Object.values(S.map.dams)) if (d.owner === p.i) { c.base++; c.elev += d.elev; }
    for (const q of Object.values(S.map.cond)) if (q.owner === p.i) c.cond++;
    for (const h of Object.values(S.map.phs)) if (h.owner === p.i) c.ph++;
    for (const k of Object.keys(c)) if (c[k] > LIM[k] + (S.opts.exp.lee || S.opts.exp.geo || S.opts.exp.promo || p.co === 'Brazil' ? 2 : 0)) return 'P8 ' + k + ' ' + c[k] + ' > límite J' + p.i;
  }
  if (S.pending && S.pending.opts.length === 0) return 'P9 decisión sin opciones (' + S.pending.kind + ')';
  if (S.round < 0 || S.round > 5) return 'P10 ronda '+ ' (el juego dura 5 rondas) ' + S.round;
  if (S.over && S.round !== 5) return 'P11 la partida acaba en la ronda ' + S.round + ' (debe ser la 5)';
  return null;
}
function play(cfg, picks, stopAt) { // reproduce con la lista de decisiones; devuelve {S, fallo, n}
  const S = B.newGame(cfg); let n = 0;
  while (S.pending && !S.over && n < picks.length && n < stopAt) { const pd = S.pending; B.choose(S, picks[n] % pd.opts.length); n++; const f = props(S); if (f) return { S, fallo: f, n }; }
  return { S, fallo: null, n };
}
let bad = 0, steps = 0;
for (let g = 0; g < N; g++) {
  const rr = mkr(31 + g + off); const map = MAPS[Math.floor(rr() * MAPS.length)]; const np = map === 'duel' ? 2 : map === '5p' ? 5 : 2 + Math.floor(rr() * 3);
  const cfg = { np, seed: 4000 + g + off, exp: { lee: rr() < .5, far: rr() < .5, geo: rr() < .5, promo: rr() < .5 }, map };
  const S = B.newGame(cfg); const picks = []; let n = 0, fallo = null; const pr = rr() * .8;
  while (S.pending && !S.over && n++ < 3000 && !fallo) {
    const pd = S.pending; let i; if (rr() < pr) i = Math.floor(rr() * pd.opts.length); else { try { i = A.pick(S, W, 'easy', rr); } catch (e) { i = 0; } }
    if (!(i >= 0 && i < pd.opts.length)) i = 0; picks.push(i);
    try { B.choose(S, i); } catch (e) { fallo = 'EXC ' + e.message; break; } fallo = props(S); steps++;
  }
  if (fallo) { bad++; let lo = 1, hi = picks.length; // reducción: prefijo mínimo que reproduce
    while (lo < hi) { const mid = (lo + hi) >> 1; let r; try { r = play(cfg, picks, mid); } catch (e) { r = { fallo: 'EXC' }; } if (r.fallo) hi = mid; else lo = mid + 1; }
    console.log('FALLA g' + g, JSON.stringify(cfg), '→', fallo, '| reproducible con las primeras', hi, 'decisiones:', JSON.stringify(picks.slice(Math.max(0, hi - 6), hi))); }
}
console.log(JSON.stringify({ partidas: N, pasos: steps, fallos: bad })); if (bad) process.exit(1);
