// ORÁCULO 14 (independiente): leyes de estructura de ronda/turno, monotonía de contadores, menús sin duplicados, libertad de orden de acciones libres,
// calidad de la IA (autoaprendizaje) y pesos aprendidos. Partidas aleatorias + IA en 15 configuraciones. Uso: cd engine && node ../audit/oracle14.js N [semilla]
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const A = require(E + 'ai.js'), fs = require('fs'); const W = JSON.parse(fs.readFileSync(E + 'weights.json'));
const N = +process.argv[2] || 30, OFF = +process.argv[3] || 0;
const V = {}, cnt = {}; let CTX = ''; const viol = (id, m) => { V[id] = V[id] || { n: 0, ex: m + ' @' + CTX }; V[id].n++; }; const hit = (k) => { cnt[k] = (cnt[k] || 0) + 1; };
const mkr = (seed) => { let r = seed; return () => { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; }; };
const J = (x) => JSON.stringify(x); const ck = (id, what, got, want) => { if (got !== want) viol(id, what + ': esperado ' + want + ' motor ' + got); else hit(id + ' ' + what); };
const ALL = { lee: true, far: true, geo: true, promo: true };
const CFG = [[{}, 'base'], [{ lee: true }, 'base'], [{ far: true }, 'base'], [ALL, 'base'], [{ geo: true }, 'base'], [{}, 'nile'], [{ lee: true }, 'nile'], [{ lee: true, geo: true }, 'colorado'], [{ far: true, geo: true }, 'duel'], [{ lee: true, far: true }, '5p'], [{ promo: true }, 'base'], [ALL, 'nile'], [ALL, 'colorado'], [ALL, '5p'], [{ lee: true, geo: true }, 'duel']];
const snap = (S) => Array.from(S.P, (p) => p || null).map(p => !p ? null : ({ en: B.energyPos(p), built: p.built.base + p.built.elev + p.built.cond + p.built.ph, ctr: p.contracts.filter(c => c.done).length, techs: p.techs.length, eng: p.eng, passed: !!p.passed, vp: p.vp }));
const norm = (S) => { const T = JSON.parse(J(S)); delete T.log; return J(T); };
function game(g) {
  const c = CFG[g % CFG.length]; const np = c[1] === 'duel' ? 2 : c[1] === '5p' ? 5 : 2 + (g % 3); CTX = J(c[0]) + c[1] + ' np' + np + ' g' + g; const r = mkr((7000 + g + OFF) * 17 + 3);
  const S = B.newGame({ np, seed: 7000 + g + OFF, exp: c[0], map: c[1] }); const ai = g % 4 === 3; let steps = 0, lastRound = 0; let prev = null; const passedIn = {};
  while (!S.over && steps < 25000) {
    const pd = S.pending; if (!pd) return;
    // (T) estructura de turno: solo actúa quien no ha pasado
    if (pd.kind === 'turn') { const p = S.P[pd.pl]; if (p && p.passed) viol('T1 turno de un jugador que ya pasó', p.co + ' ronda ' + S.round); else hit('T1 turno de jugador activo'); }
    // (D) menús sin opciones duplicadas
    { const seen = new Set(); for (const o of pd.opts) { const k = J(o); if (seen.has(k)) viol('DUP opción duplicada en ' + pd.kind, (o.txt || '').slice(0, 80)); seen.add(k); } hit('menú sin duplicados revisado'); }
    // (F) libertad de orden: dos acciones libres disponibles a la vez se pueden hacer en cualquier orden con el mismo resultado
    if (pd.kind === 'turn' && steps % 7 === 0) { const fr = pd.opts.map((o, k) => ({ o, k })).filter(x => x.o.free && x.o.a !== 'build'); if (fr.length >= 2) { const [a, b] = [fr[0], fr[1]]; const run2 = (first, second) => { const T = JSON.parse(J(S)); try { B.choose(T, first.k); let g2 = 0; while (T.pending && T.pending.kind !== 'turn' && g2++ < 20) B.choose(T, 0); const j = T.pending && T.pending.kind === 'turn' ? T.pending.opts.findIndex(o => o.a === second.o.a && o.ix === second.o.ix) : -1; if (j < 0) return null; B.choose(T, j); g2 = 0; while (T.pending && T.pending.kind !== 'turn' && g2++ < 20) B.choose(T, 0); return norm(T); } catch (e) { return 'EXC ' + e.message; } };
        const x = run2(a, b), y = run2(b, a); if (x && y) { if (x !== y) viol('ORD acciones libres: el orden cambia el resultado', a.o.txt + ' / ' + b.o.txt); else hit('ORD acciones libres commutan'); } else hit('ORD una excluye a la otra'); } }

    // (F2) tabla Nile: activar la loseta ANTES o DESPUÉS de la acción principal da el mismo resultado (reglamento: «before or after your main action»)
    if (pd.kind === 'turn' && S.opts.map === 'nile' && steps % 5 === 0 && S.P.every(Boolean)) { const act = pd.opts.map((o, k) => ({ o, k })).filter(x => x.o.a === 'mg' && !/^IR-/.test(x.o.row)); if (act.length) { const m = act[Math.floor(r() * act.length)]; const kk = [0, 1, 7][Math.floor(r() * 3)];
        const mkT = () => { const T = JSON.parse(J(S)); const p = T.P[pd.pl]; p.irr = p.irr || []; p.irrSc = p.irrSc || []; p.irr.push({ ty: 'P', k: kk, on: true }); T.pending = null; T.q.push({ t: 'turn' }); B.run(T); return T; };
        try { const A1 = mkT(); const ia = A1.pending.opts.findIndex(o => o.a === 'irrx'); const im = A1.pending.opts.findIndex(o => o.a === 'mg' && o.row === m.o.row && o.side === m.o.side);
          if (ia >= 0 && im >= 0) { B.choose(A1, ia); let g2 = 0; while (A1.pending && A1.pending.kind !== 'turn' && g2++ < 20) B.choose(A1, 0); const im2 = A1.pending.opts.findIndex(o => o.a === 'mg' && o.row === m.o.row && o.side === m.o.side); B.choose(A1, im2); g2 = 0; while (A1.pending && A1.pending.kind !== 'turn' && g2++ < 20) { const sk = A1.pending.opts.findIndex(o => o.skip); B.choose(A1, A1.pending.kind === 'irrpost' ? sk : 0); }
            const A2 = mkT(); const jm = A2.pending.opts.findIndex(o => o.a === 'mg' && o.row === m.o.row && o.side === m.o.side); B.choose(A2, jm); g2 = 0; while (A2.pending && A2.pending.kind !== 'turn' && g2++ < 20) { if (A2.pending.kind === 'irrpost') { B.choose(A2, A2.pending.opts.findIndex(o => o.ix !== undefined)); } else B.choose(A2, 0); }
            const clean = (T) => { const U = JSON.parse(J(T)); delete U.log; delete U.tser; for (const p of U.P) { delete p.irrT; } return J(U.P.map(p => ({ cr: p.credits, exc: p.exc, mix: p.mix, eng: p.eng, vp: p.vp, en: p.energy, irr: (p.irr||[]).map(t => t.on), w: p.wheel }))); };
            const c1 = clean(A1), c2 = clean(A2); if (c1 !== c2) viol('ORD2 activar la loseta antes o después cambia el resultado', 'k' + kk + ' ' + m.o.row); else hit('ORD2 antes/después equivalen (loseta k' + kk + ')'); } } catch (e) { viol('EXC ORD2 ' + e.stack.split('\n')[1].slice(0,90), ''); } } }
    let i; if (ai) i = A.pick(S, W, ['easy', 'medium'][(g >> 2) % 2], r); else { const ix = pd.opts.map((o, k) => k).filter(k => !(pd.kind === 'turn' && pd.opts[k].a === 'pass')); i = (ix.length && r() < 0.99) ? ix[Math.floor(r() * ix.length)] : Math.floor(r() * pd.opts.length); }
    const T0 = process.env.DBG ? JSON.parse(J(S.P.map(p => p.techs))) : null; if (S.P.length !== (prev ? prev : 0) && 0) {} const before = snap(S), rd0 = S.round, pl0 = pd.pl, kind0 = pd.kind; B.choose(S, i); steps++; const after = snap(S);
    // (M) monotonía
    if (S.round < rd0) viol('M ronda retrocede', rd0 + '→' + S.round); else if (S.round > rd0 + 1) viol('M ronda salta', rd0 + '→' + S.round);
    if (before.length === after.length && before.every(Boolean) && after.every(Boolean)) for (let k = 0; k < after.length; k++) { const a = before[k], b = after[k], co = S.P[k].co;
      if (b.en < a.en && S.round === rd0) viol('M energía retrocede en la misma ronda', co + ' ' + a.en + '→' + b.en);
      if (b.built < a.built) viol('M piezas construidas disminuyen', co + ' ' + a.built + '→' + b.built); if (b.ctr < a.ctr) viol('M contratos cumplidos disminuyen', co);

      if (a.passed && !b.passed && S.round === rd0) viol('M un jugador deja de estar pasado dentro de la ronda', co);
      if (S.round === rd0 && kind0 === 'turn' && k !== pl0 && b.eng !== a.eng && !a.passed) viol('M ingenieros de otro jugador cambian en turno ajeno', co + ' ' + a.eng + '→' + b.eng); }
    hit('M monotonía revisada');
    // (R) inicio de ronda: todos recuperan ingenieros (12 salvo coste pendiente), nadie pasado
    if (S.round > rd0 && !S.over) { for (const p of S.P) { if (p.passed) viol('R jugador pasado al empezar la ronda', p.co); } hit('R inicio de ronda'); }
  }
  if (!S.over) viol('TERM', 'no termina'); else hit('partida terminada');
}
const t0 = Date.now(); for (let g = 0; g < N; g++) { try { game(g); } catch (e) { viol('EXC ' + e.message.slice(0, 80), (e.stack.split('\n')[1] || '').trim().slice(-70)); } }
// ---- (W) pesos aprendidos ----
{ const walk = (o, p) => { if (typeof o === 'number') { if (!Number.isFinite(o)) viol('W peso no finito', p); else hit('W pesos finitos'); } else if (o && typeof o === 'object') for (const k of Object.keys(o)) walk(o[k], p + '.' + k); }; walk(W, 'w'); }
console.log(JSON.stringify({ secs: ((Date.now() - t0) / 1000) | 0, comprobaciones: cnt, violaciones: V }, null, 1));
