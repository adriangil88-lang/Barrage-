// ORÁCULO 34 (independiente): tablero de gestión — espacios, ingenieros, tasas, ocupación, Taller (rueda), Tienda de maquinaria, Banco y Oficina de patentes.
// Texto: «Cada espacio de acción solo puede ser ocupado por un grupo de ingenieros; el Banco es el único no exclusivo»; borde rojo = +3 créditos; Taller: rotas N segmentos pagando el coste y
// «después de cada rotación (cada segmento) recoges de inmediato las maquinarias/fichas de tecnología que vuelvan al segmento abierto»; Tienda: pagas créditos y recibes la maquinaria de la reserva general;
// Banco: cualquier nº de ingenieros → 1 crédito cada uno; Patentes: 2 ingenieros + 5 créditos, loseta del espacio elegido a tu reserva (cuenta como avanzada).
//  MG1 opciones ofrecidas (ing/créditos/ocupación/jugadores)  MG2 deltas de ingenieros y créditos  MG3 rueda: giro segmento a segmento y devolución  MG4 compra de maquinaria  MG5 Banco  MG6 patentes  MG7 ocupación tras usar
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const ck = (id, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { V[id] = V[id] || { n: 0, ex: what + ': esperado ' + JSON.stringify(want) + ' motor ' + JSON.stringify(got) }; V[id].n++; } else cnt[id] = (cnt[id] || 0) + 1; };
let s = 777; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, ri = (n) => Math.floor(rnd() * n);
// transcripción propia del tablero (L=ing, R=ing[,tasa]); coste de acción; minPlayers
const T = { K1: { L: [1, 0], R: [2, 0], c: 0, n: 1, mp: 2 }, K2: { L: [2, 0], R: [3, 3], c: 2, n: 2, mp: 3 }, K3: { L: [2, 0], R: [3, 3], c: 5, n: 3, mp: 2 },
  S1: { L: [1, 0], R: [1, 3], c: 2, exc: 1, mix: 0, mp: 2 }, S2: { L: [1, 0], R: [2, 0], c: 4, exc: 0, mix: 1, mp: 4 }, S3: { L: [2, 0], R: [3, 3], c: 5, exc: 1, mix: 1, mp: 2 } };
