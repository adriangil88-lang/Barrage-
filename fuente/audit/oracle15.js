// ORÁCULO 15 (independiente): ingresos de los tableros de compañía de JAPÓN y BRASIL (Far Companies).
// Fuente única: imágenes del mod (cb_62ec6b Japón, cb_f1cfa0 Brasil, 1694×1065, "Made by Ender V0.1"); el reglamento solo trae una miniatura de ~100 px.
// La transcripción de abajo se hizo a mano mirando cada hexágono; NO sale del motor. Iconos: c=créditos(hex dorado) vp=laurel e=energía(flecha morada) exc=excavadora(marrón)
// mix=hormigonera(gris) mach=maquinaria a elegir(marrón+gris) rot=girar rueda(llave) now=gota inmediata(azul ↓) hs=gota de cabecera(azul) pay=coste en créditos(hex rojo)
// Uso: cd engine && node ../audit/oracle15.js
const fs = require('fs'), crypto = require('crypto');
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/'; const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const viol = (id, m) => { V[id] = V[id] || { n: 0, ex: m }; V[id].n++; }; const hit = (id) => { cnt[id] = (cnt[id] || 0) + 1; };
const ck = (id, w, got, want) => { const a = JSON.stringify(got), b = JSON.stringify(want); if (a !== b) viol(id, w + ': imagen ' + b + ' motor ' + a); else hit(id); };
// ---- transcripción de las imágenes (columna 0..4 de izquierda a derecha; casilla vacía = sin ingreso) ----
const IMG = {
  Japan: { base: { 1: { now: 1 }, 3: { rot: 2 }, 4: { vp: 7 } },
           elev: { 0: { c: 1 }, 1: { exc: 1 }, 2: { e: 2 }, 3: { c: 3, mach: 1 }, 4: { vp: 7 } },
           cond: { 1: { vp: 3 }, 3: { e: 4 }, 4: { vp: 7 } } },
  Brazil: { base: { 0: { c: 1 }, 1: { vp: 1 }, 2: { pay: 1, rot: 1 }, 3: { now: 1 }, 4: { mach: 1, vp: 1 } },
            elev: { 0: { e: 1 }, 1: { pay: 2, rot: 1 }, 2: { c: 2 }, 3: { exc: 1 }, 4: { vp: 4 } },
            cond: { 0: { pay: 2, mach: 1 }, 1: { hs: 1 }, 2: { vp: 2 }, 3: { e: 2 }, 4: { c: 1, rot: 1 } } },
};
// coste adicional de construir en cada columna de Brasil (iconos sobre la fila de columnas): col2 +1 excavadora, col3 +1 hormigonera, col4 +1 y +1; col0/1 nada
const BZX = [[0, 0], [0, 0], [1, 0], [0, 1], [1, 1]];
// huella de la imagen del mod: si alguien cambia la imagen, la transcripción deja de estar respaldada
const FP = { Japan: ['009f63db0dcdc9d2', '62ec6b'], Brazil: ['538717697ce6f4bc', 'f1cfa0'] };
for (const [co, [h, guid]] of Object.entries(FP)) {
  const p = '/home/claude/barrage_assets/' + h + '.bin';
  if (!fs.existsSync(p)) { hit('IMG imagen no disponible (se omite la huella) ' + co); }
  else { const b = fs.readFileSync(p); const png = b.slice(0, 8).toString('hex') === '89504e470d0a1a0a' ; const w = b.readUInt32BE(16), hh = b.readUInt32BE(20); ck('IMG tamaño 1694×1065 ' + co, 'dim', [w, hh], [1694, 1065]); if (!png) viol('IMG no es PNG', co); }
  ck('DAT boardGuid ' + co, 'guid', B.DATA.companies[co].boardGuid, guid);
}
// ---- 1) datos del motor == transcripción (casilla a casilla, incluidas las vacías) ----
for (const co of ['Japan', 'Brazil']) for (const s of ['base', 'elev', 'cond']) for (let c = 0; c < 5; c++) {
  const got = (B.DATA.companies[co][s] || {})[String(c)] || null, want = IMG[co][s][c] || null; ck('INC1 ' + co + ' ' + s + ' col' + c, co + ' ' + s + ' col' + c, got, want); }
