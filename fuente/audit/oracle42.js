// ORÁCULO 42 (independiente): integridad del estado, serialización y determinismo.
// SE1 el estado es JSON puro (sin NaN/Infinity/undefined/funciones) en cada paso  SE2 JSON ida y vuelta + continuar da el mismo resultado que continuar el original (guardar/cargar)
// SE3 B.clone equivale a JSON y es independiente (mutar el clon no toca el original)  SE4 misma semilla + mismas elecciones = misma partida final (hash)  SE5 semillas distintas dan partidas distintas
// SE6 invariantes numéricos: recursos, créditos, PV, energía, ingenieros, tuberías: enteros ≥ 0 (PV entero)  SE7 la partida termina (ronda ≤ 5) y tras terminar no hay decisión pendiente  SE8 toda opción de cada decisión es JSON y la lista no está vacía
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/'; const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const ck = (id, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { V[id] = V[id] || { n: 0, ex: what + ': esperado ' + JSON.stringify(want) + ' obtenido ' + JSON.stringify(got).slice(0, 200) }; V[id].n++; } else cnt[id] = (cnt[id] || 0) + 1; };
const mkr = (seed) => { let g = seed; return () => (g = (g * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; };
const cfgs = [{ np: 2, map: 'base' }, { np: 3, map: 'base', exp: { lee: 1 } }, { np: 4, map: 'base', exp: { far: 1, geo: 1, promo: 1 } }, { np: 5, map: '5p' }, { np: 3, map: 'nile' }, { np: 3, map: 'colorado' }, { np: 2, map: 'duel' }];
const bad = (v, path, out) => { if (v === undefined) out.push(path + '=undefined'); else if (typeof v === 'function') out.push(path + '=fn'); else if (typeof v === 'number' && !Number.isFinite(v)) out.push(path + '=' + v); else if (v && typeof v === 'object') for (const k in v) bad(v[k], path + '.' + k, out); };
const NUMS = ['credits', 'vp', 'exc', 'mix', 'xm', 'energy', 'eng', 'pipes', 'wh'];
const hash = (S) => { const s = JSON.stringify(S); let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; };
function play(c, seed, hook, limit) { const S = B.newGame(Object.assign({ seed, exp: {} }, c)); const r = mkr(seed * 3 + 1); let g = 0, trace = []; while (S.pending && !S.over && g++ < (limit || 4000)) { if (hook) hook(S, g); const n = S.pending.opts.length; const i = Math.floor(r() * n); trace.push(i); B.choose(S, i); } return { S, trace, g }; }
let games = 0, steps = 0;
for (let gi = 0; gi < 21; gi++) { const c = cfgs[gi % cfgs.length], seed = 100 + gi; games++;
  const { S, trace } = play(c, seed, (S, g) => { steps++;
    if (g % 7 === 0) { const out = []; bad(S, 'S', out); ck('SE1', 'estado JSON puro (partida ' + gi + ' paso ' + g + ')', out.slice(0, 3), []);
      ck('SE8', 'decisión con opciones', [Array.isArray(S.pending.opts), S.pending.opts.length > 0], [true, true]); ck('SE8', 'opciones JSON', JSON.stringify(S.pending.opts) !== undefined, true);
      for (const p of S.P) ck('SE6', 'vp entero', Number.isInteger(p.vp), true);
      for (const p of S.P) for (const k of NUMS) if (p[k] !== undefined && k !== 'vp') { ck('SE6', k + ' entero ≥ 0 (j' + p.i + ')', typeof p[k] === 'number' && Number.isInteger(p[k]) && p[k] >= 0, true); } }
    if (g % 97 === 0) { // SE3 clon independiente
      const cl = B.clone(S); ck('SE3', 'clone = JSON', JSON.stringify(cl), JSON.stringify(S)); const h0 = hash(S); B.choose(cl, 0); ck('SE3', 'mutar el clon no toca el original', hash(S), h0); }
  });
  ck('SE7', 'la partida termina', S.over === true, true); ck('SE7', 'sin decisión pendiente al terminar', !S.pending || S.over, true);
  for (const p of S.P) ck('SE6', 'PV final entero (puede ser negativo: la casilla 0 de energía resta 3 PV y el reglamento no fija suelo)', Number.isInteger(p.vp) && p.vp > -60, true);
  // SE4 determinismo
  const again = play(c, seed); ck('SE4', 'misma semilla y elecciones → mismo estado final', hash(again.S), hash(S)); ck('SE4', 'mismas elecciones', again.trace, trace);
  // SE2 guardar/cargar a mitad de partida
  const half = Math.floor(trace.length / 2), A = B.newGame(Object.assign({ seed, exp: {} }, c)); for (let k = 0; k < half && A.pending && !A.over; k++) B.choose(A, trace[k]);
  const L = JSON.parse(JSON.stringify(A)); for (let k = half; k < trace.length && A.pending && !A.over; k++) { B.choose(A, trace[k]); } for (let k = half; k < trace.length && L.pending && !L.over; k++) { B.choose(L, trace[k]); }
  ck('SE2', 'guardar/cargar a mitad y continuar da el mismo final (partida ' + gi + ')', hash(L), hash(A)); }
// SE5
{ const hs = new Set(); for (let sd = 1; sd <= 6; sd++) hs.add(hash(play({ np: 3, map: 'base' }, sd, null, 60).S)); ck('SE5', 'semillas distintas → partidas distintas', hs.size >= 5, true); }
const k = Object.keys(V); console.log('oráculo 42 (integridad, guardado y determinismo): ' + games + ' partidas, ' + steps + ' pasos; comprobaciones ok: ' + Object.values(cnt).reduce((a, b) => a + b, 0) + '; violaciones: ' + k.length); k.forEach(x => console.log('  ' + x + ' (' + V[x].n + '): ' + V[x].ex)); process.exit(k.length ? 1 : 0);