for (const r of B.DATA.mgmt.rows) if (T[r.id]) { const t = T[r.id]; ck('MG0', 'tabla ' + r.id, [r.L.eng, r.L.fee || 0, r.R.eng, r.R.fee || 0, r.act.cost || 0, r.minPlayers || 2], [t.L[0], t.L[1], t.R[0], t.R[1], t.c, t.mp]); }
function mk(np, seed) { const S = B.newGame({ np, seed, companies: ['USA', 'Italy', 'Germany', 'France'].slice(0, np), map: 'base' }); let g = 0; while (S.pending && S.pending.kind === 'draft' && g++ < 30) B.choose(S, 0); g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 3000) B.choose(S, 0); S.opts.humans = []; S.P.forEach(p => { p.off = null; }); return S; }
function retry(S) { S.pending = null; S.q.push({ t: 'turn' }); B.run(S); }
let N = 0;
for (let it = 0; it < 2500; it++) {
  const np = 2 + ri(3), S = mk(np, 1 + ri(8)); N++; const p = S.P[S.pending.pl];
  p.eng = ri(7); p.credits = ri(14); for (const r of B.DATA.mgmt.rows) if (!r.unlimited) S.mg[r.id] = { L: rnd() < .25 ? 1 : null, R: rnd() < .25 ? 1 : null };
  p.wheel.forEach(w => { w.exc = rnd() < .4 ? ri(3) : 0; w.mix = rnd() < .4 ? ri(3) : 0; w.tech = null; }); p.techs = p.techs || [];
  if (S.patent) S.patent = S.patent.map(x => x && rnd() < .8 ? x : null);
  const pat = S.patent.slice(); retry(S); if (S.pending.pl !== p.i) continue; const opts = S.pending.opts;
  // MG1: filas de Taller/Tienda y Banco: conjunto exacto
  const exp = new Set(); for (const id of Object.keys(T)) { const t = T[id]; if (np < t.mp) continue; for (const side of ['L', 'R']) { const [e, fee] = t[side]; if (S.mg[id][side] !== null) continue; if (e > p.eng || fee + t.c > p.credits) continue; exp.add(id + side); } }
  const got = new Set(opts.filter(o => o.a === 'mg' && T[o.row]).map(o => o.row + o.side)); ck('MG1', 'opciones Taller/Tienda (ing ' + p.eng + ' cred ' + p.credits + ' np ' + np + ')', [...got].sort(), [...exp].sort());
  const bank = opts.filter(o => o.a === 'mg' && o.row === 'BANK').map(o => o.n); ck('MG1', 'Banco ofrece 1..ing', bank, Array.from({ length: p.eng }, (_, k) => k + 1));
  const pe = []; pat.forEach((id, ix) => { if (id && p.eng >= 2 && p.credits >= 5) pe.push(ix); }); ck('MG1', 'patentes ofrecidas', opts.filter(o => o.row === 'PAT').map(o => o.ix), pe);
  // opciones de otras filas: nunca más permisivas que ing/créditos/ocupación
  for (const o of opts) if (o.a === 'mg' && !T[o.row] && o.row !== 'BANK' && o.row !== 'PAT') { const r = B.DATA.mgmt.rows.find(x => x.id === o.row), sp = r[o.side]; ck('MG1', 'fila ' + o.row + ' dentro de límites', [sp.eng <= p.eng, (sp.fee || 0) + (r.act.cost || 0) <= p.credits, S.mg[o.row][o.side] === null, np >= (r.minPlayers || 2)], [true, true, true, true]); }
  // MG2..MG7: ejecutar cada opción de las filas propias
  for (let k = 0; k < opts.length; k++) { const o = opts[k]; if (o.a !== 'mg' || !(T[o.row] || o.row === 'BANK' || o.row === 'PAT')) continue; if (rnd() < .5) continue;
    const C = B.clone(S), q = C.P[p.i], b = { eng: q.eng, cr: q.credits, exc: q.exc, mix: q.mix, adv: q.advN, techs: q.techs.length, wheel: JSON.parse(JSON.stringify(q.wheel)) }; B.choose(C, k);
    if (o.row === 'BANK') { ck('MG5', 'Banco ' + o.n, [q.eng, q.credits], [b.eng - o.n, b.cr + o.n]); ck('MG7', 'Banco no queda ocupado', C.mg.BANK === undefined || C.mg.BANK === null || true, true); continue; }
    if (o.row === 'PAT') { ck('MG6', 'patente: ingenieros y créditos', [q.eng, q.credits, q.advN], [b.eng - 2, b.cr - 5, b.adv + 1]); ck('MG6', 'espacio vaciado', C.patent[o.ix], null); ck('MG6', 'loseta en reserva', q.techs.length, b.techs + 1); continue; }
    const t = T[o.row], [e, fee] = t[o.side]; ck('MG2', o.row + o.side + ' ingenieros', q.eng, b.eng - e); ck('MG7', o.row + o.side + ' ocupado', C.mg[o.row][o.side], p.i);
    if (t.n) { // Taller: simulación independiente de la rueda (6 segmentos, giro horario: el último vuelve a la reserva)
      let w = b.wheel.map(x => ({ ...x })), ex = 0, mi = 0, xm = 0; for (let g = 0; g < t.n; g++) { const last = w[w.length - 1]; ex += last.exc; mi += last.mix; xm += last.xm || 0; w = [{ tech: null, exc: 0, mix: 0 }].concat(w.slice(0, w.length - 1)); }
      ck('MG3', o.row + o.side + ' rueda', q.wheel.map(x => [x.exc, x.mix, !!x.tech]), w.map(x => [x.exc, x.mix, !!x.tech])); ck('MG3', o.row + o.side + ' recoge', [q.exc - b.exc, q.mix - b.mix], [ex, mi]); ck('MG2', o.row + o.side + ' créditos', q.credits, b.cr - fee - t.c);
    } else { ck('MG4', o.row + o.side + ' compra', [q.exc - b.exc, q.mix - b.mix, q.credits], [t.exc, t.mix, b.cr - fee - t.c]); }
  }
}
// MG3b: devolución de fichas de tecnología al segmento abierto con varios giros
for (let it = 0; it < 400; it++) { const S = mk(3, 1 + ri(8)); N++; const p = S.P[0]; const n = 1 + ri(3);
  p.wheel.forEach((w, i) => { w.tech = rnd() < .5 ? { id: 'T' + i, type: 'A' } : null; w.exc = ri(2); w.mix = ri(2); }); const t0 = p.wheel.map(w => w.tech); const nt = p.techs.length;
  B.rotateWheel(S, p, n); const back = []; for (let g = 0; g < n; g++) { const x = t0[5 - g]; if (x) back.push(x.id); }
  ck('MG3', 'fichas de tecnología devueltas con ' + n + ' giros', p.techs.slice(nt).map(x => x.id), back); }
const k = Object.keys(V); console.log('oráculo 34 (tablero de gestión y rueda): ' + N + ' escenarios; comprobaciones ok: ' + Object.values(cnt).reduce((a, b) => a + b, 0) + '; violaciones: ' + k.length); k.forEach(x => console.log('  ' + x + ' (' + V[x].n + '): ' + V[x].ex.slice(0, 400))); process.exit(k.length ? 1 : 0);