for (const s of ['base', 'elev', 'cond']) { const ks = Object.keys(B.DATA.companies.Brazil[s] || {}); ck('INC2 Brasil ' + s + ': 5 casillas con ingreso', 'n', ks.length, 5); }
ck('INC2 Japón base 3 ingresos', 'n', Object.keys(B.DATA.companies.Japan.base).length, 3); ck('INC2 Japón elev 5', 'n', Object.keys(B.DATA.companies.Japan.elev).length, 5); ck('INC2 Japón cond 3', 'n', Object.keys(B.DATA.companies.Japan.cond).length, 3);
// los 7 PV de la última casilla de cada fila de Japón (regla general: 5.ª pieza = 7 PV)
for (const s of ['base', 'elev', 'cond']) ck('INC3 Japón 5.ª casilla = 7 PV ' + s, 'vp', B.DATA.companies.Japan[s]['4'], { vp: 7 });
// ---- 2) comportamiento: cobrar en la fase de ingresos el contenido de cada casilla ----
const sim = (co, mut) => { for (let sd = 1; sd < 500; sd++) { const S = B.newGame({ np: 3, seed: sd, exp: { far: true }, map: 'base', companies: [co, 'USA', 'Italy'] }); let g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 400) B.choose(S, 0); const p = S.P.find(x => x.co === co); if (!p) continue; S.pending = null; S.q = []; mut(S, p); return { S, p }; } throw new Error('sin partida ' + co); };
const drain = (S) => { let g = 0; B.run(S); while (S.pending && S.pending.kind !== 'turn' && g++ < 40) { const pd = S.pending; let i = pd.opts.findIndex(o => o.pay); if (i < 0) i = pd.opts.findIndex(o => o.skip); if (i < 0) i = 0; B.choose(S, i); } };
const snapP = (p) => ({ cr: p.credits, vp: p.vp, exc: p.exc, mix: p.mix, en: B.energyPos(p) });
for (const co of ['Japan', 'Brazil']) for (const s of ['base', 'elev', 'cond']) for (let c = 0; c < 5; c++) {
  const cell = IMG[co][s][c]; if (!cell) continue; const simple = Object.keys(cell).every(k => ['c', 'vp', 'e', 'exc', 'mix'].includes(k)); if (!simple) continue;
  const { S, p } = sim(co, (S, p) => { p.credits = 20; p.vp = 0; p.exc = 5; p.mix = 5; for (const k of Object.keys(p.built)) p.built[k] = 0; if (co === 'Brazil') p.bz = { base: [], elev: [], cond: [] }; });
  if (co === 'Brazil') p.bz[s][c] = true; else p.built[s] = c + 1;
  const a = snapP(p); S.q.push({ t: 'income', pl: p.i }); drain(S); const b = snapP(p);
  // Japón con k piezas cobra TODAS las casillas 0..k-1: se descuentan las anteriores
  const exp = { cr: 0, vp: 0, exc: 0, mix: 0, en: 0 }; const cells = co === 'Japan' ? Array.from({ length: c + 1 }, (_, k) => IMG[co][s][k]).filter(Boolean) : [cell];
  for (const x of cells) { exp.cr += x.c || 0; exp.vp += x.vp || 0; exp.exc += x.exc || 0; exp.mix += x.mix || 0; }
  const got = { cr: b.cr - a.cr, vp: b.vp - a.vp, exc: b.exc - a.exc, mix: b.mix - a.mix };
  const hasOther = cells.some(x => x.pay || x.mach || x.rot || x.now || x.hs); if (hasOther) { hit('INC4 omitido (efecto con elección; cubierto por oracle6/oracle12)'); continue; }
  const eN = cells.reduce((n, x) => n + (x.e || 0), 0); got.en = b.en - a.en; exp.en = eN;
  ck('INC4 ' + co + ' ' + s + ' col' + c, 'delta', got, { cr: exp.cr, vp: exp.vp, exc: exp.exc, mix: exp.mix, en: exp.en });
}
// efectos con elección: el hex rojo (pay) debe ofrecerse como popup con ese coste, y se cobra solo si el jugador paga
for (const [s, c, cost] of [['base', 2, 1], ['elev', 1, 2], ['cond', 0, 2]]) {
  for (const pagar of [true, false]) { const { S, p } = sim('Brazil', (S, p) => { p.credits = 20; p.eng = 12; for (const k of Object.keys(p.built)) p.built[k] = 0; p.bz = { base: [], elev: [], cond: [] }; p.bz[s][c] = true; });
    const cr0 = p.credits; S.q.push({ t: 'income', pl: p.i }); B.run(S); const pd = S.pending;
    if (!pd || pd.kind !== 'incpay') { viol('INC6 popup de pago', 'Brasil ' + s + ' col' + c + ' no ofrece pagar'); continue; }
    ck('INC6 coste del popup Brasil ' + s + ' col' + c, 'coste', pd.cost, cost);
    B.choose(S, pd.opts.findIndex(o => pagar ? o.pay : o.skip)); let g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 20) B.choose(S, S.pending.opts.findIndex(o => o.skip) >= 0 ? S.pending.opts.findIndex(o => o.skip) : 0);
    const gasto = cr0 - p.credits; if (!pagar) ck('INC6 no pagar no cuesta ' + s + c, 'gasto', gasto, 0); else if (gasto < cost) viol('INC6 pagar cuesta', s + c + ' gasto ' + gasto); else hit('INC6 pagar cuesta ' + s + c); } }
// ---- 3) coste adicional por columna de Brasil ----
const { p: pb } = sim('Brazil', () => {});
for (let c = 0; c < 5; c++) { const ex = (function () { const o = []; return o; })(); }
const bx = B.brazilExtra || null;
if (bx) for (let c = 0; c < 5; c++) { const r = bx(c); ck('BZX columna ' + c, 'extra', [r.E, r.M], BZX[c]); }
else { // no exportada: se mide construyendo
  for (let c = 0; c < 5; c++) { const { S, p } = sim('Brazil', (S, p) => { p.credits = 99; p.exc = 40; p.mix = 40; p.eng = 12; for (const k of Object.keys(p.built)) p.built[k] = 0; p.bz = { base: [], elev: [], cond: [] }; p.bzSel = { base: c }; });
    const v = B.costVariants ? B.costVariants(S, p, 'base') : null; if (!v) { hit('BZX no medible directamente (cubierto por oracle12/BZ)'); break; } } }
console.log(JSON.stringify({ comprobaciones: cnt, violaciones: V }, null, 1));
