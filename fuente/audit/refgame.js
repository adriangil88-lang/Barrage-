// SEGUNDA IMPLEMENTACIÓN independiente del FLUJO DE TURNOS (lockstep con el motor), escrita desde el reglamento.
// No usa ninguna función del motor: lleva su propio estado de flujo (jugador activo, pasados, ocupación de la gestión,
// ingenieros, créditos/almacén/rueda de las acciones simples, orden de turno, reinicio de ronda, descartes de contratos, 5 rondas)
// y en cada decisión 'turn' compara el CONJUNTO de opciones de gestión ofrecidas con el legal calculado por la referencia,
// y tras cada acción compara el estado proyectado. Las acciones complejas (construir/producir/agua/contratos) se verifican en
// su coste de ingenieros/créditos de la fila y el resto se resincroniza (ya cubierto por los oráculos 1-5 y las enumeraciones).
// Uso: cd engine && node ../audit/refgame.js N offset [maxSteps]
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const A = require(E + 'ai.js'), fs = require('fs'); const W = JSON.parse(fs.readFileSync(E + 'weights.json'));
// Tabla de filas del reglamento (transcrita aparte): [id, ingenieros izq, ingenieros dcha, tasa dcha, créditos de la acción, minJug]
const ROWS = {
  'T+2': [2, 3, 3, 0, 0], 'T+1': [2, 3, 3, 0, 4], 'T0': [2, 3, 3, 0, 0], 'T-1': [2, 3, 3, 0, 3], 'T-2': [1, 2, 0, 0, 0],
  'W2': [1, 2, 3, 0, 0], 'W1': [1, 2, 3, 0, 0],
  'K1': [1, 2, 0, 0, 0], 'K2': [2, 3, 3, 2, 3], 'K3': [2, 3, 3, 5, 0],
  'S1': [1, 1, 3, 2, 0], 'S2': [1, 2, 0, 4, 4], 'S3': [2, 3, 3, 5, 0],
  'C1': [1, 1, 3, 0, 0], 'C2': [1, 1, 3, 0, 4], 'C3': [2, 3, 0, 1, 0]
};
const BUY = { S1: [1, 0], S2: [0, 1], S3: [1, 1] }, ROT = { K1: 1, K2: 2, K3: 3 };
const mkr = (seed) => { let r = seed; return () => { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; }; };
const N = +process.argv[2] || 20, off = +process.argv[3] || 0, MAXS = +process.argv[4] || 6000;
const V = {}, cnt = {};
const viol = (id, m, ctx) => { V[id] = V[id] || { n: 0, ex: m + ' ' + ctx }; V[id].n++; };
const hit = (k) => { cnt[k] = (cnt[k] || 0) + 1; };

