// My Router for iPhone. Runs in the free Scriptable app. Built by ios/build.js
const VERSION = "__VERSION__", PAGE = "__PAGE__";
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const fm = FileManager.local(), file = fm.joinPath(fm.documentsDirectory(), 'my-router.json');
const box = fm.joinPath(fm.cachesDirectory(), 'my-router'); if (!fm.fileExists(box)) fm.createDirectory(box, true);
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
    if (a.v && fm.fileExists(f)) return { st: 200, t: fm.readString(f) };
    const r = await ops.http({ m: 'GET', host: a.host, u: a.u });
    if (a.v && r.st === 200 && r.t && !/^\s*<(!doctype|html)/i.test(r.t)) fm.writeString(f, r.t);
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

const ui = new WebView(), wait = (ms) => new Promise((ok) => Timer.schedule(ms, false, ok));
const js = (x) => JSON.stringify(x === undefined ? null : x).replace(/\u2028|\u2029/g, '');
let open = true, up = false, problem = '';
// The router page is only ever opened by the code in the page. When it wants to move on, that is handed over instead
ui.shouldAllowRequest = (r) => {
  if (!up || !/^https?:/i.test(r.url)) return true;
  ui.evaluateJavaScript('onNav(' + js(r.url) + ')').catch(() => { }); return false;
};
const first = db.routers.filter((x) => local(x.ip))[0];
const state = js({ kv: db.kv, routers: db.routers, ua: UA }).replace(/</g, '\\u003c');
const loading = ui.loadHTML(PAGE.replace('"__STATE__"', () => state), 'https://' + (first ? first.ip : '192.168.1.1') + '/');
const closed = ui.present(true).then(() => { open = false; }); // on screen at once, filled a moment later
await loading; up = true;
async function serve() {
  let quiet = 0;
  while (open) {
    const s = await ui.evaluateJavaScript('N.take()');
    if (s) { quiet = 0; for (const o of JSON.parse(s)) answer(o); } else quiet++;
    await wait(quiet < 60 ? 20 : quiet < 200 ? 60 : 200);
  }
}
async function answer(o) {
  let r; try { r = await ops[o.op](o.a); } catch (e) { r = { err: String(e).slice(0, 160) }; }
  if (open) try { await ui.evaluateJavaScript('N.got(' + o.i + ',' + js(r) + ')'); } catch (e) { }
}
serve().catch((e) => { problem = String(e); });
await closed;
if (problem) { const a = new Alert(); a.title = 'My Router ' + VERSION; a.message = problem; a.addAction('OK'); await a.present(); }
Script.complete();
