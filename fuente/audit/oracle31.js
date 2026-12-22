// ORÁCULO 31 (independiente): partidas completas sobre TODAS las configuraciones (2–5 jugadores, 5 mapas, 4 expansiones al azar, compañías y oficiales forzados al azar,
// incluidos Japón/Brasil/Países Bajos y todos los oficiales con Sekibo) con decisiones sesgadas hacia las acciones especiales (copias, Arquitecto, Margot, Obras externas, Edificios privados,
// producciones, contratos, Negociación, Gennaro, Octavius…). Tras cada decisión: contadores enteros y no negativos, capacidad de presas, límites de piezas, propietarios válidos,
// ninguna decisión sin opciones, ningún texto «undefined» en opciones; al final: fin en la ronda 5, determinismo (semilla+decisiones), clon idéntico y serialización JSON ida y vuelta.
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const ck = (id, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { V[id] = V[id] || { n: 0, ex: what + ': esperado ' + JSON.stringify(want) + ' motor ' + JSON.stringify(got) }; V[id].n++; } else cnt[id] = (cnt[id] || 0) + 1; };
const mkr = (seed) => { let r = seed; return () => { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; }; };
const AI = require(E + 'ai.js'), W = JSON.parse(require('fs').readFileSync(E + 'weights.json'));
const MAPS = ['base', 'nile', 'colorado', 'duel', '5p'], LIM = { base: 5, elev: 5, cond: 5, ph: 4 };
const OFFS = ['adler', 'delmonte', 'fiesler', 'mcdowell', 'jordan', 'krylov', 'sekibo'];
const snap = (S) => JSON.stringify([S.round, S.P.map(p => [p.co, p.credits, p.exc, p.mix, p.xm, p.eng, p.vp, p.energy, p.off, p.copied, p.built, p.contracts.length]), Object.values(S.map.dams).map(d => [d.owner, d.elev, d.water])]);
const NG = +process.argv[2] || 100, OFF = +process.argv[3] || 0; let games = 0; const used = {};
for (let gi = 0; gi < NG; gi++) {
  const seed = 9000 + gi + OFF, r = mkr(seed * 13 + 5), pick = (a) => a[Math.floor(r() * a.length)];
  const map = pick(MAPS), np = map === 'duel' ? 2 : map === '5p' ? 5 : 2 + Math.floor(r() * 3);
  const exp = { lee: r() < .6, far: r() < .6, geo: r() < .5, promo: r() < .5 }; const cfg = { np, seed, exp, map };
  let S; try { S = B.newGame(cfg); } catch (e) { ck('SK1', 'newGame ' + e.message, 1, 0); continue; }
  const picks = []; let steps = 0, last = null;
  const choose = (S, i) => { picks.push(i); B.choose(S, i); };
  try { while (S.pending && S.pending.kind === 'draft') choose(S, Math.floor(r() * S.pending.opts.length)); } catch (e) { ck('SK1', 'draft: ' + e.message.slice(0, 60), 1, 0); continue; }
  if (!S.pending) continue;
  // oficiales al azar entre los disponibles según expansiones; el jugador 0 siempre Sekibo en la mitad de las partidas
  const pool = OFFS.slice(); if (exp.lee) pool.push('leslie', 'margot', 'luciani', 'tommaso'); if (exp.geo) pool.push('alberti'); if (exp.promo) pool.push('amir', 'franz', 'gennaro', 'octavius', 'wufang', 'audia');
  const forced = S.P.map((p, i) => (i === 0 && gi % 2 === 0) ? 'sekibo' : pick(pool)); S.P.forEach((p, i) => { p.off = forced[i]; if (forced[i] === 'leslie' && !p.techs.some(t => t.id === 'leslie')) p.techs.push({ id: 'leslie', type: 'L', adv: false }); });
  picks.push({ forced }); if (S.pending.kind === 'turn') { S.pending = null; S.q.push({ t: 'turn' }); B.run(S); picks.push({ redo: true }); }
  games++; let ok = true; const bias = r() * .6, aiMode = (gi % 5 === 4) ? pick(['easy', 'medium']) : null;
  try {
    while (S.pending && !S.over && steps++ < 6000) {
      const pd = S.pending, o = pd.opts; if (!o.length) { ck('SK1', 'decisión sin opciones ' + pd.kind, 0, 1); break; }
      if (o.some(x => /undefined|NaN/.test(x.txt || ''))) ck('SK6', 'texto de opción con undefined/NaN en ' + pd.kind + ': ' + o.find(x => /undefined|NaN/.test(x.txt || '')).txt, 0, 1);
      let i = Math.floor(r() * o.length);
      if (aiMode) { let ai = 0; try { ai = AI.pick(S, W, aiMode, r); } catch (e) { ck('SK8', 'IA ' + aiMode + ' lanza ' + e.message.slice(0, 80), 1, 0); } if (!(ai >= 0 && ai < o.length)) { ck('SK8', 'IA devuelve índice inválido ' + ai, 0, 1); ai = 0; } used['ai:' + pd.kind] = (used['ai:' + pd.kind] || 0) + 1; last = JSON.stringify({ kind: pd.kind, ch: o[ai].txt, ai: aiMode }); choose(S, ai); continue; }
      const pref = (f) => { const k = o.map((x, ix) => f(x) ? ix : -1).filter(x => x >= 0); return k.length ? k[Math.floor(r() * k.length)] : -1; };
      let j = -1;
      if (pd.kind === 'turn' && r() < bias + .2) { const q = r(); j = q < .15 ? pref(x => x.a === 'sek') : q < .3 ? pref(x => x.arch) : q < .42 ? pref(x => x.a === 'margot' || x.a === 'pb') : q < .54 ? pref(x => x.a === 'ew') : q < .72 ? pref(x => x.a === 'mg' && /^T/.test(x.row)) : q < .82 ? pref(x => x.gen) : pref(x => x.a === 'build'); }
      else if (pd.kind === 'ctr') j = pref(x => (x.id || x.disp) && !x.skip); else if (pd.kind === 'prodn') j = r() < .6 ? o.length - 1 : -1;
      if (j >= 0) i = j; const ch = o[i]; const key = pd.kind + ':' + (ch.a || ''); used[key] = (used[key] || 0) + 1;
      last = JSON.stringify({ kind: pd.kind, ch: ch.txt });
      choose(S, i);
      for (const p of S.P) { if (!p) continue;
        if (![p.credits, p.exc, p.mix, p.eng, p.energy, p.vp].every(Number.isInteger)) ck('SK2', 'contador no entero J' + p.i + ' ' + last, 0, 1);
        else if (p.exc < 0 || p.mix < 0 || p.eng < 0 || p.energy < 0 || (p.xm || 0) < 0) ck('SK2', 'recurso negativo J' + p.i + ' ' + JSON.stringify([p.exc, p.mix, p.xm, p.eng, p.energy]) + ' tras ' + last, 0, 1); else cnt.SK2 = (cnt.SK2 || 0) + 1;
        if (S.phase === 'actions' && p.credits < 0) ck('SK2', 'créditos negativos J' + p.i + ' tras ' + last, p.credits, '>=0'); }
      for (const d of Object.values(S.map.dams)) { const cap = B.damCap(S, d), ext = d.owner !== null && d.owner >= 0 && d.water === 4 && cap === 3; if (d.water < 0 || (d.water > cap && !ext)) ck('SK3', 'presa ' + d.id + ' agua ' + d.water + ' cap ' + cap + ' tras ' + last, 0, 1); else cnt.SK3 = (cnt.SK3 || 0) + 1; if (d.owner === null && (d.water || d.elev)) ck('SK3', 'presa sin dueño con agua/elevación', 0, 1); if (d.owner !== null && d.owner >= S.np) ck('SK3', 'dueño inválido', 0, 1); }
      for (const p of S.P) { if (!p) continue; const c = { base: 0, elev: 0, cond: 0, ph: 0 }; for (const d of Object.values(S.map.dams)) if (d.owner === p.i) { c.base++; c.elev += d.elev; } for (const q of Object.values(S.map.cond)) if (q.owner === p.i) c.cond++; for (const h of Object.values(S.map.phs)) if (h.owner === p.i) c.ph++;
        for (const k of Object.keys(c)) if (c[k] > LIM[k] + 2) ck('SK7', k + ' ' + c[k] + ' > límite tras ' + last, 0, 1); }
    }
  } catch (e) { ck('SK1', 'excepción: ' + e.message.slice(0, 90) + ' | ' + JSON.stringify(cfg) + ' ' + JSON.stringify(forced) + ' tras ' + last, 1, 0); ok = false; if (process.env.DBG) console.log(e.stack.split('\n').slice(0, 4).join(' / ')); }
  if (!ok) continue;
  ck('SK1', 'la partida termina (' + JSON.stringify(cfg) + ')', !!S.over, true); if (S.over) ck('SK1', 'termina en la ronda 5', S.round, 5);
  const S2 = B.newGame(cfg);
  for (const pk of picks) { if (typeof pk === 'object' && pk.redo) { if (S2.pending && S2.pending.kind === 'turn') { S2.pending = null; S2.q.push({ t: 'turn' }); B.run(S2); } continue; } if (typeof pk === 'object') { S2.P.forEach((p, i) => { p.off = pk.forced[i]; if (p.off === 'leslie' && !p.techs.some(t => t.id === 'leslie')) p.techs.push({ id: 'leslie', type: 'L', adv: false }); }); continue; } if (!S2.pending) break; B.choose(S2, pk); }
  ck('SK4', 'reproducción determinista (semilla ' + seed + ')', snap(S2), snap(S));
  ck('SK5', 'serialización JSON ida y vuelta', snap(JSON.parse(JSON.stringify(S))), snap(S));
}
const k = Object.keys(V); console.log('oráculo 31 (partidas completas, todas las configuraciones): ' + games + ' partidas; comprobaciones ok: ' + Object.values(cnt).reduce((a, b) => a + b, 0) + '; violaciones: ' + k.length); k.forEach(x => console.log('  ' + x + ' (' + V[x].n + '): ' + V[x].ex)); if (process.env.USED) console.log(JSON.stringify(used)); process.exit(k.length ? 1 : 0);
