// ORÁCULO 38 (independiente): ingresos de las compañías estándar — al construir («si descubres un espacio de ingreso tras construir, recibes el bonus de inmediato; lo recibirás de nuevo en la fase de ingresos»)
// y en la fase de Ingresos de cada ronda (suma de todos los ingresos activos). Tabla transcrita de las imágenes de los tableros (la misma del oráculo 19, aquí usada como entrada propia).
// Ingresos: el 2.º, 4.º y 5.º elemento de Bases, Elevaciones y Conductos activan el 1.º, 2.º y 3.º ingreso (el 3.º es 7 PV para todas); las Centrales no dan ingreso.
//  IN1 ingreso inmediato al colocar cada pieza  IN2 fase de ingresos = suma de los activos (todas las combinaciones de 0..5 piezas)  IN3 efectos: PV, créditos, energía, rueda, maquinaria a elegir, gotas a cabecera/inmediatas  IN4 las centrales no dan ingreso
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const IMG = {
  USA: { base: { 1: { hs: 2 }, 3: { rot: 2 }, 4: { vp: 7 } }, elev: { 1: { c: 3 }, 3: { now: 2, vp: 2 }, 4: { vp: 7 } }, cond: { 1: { e: 2 }, 3: { mach: 2 }, 4: { vp: 7 } } },
  Italy: { base: { 1: { c: 3 }, 3: { vp: 5 }, 4: { vp: 7 } }, elev: { 1: { rot: 1 }, 3: { e: 4 }, 4: { vp: 7 } }, cond: { 1: { mach: 1 }, 3: { c: 3, vp: 2 }, 4: { vp: 7 } } },
  Germany: { base: { 1: { vp: 3 }, 3: { mach: 2 }, 4: { vp: 7 } }, elev: { 1: { c: 3 }, 3: { vp: 2, e: 2 }, 4: { vp: 7 } }, cond: { 1: { rot: 1 }, 3: { now: 2, vp: 2 }, 4: { vp: 7 } } },
  France: { base: { 1: { mach: 1 }, 3: { rot: 2 }, 4: { vp: 7 } }, elev: { 1: { vp: 3 }, 3: { vp: 2, mach: 1 }, 4: { vp: 7 } }, cond: { 1: { c: 3 }, 3: { e: 4 }, 4: { vp: 7 } } },
  Netherlands: { base: { 1: { rot: 1 }, 3: { c: 6 }, 4: { vp: 7 } }, elev: { 1: { mach: 1 }, 3: { now: 2, vp: 2 }, 4: { vp: 7 } }, cond: { 1: { vp: 3 }, 3: { rot: 1, vp: 2 }, 4: { vp: 7 } } },
};
const V = {}, cnt = {}; const ck = (id, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { V[id] = V[id] || { n: 0, ex: what + ': esperado ' + JSON.stringify(want) + ' motor ' + JSON.stringify(got) }; V[id].n++; } else cnt[id] = (cnt[id] || 0) + 1; };
let s = 31, N = 0; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, ri = (n) => Math.floor(rnd() * n);
const CO = Object.keys(IMG);
function mk(co) { const comps = [co].concat(['USA', 'Italy', 'Germany', 'France'].filter(x => x !== co)).slice(0, 3); const S = B.newGame({ np: 3, seed: 1 + ri(60), companies: comps, map: 'base', exp: { lee: co === 'Netherlands' } }); let g = 0; while (S.pending && S.pending.kind === 'draft' && g++ < 30) { const po = S.pending.opts; const k = po.findIndex(o => o.pair && o.pair.co === co); B.choose(S, S.draftOrder && S.pending.pl === S.P.length ? Math.max(k, 0) : Math.max(k, 0)); } g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 3000) B.choose(S, 0); S.opts.humans = []; S.P.forEach(p => { p.off = null; }); return S; }
function expectedSum(co, built) { const o = { vp: 0, c: 0, e: 0, rot: 0, mach: 0, hs: 0, now: 0 }; for (const k of ['base', 'elev', 'cond']) for (let col = 0; col < built[k]; col++) { const inc = IMG[co][k][col]; if (inc) for (const [a, n] of Object.entries(inc)) o[a] += n; } return o; }
function drive(S, p) { let mach = 0, machE = 0, machM = 0, drops = 0, nowd = 0, g = 0; while (S.pending && g++ < 40) { const pd = S.pending; if (pd.kind === 'mach') { mach++; const j = ri(2); if (pd.opts[j].m === 'exc') machE++; else machM++; B.choose(S, j); } else if (pd.kind === 'hsdrop') { if (pd.now) nowd++; else drops++; B.choose(S, ri(pd.opts.length)); } else if (pd.kind === 'info') B.choose(S, 0); else break; } return { mach, machE, machM, drops, nowd }; }
function snap(S, p) { return { vp: p.vp, c: p.credits, e: p.energy, exc: p.exc, mix: p.mix, w: JSON.parse(JSON.stringify(p.wheel)), hs: Object.values(S.map.hs).reduce((a, x) => a + x, 0) }; }
function rotSim(w, n) { w = w.map(x => ({ ...x })); let ex = 0, mi = 0; for (let k = 0; k < n; k++) { const l = w[5]; ex += l.exc; mi += l.mix; w = [{ tech: null, exc: 0, mix: 0 }].concat(w.slice(0, 5)); } return { w, ex, mi }; }
function check(id, S, p, b, want, d, label) {
  const r = rotSim(b.w, want.rot);
  ck(id, label + ' PV/créditos/energía', [p.vp - b.vp, p.credits - b.c, p.energy - b.e], [want.vp, want.c, want.e]);
  ck(id, label + ' maquinaria', [p.exc - b.exc - d.machE, p.mix - b.mix - d.machM, d.mach], [r.ex, r.mi, want.mach]);
  if (want.rot) ck(id, label + ' rueda', p.wheel.map(x => [x.exc, x.mix]), r.w.map(x => [x.exc, x.mix]));
  ck(id, label + ' gotas', [d.drops, d.nowd, Object.values(S.map.hs).reduce((a, x) => a + x, 0) - b.hs], [want.hs, want.now, want.hs]); }
