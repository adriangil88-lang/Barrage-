// ORÁCULO 5: integridad del estado, determinismo, guardado/carga y efectos colaterales (marco).
// Método distinto de 1-4: no recalcula reglas de puntuación, sino que exige:
//  S1 el estado es JSON puro (sin NaN/undefined/Infinity/Set/Map/funciones); todos los contadores son enteros.
//  S2 guardar/cargar: clonar el estado en mitad de la partida (JSON) y seguir con las mismas decisiones da EXACTAMENTE el mismo estado.
//  S3 determinismo: la misma semilla y las mismas decisiones reproducen la partida entera idéntica (sin Math.random ni dependencias ocultas).
//  F1 marco: un paso de decisión de un jugador no cambia recursos/PV/maquinaria/ingenieros/rueda/contratos de otro jugador,
//     salvo los efectos que el reglamento da a terceros (conducto ajeno: 1 crédito + 1 PV por gota; flujo USA; ver lista).
//  F2 los PV no bajan fuera de la fase de puntuación (salvo malus reglamentarios listados).
//  F3 una decisión no cambia la ronda ni la fase salvo que cierre la fase de acciones.
//  F4 lo que se ha construido (dueño de presa/conducto/central, elevaciones) nunca desaparece ni cambia de dueño.
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const A = require(E + 'ai.js'), fs = require('fs'); const W = JSON.parse(fs.readFileSync(E + 'weights.json'));
const V = {}, cov = {}; let CTX = '';
const viol = (id, m) => { V[id] = V[id] || { n: 0, ex: [] }; V[id].n++; if (V[id].ex.length < 3) V[id].ex.push(m); }; const hit = (id) => { cov[id] = (cov[id] || 0) + 1; };
const J = (x) => JSON.stringify(x);
function scan(o, path, d) { if (d > 12) return; if (o === undefined) { viol('S1-undefined', CTX + ' ' + path); return; } if (typeof o === 'number') { if (!Number.isFinite(o)) viol('S1-NaN', CTX + ' ' + path + '=' + o); else if (!Number.isInteger(o) && !/rng|ai|w$|weight|score|prob/i.test(path)) viol('S1-fraccion', CTX + ' ' + path + '=' + o); return; } if (typeof o === 'function') { viol('S1-funcion', CTX + ' ' + path); return; } if (o && typeof o === 'object') { if (o instanceof Set || o instanceof Map) { viol('S1-SetMap', CTX + ' ' + path); return; } for (const k of Object.keys(o)) scan(o[k], path + '.' + k, d + 1); } }
const PL = (p) => ({ cr: p.credits, vp: p.vp, exc: p.exc, mix: p.mix, eng: p.eng, en: p.energy, w: J(p.wheel), t: p.techs.length, c: J(p.contracts), b: J(p.built), xm: p.xm || 0 });
function board(S) { return { dams: J(Object.values(S.map.dams).map(d => [d.owner, d.elev])), cond: J(Object.values(S.map.cond).map(c => c.owner)), phs: J(Object.values(S.map.phs).map(h => h.owner)) }; }
const OWN3 = new Set(['hsdrop', 'prodn', 'prodsel', 'ctr', 'fx', 'bloc', 'pump', 'x5pick']);
function frame(S, pre, pd, ch) { // pre: estado previo de jugadores, pd: decisión
  if (!pre.P || pre.P.length !== S.P.length) return;
  const same = S.round === pre.round && S.phase === pre.phase;
  if (!same || pre.phase !== 'actions') return; hit('FRAME');
  S.P.forEach((p, k) => { const a = pre.P[k], b = PL(p); if (k === pd.pl) return;
    for (const f of ['exc', 'mix', 'eng', 'w', 't', 'c', 'b', 'xm']) if (a[f] !== b[f]) viol('F1-' + f, CTX + ' R' + S.round + ' ' + pd.kind + ' de J' + pd.pl + ' cambia ' + f + ' de J' + k + ' (' + a[f] + '→' + b[f] + ')');
    for (const f of ['cr', 'vp', 'en']) if (a[f] !== b[f] && !OWN3.has(pd.kind) && pd.kind !== 'turn') viol('F1-' + f, CTX + ' R' + S.round + ' ' + pd.kind + ' de J' + pd.pl + ' cambia ' + f + ' de J' + k + ' (' + a[f] + '→' + b[f] + ')');
  });
  S.P.forEach((p, k) => { const a = pre.P[k], b = PL(p); if (b.vp < a.vp && !S.opts.exp.colorado && !S.opts.exp.nile && !S.opts.exp.lee && !S.opts.exp.geo && !S.opts.exp.far && !S.opts.exp.promo) viol('F2-pv-baja', CTX + ' R' + S.round + ' J' + k + ' ' + a.vp + '→' + b.vp + ' en ' + pd.kind); });
  const bd = board(S); const old = JSON.parse(pre.board);
  const pd0 = JSON.parse(old.dams), pd1 = JSON.parse(bd.dams); pd0.forEach((x, i) => { if (x[0] !== null && x[0] !== -1 && (pd1[i][0] !== x[0] || pd1[i][1] < x[1])) viol('F4-presa', CTX + ' presa ' + i + ' ' + J(x) + '→' + J(pd1[i])); });
  const c0 = JSON.parse(old.cond), c1 = JSON.parse(bd.cond); c0.forEach((x, i) => { if (x !== null && c1[i] !== x) viol('F4-conducto', CTX + ' ' + i); });
  const h0 = JSON.parse(old.phs), h1 = JSON.parse(bd.phs); h0.forEach((x, i) => { if (x !== null && h1[i] !== x) viol('F4-central', CTX + ' ' + i); });
}
const CFG = [[{}, 'base'], [{ lee: true }, 'base'], [{ far: true }, 'base'], [{ geo: true }, 'base'], [{}, 'nile'], [{ lee: true }, 'colorado'], [{ far: true }, '5p'], [{}, 'duel'], [{ lee: true, far: true, geo: true, promo: true }, 'base']];
const N = +process.argv[2] || 9, lvl = process.argv[3] || 'medium', off = +process.argv[4] || 0; let steps = 0; const t0 = Date.now();
const mkr = (seed) => { let rng = seed; return () => { rng = (rng * 1103515245 + 12345) & 0x7fffffff; return rng / 0x7fffffff; }; };
for (let g = 0; g < N; g++) {
  const c = CFG[g % CFG.length], np = c[1] === 'duel' ? 2 : c[1] === '5p' ? 5 : 2 + (g % 3); CTX = J(c[0]) + c[1] + ' np' + np + ' g' + g + '@' + off;
  const opts = { np, seed: 13000 + g + off, exp: c[0], map: c[1] };
  try {
    const S = B.newGame(opts), r = mkr(g * 7907 + off + 11); const choices = []; let gd = 0, forks = [];
    while (!S.over && S.pending && gd++ < 30000) {
      const pd = S.pending; const pre = S.P.length ? { P: S.P.map(PL), round: S.round, phase: S.phase, board: J(board(S)) } : {};
      if (gd % 150 === 1) { scan(S, 'S', 0); try { if (J(JSON.parse(J(S))) !== J(S)) viol('S1-roundtrip', CTX + ' paso ' + gd); } catch (e) { viol('S1-json', CTX + ' ' + e.message); } hit('S1'); }
      if (gd % 400 === 7) forks.push({ at: choices.length, snap: JSON.parse(J(S)) });
      const i = A.pick(S, W, lvl, r); choices.push(i);
      let cl = null; if (forks.length && forks[forks.length - 1].live === undefined) { forks[forks.length - 1].live = true; }
      B.choose(S, i); steps++;
      if (S.map && pre.P) frame(S, pre, pd, i);
      // avance de los clones guardados con las mismas decisiones
      for (const f of forks) if (f.live && f.snap.pending) { if (f.pos === undefined) f.pos = f.at; if (f.pos === choices.length - 1 || f.pos < choices.length) { /* se sincroniza abajo */ } }
    }
    // S2: guardar/cargar — reanuda desde cada clon con las decisiones restantes y compara el estado final
    const fin = J(S); for (const f of forks.slice(0, 4)) { const T = f.snap; let k = f.at; hit('S2'); try { while (!T.over && T.pending && k < choices.length) B.choose(T, choices[k++]); if (J(T) !== fin) viol('S2-carga', CTX + ' clon en decisión ' + f.at + ' diverge del original'); } catch (e) { viol('S2-exc', CTX + ' ' + e.message.slice(0, 80)); } }
    // S3: determinismo — reproducir desde cero
    const R = B.newGame(opts); let k = 0; hit('S3'); try { while (!R.over && R.pending && k < choices.length) B.choose(R, choices[k++]); if (J(R) !== fin) viol('S3-determinismo', CTX + ' la repetición diverge'); } catch (e) { viol('S3-exc', CTX + ' ' + e.message.slice(0, 80)); }
    if (!S.over) viol('SIN-FIN', CTX);
  } catch (e) { viol('EXC ' + e.message.slice(0, 70), CTX + ' ' + (e.stack || '').split('\n')[1]); }
}
console.log(J({ steps, secs: ((Date.now() - t0) / 1000) | 0, cobertura: cov, violaciones: V }));
