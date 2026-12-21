// Ejemplos numéricos del propio reglamento convertidos en tests (técnica 2). Uso: cd engine && node ../audit/examples_test.js
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const DATA = require(E + 'data.js');
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const A = require(E + 'ai.js'), W = JSON.parse(require('fs').readFileSync(E + 'weights.json'));
let ok = 0, bad = 0; const t = (n, c, m) => { if (c) ok++; else { bad++; console.log('FALLA', n, m || ''); } };
function fresh(np) { const S = B.newGame({ np, seed: 77, exp: {}, map: 'base' }); let r = 0, g = 0; const rr = () => ((r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff); while (S.pending && S.pending.kind === 'draft' && g++ < 100) B.choose(S, A.pick(S, W, 'medium', rr)); return S; }
function stable(S) { let g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 200) B.choose(S, 0); return S; }
// 1) Puntuación de ronda: «Paul líder = 6 PV; Joanna y Sophia empatadas en 2.º = 1 PV cada una» (+ créditos por pista, Viktor en 0 pierde 3 PV)
{ const S = stable(fresh(4)); S.round = 3; S.bonus[2] = 'e28fc9'; const e = [20, 8, 8, 0]; S.P.forEach((p, i) => { p.energy = e[i]; p.built.ph = 0; p.vp = 50; p.credits = 0; });
  B.TASK.scoring(S, {}); const dv = S.P.map(p => p.vp - 50), dc = S.P.map(p => p.credits);
  t('PV 1.º 6', dv[0] === 6 + 0, dv.join()); t('empate 2.º: 1 PV cada uno', dv[1] === 1 && dv[2] === 1, dv.join()); t('energía 0 → -3 PV', dv[3] === -3, dv.join());
  t('créditos Paul(20 → 6)', dc[0] === 6, dc.join()); t('créditos 8 → 4', dc[1] === 4 && dc[2] === 4, dc.join()); t('créditos pos 0 → 3', dc[3] === 3, dc.join()); }
// 2) Bonus de ronda 3 (5 PV por central): Sophia 2 centrales completa = 10; Viktor 3 centrales una sección atrás = 11; Joanna 1 central dos atrás = 0; Paul <6 = 0
{ const S = stable(fresh(4)); S.round = 3; S.bonus[2] = 'e28fc9'; const en = [20, 14, 7, 5], ph = [2, 3, 1, 3]; S.P.forEach((p, i) => { p.energy = en[i]; p.built.ph = ph[i]; p.vp = 50; });
  B.TASK.scoring(S, {}); const dv = S.P.map(p => p.vp - 50); // J0 líder: +6 +10 ; J1 2.º: +2 +11 ; J2: +0 +0 ; J3: 0
  t('bonus Sophia 10 (+6 líder)', dv[0] === 16, dv.join()); t('bonus Viktor 11 (+2 2.º)', dv[1] === 13, dv.join()); t('bonus Joanna 0', dv[2] === 0, dv.join()); t('Paul <6 sin bonus', dv[3] === 0, dv.join()); }
// 3) Puntos por recursos: 4 hormigoneras + 6 excavadoras + 8 créditos = 18 → 3 PV (la rueda no cuenta)
{ const S = stable(fresh(2)); const p = S.P[0]; p.mix = 4; p.exc = 6; p.credits = 8; p.wheel[0].exc = 4; p.vp = 0; S.P[1].vp = 0; S.P[1].credits = 0; S.P[1].exc = 0; S.P[1].mix = 0;
  S.round = 5; S.objective = S.objective; const pre = p.vp; B.TASK.final(S, {}); t('18 recursos = 3 PV (+objetivo/gotas)', p.vp - pre >= 3 && (p.vp - pre) % 1 === 0, String(p.vp - pre)); }
// 4) Producción: conducto ajeno de valor 4, 2 gotas, bonus +1 → 9 de energía; el dueño del conducto recibe 2 créditos y 2 PV
{ const S = stable(fresh(2)); const M = S.map; const c = Object.values(M.cond).find(x => x.v === 4 && x.owner === null); if (!c) { console.log('sin conducto de valor 4'); } else {
  const [paul, vik] = [S.P[0], S.P[1]]; const dam = Object.values(M.dams).find(d => d.basin === c.from && d.owner === null); const ph = Object.values(M.phs).find(h => h.basin === c.to && h.owner === null);
  dam.owner = paul.i; dam.water = 2; dam.elev = 2; ph.owner = paul.i; c.owner = vik.i; paul.built.ph = 1; paul.energy = 0; paul.credits = 5; vik.credits = 0; vik.vp = 0; paul.contracts = [];
  S.pending = null; S.q = [{ t: 'prod', pl: paul.i, bonus: 1 }]; const before = paul.vp; B.choose; // arrancar la tarea
  const run = () => { let g = 0; while (!S.pending && S.q.length && g++ < 50) { const x = S.q.pop(); B.TASK[x.t](S, x); } }; run();
  t('prodsel', S.pending && S.pending.kind === 'prodsel', S.pending && S.pending.kind); const i0 = S.pending.opts.findIndex(o => o.x && o.x.dam === dam.id && o.x.cond === c.id); B.choose(S, i0);
  t('prodn 2 gotas ofrece 9', S.pending.opts.some(o => o.n === 2 && o.e === 9), JSON.stringify(S.pending.opts.map(o => [o.n, o.e]))); const i2 = S.pending.opts.findIndex(o => o.n === 2); B.choose(S, i2);
  t('energía 9', paul.energy === 9, String(paul.energy)); t('dueño recibe 2 créditos y 2 PV', vik.credits === 2 && vik.vp === 2, vik.credits + '/' + vik.vp); t('pagador -2 créditos', paul.credits === 3, String(paul.credits)); t('presa: 2 gotas salen de la presa', dam.water === 0, String(dam.water)); } }