for (let it = 0; it < 900; it++) {
  const co = CO[it % CO.length]; const S = mk(co); const p = S.P.find(x => x.co === co); if (!p) continue; N++;
  // IN2: fase de ingresos con combinaciones arbitrarias de piezas ya construidas
  p.built.base = ri(6); p.built.elev = ri(6); p.built.cond = ri(6); p.built.ph = ri(5); p.credits = 20; p.vp = 20; p.energy = ri(8); p.wheel.forEach(w => { w.exc = ri(2); w.mix = ri(2); w.tech = null; });
  let b = snap(S, p); S.pending = null; S.q.length = 0; S.q.push({ t: 'income', pl: p.i }); B.run(S); let d = drive(S, p);
  check('IN2', S, p, b, expectedSum(co, p.built), d, co + ' ingresos ' + JSON.stringify(p.built));
  // IN4: las centrales solas no dan ingreso
  const p2 = S.P.find(x => x.co === co); p2.built.base = 0; p2.built.elev = 0; p2.built.cond = 0; p2.built.ph = ri(5); b = snap(S, p2); S.pending = null; S.q.length = 0; S.q.push({ t: 'income', pl: p2.i }); B.run(S);
  ck('IN4', co + ' sin ingresos con solo centrales', [p2.vp - b.vp, p2.credits - b.c, p2.energy - b.e, !S.pending], [0, 0, 0, true]);
  // IN1: colocar piezas una a una; el ingreso de la columna llega al colocar
  for (const kind of ['base', 'elev', 'cond', 'ph']) { const S2 = mk(co), q = S2.P.find(x => x.co === co); q.credits = 20; q.vp = 20; q.energy = 0; q.wheel.forEach(w => { w.exc = 0; w.mix = 0; w.tech = null; });
    const n = 1 + ri(kind === 'ph' ? 4 : 5); for (let k = 0; k < n; k++) { const col = q.built[kind]; const loc = kind === 'base' || kind === 'elev' ? Object.values(S2.map.dams).filter(x => x.owner === null)[k] || Object.values(S2.map.dams)[k + 7] : kind === 'ph' ? Object.values(S2.map.phs).filter(x => x.owner === null)[k] : Object.values(S2.map.cond).filter(x => x.owner === null)[k];
      const bb = snap(S2, q); S2.pending = null; S2.q.length = 0; B.placePiece(S2, q, kind, loc); B.run(S2); const dd = drive(S2, q); const want = { vp: 0, c: 0, e: 0, rot: 0, mach: 0, hs: 0, now: 0 }; const inc = (IMG[co][kind] || {})[col]; if (inc) for (const [a, nn] of Object.entries(inc)) want[a] += nn;
      check('IN1', S2, q, bb, want, dd, co + ' ' + kind + ' pieza ' + (col + 1)); } }
}
const k = Object.keys(V); console.log('oráculo 38 (ingresos): ' + N + ' escenarios; comprobaciones ok: ' + Object.values(cnt).reduce((a, b) => a + b, 0) + '; violaciones: ' + k.length); k.forEach(x => console.log('  ' + x + ' (' + V[x].n + '): ' + V[x].ex.slice(0, 400))); process.exit(k.length ? 1 : 0);
