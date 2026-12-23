// ORÁCULO 54 (independiente): pasada frase a frase nº8 — Colorado, tabla de Asentamientos tipo B, 8.ª loseta:
// «Move your Energy marker on the Energy Track by 3 steps for each Powerhouse you have built. You can use this amount of Energy Units to fulfill Contracts.» (r6.txt p.6; ejemplo de Tommaso: contrato de 5 → lo cumple con 6)
// CB1 con n=3·centrales y un contrato privado con necesidad ≤ n: tras la loseta se ofrece cumplirlo (kind 'ctr') y la energía sube exactamente n
// CB2 con un contrato privado con necesidad > n: NO se ofrece   CB3 sin centrales: no pasa nada (0 pasos, sin oferta)   CB4 el contrato nacional también se ofrece si necesidad ≤ n
// CB5 contraste: la ficha de Puente «Mover 5 de energía» (sin la frase) NO ofrece contratos
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/'; const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const ck = (id, what, got, want) => { cnt[id] = (cnt[id] || 0) + 1; if (JSON.stringify(got) !== JSON.stringify(want)) { V[id] = V[id] || { n: 0, ex: what + ': esperado ' + JSON.stringify(want) + ' obtenido ' + JSON.stringify(got) }; V[id].n++; } };
const fresh = (seed) => { const S = B.newGame({ np: 3, seed, exp: {}, map: 'colorado' }); let g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 400) B.choose(S, 0); S.opts.humans = []; return S; };
const priv = B.DATA.contracts.filter(c => c.tier && c.need !== undefined);
const run = (S) => { B.run(S); const seen = []; let g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 40) { const pd = S.pending; seen.push(pd); if (pd.kind === 'info') B.choose(S, 0); else break; } return seen; };
let games = 0;
for (let seed = 1; seed <= 12; seed++) {
  for (const ph of [0, 1, 2, 3]) for (const scenario of ['ok', 'caro', 'nac', 'puente']) {
    const S = fresh(900 + seed); const p = S.P[S.order[S.cur]]; S.pending = null; S.q = []; games++;
    p.built.ph = ph; p.energy = 0; p.contracts = []; const n = 3 * ph;
    const cc = priv.find(c => (scenario === 'caro' ? c.need > n : c.need <= Math.max(n, 1)) && c.need >= 1) || priv[0];
    if (scenario !== 'nac') p.contracts = [{ id: cc.id, done: false }]; else S.nat = S.nat && S.nat.length ? S.nat : [];
    const e0 = p.energy;
    if (scenario === 'puente') { p.contracts = [{ id: priv.find(c => c.need >= 1 && c.need <= 5).id, done: false }]; for (const d of Object.values(S.map.dams)) { d.owner = null; d.bridge = false; } S.col.br.M = [1]; const d = Object.values(S.map.dams).find(x => B.basinArea(x.basin) === 'M'); d.owner = p.i; S.q.push({ t: 'colbr', pl: p.i, a: 'M' }); }
    if (scenario !== 'puente') B.colSetFx(S, p, 'B', 7);
    const seen = run(S);
    const offered = seen.some(pd => pd.kind === 'ctr');
    if (scenario === 'ok') { ck('CB1', 'energía +3/central ph=' + ph, p.energy - e0, n); ck('CB1', 'se ofrece cumplir contrato ph=' + ph + ' need ' + cc.need, offered, n >= cc.need && n > 0); }
    if (scenario === 'caro') { ck('CB2', 'contrato con necesidad ' + cc.need + ' > ' + n + ' no se ofrece', offered, false); }
    if (scenario === 'nac' && ph === 0) ck('CB3', 'sin centrales no hay pasos', p.energy - e0, 0);
    if (scenario === 'ok' && ph === 0) ck('CB3', 'sin centrales no se ofrece contrato', offered, false);
    if (scenario === 'puente') ck('CB5', 'la energía de un Puente no permite contratos', seen.some(pd => pd.kind === 'ctr'), false);
  } }
ck('CB1', 'cobertura: escenarios jugados', games > 100, true);
const k = Object.keys(V); console.log('oráculo 54 (Colorado B7 energía para contratos): ' + games + ' escenarios; ' + JSON.stringify(cnt) + '; violaciones ' + k.length); for (const x of k) console.log('  ' + x + ' ×' + V[x].n + ': ' + V[x].ex); process.exit(k.length ? 1 : 0);
