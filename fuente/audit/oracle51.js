// ORÁCULO 51 (método distinto: TRAZABILIDAD reglamento → oráculos). No ejecuta partidas: lee las frases de reglas de los reglamentos (OCR de base, Leeghwater,
// Far Companies, Geological), las clasifica por TEMA y comprueba qué oráculos/pruebas vigilan cada tema; lista las frases que ningún tema vigila.
// TR1 cada tema tiene ≥1 oráculo que existe, está en run_all.sh y contiene la prueba (evidencia) que dice cubrir el tema  TR2 todo oráculo con prueba de mutación (mutate_oNN.py) la tiene ejecutable y referenciada
// TR3 nº de frases sin tema ≤ UMBRAL (se rebaja cuando se cierran huecos)  TR4 cada tema tiene ≥1 frase del reglamento (no hay temas fantasma)  Escribe audit/COBERTURA.md.
const fs = require('fs'), path = require('path'); const A = __dirname + '/'; const PDF = process.env.PDF || '/home/claude/barrage_work/pdf/';
const V = {}, cnt = {}; const ck = (id, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { V[id] = V[id] || { n: 0, ex: what + ': esperado ' + JSON.stringify(want) + ' obtenido ' + JSON.stringify(got) }; V[id].n++; } else cnt[id] = (cnt[id] || 0) + 1; };
const T = require('./oracle51_temas.js');
const runAll = fs.readFileSync(A + 'run_all.sh', 'utf8');
const SRC = [['ocr1.txt', 'Base'], ['ocr2.txt', 'Leeghwater'], ['ocr3.txt', 'Far Companies'], ['ocr7.txt', 'Geological']];
const sents = [];
for (const [f, nm] of SRC) { if (!fs.existsSync(PDF + f)) continue; const lines = fs.readFileSync(PDF + f, 'utf8').split('\n'); let buf = '', start = 0;
  const flush = () => { for (const s of buf.split(/(?<=[.!?])\s+/)) { const w = s.trim().split(/\s+/); if (w.length < 6) continue; const ok = w.filter(x => /^[A-Za-z’'()\-]+[.,;:!?]?$/.test(x)).length / w.length; if (ok < 0.8) continue; if (!/\b(must|may|can|cannot|only|each|if|when|after|before|never|always|at least|up to|any|all|choose|place|take|gain|pay|score|receive|move|build|produce)\b/i.test(s)) continue; sents.push({ src: nm, line: start, s: s.trim() }); } buf = ''; };
  lines.forEach((l, i) => { if (!l.trim()) { flush(); return; } if (!buf) start = i + 1; buf += ' ' + l.trim(); }); flush(); }
const by = {}; const sin = [];
for (const x of sents) { const hit = T.filter(t => t.re.test(x.s)); if (!hit.length) sin.push(x); for (const t of hit) (by[t.id] = by[t.id] || []).push(x); }
const mutOf = (f) => { const m = f.match(/^oracle(\d*)\.js$/); return m && fs.existsSync(A + 'mutate_o' + m[1] + '.py') ? 'mutate_o' + m[1] + '.py' : null; };
const rows = [];
for (const t of T) { ck('TR4', 'tema ' + t.id + ' tiene frases', (by[t.id] || []).length > 0, true);
  const cov = t.cov.map(([f, ev]) => { const ex = fs.existsSync(A + f); const txt = ex ? fs.readFileSync(A + f, 'utf8') : ''; ck('TR1', t.id + ': ' + f + ' existe, está en run_all.sh y contiene «' + ev + '»', [ex, new RegExp('\\b' + f.replace('.js', '') + '\\b').test(runAll) || /^(examples_test|directed2_test|refgame)/.test(f) , new RegExp(ev, 'i').test(txt)], [true, true, true]); return f + (mutOf(f) ? ' ✔mut' : ''); });
  const nm = cov.filter(x => x.includes('✔mut')).length; rows.push([t.id, t.name, (by[t.id] || []).length, cov.join(', ') + (t.cov.length && nm < 2 ? ' ⚠ <2 con mutación' : '')]); }
for (const f of fs.readdirSync(A).filter(x => /^mutate_o\d+\.py$/.test(x))) ck('TR2', f + ' tiene su oráculo', fs.existsSync(A + f.replace('mutate_o', 'oracle').replace('.py', '.js')), true);
const UMBRAL = +(process.env.UMBRAL || 0); ck('TR3', 'frases sin tema (' + sin.length + ') ≤ umbral', sin.length <= UMBRAL, true);
let md = '# COBERTURA — trazabilidad reglamento → oráculos (generado por oracle51.js)\n\nFrases de regla analizadas: ' + sents.length + '. Con tema vigilado: ' + (sents.length - sin.length) + '. **Sin tema (sin vigilar o no clasificadas): ' + sin.length + '.**\n\n| Tema | Descripción | Frases | Oráculos (✔mut = con prueba de mutación) |\n|---|---|---|---|\n' + rows.map(r => '| ' + r.join(' | ') + ' |').join('\n') + '\n\n## Frases sin tema\n' + sin.map(x => '- [' + x.src + ' l.' + x.line + '] ' + x.s.slice(0, 220)).join('\n') + '\n';
fs.writeFileSync(A + 'COBERTURA.md', md);
const k = Object.keys(V); console.log('oráculo 51 (trazabilidad reglamento → oráculos): ' + sents.length + ' frases, ' + T.length + ' temas, ' + sin.length + ' sin tema; comprobaciones ok: ' + Object.values(cnt).reduce((a, b) => a + b, 0) + '; violaciones: ' + k.length); k.forEach(x => console.log('  ' + x + ' (' + V[x].n + '): ' + V[x].ex)); process.exit(k.length ? 1 : 0);
