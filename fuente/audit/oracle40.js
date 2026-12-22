// ORÁCULO 40 (independiente): paquete PWA / modo sin conexión (la app que abre el iPhone desde GitHub Pages).
// Qué debe cumplirse para que «instalar → jugar sin red → actualizarse sola» funcione:
//  PW1 todo fichero del paquete (salvo sw.js) está en la lista de precaché y todo lo de la lista existe  PW2 todo recurso local que la página pide (src, href, importmap, fetch, imágenes, scripts dinámicos) existe y está en la lista
//  PW3 la página no depende de ninguna URL externa (sin red no cargaría)  PW4 manifiesto válido (iconos con el tamaño real, start_url relativo, standalone) y etiquetas de iOS  PW5 registro del service worker con búsqueda activa y barra «Hay una versión nueva / Actualizar»
//  PW6 comportamiento del service worker en un entorno simulado: instalación atómica, skipWaiting, activación que borra versiones viejas y solo las suyas, respuesta desde caché, fallback de navegación, 503 sin red
//  PW7 la versión cambia al cambiar cualquier fichero y es estable si nada cambia (compilación determinista)  PW8 tamaño total razonable para la caché del iPhone
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process'), crypto = require('crypto');
const ROOT = process.env.PWAROOT || '/home/claude/barrage/pwa'; const V = {}, cnt = {}; const ck = (id, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { V[id] = V[id] || { n: 0, ex: what + ': esperado ' + JSON.stringify(want) + ' obtenido ' + JSON.stringify(got) }; V[id].n++; } else cnt[id] = (cnt[id] || 0) + 1; };
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.relative(ROOT, path.join(d, e.name)).split(path.sep).join('/')]);
const files = walk(ROOT).sort(); const sw = fs.readFileSync(ROOT + '/sw.js', 'utf8');
const FILES = JSON.parse(sw.match(/const FILES=(\[.*?\]);/s)[1]); const Vv = sw.match(/const V='([^']+)'/)[1];
const norm = (u) => u.replace(/^\.\//, ''); const pre = new Set(FILES.map(norm).filter(x => x !== ''));
// PW1
ck('PW1', 'ficheros del paquete sin precaché', files.filter(f => f !== 'sw.js' && !pre.has(f)), []); ck('PW1', 'precaché sin fichero', [...pre].filter(f => !fs.existsSync(path.join(ROOT, f))), []); ck('PW1', 'la raíz "./" está en la lista (navegación)', FILES.includes('./'), true);
ck('PW1', 'versión con formato', /^barrage-[0-9a-f]{10}$/.test(Vv), true);
// PW2/PW3
const html = fs.readFileSync(ROOT + '/index.html', 'utf8'), bundle = fs.readFileSync(ROOT + '/bundle.js', 'utf8'), meshes = fs.readFileSync(ROOT + '/meshes.js', 'utf8');
const refs = new Set(); for (const m of html.matchAll(/(?:src|href)="([^"#]+)"/g)) refs.add(m[1]); for (const m of html.matchAll(/"(\.\/lib\/[^"]+)"/g)) refs.add(m[1]);
for (const m of html.matchAll(/(?:fetch|load)\(\s*'([^'$`{]+\.(?:json|jpg|png|js|pdf))'/g)) refs.add(m[1]); for (const m of html.matchAll(/\.src\s*=\s*'([^']+)'/g)) refs.add(m[1]); for (const m of html.matchAll(/'((?:lib|docs)\/[A-Za-z0-9_.\-]+)'/g)) refs.add(m[1]);
for (const m of html.matchAll(/(map(?:_[a-z0-9]+)?\.jpg)/g)) refs.add(m[1]);
const local = [...refs].filter(r => !/^(https?:|data:|blob:|#|mailto:)/.test(r)); ck('PW2', 'recursos locales referenciados que faltan', local.filter(r => !fs.existsSync(path.join(ROOT, r.replace(/^\.\//, '').split('?')[0]))), []);
ck('PW2', 'recursos locales referenciados fuera de la precaché', local.filter(r => !pre.has(norm(r).split('?')[0]) && norm(r) !== 'sw.js' && norm(r) !== ''), []);
const idx = JSON.parse(fs.readFileSync(ROOT + '/docs/index.json', 'utf8')); ck('PW2', 'docs/index.json con documentos', Array.isArray(idx) && idx.length >= 3, true);
for (const f of ['docs/base.pdf', 'docs/leeghwater.pdf', 'docs/far.pdf', 'docs/nile.pdf', 'docs/colorado.pdf', 'docs/duel.pdf', 'docs/geo.pdf']) ck('PW2', f + ' es un PDF', fs.existsSync(path.join(ROOT, f)) && fs.readFileSync(path.join(ROOT, f)).slice(0, 4).toString() === '%PDF', true);
const ext = (t) => [...t.matchAll(/https?:\/\/[^\s"'`<>)\\]+/g)].map(m => m[0]).filter(u => !/w3\.org|^https?:\/\/\$\{/.test(u));
ck('PW3', 'URLs externas en index.html', ext(html), []); ck('PW3', 'URLs externas en bundle.js', ext(bundle), []); ck('PW3', 'URLs externas en meshes.js', ext(meshes), []); ck('PW3', 'URLs externas en sw.js', ext(sw), []);
const imp = JSON.parse(html.match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports; ck('PW3', 'importmap local', Object.values(imp).every(v => v.startsWith('./lib/') && fs.existsSync(path.join(ROOT, v))), true);
// PW4
const man = JSON.parse(fs.readFileSync(ROOT + '/manifest.webmanifest', 'utf8')); ck('PW4', 'manifiesto básico', [man.display, man.start_url, man.scope, !!man.name, !!man.short_name], ['standalone', './', './', true, true]);
const png = (f) => { const b = fs.readFileSync(path.join(ROOT, f)); return b.slice(1, 4).toString() === 'PNG' ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null; };
for (const ic of man.icons) { ck('PW4', 'icono ' + ic.src, png(ic.src), ic.sizes.split('x').map(Number)); } ck('PW4', 'apple-touch-icon 180', png('apple-touch-icon.png'), [180, 180]);
for (const t of [/<link rel="manifest" href="manifest\.webmanifest"/, /<link rel="apple-touch-icon" href="apple-touch-icon\.png"/, /name="viewport"/, /apple-mobile-web-app-capable/]) ck('PW4', 'etiqueta ' + t, t.test(html), true);
// PW5
ck('PW5', 'registro con updateViaCache none', /register\('sw\.js',\{updateViaCache:'none'\}\)/.test(html), true); ck('PW5', 'búsqueda al volver a primer plano y cada 30 min', [/visibilitychange/.test(html), /pageshow/.test(html), /30\*60\*1000/.test(html)], [true, true, true]);
ck('PW5', 'barra de nueva versión', [/Hay una versión nueva/.test(html), /Actualizar/.test(html), /location\.reload/.test(html), /controllerchange/.test(html)], [true, true, true, true]); ck('PW5', 'no recarga sola a mitad de partida', /controllerchange',function\(\)\{if\(!hadCtl\)/.test(html), true);
// PW6: service worker en entorno simulado
async function simSW(failUrl, online) {
  const stores = {}; const log = { skip: 0, claim: 0, deleted: [], added: [] }; const listeners = {};
  const caches = { keys: async () => Object.keys(stores), delete: async (k) => { log.deleted.push(k); delete stores[k]; return true; }, open: async (k) => { stores[k] = stores[k] || new Map(); const st = stores[k]; return { addAll: async (reqs) => { for (const r of reqs) { if (failUrl && r.url === failUrl) throw new Error('fallo'); st.set(r.url, 'R:' + r.url); log.added.push(r.url); } }, match: async (r, opt) => { const u = typeof r === 'string' ? r : r.url; if (u.includes('?') && !(opt && opt.ignoreSearch)) return undefined; const k2 = u.split('?')[0]; return st.get(k2) || st.get(new URL(k2, 'https://h/').href) || undefined; } }; } };
  class Request { constructor(u, o) { this.url = new URL(u, 'https://h/').href; this.method = 'GET'; this.mode = (o && o.mode) || 'cors'; } } class Response { constructor(b, o) { this.body = b; this.status = (o && o.status) || 200; } }
  const ctx = { self: { addEventListener: (t, f) => { listeners[t] = f; }, registration: { active: true }, skipWaiting: () => { log.skip++; return Promise.resolve(); }, clients: { claim: async () => { log.claim++; }, matchAll: async () => [] }, location: { origin: 'https://h' } }, caches, clients: { matchAll: async () => [] }, Request, Response, URL, location: { origin: 'https://h' }, fetch: async (r) => { if (!online) throw new Error('offline'); return 'NET:' + r.url; }, console };
  ctx.self.caches = caches; vm.createContext(ctx); vm.runInContext(sw, ctx);
  const ev = (extra) => { let p; return Object.assign({ waitUntil: (x) => { p = x; }, respondWith: (x) => { p = x; }, get p() { return p; } }, extra); };
  return { listeners, stores, log, ev, Request };
}
(async () => {
  let s1 = await simSW(null, true), e = s1.ev(); s1.listeners.install(e); await e.p; ck('PW6', 'instalación: precachea todo y activa', [s1.log.added.length, s1.log.skip], [FILES.length, 1]);
  s1 = await simSW('https://h/map_nile.jpg', true); e = s1.ev(); let failed = false; s1.listeners.install(e); try { await e.p; } catch (x) { failed = true; } ck('PW6', 'instalación atómica: si falla un fichero, no se activa (sin skipWaiting)', [failed, s1.log.skip], [true, 0]);
  s1 = await simSW(null, true); s1.stores['barrage-vieja'] = new Map(); s1.stores['otra-app'] = new Map(); s1.stores[Vv] = new Map(); e = s1.ev(); s1.listeners.activate(e); await e.p; ck('PW6', 'activación: borra solo versiones viejas de esta app', [s1.log.deleted.sort(), s1.log.claim, Object.keys(s1.stores).sort()], [['barrage-vieja'], 1, [Vv, 'otra-app'].sort()]);
  s1 = await simSW(null, false); e = s1.ev(); s1.listeners.install(e); await e.p;
  const fe = (url, mode) => { const r = new s1.Request(url, { mode }); const ev2 = s1.ev({ request: r }); s1.listeners.fetch(ev2); return ev2.p; };
  ck('PW6', 'sin red: responde un fichero precacheado (con ?query)', await fe('https://h/bundle.js?x=1'), 'R:https://h/bundle.js'); ck('PW6', 'sin red: navegación a una ruta → index.html', await fe('https://h/otra', 'navigate'), 'R:https://h/index.html');
  const miss = await fe('https://h/no-existe.js'); ck('PW6', 'sin red y sin caché: 503', miss && miss.status, 503);
  const s2 = await simSW(null, true); await (async () => { const e2 = s2.ev(); s2.listeners.install(e2); await e2.p; })(); const r2 = new s2.Request('https://h/otro.js'); const ev3 = s2.ev({ request: r2 }); s2.listeners.fetch(ev3); ck('PW6', 'con red y sin caché: va a la red', await ev3.p, 'NET:https://h/otro.js');
  const ex = new s2.Request('https://otro.com/x.js'); let intercepted = false; const ev4 = s2.ev({ request: ex }); ev4.respondWith = () => { intercepted = true; }; s2.listeners.fetch(ev4); ck('PW6', 'no intercepta otros orígenes', intercepted, false);
  // PW8
  const total = files.reduce((a, f) => a + fs.statSync(path.join(ROOT, f)).size, 0); ck('PW8', 'tamaño total ≤ 60 MB', total <= 60 * 1024 * 1024, true);
  // PW7: la versión cambia al cambiar un fichero y es estable
  if (!process.env.NOBUILD) { const tmp = '/tmp/o40_ui'; cp.execSync('rm -rf ' + tmp + ' && mkdir -p ' + tmp + ' && cp -r ' + (process.env.UIDIR || '/home/claude/barrage/ui') + ' ' + tmp + '/ui && mkdir -p ' + tmp + '/pwa', { stdio: 'ignore' });
    const b1 = () => { cp.execSync('cd ' + tmp + '/ui && python3 build_pwa.py', { stdio: 'ignore' }); return fs.readFileSync(tmp + '/pwa/sw.js', 'utf8').match(/const V='([^']+)'/)[1]; };
    const v1 = b1(), v1b = b1(); ck('PW7', 'compilación determinista (misma versión dos veces)', v1b, v1); fs.appendFileSync(tmp + '/ui/bundle.js', '\n//cambio'); const v2 = b1(); ck('PW7', 'cambia al modificar un fichero', v2 !== v1, true);
    fs.appendFileSync(tmp + '/ui/map.jpg', Buffer.from([0])); const v3 = b1(); ck('PW7', 'cambia al modificar una imagen', v3 !== v2, true); }
  const k = Object.keys(V); console.log('oráculo 40 (PWA y modo sin conexión): ' + files.length + ' ficheros, versión ' + Vv + '; comprobaciones ok: ' + Object.values(cnt).reduce((a, b) => a + b, 0) + '; violaciones: ' + k.length); k.forEach(x => console.log('  ' + x + ' (' + V[x].n + '): ' + V[x].ex.slice(0, 400))); process.exit(k.length ? 1 : 0);
})();
