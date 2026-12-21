// ORÁCULO 13 (independiente): invariantes estructurales, determinismo, serialización y cierre de TODAS las opciones ofrecidas,
// con juego aleatorio (no IA) en todos los mapas, expansiones y número de jugadores. No usa fórmulas del motor: solo leyes de conservación y de reglamento.
// Uso: cd engine && node ../audit/oracle13.js N [semilla]
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const A = require(E + 'ai.js'), fs = require('fs'); const W = JSON.parse(fs.readFileSync(E + 'weights.json'));
const N = +process.argv[2] || 30, OFF = +process.argv[3] || 0;
const V = {}, cnt = {}; let CTX = ''; const viol = (id, m) => { V[id] = V[id] || { n: 0, ex: m + ' @' + CTX }; V[id].n++; }; const hit = (k) => { cnt[k] = (cnt[k] || 0) + 1; };
const mkr = (seed) => { let r = seed; return () => { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; }; };
const J = (x) => JSON.stringify(x);
const CFG = [[{}, 'base'], [{ lee: true }, 'base'], [{ far: true }, 'base'], [{ lee: true, far: true, geo: true, promo: true }, 'base'], [{ geo: true }, 'base'], [{}, 'nile'], [{ lee: true }, 'nile'], [{ lee: true, geo: true }, 'colorado'], [{ far: true, geo: true }, 'duel'], [{ lee: true, far: true }, '5p'], [{ promo: true }, 'base'], [{ lee: true, far: true, geo: true, promo: true }, 'nile'], [{ lee: true, far: true, geo: true, promo: true }, 'colorado'], [{ lee: true, far: true, geo: true, promo: true }, '5p'], [{ lee: true, geo: true }, 'duel']];
const LIM = { base: 5, elev: 5, cond: 5, ph: 4 };
// ---- invariantes de estado (leyes de conservación y de reglamento) ----
function inv(S, tag) {
  const np = S.P.length; const dams = Object.values(S.map.dams), conds = Object.values(S.map.cond), phs = Object.values(S.map.phs);
  const bad = (id, m) => viol('INV ' + id, m + ' [' + tag + ']');
  for (const p of S.P) {
    for (const k of ['credits', 'exc', 'mix', 'eng', 'vp']) { if (!Number.isInteger(p[k])) bad('entero', p.co + '.' + k + '=' + p[k]); }
    for (const k of ['credits', 'exc', 'mix', 'eng']) if (p[k] < 0) bad('negativo', p.co + '.' + k + '=' + p[k]);
    if (p.eng > 12) bad('ingenieros>12', p.co + ' ' + p.eng);
    const own = { dam: dams.filter(d => d.owner === p.i), cond: conds.filter(c => c.owner === p.i), ph: phs.filter(h => h.owner === p.i) };
    const nBase = own.dam.filter(d => !d.jonly).length, nElev = own.dam.reduce((a, d) => a + d.elev, 0) + own.dam.filter(d => d.jonly).length;
    if (p.built.cond !== own.cond.length) bad('conductos', p.co + ' built ' + p.built.cond + ' mapa ' + own.cond.length);
    if (p.built.ph !== own.ph.length) bad('centrales', p.co + ' built ' + p.built.ph + ' mapa ' + own.ph.length);
    if (p.built.base + p.built.elev !== nBase + nElev) bad('presas', p.co + ' built base+elev ' + (p.built.base + p.built.elev) + ' mapa ' + (nBase + nElev) + J(own.dam.map(d => [d.id, d.elev, d.jonly, d.bridge])));
    for (const s of ['base', 'elev', 'cond', 'ph']) if (p.built[s] > LIM[s]) bad('límite', p.co + ' ' + s + ' ' + p.built[s]);
    const byB = {}; for (const d of own.dam) { byB[d.basin] = (byB[d.basin] || 0) + 1; if (byB[d.basin] > 1 && !d.bridge) bad('dos presas propias en una cuenca', p.co + ' ' + d.basin); }
    const e = B.energyPos(p); if (!(e >= 0 && e <= 99)) bad('energía fuera de pista', p.co + ' ' + e);
  }
  for (const d of dams) {
    if (!(d.owner === null || d.owner === -1 || (d.owner >= 0 && d.owner < np))) bad('dueño presa', d.id + ' ' + d.owner);
    if (d.elev < 0 || d.elev > 2) bad('elevaciones', d.id + ' ' + d.elev); if (d.owner === null && (d.elev || d.water)) bad('presa vacía con piezas/agua', d.id);
    const cap = B.damCap(S, d); if (d.owner !== null && (d.water < 0 || d.water > cap)) bad('agua > capacidad', d.id + ' ' + d.water + '/' + cap);
  }
  for (const c of conds) if (!(c.owner === null || c.owner === -1 || (c.owner >= 0 && c.owner < np))) bad('dueño conducto', c.id + ' ' + c.owner);
  for (const h of phs) if (!(h.owner === null || (h.owner >= 0 && h.owner < np))) bad('dueño central', h.id + ' ' + h.owner);
  if (Object.values(S.map.hs).some(v => !(v >= 0))) bad('cabecera', J(S.map.hs));
  if (J(S.order.slice().sort()) !== J(S.P.map(p => p.i).sort())) bad('orden de turno no es permutación', J(S.order));
  if (S.round < 0 || S.round > 5) bad('ronda', S.round);
}
// ---- una partida ----
function play(cfgIx, g) {
  const c = CFG[cfgIx % CFG.length]; const np = c[1] === 'duel' ? 2 : c[1] === '5p' ? 5 : 2 + (g % 3); CTX = J(c[0]) + c[1] + ' np' + np + ' g' + g; const seed = 7000 + g + OFF; const r = mkr(seed * 31 + 5);
  const mode = g % 4; // 0,1,2: aleatorio · 3: IA (3 niveles)
  const S = B.newGame({ np, seed, exp: c[0], map: c[1] }); const choices = []; let steps = 0, sampled = 0; inv(S, 'inicio');
  const lvl = ['easy', 'medium'][(g >> 2) % 2];
  while (!S.over && steps < 25000) {
    const pd = S.pending; if (!pd) { viol('DEAD pending nulo sin terminar', ''); return; } if (!pd.opts || !pd.opts.length) { viol('DEAD sin opciones', pd.kind); return; }
    // (I13) textos de opciones y popups: nunca vacíos ni con undefined/NaN/[object
    for (const o of pd.opts) { const t = o.txt; if (typeof t !== 'string' || !t.trim() || /undefined|NaN|\[object|null/.test(t)) viol('TXT opción sin texto válido', pd.kind + ' ' + J(o).slice(0, 120)); else hit('texto de opción válido'); }
    if (pd.kind === 'info' || pd.info) { const m = pd.msg || pd.text || ''; if (/undefined|NaN|\[object/.test(m)) viol('TXT popup informativo inválido', m.slice(0, 100)); }
    // elección: aleatoria con preferencia por no pasar en el turno (para recorrer más estados), o IA
    let i; if (mode === 3) i = A.pick(S, W, lvl, r); else { const opts = pd.opts; const np2 = opts.map((o, k) => k).filter(k => !(pd.kind === 'turn' && opts[k].a === 'pass')); i = (np2.length && r() < 0.99) ? np2[Math.floor(r() * np2.length)] : Math.floor(r() * opts.length); }
    // (I12) cierre de TODAS las opciones en una muestra de estados: cada una se ejecuta sobre un clon sin lanzar excepción y deja el estado válido
    if (steps % 23 === 7 && pd.opts.length <= 40) { sampled++; for (let k = 0; k < pd.opts.length; k++) { const T = JSON.parse(J(S)); try { B.choose(T, k); inv(T, 'opción ' + k + ' (' + (pd.opts[k].txt || pd.opts[k].a || pd.kind) + ')'); if (!T.over && (!T.pending || !T.pending.opts || !T.pending.opts.length)) viol('DEAD tras opción', pd.kind + '/' + (pd.opts[k].txt || '')); hit('opción ejecutada'); } catch (e) { viol('EXC opción ' + e.message.slice(0, 60), pd.kind + ' ' + (pd.opts[k].txt || pd.opts[k].a || '').slice(0, 60)); } } }
    // (I11) serialización: un clon JSON y el original evolucionan igual
    let T = null; if (steps % 97 === 13) T = JSON.parse(J(S));
    choices.push(i); if (process.env.TR && steps % 500 === 0) console.error('step', steps, S.round, S.phase, pd.kind, S.P.map(p=>p.vp).join()); try { B.choose(S, i); } catch (e) { viol('EXC ' + e.message.slice(0, 80), (e.stack.split('\n')[1] || '').trim().slice(-70)); return; } steps++;
    if (T) { try { B.choose(T, i); if (J(T) !== J(S)) viol('SERIALIZACIÓN: el clon JSON diverge', ''); else hit('clon JSON idéntico'); } catch (e) { viol('EXC clon ' + e.message.slice(0, 60), ''); } }
    if (steps % 5 === 0) inv(S, 'paso ' + steps);
  }
  inv(S, 'final'); if (!S.over) { viol('TERM partida sin terminar en 25000 pasos', mode === 3 ? 'IA' : 'aleatoria'); return; } hit('pasos jugados: ' + Math.min(9, Math.floor(steps / 200)) + '00+'); hit('partida terminada (' + (mode === 3 ? 'IA' : 'aleatoria') + ')');
  if (!S.P.every(p => Number.isFinite(p.vp))) viol('FIN vp no finito', J(S.P.map(p => p.vp)));
  // (I10) determinismo: repetir las mismas elecciones desde la misma semilla da el mismo estado final
  if (g % 3 === 0) { const R = B.newGame({ np, seed, exp: c[0], map: c[1] }); try { for (const k of choices) B.choose(R, k); ck('DET', 'mismo estado final al repetir las elecciones', J(R) === J(S), true); } catch (e) { viol('EXC replay ' + e.message.slice(0, 60), ''); } }
  hit('muestras de cierre de opciones: ' + (sampled ? 'sí' : 'no'));
}
const ck = (id, what, got, want) => { if (got !== want) viol(id, what + ': esperado ' + want + ' motor ' + got); else hit(id + ' ' + what); };
const t0 = Date.now(); for (let g = +process.env.G0 || 0; g < N; g++) { try { play(g, g); } catch (e) { viol('EXC global ' + e.message.slice(0, 80), (e.stack.split('\n')[1] || '').trim().slice(-70)); } }
console.log(JSON.stringify({ secs: ((Date.now() - t0) / 1000) | 0, comprobaciones: cnt, violaciones: V }, null, 1));