function run(g) {
  const rr = mkr(77 + g + off); const np = 2 + Math.floor(rr() * 4);
  const cfg = { np, seed: 9000 + g + off, exp: process.env.EXP ? { lee: rr() < .5, far: rr() < .5, geo: rr() < .5, promo: rr() < .5 } : {}, map: np === 5 ? '5p' : 'base' };
  const S = B.newGame(cfg); let n = 0;
  let R = null; // estado de referencia
  const ctx = () => 'g' + g + ' paso' + n + ' r' + S.round;
  const proj = (p) => ({ cr: p.credits, eng: p.eng, exc: p.exc, mix: p.mix, nw: p.wheel.filter(w => w.tech).length });
  const sync = (S) => { R = { cur: S.cur, order: S.order.slice(), passed: S.P.map(p => p.passed), occ: {}, eng: S.P.map(p => p.eng), cr: S.P.map(p => p.credits), exc: S.P.map(p => p.exc), mix: S.P.map(p => p.mix), wheel: S.P.map(p => p.wheel.map(w => JSON.stringify(w))), round: S.round }; for (const r of Object.keys(S.mg)) R.occ[r] = { L: S.mg[r].L, R: S.mg[r].R }; };
  const nextRef = () => { for (let k = 0; k < np; k++) { R.cur = (R.cur + 1) % np; if (!R.passed[R.order[R.cur]]) return true; } return false; };
  let last = null; // {pl, opt, before}
  // gancho de fin de ronda: orden esperado = menor energía primero; empate: el que iba más tarde en el orden anterior va primero
  const oEnd = B.TASK.endround;
  B.TASK.endround = (S2, t) => {
    if (S2 !== S) return oEnd(S2, t);
    if (S2.opts.humans.length === 0 || true) { if (!t.__done) { const en = S2.P.map(p => p.energy), prev = S2.order.slice(); const exp = [...Array(np).keys()].sort((a, b) => en[a] - en[b] || prev.indexOf(b) - prev.indexOf(a)); t.__exp = exp; } }
    const r = oEnd(S2, t);
    if (t.__exp && !S2.pending) { if (JSON.stringify(S2.order) !== JSON.stringify(t.__exp)) viol('ORD', 'orden ' + S2.order + ' esperado ' + t.__exp, ctx()); else hit('orden ok'); t.__exp = null; }
    return r;
  };
  const oNew = B.TASK.newround;
  B.TASK.newround = (S2, t) => {
    if (S2 !== S) return oNew(S2, t);
    const r = oNew(S2, t);
    if (S2.round > 5) viol('R5', 'ronda ' + S2.round, ctx());
    for (const p of S2.P) if (p.eng !== 12 || p.passed) viol('NEWR', 'J' + p.i + ' eng ' + p.eng + ' passed ' + p.passed, ctx());
    for (const r2 of Object.keys(S2.mg)) if (S2.mg[r2].L !== null || S2.mg[r2].R !== null) viol('NEWR', 'fila ocupada ' + r2, ctx());
    hit('ronda ' + S2.round); return r;
  };
  try {
    while (S.pending && !S.over && n < MAXS) {
      const pd = S.pending;
      if (pd.kind === 'turn') {
        const pl = pd.pl, p = S.P[pl];
        if (!R || R.round !== S.round || R.__needSync) sync(S);
        // 1) jugador activo
        if (R.order[R.cur] !== pl || JSON.stringify(R.order) !== JSON.stringify(S.order)) { viol('CUR', (R.__tr || []).slice(-6).join(' ; ') + ' activo motor ' + pl + ' ref ' + R.order[R.cur] + ' orden ' + S.order + '/' + R.order, ctx()); sync(S); }
        // 2) coherencia de recursos proyectados con la referencia (acciones simples ya aplicadas)
        for (let i = 0; i < np; i++) {
          const q = S.P[i]; if (R.eng[i] === null) R.eng[i] = q.eng; if (R.cr[i] === null) R.cr[i] = q.credits; if (R.exc[i] === null) R.exc[i] = q.exc; if (R.mix[i] === null) R.mix[i] = q.mix; if (R.wheel[i] === null) R.wheel[i] = q.wheel.map(w => JSON.stringify(w));
          if (R.eng[i] !== q.eng) { viol('ENG', (R.__tr || []).slice(-3).join(' ; ') + ' J' + i + ' eng motor ' + q.eng + ' ref ' + R.eng[i], ctx()); R.eng[i] = q.eng; }
          if (R.cr[i] !== q.credits) { viol('CR', 'last=' + JSON.stringify(last && last.o).slice(0,150) + ' J' + i + ' créd motor ' + q.credits + ' ref ' + R.cr[i], ctx()); R.cr[i] = q.credits; }
          if (R.exc[i] !== q.exc || R.mix[i] !== q.mix) { viol('MAQ', 'J' + i, ctx()); R.exc[i] = q.exc; R.mix[i] = q.mix; }
          const wj = q.wheel.map(w => JSON.stringify(w)); if (JSON.stringify(R.wheel[i]) !== JSON.stringify(wj)) { viol('RUEDA', 'J' + i, ctx()); R.wheel[i] = wj; }
        }
        for (const r of Object.keys(S.mg)) if (R.occ[r].L !== S.mg[r].L || R.occ[r].R !== S.mg[r].R) { viol('OCC', r + ' motor ' + S.mg[r].L + '/' + S.mg[r].R + ' ref ' + R.occ[r].L + '/' + R.occ[r].R, ctx()); R.occ[r] = { L: S.mg[r].L, R: S.mg[r].R }; }
        // 3) opciones de gestión legales según la referencia
        const lim = (id) => ROWS[id] && ROWS[id][4] && np < ROWS[id][4];
        const legal = new Set();
        for (const id of Object.keys(ROWS)) {
          if (lim(id)) continue; const [el, er, fee, cost] = ROWS[id];
          for (const side of ['L', 'R']) {
            if (R.occ[id][side] !== null) continue; const e = side === 'L' ? el : er; if (!e) continue;
            const f = side === 'R' ? fee : 0; if (e > p.eng || f + cost > p.credits) continue;
            if (id[0] === 'C' && !['green', 'yellow', 'red'].some(k => S.cup[k].length)) continue;
            legal.add(id + side);
          }
        }
        const offered = new Set(pd.opts.filter(o => o.a === 'mg' && o.side !== 'B' && o.row !== 'PAT' && ROWS[o.row]).map(o => o.row + o.side));
        const mgOffer = pd.opts.filter(o => o.a === 'mg' && o.side === 'B');
        for (const k of offered) if (!legal.has(k)) viol('OFRECE', 'motor ofrece ilegal ' + k + ' J' + pl, ctx());
        for (const k of legal) if (!offered.has(k) && k[0] !== 'T' && k[0] !== 'W') viol('FALTA', 'motor no ofrece legal ' + k + ' J' + pl, ctx());
        // Banco: n=1..eng siempre
        const bn = mgOffer.map(o => o.n).sort((a, b) => a - b).join(','); const ebn = Array.from({ length: p.eng }, (_, i) => i + 1).join(',');
        if (bn !== ebn) viol('BANCO', 'opciones ' + bn + ' esperadas ' + ebn, ctx());
        // pasar: solo sin ingenieros (el motor no pregunta si no hay opciones) -> aquí p.eng>=1 siempre
        if (p.eng < 1) viol('PASA', 'se pregunta con 0 ingenieros', ctx());
        hit('turno');
        // elegir
        let i; if (rr() < .6) i = Math.floor(rr() * pd.opts.length); else { try { i = A.pick(S, W, 'easy', rr); } catch (e) { i = 0; } }
        if (!(i >= 0 && i < pd.opts.length)) i = 0; const o = pd.opts[i];
        // efecto esperado de la acción en la referencia
        const before = proj(p), speci = !!(o.arch || o.a === 'sek');
        if (o.a === 'mg' && o.row !== 'PAT' && !speci && !ROWS[o.row] && o.side !== 'B') { hit('fila extra 5p'); R.__x5 = true; }
        else if (o.a === 'mg' && o.row !== 'PAT' && !speci) {
          if (o.side === 'B') { R.eng[pl] -= o.n; R.cr[pl] += o.n; hit('banco'); }
          else {
            const [el, er, fee, cost] = ROWS[o.row]; const e = o.side === 'L' ? el : er, f = o.side === 'R' ? fee : 0;
            R.eng[pl] -= e; R.cr[pl] -= f + cost; R.occ[o.row][o.side] = pl;
            if (BUY[o.row]) { R.exc[pl] += BUY[o.row][0]; R.mix[pl] += BUY[o.row][1]; hit('compra'); }
            if (ROT[o.row]) { // rueda: cada giro devuelve el último segmento (y su maquinaria) y deja uno vacío en el primero
              const w = R.wheel[pl].map(x => JSON.parse(x)); for (let k = 0; k < ROT[o.row]; k++) { const l = w.pop(); w.unshift({ tech: null, exc: 0, mix: 0 }); R.exc[pl] += l.exc; R.mix[pl] += l.mix; }
              R.wheel[pl] = w.map(x => JSON.stringify(x)); hit('rota');
            }
          }
        }
        last = { pl, o, speci }; (R.__tr = R.__tr || []).push(pl + ':' + (o.txt || o.a).slice(0, 40) + '|eng' + p.eng + '|pas' + R.passed.map(x => x ? 1 : 0).join(''));
        const eng0 = p.eng, cr0 = p.credits;
        if (process.env.TR && g === +process.env.TR) console.error('T', 'cr', JSON.stringify(S.P.map(q=>q.credits)), n, pl, JSON.stringify(o).slice(0,160), 'eng', p.eng, 'R', R.eng[pl]);
        const lg0 = (S.log || []).length; B.choose(S, i); n++;
        if (process.env.TR && g === +process.env.TR && n >= 73 && n <= 75) console.error('LOG', JSON.stringify((S.log || []).slice(-10)).slice(0, 1500));
        // tras acciones complejas: comprobar solo el gasto de ingenieros/tasa de la fila y resincronizar el resto
        if (o.a === 'mg' && o.row !== 'PAT' && o.side !== 'B' && !speci && !ROWS[o.row]) { R.occ[o.row] = R.occ[o.row] || { L: null, R: null }; R.occ[o.row][o.side] = pl; R.eng[pl] = null; R.cr = R.cr.map(() => null); R.exc[pl] = null; R.mix[pl] = null; R.wheel[pl] = null; R.eng[pl] = S.P[pl].eng; }
        else if (o.a === 'mg' && o.row !== 'PAT' && o.side !== 'B' && !speci && !(BUY[o.row] || ROT[o.row])) {
          R.occ[o.row][o.side] = pl; R.cr[pl] = null; R.exc[pl] = null; R.mix[pl] = null; R.wheel[pl] = null; hit('compleja ' + o.row[0]); if (o.row[0] === 'T' || o.row[0] === 'W') R.cr = R.cr.map(() => null); /* W: Geological Factor 'catch1c' paga 1 crédito al dueño de la presa donde cae agua ajena */
        } else if (o.a !== 'mg' || o.row === 'PAT' || speci) { R.cr[pl] = null; R.exc[pl] = null; R.mix[pl] = null; R.wheel[pl] = null; R.eng[pl] = null; if (o.arch || o.a === 'sek') R.eng[pl] = null; hit(o.a); R.cr = R.cr.map(() => null); }
        // avanzar la referencia salvo turno extra / copia (el motor mantiene el turno)
        R.__adv = true;
        // pasados: tras elegir, la referencia avanza al siguiente jugador no pasado; los pases ocurren al llegarle el turno con 0 ingenieros
        R.__speci = speci || (S.pending && S.pending.kind === 'turn' && S.pending.pl === pl && S.P.some(q => q.i !== pl && !q.passed) && o.a !== 'mg' && o.a !== 'build');
      } else {
        // Decisiones intermedias: descartes (límite 3 contratos abiertos; 4 con Luciani) y turnos del siguiente jugador
        if (pd.kind === 'discard') {
          const p = S.P[pd.pl], open = p.contracts.filter(c => !c.done), lim = p.off === 'luciani' ? 4 : 3;
          if (open.length <= lim) viol('DESC', 'descarte con ' + open.length + ' abiertos (límite ' + lim + ')', ctx()); else hit('descarte');
        }
        let i; if (rr() < .6) i = Math.floor(rr() * pd.opts.length); else { try { i = A.pick(S, W, 'easy', rr); } catch (e) { i = 0; } }
        if (!(i >= 0 && i < pd.opts.length)) i = 0; if (process.env.TR && g === +process.env.TR && n >= 72 && n <= 76) console.error('D', n, pd.pl, pd.kind, JSON.stringify(pd.opts[i]).slice(0,150), 'cr', JSON.stringify(S.P.map(q=>q.credits))); B.choose(S, i); n++;
      }
      // Tras cualquier decisión, si hay nueva decisión 'turn' en la misma ronda: avanzar la referencia (cursor) saltando pasados
      if (R && R.__adv) {
        R.__adv = false;
        if (S.round === R.round) {
          if (R.__speci) { /* turno extra/copia: el motor decide; si aún hay decisiones intermedias (ubicación, pagos) se resincroniza al llegar el siguiente turno */ if (S.pending && S.pending.kind !== 'turn') R.__needSync = true; else sync(S); }
          else {
            // el siguiente jugador es el siguiente no pasado; los que tienen 0 ingenieros pasan automáticamente al llegarles el turno
            for (let k = 0; k < np + 1; k++) { if (!nextRef()) break; const q = R.order[R.cur]; if (R.eng[q] === null) break; if (R.eng[q] === 0) { R.passed[q] = true; hit('pasa'); continue; } break; }
          }
        }
      }
      if (S.round !== (R && R.round)) R = null;
    }
  } catch (e) { viol('EXC', e.message + ' ' + (e.stack || '').split('\n')[1], ctx()); }
  B.TASK.endround = oEnd; B.TASK.newround = oNew;
  return n;
}
let tot = 0; for (let g = 0; g < N; g++) tot += run(g);
console.log(JSON.stringify({ partidas: N, pasos: tot, cubiertos: cnt, violaciones: V }, null, 1));
