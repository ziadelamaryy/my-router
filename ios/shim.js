// iPhone version: gives the interface the same "App" that the Android code gives it.
// The router's own page runs in a hidden frame. Everything it asks for goes through Scriptable (N), which accepts the router's certificate.
(function () {
  var ST = "__STATE__", RJS = "__ROUTER__";
  // ---- talking to Scriptable: it collects waiting orders with N.take() and answers with N.got()
  var q = [], wait = {}, seq = 0;
  var N = window.N = function (op, a) { return new Promise(function (ok) { var i = ++seq; wait[i] = ok; q.push({ i: i, op: op, a: a || {} }); }); };
  N.take = function () { if (!q.length) return ''; var s = JSON.stringify(q); q = []; return s; };
  N.got = function (i, r) { var f = wait[i]; delete wait[i]; if (f) f(r); return 1; };
  function later(f, ms) { return setTimeout(f, ms); }
  function call(fn, o) { if (window[fn]) window[fn](o); }

  // Nothing heavy starts before the first picture is on the screen
  var first = []; window.painted = 0;
  function paint() { if (window.painted) return; window.painted = 1; first.splice(0).forEach(function (f) { f(); }); }
  (function look() { if (document.hidden || !window.innerHeight) return later(look, 100); requestAnimationFrame(function () { requestAnimationFrame(paint); }); })();

  // ---- the hidden router page
  var id = '', host = '', frame = null, path = '', ready = false, load = 0, fail = null, files = {}, ver = '', SYNC = ['/js/access.js', '/js/device_info.js', '/js/host_info.js'];
  try { SYNC = SYNC.concat(JSON.parse(ST.kv.sync || '[]')); } catch (e) { }
  // Once the device list has come, everything else that is about to be asked for is fetched together instead of one after the other
  var lost = [], pre = {}, MORE = ['ntwk/dslinfo', 'system/deviceinfo', 'system/loginfo', 'ntwk/macfilter', 'ntwk/wlanfilter?frequency=2.4GHz', 'system/diagnose_wlan_basic?type=1', 'ntwk/ethwaninfo', 'ntwk/wlanwps?frequency=2.4GHz', 'ntwk/WlanBasic'];
  function http(o) {
    o.host = host; var k = o.m === 'GET' && pre[o.u]; if (k) { delete pre[o.u]; if (Date.now() - k.at < 8000) return k.p; }
    // Reading again is harmless, so one lost answer is asked for a second time. An order (POST) is never sent twice
    var p = N('http', o).then(function (r) { return r.err && o.m === 'GET' ? new Promise(function (k) { later(k, 400); }).then(function () { return N('http', o); }) : r; });
    p.then(function (r) { if (r.err || r.st >= 400) { lost.push(strip(o.u).slice(-60) + ' ' + String(r.err || r.st).slice(0, 60)); lost = lost.slice(-4); } });
    if (busy && o.m === 'GET' && o.u === '/api/system/HostInfo') p.then(function (r) { if (busy && /MACAddress/.test(r.t || '')) MORE.forEach(function (x) { var u = '/api/' + x; pre[u] = { at: Date.now(), p: N('http', { m: 'GET', u: u, host: host }) }; }); });
    return p;
  }
  function strip(u) { return u.replace(/^https:\/\/[^\/]+/, '').replace(/[?#].*$/, ''); }
  async function file(u) { // the router's own scripts and styles, asked for once
    var k = strip(u); if (files[k] !== undefined) return files[k];
    var r = await N('file', { host: host, u: u, v: ver }); if (r.err || r.st !== 200) throw r.err || r.st;
    return files[k] = r.t;
  }
  function X(win) { // stands in for XMLHttpRequest inside the router page
    function H() { this.readyState = 0; this.status = 0; this.statusText = ''; this.responseText = ''; this.response = ''; this.responseXML = null; this.responseType = ''; this.timeout = 0; this.withCredentials = false; this.upload = {}; this._h = {}; this._l = {}; }
    var P = H.prototype;
    P.open = function (m, u, a) { this._m = m.toUpperCase(); this._u = u; this._s = a === false; this._x = 0; this.readyState = 1; this._f('readystatechange'); };
    P.setRequestHeader = function (k, v) { this._h[k] = this._h[k] ? this._h[k] + ', ' + v : String(v); };
    P.addEventListener = function (k, f) { (this._l[k] = this._l[k] || []).push(f); };
    P.removeEventListener = function (k, f) { this._l[k] = (this._l[k] || []).filter(function (x) { return x !== f; }); };
    P._f = function (k) { var e = { type: k, target: this, currentTarget: this }, me = this; if (this['on' + k]) this['on' + k](e); (this._l[k] || []).slice().forEach(function (f) { f.call(me, e); }); };
    P._end = function (k) { this.readyState = 4; this._x = 1; this._f('readystatechange'); this._f(k); this._f('loadend'); };
    P._ok = function (r) { this.status = r.st; this.statusText = r.st === 200 ? 'OK' : ''; this._r = r.h || {}; this.responseText = this.response = r.t || ''; this.readyState = 2; this._end('load'); };
    P.getAllResponseHeaders = function () { var h = this._r || {}; return Object.keys(h).map(function (k) { return k + ': ' + h[k]; }).join('\r\n'); };
    P.getResponseHeader = function (k) { var h = this._r || {}; for (var x in h) if (x.toLowerCase() === k.toLowerCase()) return String(h[x]); return null; };
    P.overrideMimeType = function () { };
    P.abort = function () { if (this._x || !this.readyState) return; this._x = 1; this.status = 0; this._f('abort'); this._f('loadend'); };
    P.send = function (b) {
      var me = this, a = win.document.createElement('a'); a.href = this._u; var u = a.pathname + a.search, k = strip(u);
      if (this._s) { // must answer at once: only possible for a file that is already here
        if (files[k] !== undefined) return this._ok({ st: 200, t: files[k], h: { 'Content-Type': 'text/javascript' } });
        if (SYNC.indexOf(k) < 0 && this._m === 'GET') { SYNC.push(k); N('put', { k: 'sync', v: JSON.stringify(SYNC) }); later(function () { if (win === (frame && frame.contentWindow)) go(path); }, 0); }
        return this._ok({ st: 404, t: '', h: {} });
      }
      if (this.timeout) later(function () { if (!me._x) { me._x = 1; me.readyState = 4; me._f('readystatechange'); me._f('timeout'); me._f('loadend'); } }, this.timeout);
      http({ m: this._m, u: u, h: this._h, b: b == null ? '' : String(b), c: win.document.cookie }).then(function (r) { if (me._x) return; r.err ? me._end('error') : me._ok(r); });
    };
    ['UNSENT', 'OPENED', 'HEADERS_RECEIVED', 'LOADING', 'DONE'].forEach(function (k, i) { H[k] = P[k] = i; });
    return H;
  }
  window.__xhr = X;
  async function go(p) { // open one of the router's pages in the frame
    var n = ++load; ready = false; path = p; fail = null;
    var hash = (/#.*$/.exec(p) || [''])[0], r = await http({ m: 'GET', u: p.replace(/#.*$/, '') });
    if (n !== load) return;
    if (r.err || r.st >= 500) { fail = 'offline'; WHY0 = String(r.err || r.st); return; }
    var at = (r.url ? r.url.replace(/^https?:\/\/[^\/]+/, '') : '') || p.replace(/#.*$/, ''), h = r.t.replace(/<\!--[\s\S]*?-->/g, ''), jobs = [];
    var js = {}, css = {}; ver = (/\.js[^"'?]*\?([^"']+)/.exec(h) || [])[1] || '';
    h.replace(/<script[^>]*\ssrc=["']([^"']+)["'][^>]*>/gi, function (m, u) { js[u] = 1; }); h.replace(/<link[^>]*\shref=["']([^"']+\.c(?:ss|gz)[^"']*)["'][^>]*>/gi, function (m, u) { css[u] = 1; });
    var abs = function (u) { return u.charAt(0) === '/' ? u : '/' + u.replace(/^(\.\.?\/)+/, ''); };
    Object.keys(js).concat(Object.keys(css), SYNC).forEach(function (u) { jobs.push(file(abs(u)).catch(function () { })); });
    await Promise.all(jobs); if (n !== load) return;
    h = h.replace(/<script[^>]*\ssrc=["']([^"']+)["'][^>]*>\s*<\/script>/gi, function (m, u) { return '<script>' + (files[strip(abs(u))] || '').replace(/<\/script/gi, '<\\/script').replace(/<\!--/g, '<\\!--') + '\n<\/script>'; });
    h = h.replace(/<link[^>]*\shref=["']([^"']+\.c(?:ss|gz)[^"']*)["'][^>]*>/gi, function (m, u) { return '<style>' + (files[strip(abs(u))] || '').replace(/url\([^)]*\)/gi, 'none').replace(/<\/style/gi, '') + '</style>'; });
    var first = '<script>try{history.replaceState(null,"",' + JSON.stringify(at.split('#')[0] + hash).replace(/</g, '\\u003c') + ')}catch(e){}window.XMLHttpRequest=parent.__xhr(window);window.alert=function(){};window.confirm=function(){return false};try{Object.defineProperty(navigator,"userAgent",{value:' + JSON.stringify(ST.ua) + '})}catch(e){}<\/script>';
    h = /<head[^>]*>/i.test(h) ? h.replace(/<head[^>]*>/i, function (m) { return m + first; }) : first + h;
    var f = document.createElement('iframe'); f.id = 'rp'; f.title = 'router'; if (!isManual) f.setAttribute('aria-hidden', 'true');
    if (frame) frame.remove(); frame = f; ($box()).appendChild(f);
    var d = f.contentDocument; d.open(); d.write(h); d.close();
    f.contentWindow.eval(RJS); // defines R
    later(function () { if (n === load) ready = true; }, 700);
  }
  function $box() { return document.getElementById('rbox'); }
  function blank() { load++; ready = false; path = ''; if (frame) frame.remove(); frame = null; }
  function RR() { return frame && frame.contentWindow && frame.contentWindow.R; }
  // Scriptable stopped the frame from leaving (the real address would fail): open that page here instead
  window.onNav = function (u) { if (!frame || leaving) return 0; var p = u.replace(/^https?:\/\/[^\/]+/, '') || '/'; later(function () { if (!leaving) go(p); }, 0); return 1; };

  // ---- opening a router. Same steps and limits as on Android
  var busy = false, tried = false, ticks = 0, run = 0, seen = 0, after = 0, why = '', said = '', last = '', WHY0 = '', leaving = false, isManual = false, other = '', sn = '';
  function find(k) { return ST.routers.filter(function (x) { return x.id === k; })[0] || {}; }
  function gave() { return tried ? 'login' : last === 'wait' ? 'model' : 'offline'; }
  function done(s, o) {
    busy = false; run++;
    if (s === 'ok' && sn) { ST.kv['sn_' + id] = sn; N('put', { k: 'sn_' + id, v: sn }); }
    call('onRouter', { s: s, id: id, me: '', said: said, other: other, why: why || WHY0, x: o && o.x || {}, d: o && o.d || [] });
  }
  function start() {
    if (jobOn || leaving) return later(start, leaving ? 500 : 2000);
    var again = busy; busy = true; tried = false; ticks = seen = after = 0; other = last = why = said = WHY0 = ''; fail = null; var n = ++run;
    // An open session answers at once, without the router's page. The page is opened only to sign in or to change something
    var c = check(n); quick().read().then(async function (o) { await c; if (n === run && busy) fail ? done(fail) : done('ok', o); }, function () { if (n === run && busy) { if (again || !frame) go('/'); tick(n); } });
    later(function () { if (n === run && busy) { blank(); done(gave()); } }, 45000);
  }
  function quick() { return new Function('XMLHttpRequest', 'window', RJS + ';return R')(X({ document: document }), {}); }
  // The certificate cannot be compared here, so the serial number the router shows before sign-in is
  async function check(n) {
    sn = ''; var r = await http({ m: 'GET', u: '/api/system/deviceinfo' }), s = (/"SerialNumber"\s*:\s*"([^"]+)"/.exec(r.t || '') || [])[1]; if (n !== run) return;
    sn = s || ''; var old = ST.kv['sn_' + id]; checked = n; if (!s || !old || old === s) return;
    var l = ST.routers.filter(function (x) { return x.id !== id && x.ip === host && ST.kv['sn_' + x.id] === s; });
    if (l.length === 1) other = l[0].id; fail = other ? 'other' : 'cert';
  }
  var checked = 0;
  function tick(n) { later(function () {
    if (n !== run || !busy) return;
    if (fail) { var f = fail; if (f !== 'offline') blank(); return done(f); }
    if (++ticks > 95) return done(gave());
    if (!ready || !RR()) return tick(n);
    try {
      var o = JSON.parse(RR().probe());
      if (o.s === 'ok') return done('ok', o);
      if (o.s !== 'busy') last = o.s;
      if (o.s === 'wait' && ticks === 30 && !tried) go('/');
      if (tried) { said = o.m || said; why = 'data ' + (o.e || o.s); }
      if (tried && o.s === 'login' && ++after >= (said ? 12 : 20)) return done('login');
      if (o.s === 'login' && !tried && checked === n && ++seen >= 3) { tried = true; ticks = 25; sign(); } // one attempt only, so a wrong password never locks the router
    } catch (e) { }
    tick(n);
  }, 400); }
  function sign() { return N('pass', { id: id }).then(function (p) { try { if (RR()) RR().login(find(id).user || '', p || ''); } catch (e) { } }); }

  // ---- jobs on the router's own pages (router.js)
  var again = 0, jobN = 0, jobSeq = 0, jobOn = false, jobLogin = false;
  var PAGE = { filter: 'wlan_access', channel: 'wlan', scan: 'diagnose_tools', wifi: 'wlan', wps: 'wlan_access', rename: 'landevices', restart: 'device_mngt', timeadd: 'parent_control', timedel: 'parent_control' };
  function sendJob(name, s, o) { o = o || {}; o.job = name; o.s = s; call('onJob', o); }
  // "nopage": the router's page opened empty and nothing on it was pressed yet, so opening it again is safe
  function endJob(name, s, o) {
    if (o && o.d && lost.length) o.d += ' lost ' + lost.join(', '); jobOn = false; jobN++; sendJob(name, s, o); }
  function job(name, a) {
    if (busy || jobOn || !id) return sendJob(name, 'busy');
    jobOn = true; jobLogin = false; again = 0; lost = []; var s = ++jobSeq; openJob(name, a);
    later(function () { if (s === jobSeq && jobOn) { blank(); endJob(name, 'unsure'); } }, 100000);
  }
  function openJob(name, a) { jobN++; go('/html/advance.html#' + PAGE[name]); jobTick(name, a, jobN, 0, false); }
  function jobTick(name, a, n, k, begun) { later(function () {
    if (n !== jobN) return;
    if (!begun && fail) return endJob(name, 'offline');
    if (k > 170) return endJob(name, begun ? 'unsure' : 'offline');
    if (!RR() || !ready) return jobTick(name, a, n, k + 1, begun);
    try {
      var o = JSON.parse(RR().run(n, name, a, begun)), s = o.s;
      if (s === 'login' && !jobLogin) { jobLogin = true; var w = ++jobN; sign(); later(function () { if (w === jobN && jobOn) openJob(name, a); }, 6000); return; }
      if (s === 'nopage' && again++ < 2) return openJob(name, a);
      if (s !== 'busy') return endJob(name, s, o);
      return jobTick(name, a, n, k + 1, true);
    } catch (e) { }
    jobTick(name, a, n, k + 1, begun);
  }, 500); }

  // ---- the router's own page, shown full size
  function manual() { isManual = true; document.documentElement.classList.add('man'); if (!frame) go('/'); manualLogin(0, 0); }
  window.closeManual = function () { isManual = false; document.documentElement.classList.remove('man'); call('refresh'); };
  function manualLogin(n, s) { later(function () {
    if (!isManual || n > 12) return;
    if (!ready || !RR() || !RR().pass()) return manualLogin(n + 1, 0);
    if (s < 1) return manualLogin(n + 1, s + 1);
    if (find(id).saved || ST.once[id]) sign();
  }, 700); }

  // ---- speed test: hard byte caps, runs only when asked. Same servers and sums as on Android
  var testing = false;
  async function speed(mbs) {
    if (testing) return; testing = true;
    var big = mbs > 20, cap = big ? 40e6 : 8e6, S = 'https://speed.cloudflare.com/', used = 0, d = -1, u = -1, ping = -1, w = '', fmt = function (v) { return v < 0 ? '' : v.toFixed(1); };
    var tell = function (s, ph, dd) { call('onSpeed', { s: s, ph: ph, d: dd, u: fmt(u), p: ping < 0 ? '' : String(Math.round(ping)), mb: Math.max(1, Math.round(used / 1e6)), why: w }); };
    try {
      var asked = 0, got = 0, t0 = performance.now(), t1 = 0, n1 = 0, shown = 0, ab = new AbortController(), stop = later(function () { ab.abort(); }, 14000);
      await Promise.all([0, 1, 2].map(async function () {
        try { while (asked < cap) {
          var want = Math.min(1e6, cap - asked); asked += want;
          var r = await fetch(S + '__down?bytes=' + want, { cache: 'no-store', signal: ab.signal }); if (!r.ok) { w += r.status + '; '; return; }
          for (var rd = r.body.getReader(), x; !(x = await rd.read()).done;) {
            got += x.value.length; var now = performance.now();
            if (!t1 && got > cap / 6) { t1 = now; n1 = got; }
            if (t1 && now - t1 > 400 && now - shown > 400) { shown = now; tell('run', 'down', fmt((got - n1) * 8 / 1e3 / (now - t1))); }
          }
        } } catch (e) { if (!ab.signal.aborted) w += e.name + '; '; }
      }));
      clearTimeout(stop); used += got; var end = performance.now(); if (!t1 || end - t1 < 200) { t1 = t0; n1 = 0; }
      if (got > 3e5) d = (got - n1) * 8 / 1e3 / (end - t1);
      if (d >= 0) {
        for (var i = 0; i < 5; i++) { var a = performance.now(); await (await fetch(S + '__down?bytes=1', { cache: 'no-store' })).text(); a = performance.now() - a; if (i && (ping < 0 || a < ping)) ping = a; }
        var size = big ? 2e6 : 15e5, body = new Uint8Array(size), bytes = 0, ms = 0; for (i = 0; i < size; i += 65536) crypto.getRandomValues(body.subarray(i, Math.min(size, i + 65536)));
        for (i = 0; i < (big ? 3 : 1) && ms < 12000; i++) { tell('run', 'up', fmt(u)); a = performance.now(); r = await fetch(S + '__up', { method: 'POST', body: body, headers: { 'Content-Type': 'text/plain' } }); used += size; if (!r.ok) { w += 'up ' + r.status; break; } await r.text(); ms += performance.now() - a; bytes += size; u = bytes * 8 / 1e3 / ms; }
      }
    } catch (e) { w += e.name; }
    testing = false; tell(d < 0 ? 'err' : 'ok', '', fmt(d));
  }

  // ---- what the interface calls
  function local(ip) { var m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(ip); if (!m || m.slice(1).some(function (x) { return +x > 255; })) return false; return +m[1] === 10 || +m[1] === 192 && +m[2] === 168 || +m[1] === 172 && +m[2] >= 16 && +m[2] <= 31; }
  function put(k, v) { ST.kv[k] = v; N('put', { k: k, v: v }); }
  function keep() { N('routers', { l: ST.routers }); }
  ST.once = {};
  window.App = {
    ios: true,
    get: function (k) { return ST.kv[k] || ''; }, put: put, oldNames: function () { return '{}'; },
    routers: function () { return JSON.stringify(ST.routers); },
    save: function (k, name, ip, user, pass, keepIt) {
      if (!local(ip)) return ''; var o = k ? find(k) : {}; if (!k) k = 'r' + Date.now();
      if (o.ip && o.ip !== ip) App.forgetPin(k);
      var n = { id: k, name: name, ip: ip, user: user, saved: pass ? !!keepIt : !!keepIt && !!o.saved };
      if (pass) N('setpass', { id: k, p: pass, keep: !!keepIt }); else if (!keepIt) N('setpass', { id: k, p: null, keep: false });
      ST.once[k] = !n.saved; var i = ST.routers.indexOf(o); i < 0 ? ST.routers.push(n) : ST.routers[i] = n; keep(); return k;
    },
    remove: function (k) { ST.routers = ST.routers.filter(function (x) { return x.id !== k; }); keep(); N('delpass', { id: k }); App.forgetPin(k); delete ST.kv['seen_' + k]; N('put', { k: 'seen_' + k, v: '' }); },
    forgetPin: function (k) { delete ST.kv['sn_' + k]; N('put', { k: 'sn_' + k, v: '' }); },
    connect: function (k) { var x = find(k); if (!local(x.ip || '')) return; if (k !== id) { busy = false; jobOn = false; jobN++; run++; blank(); files = {}; } id = k; host = x.ip; if (window.painted) start(); else first.push(start); },
    signOut: function () { if (jobOn || leaving) return; leaving = true; busy = false; run++; try { if (RR()) RR().logout(); } catch (e) { } later(function () { N('nocookie', { host: host }); blank(); leaving = false; }, 4000); },
    openRouter: manual, openPage: function (h) { if (busy || jobOn || !/^[a-z_]+$/.test(h)) return; go('/html/advance.html#' + h); manual(); },
    updCheck: function () { N('update').then(function (r) { call('onUpd', r); }); },
    signal: function () { return 0; }, speed: speed,
    job: function (name, a) { if (PAGE[name]) job(name, JSON.parse(a)); },
    copy: function (x) { N('copy', { t: x }); }, share: function (x) { if (navigator.share) navigator.share({ text: x }).catch(function () { }); else N('copy', { t: x }); },
    open: function () { N('settings'); }
  };
  document.addEventListener('visibilitychange', function () { if (!document.hidden) call('wake'); });
})();
