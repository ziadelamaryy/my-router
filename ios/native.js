// My Router for iPhone. Runs in the free Scriptable app. Built by ios/build.js
const VERSION = "__VERSION__", BUILD = "__BUILD__", UPDATES = "__UPDATES__", REPORT = "__REPORT__";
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
  async update() { return update(); },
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
// The whole interface loaded before it was shown stayed black on a real iPhone the first time, while a small page never did.
// So a small page is opened and shown first, and the interface is written into it once it is really on the screen
const SHELL = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1"></head><body style="margin:0;background:#f4f5f8;color:#17335c"><p style="font:600 22px -apple-system,sans-serif;text-align:center;margin-top:30vh">My Router</p><script>window.drawn=0;window.touched=0;(function look(){if(document.hidden||!window.innerHeight)return setTimeout(look,100);requestAnimationFrame(function(){requestAnimationFrame(function(){window.drawn=1})})})();addEventListener('touchstart',function(){window.touched=1},true)</script></body></html>`;
const t0 = Date.now(), log = [], note = (x) => log.push(((Date.now() - t0) / 1000).toFixed(1) + ' ' + x);
const shell = () => limit(ui.loadHTML(SHELL, 'https://' + (first ? first.ip : '192.168.1.1') + '/'), 5000);
let touched = 0;
note('build ' + BUILD + ' iOS ' + Device.systemVersion());
for (let k = 1; ; k++) {
  ui = new WebView(); ui.shouldAllowRequest = guard;
  try { await shell(); note('shell'); break; } catch (e) { note('shell ' + e); if (k > 2) throw e; }
}
const closed = ui.present(true).then(() => { open = false; note('closed'); });
async function see() { return JSON.parse(await limit(ui.evaluateJavaScript('JSON.stringify({d:window.drawn,p:window.painted,h:document.hidden?1:0,w:innerWidth+"x"+innerHeight,t:window.touched,n:document.body.innerText.length,l:window.loaded?1:0})'), 2000)); }
async function fill() {
  for (let k = 0; k < 3 && open; k++) {
    for (let i = 0; i < 12 && open; i++) { await wait(150); let v = null; try { v = await see(); } catch (e) { note('see ' + e); } if (v && v.d) { note('drawn ' + JSON.stringify(v)); k = 9; break; } }
    if (k < 9 && open) { note('not drawn'); if (k < 2) try { await shell(); } catch (e) { note(String(e)); } }
  }
  if (!open) return;
  await ui.evaluateJavaScript('document.open();document.write(' + js(html) + ');document.close();1');
  up = true; note('written');
  for (let i = 0; i < 6 && open; i++) { await wait(1500); if (open) try { const v = await see(); touched = touched || v.t; note(JSON.stringify(v)); } catch (e) { note('see ' + e); } }
}
fill().catch((e) => { problem = String(e); note(problem); });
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
serve().catch((e) => { problem = String(e); });
// Looks for a newer build and keeps it for the next opening. Asked for by the page as soon as its data is on screen, or when the user asks
let running = null;
const update = () => running || (running = look().catch((e) => ({ s: 'noinfo', why: String(e).slice(0, 160) })).then((r) => { running = null; return r; }));
async function look() {
  if (!UPDATES) return { s: 'none' };
  const m = saved(); if (m && m.build === BUILD && m.tries) { m.tries = 0; fm.writeString(upd('json'), js(m)); } // this build opened and works
  const get = (f) => { const r = new Request(UPDATES + f); r.timeoutInterval = 60; return r; };
  const n = await get('iphone.json').loadJSON(), v = n.version || '';
  if (!(n.build > BUILD)) return { s: 'none' };
  if (m && m.build >= n.build) return { s: m.tries < 2 ? 'ready' : 'none', v: v };
  if (open && up) ui.evaluateJavaScript('window.onUpd&&onUpd(' + js({ s: 'load', v: v }) + ')').catch(() => { });
  const t = await get('my-router.js').loadString();
  if (t.length !== n.size || !t.trim().endsWith('// end ' + n.build)) throw new Error('incomplete'); // or a page saying something else
  fm.writeString(upd('js'), t); fm.writeString(upd('json'), js({ build: n.build, tries: 0 }));
  return { s: 'ready', v: v };
}
// Also when signing in never works, because the fix for that arrives this way
wait(20000).then(() => { if (open && up) update(); });
await closed;
if (REPORT && !touched) { // closed without being touched: probably the black page
  const a = new Alert(); a.title = 'الصفحة كانت سودا؟'; a.message = 'لو أيوه، انسخ التقرير وابعته في الشات'; a.addAction('انسخ التقرير'); a.addCancelAction('لا، كانت تمام');
  if (await a.present() === 0) Pasteboard.copy(log.join('\n'));
}
if (problem && fallback) throw new Error(problem);
if (problem) { const a = new Alert(); a.title = 'My Router ' + VERSION; a.message = problem; a.addAction('OK'); await a.present(); }
}
if (globalThis.myRouterNew) await main(true); else await start();
Script.complete();
// end __BUILDN__