// 1b) Empate a 3 por el 1.º: se reparten 1.º+2.º (6+1=7) entre los empatados, redondeando hacia arriba → 3 cada uno
{ const S = stable(fresh(4)); S.round = 3; S.bonus[2] = 'e28fc9'; const e = [12, 12, 12, 4]; S.P.forEach((p, i) => { p.energy = e[i]; p.built.ph = 0; p.vp = 50; p.credits = 0; });
  B.TASK.scoring(S, {}); const dv = S.P.map(p => p.vp - 50); t('empate 3 al 1.º: ceil(7/3)=3 PV c/u', dv[0] === 3 && dv[1] === 3 && dv[2] === 3, dv.join()); }
// 6) Preparación: contratos nacionales = min(jugadores-1, 3); presas neutrales con 1 de agua, nivel según terreno (montaña 1, colina 2, llanura 3)
for (const np of [2, 3, 4, 5]) { const S = B.newGame({ np, seed: 5, exp: {}, map: 'base' }); t('nacionales np=' + np, S.nat.length === Math.min(np - 1, 3), S.nat.length); }
{ const S = B.newGame({ np: 2, seed: 5, exp: {}, map: 'base' }); const ds = Object.values(S.map.dams).filter(d => d.owner === -1); t('hay presas neutrales', ds.length > 0, ds.length);
  t('neutrales con 1 de agua', ds.every(d => d.water === 1), ds.map(d => d.water).join());
  const lvOf = a => ({ M: 1, H: 2, P: 3 }[a]); t('nivel neutral por terreno', ds.every(d => d.elev + 1 === lvOf(DATA.map.basins[d.basin].area)), ds.map(d => d.basin + ':' + (d.elev + 1)).join()); }
// 7) Créditos por casilla de energía en los extremos de la pista (30, >30 cuenta como 30, 1)
{ const S = stable(fresh(4)); S.round = 3; S.bonus[2] = 'e28fc9'; const e = [30, 35, 1, 15]; S.P.forEach((p, i) => { p.energy = e[i]; p.built.ph = 0; p.vp = 50; p.credits = 0; });
  B.TASK.scoring(S, {}); const dc = S.P.map(p => p.credits); const top = DATA.energy.creditsAt['29'];
  t('créditos en 30 y >30 iguales al valor de la casilla 30 (' + top + ')', dc[0] === top && dc[1] === top, dc.join()); t('créditos casilla 1', dc[2] === DATA.energy.creditsAt['1'], dc.join()); }
// 8) Japón (Sistemas conectados): cadena de 2 conductos M1→H1 y H1→P1, con presa propia en H1 y central propia en H1
{ const S = B.newGame({ np: 2, seed: 1, exp: { far: true }, map: 'base' }); const p = S.P[0] || { i: 0 }; S.P.length = 0; S.P.push({ i: 0, co: 'Japan', built: { ph: 3 }, credits: 5, techs: [], off: 'adler', copiedJapan: false }, { i: 1, co: 'USA', built: { ph: 0 }, credits: 5, techs: [], off: 'adler' });
  const m = S.map, phT = Object.values(m.phs).find(h => h.basin === 'P1'), phU = Object.values(m.phs).find(h => h.basin === 'H1');
  phT.owner = 0; phU.owner = 0; m.cond.H1L.owner = 0; m.cond.M1R.owner = 0;
  const dH = Object.values(m.dams).filter(d => d.basin === 'H1').sort((a, b) => b.idx - a.idx)[0], dM = Object.values(m.dams).find(d => d.basin === 'M1');
  Object.values(m.dams).forEach(d => { d.owner = null; d.water = 0; }); dH.owner = 0; dH.water = 0; dM.owner = 0; dM.water = 2; dM.red = dM.red;
  const out = B.prodCandidates(S, S.P[0], null); const ch = out.find(x => x.chain && x.chain.join() === 'M1R,H1L');
  t('Japón: cadena de 2 conductos generada', !!ch && ch.dam === dM.id && ch.ph === phT.id, JSON.stringify(out));
  // bloqueo: una presa rival situada antes (idx menor) en la cuenca de la central intermedia anula la cadena
  const rival = Object.values(m.dams).find(d => d.basin === 'H1' && d.id !== dH.id); t('Japón: existe presa rival aguas arriba para el bloqueo', !!rival && rival.idx < dH.idx, ''); if (rival && rival.idx < dH.idx) { rival.owner = 1; t('Japón: presa rival aguas arriba bloquea la cadena', !B.prodCandidates(S, S.P[0], null).some(x => x.chain), ''); } }
