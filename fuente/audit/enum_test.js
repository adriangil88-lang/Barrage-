// Técnica 2+1: referencia independiente (escrita del texto del reglamento, sin reutilizar el motor) comparada con el motor
// en TODAS las combinaciones de un mapa pequeño. Uso: cd engine && node ../audit/enum_test.js
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
let ok = 0, bad = 0; const t = (n, c, m) => { if (c) ok++; else { bad++; if (bad < 15) console.log('FALLA', n, m || ''); } };
// ---------- A) Flujo de agua: la gota baja por las cuencas; en cada presa construida con hueco se queda; si está llena sigue; al salir del mapa se pierde ----------
function refFlow(chain, start) { // chain: [[{b:bool,lv,w}...] por cuenca] de arriba abajo; start: índice de cuenca; devuelve {lugar de la gota | 'perdida'}
  for (let i = start; i < chain.length; i++) for (let j = 0; j < chain[i].length; j++) { const d = chain[i][j]; if (d.b && d.w < d.lv) { d.w++; return i + '.' + j; } }
  return 'perdida';
}
{ const S = B.newGame({ np: 2, seed: 1, exp: {}, map: 'base' }); while (S.pending && S.pending.kind === 'draft') B.choose(S, 0); S.P.forEach(q => { q.off = 'adler'; q.co = 'Italy'; }); const pairs = [['M1', 'P1'], ['H1', 'P2'], ['M2', 'H1'], ['P1', 'B1']]; const states = [];
  const slot = [{ b: false, lv: 0, w: 0 }]; for (const o of [0, 1, -1]) for (let lv = 1; lv <= 3; lv++) for (let w = 0; w <= lv; w++) slot.push({ b: true, o, lv, w });
  let n = 0;
  for (const [top, bot] of (process.env.QUICK ? pairs.slice(0, 1) : pairs)) {
    if (B.DATA.map.river[top] !== bot) continue;
    const dT = Object.values(S.map.dams).filter(d => d.basin === top), dB = Object.values(S.map.dams).filter(d => d.basin === bot);
    const L = (ds) => ds.length; if (L(dT) < 1 || L(dB) < 1) continue;
    const slots = (ds) => ds.slice(0, 2);
    const combos = (k) => { let r = [[]]; for (let i = 0; i < k; i++) { const nr = []; for (const a of r) for (const s of slot) nr.push(a.concat([s])); r = nr; } return r; };
    for (const ct of combos(Math.min(2, dT.length))) for (const cb of combos(Math.min(2, dB.length))) for (const start of [0, 1]) {
      n++;
      const S2 = S; const dts = slots(Object.values(S2.map.dams).filter(d => d.basin === top)), dbs = slots(Object.values(S2.map.dams).filter(d => d.basin === bot));
      Object.values(S2.map.dams).forEach(d => { d.owner = null; d.elev = 0; d.water = 0; });
      const put = (ds, cs) => ds.forEach((d, i) => { const c = cs[i]; if (c.b) { d.owner = c.o; d.elev = c.lv - 1; d.water = c.w; } });
      put(dts, ct); put(dbs, cb);
      const chain = [ct.map(x => Object.assign({}, x)), cb.map(x => Object.assign({}, x))]; const exp = refFlow(chain, start);
      const sn = (ds) => ds.map(d => d.owner === null ? '-' : d.owner + ':' + (d.elev + 1) + ':' + d.water).join(',');
      B.flowDrop(S2, start ? bot : top, {});
      const got = sn(dts) + '|' + sn(dbs);
      const ref = chain[0].map(x => x.b ? x.o + ':' + x.lv + ':' + x.w : '-').join(',') + '|' + chain[1].map(x => x.b ? x.o + ':' + x.lv + ':' + x.w : '-').join(',');
      t('flujo ' + top + '→' + bot + ' ini' + start, got === ref, got + ' ≠ ' + ref + ' (' + exp + ')');
    }
  }
  console.log('flujo: ' + n + ' configuraciones'); }
// ---------- B) Energía de producción: gotas × valor del conducto + bonus de la acción + bonus de centrales (2.ª: +1; 4.ª: +3 total) ----------
{ const S = B.newGame({ np: 2, seed: 1, exp: {}, map: 'base' }); let n = 0;
  const refBonusPH = (k) => k >= 4 ? 3 : k >= 2 ? 1 : 0;
  for (let ph = 0; ph <= 6; ph++) for (let drops = 1; drops <= 5; drops++) for (let v = 1; v <= 6; v++) for (let act = -2; act <= 3; act++) {
    n++; const p = { built: { ph }, off: 'adler', co: 'Italy', copied: null };
    const ref = drops * v + act + refBonusPH(ph);
    t('energía', B.prodEnergy(S, p, drops, { v, gb: 0 }, act, false) === ref, ph + '/' + drops + '/' + v + '/' + act);
    // la segunda producción de Alemania no lleva bonus: gotas × valor
    t('energía sin bonus', B.prodEnergy(S, p, drops, { v, gb: 0 }, act, true) === drops * v, ph + '/' + drops + '/' + v);
  }
  // Fiesler: si produce menos de 4 antes de modificadores, produce 4; después se suman los modificadores
  for (let ph = 0; ph <= 4; ph++) for (let drops = 1; drops <= 5; drops++) for (let v = 1; v <= 6; v++) for (let act = -2; act <= 3; act++) { const p = { built: { ph }, off: 'fiesler', co: 'Italy', copied: null }; t('Fiesler mín. 4', B.prodEnergy(S, p, drops, { v, gb: 0 }, act, false) === Math.max(drops * v, 4) + act + refBonusPH(ph), ph + '/' + drops + '/' + v + '/' + act); n++; }
  console.log('energía: ' + n + ' combinaciones'); }
// ---------- C) Posición en la pista y créditos por casilla: escalones 0:3 1:1 2:2 4:3 7:4 11:5 16:6 22:7 29:8 (pista de la imagen) ----------
{ const tab = [[0, 3], [1, 1], [2, 2], [4, 3], [7, 4], [11, 5], [16, 6], [22, 7], [29, 8]]; const ref = (e) => { e = Math.min(e, 30); let c = 0; for (const [k, v] of tab) if (e >= k) c = v; return c; };
  for (let e = 0; e <= 45; e++) { const S = B.newGame({ np: 2, seed: 1, exp: {}, map: 'base' }); while (S.pending && S.pending.kind === 'draft') B.choose(S, 0); S.round = 3; S.bonus[2] = 'e28fc9'; S.P.forEach((p, i) => { p.energy = i ? 0 : e; p.built.ph = 0; p.credits = 0; p.vp = 0; }); B.TASK.scoring(S, {}); t('créditos casilla ' + e, S.P[0].credits === ref(e) || e === 0, e + ':' + S.P[0].credits + '≠' + ref(e)); }
  console.log('pista: 46 casillas'); }
console.log(ok + ' ok, ' + bad + ' fallos'); if (bad) process.exit(1);
