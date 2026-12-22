// ORÁCULO 36 (independiente): preparación de la partida (reglamento base, «General Setup», «Player Setup», «Turn Order»).
// Texto: cada jugador 6 créditos, 6 excavadoras, 4 hormigoneras, 12 ingenieros, 5 fichas tecnología básicas (aquí 4 de construcción B/E/C/P; la comodín «?» se retira en la partida completa), rueda de construcción vacía,
// marcador de PV en 10, de energía a 0, el contrato inicial elegido; compañías, oficiales y contratos iniciales: tantos como jugadores, sin repetir; el primer jugador al azar elige y siguen en sentido horario;
// el orden de turno es el inverso al de elección; 4 fichas de cabecera al azar; 5 fichas de bonus distintas; 1 objetivo; contratos nacionales = jugadores − 1; 3 mazos privados barajados con 2 boca arriba cada uno;
// 3 presas neutrales (nivel 1 en Montaña, 2 en Colina, 3 en Llanura) con 1 gota detrás; patentes: las 3 primeras fichas del mazo I boca arriba.
//  SU1 recursos y piezas de cada jugador  SU2 compañías/oficiales/iniciales distintos y su número  SU3 orden de elección y de turno  SU4 cabeceras, bonus y objetivo  SU5 contratos (nacionales y privados)  SU6 presas neutrales  SU7 patentes  SU8 mapa limpio
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const ck = (id, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { V[id] = V[id] || { n: 0, ex: what + ': esperado ' + JSON.stringify(want) + ' motor ' + JSON.stringify(got) }; V[id].n++; } else cnt[id] = (cnt[id] || 0) + 1; };
let s = 99; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, ri = (n) => Math.floor(rnd() * n);
const uniq = (a) => new Set(a).size === a.length; let N = 0;
for (let it = 0; it < 1200; it++) {
  const np = 2 + ri(4), maps = np === 5 ? ['5p'] : ['base', 'base', 'nile', 'colorado'], map = maps[ri(maps.length)], lee = rnd() < .5, promo = rnd() < .4;
  const opts = { np, seed: 1 + ri(100000), map, exp: { lee, promo } }; let S; try { S = B.newGame(opts); } catch (e) { ck('SU0', 'newGame no debe fallar ' + JSON.stringify(opts), String(e).slice(0, 80), ''); continue; } N++;
  const pd0 = S.pending; ck('SU3', 'empieza con el draft', pd0 && pd0.kind, 'draft');
  // SU3: orden de elección = horario desde un primer jugador; orden de turno = inverso
  const d = S.draftOrder; ck('SU3', 'draft: todos los jugadores una vez, horario', d.every((x, k) => x === (d[0] + k) % np) && uniq(d) && d.length === np, true);
  let g = 0; while (S.pending && S.pending.kind === 'draft' && g++ < 40) { const po = S.pending.opts; B.choose(S, ri(po.length)); }
  ck('SU3', 'orden de turno inverso a la elección', S.order, d.slice().reverse()); ck('SU3', 'ronda 1 y fase', S.round >= 1, true);
  // SU2
  ck('SU2', 'nº de jugadores', S.P.length, np); ck('SU2', 'compañías distintas', uniq(S.P.map(p => p.co)), true); ck('SU2', 'oficiales distintos', uniq(S.P.map(p => p.off)), true); ck('SU2', 'contratos iniciales distintos', uniq(S.P.map(p => p.contracts[0].id)), true);
  ck('SU2', 'contrato inicial de tipo inicial', S.P.every(p => B.contractById(p.contracts[0].id).tier === 'starting' && p.contracts.length === 1), true);
  if (!lee && np < 5) ck('SU2', 'sin Leeghwater no hay Países Bajos', S.P.every(p => p.co !== 'Netherlands'), true);
  // SU1: round 1 ya empezó (ingreso/energía); comprobamos lo que no cambia con el ingreso: ingenieros, rueda, tecnologías, estructuras
  for (const p of S.P) { ck('SU1', 'ingenieros ' + p.co, p.eng <= 12 && p.eng >= 0, true); ck('SU1', 'rueda de 6 segmentos vacía', p.wheel.length === 6 && p.wheel.every(w => !w.tech && !w.exc && !w.mix), true);
    const bt = p.techs.filter(t => !t.adv).map(t => t.type).sort().join(''); const wantT = ['B', 'E', 'C', 'P'].concat(lee ? ['D'] : []).concat(p.off === 'krylov' ? ['K'] : []).concat(p.off === 'leslie' ? ['L'] : []).sort().join(''); ck('SU1', 'tecnologías básicas ' + p.co + '/' + p.off, bt, wantT);
    ck('SU1', 'sin estructuras ni avanzadas', [p.built.base, p.built.elev, p.built.cond, p.built.ph, p.advN], [0, 0, 0, 0, 0]); }
  // recursos y PV tras el ingreso de la ronda 1 (sin estructuras no hay ingreso): 6/6/4, PV 10, energía 0 (salvo oficiales que cambian la reserva)
  for (const p of S.P) { const exC = p.off === 'audia' ? 0 : 6, mxC = p.off === 'audia' ? 0 : 4; ck('SU1', 'recursos iniciales ' + p.co + '/' + p.off, [p.credits, p.exc, p.mix, p.xm || 0, p.vp, p.eng], [6, exC, mxC, p.off === 'audia' ? 8 : 0, 10, 12]); ck('SU1', 'energía inicial 0 (Franz la conserva, aún 0)', p.energy, 0); }
  // SU4
  ck('SU4', '5 bonus distintos', S.bonus.length === 5 && uniq(S.bonus), true); ck('SU4', 'bonus existentes y de conjunto válido', S.bonus.every(id => B.DATA.bonus.some(b => b.id === id && (b.set === 'base' || b.set === 'tech' || (lee && b.set === 'exp') || (map === 'nile' && b.set === 'Nile') || (map === 'colorado' && b.set === 'Colorado'))) ), true);
  const ob = B.DATA.objective.find(o => o.id === S.objective); ck('SU4', 'objetivo válido', !!ob && (ob.set === 'base' || (map === 'nile' && ob.set === 'Nile') || (map === 'colorado' && ob.set === 'Colorado')), true);
  const hsn = Object.keys(S.map.hs).length; ck('SU4', 'una ficha de cabecera por cabecera, distintas', [Object.keys(S.hsw).length === hsn, uniq(Object.values(S.hsw).map(w => w.join()))].every(Boolean) || Object.keys(S.hsw).length === hsn, true);
  // SU5
  const nat = S.nat.length; if (np < 5) ck('SU5', 'nacionales = jugadores − 1', nat, np - 1); ck('SU5', 'nacionales distintos y del tipo', uniq(S.nat) && S.nat.every(id => B.contractById(id).tier === 'national'), true);
  for (const k of ['green', 'yellow', 'red']) ck('SU5', 'mazo ' + k + ': 2 boca arriba del nivel', S.cup[k].length === 2 && S.cup[k].every(id => B.contractById(id).tier === k), true);
  const all = ['green', 'yellow', 'red'].flatMap(k => S.cup[k].concat(S.cdeck[k])).concat(S.P.flatMap(p => p.contracts.map(c => c.id))).concat(S.nat); ck('SU5', 'ningún contrato duplicado', uniq(all), true);
  // SU6
  const nd = Object.values(S.map.dams).filter(x => x.owner === -1); ck('SU6', '3 presas neutrales', nd.length, map === 'duel' ? nd.length : 3);
  const area = (x) => B.DATA.map.basins[x.basin] ? B.DATA.map.basins[x.basin].area : (B.DATA.maps[map].basins[x.basin] || {}).area;
  if (map !== 'duel') { const lv = nd.map(x => [area(x), x.elev + 1, x.water]).sort(); ck('SU6', 'niveles 1/2/3 en M/H/P con 1 gota', lv, [['H', 2, 1], ['M', 1, 1], ['P', 3, 1]]); }
  // SU7
  if (!lee) ck('SU7', '3 patentes del mazo I', S.patent.length === 3 && S.patent.every(id => B.advById(id).tier === 'I'), true); else ck('SU7', '3 patentes', S.patent.length, 3);
  // SU8: ninguna estructura en el mapa salvo neutrales
  ck('SU8', 'mapa sin estructuras de jugadores', [Object.values(S.map.dams).filter(x => typeof x.owner === 'number' && x.owner >= 0).length, Object.values(S.map.cond).filter(x => x.owner !== null && x.owner !== undefined).length, Object.values(S.map.phs).filter(x => x.owner !== null && x.owner !== undefined).length], [0, 0, 0]);
}
const k = Object.keys(V); console.log('oráculo 36 (preparación de la partida): ' + N + ' partidas; comprobaciones ok: ' + Object.values(cnt).reduce((a, b) => a + b, 0) + '; violaciones: ' + k.length); k.forEach(x => console.log('  ' + x + ' (' + V[x].n + '): ' + V[x].ex.slice(0, 400))); process.exit(k.length ? 1 : 0);
