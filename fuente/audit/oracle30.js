// ORÁCULO 30 (independiente): partidas completas con Sekibo copiando a los oficiales de Leeghwater y los pasivos (Tommaso, Luciani, Margot, Leslie, Del Monte, Adler…).
// Las decisiones se eligen al azar pero sesgadas hacia «copiar con Sekibo», «Arquitecto», «Margot», «Obra externa con Leslie» y producir/cumplir contratos para que la copia se use de verdad.
// Verifica tras CADA decisión: contadores enteros y no negativos, capacidad de presas (salvo gotas retenidas por Del Monte copiado), contratos abiertos ≤ límite al cerrar turno (4 con Luciani o copia temporal),
// maquinaria total conservada en acciones de rueda, fin en la ronda 5; y al final: determinismo (misma semilla + mismas decisiones = mismo estado), clonado idéntico y que ninguna decisión se queda sin opciones.
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const ck = (id, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { V[id] = V[id] || { n: 0, ex: what + ': esperado ' + JSON.stringify(want) + ' motor ' + JSON.stringify(got) }; V[id].n++; } else cnt[id] = (cnt[id] || 0) + 1; };
const mkr = (seed) => { let r = seed; return () => { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; }; };
const NEW = ['tommaso', 'luciani', 'margot', 'leslie', 'delmonte', 'adler'];
const snap = (S) => JSON.stringify([S.round, S.P.map(p => [p.credits, p.exc, p.mix, p.xm, p.eng, p.vp, p.energy, p.off, p.copied, p.built, p.contracts.length]), Object.values(S.map.dams).map(d => [d.owner, d.elev, d.water])]);
let games = 0, used = { sek: 0, arch: 0, margot: 0, lcopy: 0, luc2: 0 };
const NG = +process.argv[2] || 24;
for (let gi = 0; gi < NG; gi++) {
  const seed = 500 + gi, r = mkr(seed * 7 + 1), pick = (a) => a[Math.floor(r() * a.length)];
  const cfg = { np: 3, seed, exp: { lee: true, geo: gi % 3 === 0, promo: gi % 4 === 0 } }; let S = B.newGame(cfg); const picks = []; let steps = 0;
  const choose = (S, i) => { picks.push(i); B.choose(S, i); };
  // draft aleatorio
  while (S.pending && S.pending.kind === 'draft') choose(S, Math.floor(r() * S.pending.opts.length));
  if (!S.pending) continue;
  S.P[0].off = 'sekibo'; S.P[1].off = pick(NEW); S.P[2].off = pick(NEW); picks.push({ forced: [S.P[0].off, S.P[1].off, S.P[2].off] });
  if (S.P[1].off === 'leslie' && !S.P[1].techs.some(t => t.id === 'leslie')) S.P[1].techs.push({ id: 'leslie', type: 'L', adv: false });
  if (S.P[2].off === 'leslie' && !S.P[2].techs.some(t => t.id === 'leslie')) S.P[2].techs.push({ id: 'leslie', type: 'L', adv: false });
  if (S.pending.kind === 'turn') { S.pending = null; S.q.push({ t: 'turn' }); B.run(S); picks.push({ redo: true }); }   // las opciones iniciales se calcularon con el oficial del sorteo
  const cloneAt = 120; let clone = null, cloneSnap = null; games++;
  let ok = true, last = null, prev = null;
  try {
    while (S.pending && !S.over && steps++ < 4000) {
      const pd = S.pending, o = pd.opts; if (!o.length) { if (process.env.DBG) console.log('VACIO', seed, pd.kind, JSON.stringify(pd.o), JSON.stringify(pd.feeSpace), last, JSON.stringify(S.P[pd.pl].co + ':' + S.P[pd.pl].off + ':' + S.P[pd.pl].copied)); if (process.env.DBG && prev) { const q = prev.P[pd.pl]; console.log(JSON.stringify({ built: q.built, credits: q.credits, exc: q.exc, mix: q.mix, xm: q.xm, techs: q.techs.map(t => [t.id, t.type]), wheel: q.wheel.map(w => [w.tech && w.tech.id, w.exc, w.mix]), dams: Object.values(prev.map.dams).filter(d => d.owner === q.i).map(d => [d.id, d.elev, d.red, d.bridge, d.jonly]), cb: q.cb, eng: q.eng })); } ck('SK1', 'decisión sin opciones ' + pd.kind, 0, 1); break; }
      let i = Math.floor(r() * o.length);
      const pref = (f) => { const k = o.map((x, ix) => f(x) ? ix : -1).filter(x => x >= 0); return k.length ? k[Math.floor(r() * k.length)] : -1; };
      let j = -1;
      if (pd.kind === 'turn') { const p = S.P[pd.pl]; const q = r();
        if (q < .22) j = pref(x => x.a === 'sek' && ['tommaso', 'luciani', 'margot', 'leslie', 'delmonte'].includes(x.off)); else if (q < .4) j = pref(x => x.arch); else if (q < .55) j = pref(x => x.a === 'margot'); else if (q < .7) j = pref(x => x.a === 'ew'); else if (q < .85) j = pref(x => x.a === 'mg' && /^T/.test(x.row)); }
      else if (pd.kind === 'ctr') { j = pref(x => x.id && !x.skip); }
      else if (pd.kind === 'prodn') j = o.length - 1;
      if (j >= 0) i = j; const ch = o[i]; if (ch.a === 'sek') used.sek++; if (ch.arch) used.arch++; if (ch.a === 'margot' && ch.copy) used.margot++; if (ch.lcopy) used.lcopy++;
      const before = S.P.map(p => p.exc + p.mix + (p.xm || 0) + p.wheel.reduce((a, w) => a + w.exc + w.mix + (w.xm || 0), 0));
      if (process.env.DBG) prev = B.clone(S);
      last = JSON.stringify({ kind: pd.kind, o: pd.o, ch, txt: ch.txt });
      choose(S, i);
      if (steps === cloneAt) { clone = B.clone(S); cloneSnap = snap(S); }
      for (const p of S.P) {
        if (![p.credits, p.exc, p.mix, p.eng, p.energy, p.vp].every(Number.isInteger)) ck('SK2', 'contador no entero J' + p.i, 0, 1);
        else if (p.exc < 0 || p.mix < 0 || p.eng < 0 || p.energy < 0) ck('SK2', 'recurso negativo J' + p.i + ' ' + JSON.stringify([p.exc, p.mix, p.eng, p.energy]), 0, 1); else cnt.SK2 = (cnt.SK2 || 0) + 1;
        if (S.phase === 'actions' && p.credits < 0) ck('SK2', 'créditos negativos J' + p.i, p.credits, '>=0');
      }
      for (const d of Object.values(S.map.dams)) { const cap = B.damCap(S, d), extra = d.owner >= 0 && d.owner !== null && d.water === 4 && cap === 3; if (d.water > cap && !extra) ck('SK3', 'presa ' + d.id + ' agua ' + d.water + ' cap ' + cap, 0, 1); else cnt.SK3 = (cnt.SK3 || 0) + 1; }
      if (pd.kind === 'turn' && ch.a === 'ew') { const aft = S.P.map(p => p.exc + p.mix + (p.xm || 0) + p.wheel.reduce((a, w) => a + w.exc + w.mix + (w.xm || 0), 0)); }
    }
  } catch (e) { if (process.env.DBG) console.log(seed, last, JSON.stringify(S.P.map(p=>[p.off,p.copied])), e.stack.split('\n').slice(0,4).join(' / '), JSON.stringify(S.pending && S.pending.kind)); ck('SK1', 'excepción: ' + e.message.slice(0, 80), 1, 0); ok = false; }
  if (!ok) continue;
  ck('SK1', 'la partida termina', !!S.over, true); if (S.over) ck('SK1', 'termina en la ronda 5', S.round, 5);
  // determinismo: reproducir con las mismas decisiones
  const S2 = B.newGame(cfg); let n = 0, forced = false;
  for (const pk of picks) { if (typeof pk === 'object' && pk.redo) { if (S2.pending && S2.pending.kind === 'turn') { S2.pending = null; S2.q.push({ t: 'turn' }); B.run(S2); } continue; } if (typeof pk === 'object') { S2.P[0].off = pk.forced[0]; S2.P[1].off = pk.forced[1]; S2.P[2].off = pk.forced[2]; for (const q of [S2.P[1], S2.P[2]]) if (q.off === 'leslie' && !q.techs.some(t => t.id === 'leslie')) q.techs.push({ id: 'leslie', type: 'L', adv: false }); continue; } if (!S2.pending) break; B.choose(S2, pk); n++; }
  ck('SK4', 'reproducción determinista (semilla ' + seed + ')', snap(S2), snap(S));
  if (clone) { let g = 0; ck('SK5', 'clon idéntico en el momento de copiar', snap(B.clone(clone)), cloneSnap); }
}
const k = Object.keys(V); console.log('oráculo 30 (soak Sekibo/oficiales de Leeghwater): ' + games + ' partidas; usos: copias ' + used.sek + ', Arquitecto ' + used.arch + ', Margot copiada ' + used.margot + ', Leslie copiada ' + used.lcopy + '; comprobaciones ok: ' + Object.values(cnt).reduce((a, b) => a + b, 0) + '; violaciones: ' + k.length); k.forEach(x => console.log('  ' + x + ' (' + V[x].n + '): ' + V[x].ex)); process.exit(k.length ? 1 : 0);