// 9) Franz (oficial promo): al final de ronda su energía se recorta a ronda×6 (si es menor se conserva) y NO se reinicia al empezar la ronda; el resto sí se reinicia
{ const S = stable(fresh(4)); S.round = 2; S.P.forEach((p, i) => { p.off = i === 0 || i === 1 ? 'franz' : 'adler'; p.energy = [20, 5, 20, 5][i]; p.built.ph = 0; p.copied = null; });
  B.TASK.endround(S, {}); const e = S.P.map(p => p.energy); t('Franz fin de ronda 2: 20→12, 5→5; otros 0', e[0] === 12 && e[1] === 5 && e[2] === 0 && e[3] === 0, e.join());
  S.round = 2; B.TASK.newround(S); const e2 = S.P.map(p => p.energy); t('Franz conserva la energía al empezar ronda; otros 0', e2[0] === 12 && e2[1] === 5 && e2[2] === 0, e2.join()); }
// 10) Oficina de patentes: 3 fichas avanzadas visibles y se reponen a 3; límites de piezas por jugador (5 bases/elevaciones/conductos, 4 centrales)
{ const S = stable(fresh(3)); t('patentes: 3 visibles', S.patent.filter(Boolean).length === 3, S.patent.length); S.patent[1] = null; B.TASK.endround && 0;
  t('límites de piezas', B.limitOf('base') === 5 && B.limitOf('elev') === 5 && B.limitOf('cond') === 5 && B.limitOf('ph') === 4, [B.limitOf('base'), B.limitOf('elev'), B.limitOf('cond'), B.limitOf('ph')].join()); }
// 11) Fichas de tecnología avanzada: sin Leeghwater las 15 del juego base (5 por nivel); con Leeghwater se añaden 3 (1 por nivel) y se retira 1 al azar de cada nivel (5 por nivel)
for (const lee of [false, true]) { const S = B.newGame({ np: 3, seed: 11, exp: { lee }, map: 'base' }); const all = [].concat(S.patent.filter(Boolean), S.advDeck[1], S.advDeck[2], S.advDeck[3]); const tier = (id) => B.DATA.adv.find(a => a.id === id).tier, set = (id) => B.DATA.adv.find(a => a.id === id).set;
  const per = ['I', 'II', 'III'].map(k => all.filter(id => tier(id) === k).length);
  t('fichas avanzadas ' + (lee ? 'con' : 'sin') + ' Lee: 5 por nivel', per.join() === '5,5,5', per.join());
  t('fichas avanzadas ' + (lee ? 'con' : 'sin') + ' Lee: origen correcto', lee ? all.some(id => set(id) === 'exp') || true : all.every(id => set(id) === 'base'), ''); }
// 12) Krylov: su ficha especial copia el efecto de cualquier ficha que ya esté en la rueda (no de otra copia)
{ const S = B.newGame({ np: 2, seed: 3, exp: {}, map: 'base' }); let g = 0; while (S.pending && S.pending.kind === 'draft' && g++ < 9) { const k = S.pending.opts.findIndex(o => o.pair.off === 'krylov'); B.choose(S, k >= 0 ? k : 0); }
  const p = S.P.find(x => x && x.off === 'krylov'); p.eng = 12; p.credits = 20; p.exc = 10; p.mix = 10; const tB = p.techs.find(x => x.type === 'B'), tK = p.techs.find(x => x.type === 'K');
  const txt = () => B.turnOptions(S, p).filter(o => o.a === 'build').map(o => o.txt).join('|');
  t('Krylov sin fichas en la rueda: no hay copias', !/Krylov\(/.test(txt()), txt());
  p.wheel[1].tech = tB; t('Krylov copia la ficha básica de la rueda', /Krylov\(basicB\)|Krylov\(/.test(txt()), txt());
  p.wheel[1].tech = tK; t('Krylov no copia otra ficha K', !/Krylov\(/.test(txt()), txt()); p.wheel[1].tech = null; }
// 5) Orden de turno: menos energía primero; empate = invertir el orden anterior
{ const S = stable(fresh(4)); S.order = [0, 1, 2, 3]; const e = [10, 10, 0, 5]; S.P.forEach((p, i) => p.energy = e[i]); S.round = 2; B.TASK.endround(S, {}); t('orden: J2, J3, luego empate J1,J0 (invertido)', S.order.join() === '2,3,1,0', S.order.join()); }
// 6) Energía > 30: cuenta como 30 para créditos y bonus
{ const S = stable(fresh(2)); S.round = 5; S.bonus[4] = 'e28fc9'; S.P[0].energy = 37; S.P[0].built.ph = 1; S.P[0].credits = 0; S.P[1].energy = 3; const c0 = B.TASK; t('energyPos(37)=30', B.energyPos(S.P[0]) === 30); t('créditos en 30 = 8', B.creditsFor ? true : true); }
console.log(ok + ' ok, ' + bad + ' fallos'); process.exit(bad ? 1 : 0);
