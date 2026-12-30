// My Router for iPhone. Runs in the free Scriptable app. Built by ios/build.js
const VERSION = "__VERSION__", BUILD = "__BUILD__", UPDATES = "__UPDATES__";
function saved() {
  try { const fm = FileManager.local(), d = fm.documentsDirectory(), f = fm.joinPath(d, 'my-router-update.json'); return fm.fileExists(f) ? JSON.parse(fm.readString(f)) : null; } catch (e) { return null; }
}
// A newer version that was downloaded earlier runs instead of this one. If it fails to open twice, it is not used again
async function start() {
  const m = saved();
  if (!globalThis.myRouterNew && m && m.build > BUILD && m.tries < 2) {
    const fm = FileManager.local(), d = fm.documentsDirectory();
    m.tries++; fm.writeString(fm.joinPath(d, 'my-router-update.json'), JSON.stringify(m));
    globalThis.myRouterNew = true;
    try { await new (Object.getPrototypeOf(async function () { }).constructor)(fm.readString(fm.joinPath(d, 'my-router-update.js')))(); delete globalThis.myRouterNew; return; }
    catch (e) { delete globalThis.myRouterNew; m.tries = 9; fm.writeString(fm.joinPath(d, 'my-router-update.json'), JSON.stringify(m)); }
  }
  await main(false);
}
async function main(fallback) {
const PAGE = "__PAGE__";
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const fm = FileManager.local(), file = fm.joinPath(fm.documentsDirectory(), 'my-router.json');
let box = ''; try { box = fm.joinPath(fm.cacheDirectory(), 'my-router'); if (!fm.fileExists(box)) fm.createDirectory(box, true); } catch (e) { box = ''; }
const upd = (n) => fm.joinPath(fm.documentsDirectory(), 'my-router-update.' + n);
let db = { kv: {}, routers: [] };
try { if (fm.fileExists(file)) db = Object.assign(db, JSON.parse(fm.readString(file))); } catch (e) { }
const store = () => fm.writeString(file, JSON.stringify(db));
const once = {}; // passwords the user chose not to save
const key = (id) => 'my-router-' + id;
const local = (ip) => /^(10\.\d+|192\.168|172\.(1[6-9]|2\d|3[01]))\.\d+\.\d+$/.test(ip || '');
const jars = {};
function jar(host) {
  if (!jars[host]) { jars[host] = {}; try { if (Keychain.contains(key('c' + host))) jars[host] = JSON.parse(Keychain.get(key('c' + host))); } catch (e) { } }
  return jars[host];
}
const text = (c) => Object.keys(c).map((k) => k + '=' + c[k]).join('; ');

const ops = {
  // Private addresses only: nothing from the router page can reach the internet through here
  async http(a) {
    if (!local(a.host) || a.u.charAt(0) !== '/') return { err: 'address' };
    const r = new Request('https://' + a.host + a.u), c = jar(a.host), before = text(c), all = {};
    r.allowInsecureRequest = true; r.timeoutInterval = 12; r.method = a.m || 'GET';
    String(a.c || '').split('; ').forEach((x) => { const i = x.indexOf('='); if (i > 0) all[x.slice(0, i)] = x.slice(i + 1); });
    Object.assign(all, c);
    r.headers = Object.assign({}, a.h, { 'User-Agent': UA, Referer: 'https://' + a.host + '/', 'Accept-Language': 'en' }, Object.keys(all).length ? { Cookie: text(all) } : {});
    if (a.b && r.method !== 'GET') r.body = a.b;
    let t = '';
    try { t = await r.loadString(); } catch (e) { if (!r.response || !r.response.statusCode) return { err: String(e).slice(0, 160) }; }
    const s = r.response || {};
    for (const k of s.cookies || []) c[k.name] = k.value;
    if (text(c) !== before) Keychain.set(key('c' + a.host), JSON.stringify(c));
    return { st: s.statusCode, t: t || '', h: s.headers || {}, url: s.url || '' };
  },
  // The router's own scripts never change until its software does: kept on the phone
  async file(a) {
    const f = fm.joinPath(box, (a.host + a.u + a.v).replace(/[^A-Za-z0-9]+/g, '-').slice(-180));
    if (box && a.v && fm.fileExists(f)) return { st: 200, t: fm.readString(f) };
    const r = await ops.http({ m: 'GET', host: a.host, u: a.u });
    if (box && a.v && r.st === 200 && r.t && !/^\s*<(!doctype|html)/i.test(r.t)) fm.writeString(f, r.t);
    return r;
  },
  async pass(a) { return once[a.id] || (Keychain.contains(key(a.id)) ? Keychain.get(key(a.id)) : ''); },
  async setpass(a) {
    const k = key(a.id), old = Keychain.contains(k) ? Keychain.get(k) : '';
    if (a.keep) { Keychain.set(k, a.p); delete once[a.id]; } else { once[a.id] = a.p || once[a.id] || old; if (old) Keychain.remove(k); }
  },
  async delpass(a) { delete once[a.id]; if (Keychain.contains(key(a.id))) Keychain.remove(key(a.id)); },
  async nocookie(a) { jars[a.host] = {}; if (Keychain.contains(key('c' + a.host))) Keychain.remove(key('c' + a.host)); },
  async put(a) { if (a.v === '') delete db.kv[a.k]; else db.kv[a.k] = a.v; store(); },
  async routers(a) { db.routers = a.l; store(); },
  async copy(a) { Pasteboard.copy(a.t); },
  async settings() { Safari.open('App-prefs:WIFI'); }
};

let ui; const wait = (ms) => new Promise((ok) => Timer.schedule(ms, false, ok));
const js = (x) => JSON.stringify(x === undefined ? null : x).replace(/\u2028|\u2029/g, '');
let open = true, up = false, problem = '';
// The router page is only ever opened by the code in the page. When it wants to move on, that is handed over instead
const guard = (r) => {
  if (!up || !/^https?:/i.test(r.url)) return true;
  ui.evaluateJavaScript('onNav(' + js(r.url) + ')').catch(() => { }); return false;
};
const first = db.routers.filter((x) => local(x.ip))[0];
const state = js({ kv: db.kv, routers: db.routers, ua: UA }).replace(/</g, '\\u003c');
const html = PAGE.replace('"__STATE__"', () => state), limit = (p, ms) => Promise.race([p, wait(ms).then(() => { throw new Error('The page did not load'); })]);
// Shown only once it really has content. A page that does not come is loaded again
async function fill() {
  await limit(ui.loadHTML(html, 'https://' + (first ? first.ip : '192.168.1.1') + '/'), 6000);
  if (!await limit(ui.evaluateJavaScript('document.getElementById("m").innerText.length'), 3000)) throw new Error('The page is empty');
}
for (let k = 1; !up; k++) {
  ui = new WebView(); ui.shouldAllowRequest = guard;
  try {
    await fill(); up = true;
  } catch (e) { if (k > 2) throw e; }
}
const closed = ui.present(true).then(() => { open = false; });
async function serve() {
  let quiet = 0, bad = 0;
  while (open) {
    let s = ''; if (up) try { s = await ui.evaluateJavaScript('window.N?N.take():""'); bad = 0; } catch (e) { if (open && ++bad > 30) throw e; await wait(100); }
    if (s) { quiet = 0; for (const o of JSON.parse(s)) answer(o); } else quiet++;
    await wait(quiet < 60 ? 20 : quiet < 200 ? 60 : 200);
  }
}
async function answer(o) {
  let r; try { r = await ops[o.op](o.a); } catch (e) { r = { err: String(e).slice(0, 160) }; }
  if (open && up) try { await ui.evaluateJavaScript('window.N&&N.got(' + o.i + ',' + js(r) + ')'); } catch (e) { }
}
// On a real iPhone the first opening sometimes stayed black. The page says when it has really been drawn (painted); if not, it is loaded again on screen
async function drawn() {
  for (let k = 0; k < 3 && open; k++) {
    await wait(1500 + k * 1000); if (!open) return;
    let ok = 0; try { ok = await limit(ui.evaluateJavaScript('window.painted?1:0'), 1500); } catch (e) { }
    if (ok) return;
    up = false; try { await fill(); } catch (e) { } up = true;
  }
}
drawn();
serve().catch((e) => { problem = String(e); });
// This version opened and works: keep it, then look for a newer one. It is used the next time the app opens
async function update() {
  await wait(4000); if (!open || !await ui.evaluateJavaScript('document.getElementById("m").innerText.length')) return;
  const m = saved(); if (m && m.build === BUILD && m.tries) { m.tries = 0; fm.writeString(upd('json'), js(m)); }
  const get = (f) => { const r = new Request(UPDATES + f); r.timeoutInterval = 60; return r; };
  const n = await get('iphone.json').loadJSON();
  if (!(n.build > BUILD) || m && m.build >= n.build) return;
  const t = await get('my-router.js').loadString();
  if (t.length !== n.size || !t.trim().endsWith('// end ' + n.build)) return; // incomplete, or a page saying something else
  fm.writeString(upd('js'), t); fm.writeString(upd('json'), js({ build: n.build, tries: 0 }));
}
if (UPDATES) update().catch(() => { });
await closed;
if (problem && fallback) throw new Error(problem);
if (problem) { const a = new Alert(); a.title = 'My Router ' + VERSION; a.message = problem; a.addAction('OK'); await a.present(); }
}
if (globalThis.myRouterNew) await main(true); else await start();
Script.complete();
// end __BUILDN__
