// Runs inside the router's own page. Read-only: GET device list, or fill the router's own login form.
var R = {
  vis: function (e) { return !!(e.offsetWidth || e.offsetHeight); },
  pass: function () {
    var out = document.getElementById('signout_ctrl'); if (out && R.vis(out)) return null; // signed in: any password box here is a Wi-Fi password, never ours to fill
    var p = [].filter.call(document.querySelectorAll('input[type=password]'), R.vis);
    return p.length === 1 ? p[0] : null;
  },
  // Never blocks the page: the answer is collected by a later call. Every request has a time limit, because the Wi-Fi drops after each save
  probe: function () {
    // Data first: the router can show its sign-in form while an earlier session is still open
    var p = window.__probe;
    if (p && p.o) { window.__probe = null; return JSON.stringify(p.o); }
    if (!p) { p = window.__probe = {}; R.read().then(function (o) { p.o = o; }, function (e) { p.o = { s: R.pass() ? 'login' : 'wait', m: R.msg(), e: String(e).slice(0, 80) }; }); }
    return JSON.stringify({ s: 'busy' });
  },
  read: async function () {
    var a = await R.get('/api/system/HostInfo');
    if (!Array.isArray(a) || !a.length || !a[0].MACAddress) throw 'empty';
    var x = await R.info();
    return { s: 'ok', x: x, d: a.map(function (h) {
      return { mac: h.MACAddress, hid: h.ID || '', name: h.ActualName || h.HostName || '', host: h.HostName || '', ip: h.IPAddress || '', on: !!h.Active, rssi: h.Rssi || '', rate: h.AssociatedDeviceRate || '', lease: h.LeaseTime || '', src: h.AddressSource || '', sys: h.VendorClassID || '', via: h.Layer2Interface || '' };
    }) };
  },
  get: function (u) { // same-origin GET of one of the router's own JSON pages
    return new Promise(function (ok, no) {
      var x = new XMLHttpRequest(); x.open('GET', u, true); x.timeout = 5000;
      x.onload = function () { try { ok(JSON.parse(x.responseText.replace(/^\s*while\(1\);\s*\/\*/, '').replace(/\*\/\s*$/, ''))); } catch (e) { no(e); } };
      x.onerror = x.ontimeout = x.onabort = function () { no('noanswer'); }; x.send();
    });
  },
  filter: async function () {
    var f = await R.get('/api/ntwk/wlanfilter?frequency=2.4GHz');
    if (Array.isArray(f)) f = f[0] || {}; f = f.config2g || f;
    if (f.MACAddressControlEnabled === undefined) throw 'fields ' + Object.keys(f).slice(0, 12);
    var on = !/^(false|0|)$/i.test(String(f.MACAddressControlEnabled)), l = f.MACAddresses || f.MacFilters || [];
    return { mode: !on ? 'all' : String(f.MacFilterPolicy) === '0' ? 'deny' : 'allow', macs: l.map(function (m) { return String(m.MACAddress || m).toUpperCase(); }) };
  },
  rules: async function () { // hours in which a device may use the internet
    var a = await R.get('/api/ntwk/macfilter'); if (!Array.isArray(a)) throw 'rules';
    return a.map(function (r) { return { id: r.ID, n: r.RuleName || '', on: !!r.Enable, daily: String(r.TimeMode) === '0', days: String(r.TimeMode) === '0' ? null : R.week(r), f: String(r.TimeMode) === '0' ? r.DailyFrom : R.hours(r, 'From'), t: String(r.TimeMode) === '0' ? r.DailyTo : R.hours(r, 'To'), macs: (r.Devices || []).map(function (m) { return String(m.MACAddress).toUpperCase(); }) }; });
  },
  DAYS: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  week: function (r) { return [0, 1, 2, 3, 4, 5, 6].filter(function (n) { var v = r[R.DAYS[n] + 'enable']; if (v === undefined) v = r[R.DAYS[n] + 'Enable']; return v !== undefined && !/^(false|0|)$/i.test(String(v)); }); },
  // One pair of hours when every chosen day has the same one, otherwise nothing (made on the router page)
  hours: function (r, k) { var l = R.week(r).map(function (n) { return r[R.DAYS[n] + k]; }); return l.length && l.every(function (x) { return x === l[0]; }) ? l[0] : ''; },
  // The router keeps its last 100 lines only. "from" is how far back they go
  log: async function () {
    var c = ''; for (var i = 0; i < 2 && !c; i++) { c = (await R.get('/api/system/loginfo')).LogContent || ''; if (!c) await R.w(600); }
    var l = c.split('\n').map(function (x) { return x.replace(/[\u200e\u200f\u202a-\u202e]/g, '').trim(); }).filter(function (x) { return /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d\|/.test(x); });
    if (!l.length) throw 'log';
    // Only one session is open at a time, so the newest sign-in is this app: the router tells us which address we have
    var who = l.map(function (x) { return (/login from (\d+(?:\.\d+){3}) successfully/.exec(x) || [])[1]; }).filter(Boolean)[0] || '';
    return { who: who, from: l[l.length - 1].slice(0, 19), ev: l.map(function (x) { var m = /^(\S+ \S+)\|[^|]*\|[^|]*\|(.*?)\s*([0-9A-F]{2}(?::[0-9A-F]{2}){5}) is (dis)?connected/i.exec(x); return m ? { t: m[1], n: m[2], mac: m[3].toUpperCase(), on: !m[4] } : null; }).filter(Boolean) };
  },
  info: async function () {
    var o = {};
    try { var d = await R.get('/api/ntwk/dslinfo'); o.dsl = { up: d.Status === 'Up', d: d.DownCurrRate, u: d.UpCurrRate, dm: d.DownstreamMaxBitRate, um: d.UpstreamMaxBitRate, md: d.DownMargin, mu: d.UpMargin, ad: d.DownAttenuation, au: d.UpAttenuation, t: d.ShowtimeStart, m: d.Modulation, pd: d.DownPower, pu: d.UpPower, id: d.DownDepth, iu: d.UpDepth, ct: d.DataPath, st: d.Status === 'Up' ? 'Showtime' : '' }; } catch (e) {}
    try { var v = await R.get('/api/system/deviceinfo'); o.dev = { n: v.DeviceName, sw: v.SoftwareVersion, hw: v.HardwareVersion, id: v.SerialNumber ? (v.ManufacturerOUI ? v.ManufacturerOUI + '-' : '') + v.SerialNumber : '', t: v.UpTime }; } catch (e) {}
    try { o.log = await R.log(); } catch (e) {}
    try { o.rules = await R.rules(); } catch (e) {}
    try { o.flt = await R.filter(); } catch (e) { o.fe = String(e).slice(0, 200); }
    try { var b = await R.get('/api/system/diagnose_wlan_basic?type=1'), z = String(b.BeaconType || ''); o.ch = +b.Channel || 0; o.auto = /^(true|1)$/i.test(String(b.AutoChannelEnable));
      o.wl = { on: /^(true|1)$/i.test(String(b.Enable)), mac: String(b.BSSID || '').toUpperCase(), pw: b.TransmitPower, reg: b.RegulatoryDomain, sec: /wpaand/i.test(z) ? 'WPA-PSK/WPA2-PSK' : /^(11i|wpa2)$/i.test(z) ? 'WPA2-PSK' : /^wpa$/i.test(z) ? 'WPA-PSK' : z }; } catch (e) {}
    try { o.eth = /^up$/i.test((await R.get('/api/ntwk/ethwaninfo')).Status); } catch (e) {}
    try { o.wps = !!(await R.get('/api/ntwk/wlanwps?frequency=2.4GHz')).WpsEnable; } catch (e) {}
    try { var g = /"(?:WifiSsid|SSID|WifiSSID)"\s*:\s*"([^"]+)"/i.exec(JSON.stringify(await R.get('/api/ntwk/WlanBasic'))); if (g) o.ssid = g[1]; } catch (e) {}
    return o;
  },
  set: function (el, v) {
    el.focus(); el.value = v;
    ['input', 'keyup', 'change'].forEach(function (n) {
      var e = document.createEvent('HTMLEvents'); e.initEvent(n, true, true); el.dispatchEvent(e);
    });
    el.blur();
  },
  // What the router itself says on its sign-in page (wrong password, someone else is signed in, wait a minute...)
  msg: function () {
    return [].filter.call(document.querySelectorAll('[id*="err" i],[class*="err" i],[id*="warn" i],[class*="warn" i],[id*="tip" i],[class*="tip" i],[class*="alert" i],[class*="modal" i] p'), function (e) { return R.vis(e) && !e.querySelector('input,button'); })
      .map(R.text).filter(function (x, i, a) { return x.length > 3 && x.length < 220 && a.indexOf(x) === i; }).slice(0, 2).join(' - ');
  },
  login: function (u, p) {
    var pw = R.pass(); if (!pw) return 'noform';
    var all = [].filter.call(document.querySelectorAll('input'), R.vis), user = R.id('index_username');
    for (var i = 0; !user && i < all.length && all[i] !== pw; i++) if (/^(text|)$/i.test(all[i].getAttribute('type') || '')) user = all[i];
    if (user) R.set(user, u);
    R.set(pw, p);
    var label = function (e) { return (e.value && e.tagName === 'INPUT' ? e.value : e.textContent).replace(/\s+/g, ' ').trim(); };
    var pick = function (sel, re) { return [].filter.call(document.querySelectorAll(sel), function (e) { return R.vis(e) && re.test(label(e)); })[0]; };
    var b = R.id('loginbtn') || pick('button,input[type=button],input[type=submit]', /^log ?in$/i) || pick('a,span,div', /^log in$/i);
    if (!b) return 'nobutton';
    setTimeout(function () { b.click(); }, 400);
    return 'sent';
  },
  logout: function () { // the router's own sign-out link, and its question if it asks one
    var b = document.getElementById('signout_ctrl'); if (!b) return 'nobutton'; b.click();
    setTimeout(function () { var y = R.q('[class*="modal" i] button,[class*="modal" i] input[type=button],[class*="modal" i] a', /^(ok|yes|confirm|log ?out|sign ?out)$/i).filter(function (e) { return e !== b; })[0]; if (y) y.click(); }, 900);
    return 'sent';
  },
  // ---- jobs: each one drives the router's own page. Settings are saved only when every element is found and matches.
  text: function (e) { return (e.tagName === 'INPUT' ? e.value : e.textContent || '').replace(/\s+/g, ' ').trim(); },
  q: function (sel, re) { return [].filter.call(document.querySelectorAll(sel), function (e) { return R.vis(e) && (!re || re.test(R.text(e))); }); },
  id: function (i) { var e = document.getElementById(i); return e && R.vis(e) ? e : null; },
  w: function (ms) { return new Promise(function (k) { setTimeout(k, ms); }); },
  until: async function (f, ms) { for (var t0 = Date.now(); ; ) { var v = null; try { v = await f(); } catch (e) {} if (v) return v; if (Date.now() - t0 >= ms) return null; await R.w(300); } },
  // The OK of a question the router asks, and the words of that question
  ask: function () {
    var b = R.q('button,input[type=button],input[type=submit],a,span,div', /^ok$/i).pop(); if (!b) return null;
    var m = b; while (m.parentElement && m.parentElement !== document.body && R.text(m).length < 12) m = m.parentElement;
    return { ok: b, text: R.text(m) };
  },
  open: async function (i) { var h = await R.until(function () { return R.id(i); }, 15000); if (!h) throw 'nopage'; if (!/_data$/.test(h.getAttribute('href') || '')) h.click(); await R.w(1200); },
  jobs: {
    // mode all | deny | allow, macs = the full list for that mode
    filter: async function (a) {
      var hosts = await R.get('/api/system/HostInfo'), want = a.macs.map(function (m) { return m.toUpperCase(); }), ids = {};
      if (a.mode !== 'all') { if (!want.length) throw 'empty'; want.forEach(function (m) { var h = hosts.filter(function (x) { return x.MACAddress.toUpperCase() === m; })[0]; if (!h) throw 'missing'; ids[h.ID.replace(/\./g, '_') + '_check'] = 1; }); }
      await R.open('wa_flt_title_ctrl');
      // The radio ids are misleading on this router (bl = allow list), so choose by the visible words
      var re = { all: /^Allow all/i, deny: /^Disallow specific/i, allow: /^Only allow specific/i }[a.mode];
      var pick = await R.until(function () { var l = [].filter.call(document.querySelectorAll('input[type=radio][id*="mac_filter_policy"]'), function (e) { var b = e.parentElement.closest('tr,table,div'); return R.vis(e) && b && re.test(b.textContent.trim()); }); return l.length === 1 && l[0]; }, 5000);
      if (!pick) throw 'noradio';
      pick.click(); await R.w(1500); if (!pick.checked) throw 'noradio';
      if (a.mode !== 'all') {
        var box = function () { return [].filter.call(document.querySelectorAll('input[type=checkbox][id*="mac_filtered_hosts_"][id$="_check"]'), R.vis); }, on = function (e) { return Object.keys(ids).some(function (k) { return e.id.slice(-k.length) === k; }); };
        if (!await R.until(function () { return box().filter(on).length === want.length; }, 6000)) throw 'missing';
        box().forEach(function (e) { if (e.checked !== on(e)) e.click(); }); await R.w(500);
        if (box().some(function (e) { return e.checked !== on(e); })) throw 'mismatch';
      }
      var save = R.id('wa_flt_view_data_submit_ctrl'); if (!save) throw 'nosave';
      save.click(); await R.w(3000);
      var ok = await R.until(async function () { var f = await R.filter(); return f.mode === a.mode && (a.mode === 'all' || (f.macs.length === want.length && want.every(function (m) { return f.macs.indexOf(m) >= 0; }))); }, 45000);
      return { s: ok ? 'ok' : 'unsure' };
    },
    // The router itself lists nearby networks: no phone location needed
    scan: async function () {
      await R.open('diagnose_wlanaplist_title_ctrl');
      var b = await R.until(function () { return R.id('update_aplist'); }, 5000); if (!b) throw 'nosave';
      b.click();
      var c = await R.until(function () { return R.q('.modal-confirm', /^ok$/i)[0]; }, 5000); if (!c) throw 'noconfirm';
      if (!/during the diagnosis/i.test(document.body.innerText)) throw 'noconfirm';
      await R.w(300); c.click(); await R.w(4000);
      var rows = await R.until(function () { var t = R.q('table').filter(function (t) { return t.rows[0] && /Signal strength/i.test(t.rows[0].innerText); })[0]; return t && !R.q('.modal-confirm').length && t; }, 60000);
      if (!rows) throw 'slow';
      var n = [].slice.call(rows.rows, 1).map(function (r) { var c = r.cells, m = /-?\d+/.exec(c[2] ? c[2].innerText : ''), k = parseInt(c[3] && c[3].innerText, 10); return m && k ? { f: k === 14 ? 2484 : 2407 + 5 * k, s: +m[0], own: false } : null; }).filter(Boolean);
      return { s: 'ok', nets: n, ch: (await R.get('/api/system/diagnose_wlan_basic?type=1')).Channel };
    },
    channel: async function (a) {
      await R.open('wlan_ss_title_ctrl');
      var s = await R.until(function () { return R.id('channel24g_ctrl'); }, 6000), save = R.id('SendSettings_submitbutton'); if (!s) throw 'nochannel'; if (!save) throw 'nosave';
      var i = [].map.call(s.options, R.text).indexOf(a.ch === 'auto' ? 'Auto' : String(a.ch)); if (i < 0 || s.disabled) throw 'nochannel';
      if (s.selectedIndex === i) return { s: 'same' };
      s.selectedIndex = i; var e = document.createEvent('HTMLEvents'); e.initEvent('change', true, true); s.dispatchEvent(e); await R.w(700);
      s = R.id('channel24g_ctrl'); if (!s || s.selectedIndex !== i) throw 'mismatch';
      save.click(); await R.w(3000);
      if (R.q('.modal-confirm').length) return { s: 'confirm' };
      var ok = await R.until(async function () { var b = await R.get('/api/system/diagnose_wlan_basic?type=1'), au = /^(true|1)$/i.test(String(b.AutoChannelEnable)); return a.ch === 'auto' ? au : !au && +b.Channel === a.ch; }, 50000);
      return { s: ok ? 'ok' : 'unsure' };
    },
    // The name of one device in the router's own list
    rename: async function (a) {
      if (!/^[A-Za-z0-9_-]{1,64}$/.test(a.name)) throw 'rejected';
      var P = 'landev_ip_view_data_list_', F = P + 'multiedit_HostInfo_ActualName_ctrl', b = await R.until(function () { return R.id(P + a.hid.replace(/\./g, '_') + '_changeCtrl'); }, 15000); if (!b) throw 'missing';
      var h = (await R.get('/api/system/HostInfo')).filter(function (x) { return x.ID === a.hid; })[0]; if (!h || h.MACAddress.toUpperCase() !== a.mac) throw 'missing'; // the list may have been renumbered
      b.click(); var f = await R.until(function () { return R.id(F); }, 6000); if (!f) throw 'nofield';
      if (f.value && f.value !== h.ActualName && f.value !== h.HostName) throw 'mismatch'; // not the form of this device
      R.set(f, a.name); await R.w(400); f = R.id(F); if (!f || f.value !== a.name) throw 'mismatch';
      var save = R.id(P + 'multiedit_submitctrl'); if (!save) throw 'nosave'; save.click();
      var no = false, ok = await R.until(async function () { if (/Invalid device name/i.test(document.body.innerText)) return no = true; return (await R.get('/api/system/HostInfo')).some(function (x) { return x.MACAddress.toUpperCase() === a.mac && x.ActualName === a.name; }); }, 20000);
      return { s: no ? 'rejected' : ok ? 'ok' : 'unsure' };
    },
    // Network name and password. Empty = leave as it is. The phone itself loses Wi-Fi afterwards, so the result is only "sent"
    wifi: async function (a) {
      await R.open('wlan_enc_title_ctrl');
      var save = await R.until(function () { return R.id('AllSsidSettings_submitbutton'); }, 6000); if (!save) throw 'nosave';
      var put = async function (i, v) { var e = R.id(i); if (!e || e.disabled) throw 'nofield'; R.set(e, v); await R.w(500); e = R.id(i); if (!e || e.value !== v) throw 'mismatch'; };
      if (a.ssid) await put('wlan_wifi_mi_ssid2_4GHz1_ctrl', a.ssid);
      if (a.pass) await put('wlan_enc_wpakey_ctrl', a.pass);
      if (a.ssid && R.id('wlan_wifi_mi_ssid2_4GHz1_ctrl').value !== a.ssid) throw 'mismatch';
      R.id('AllSsidSettings_submitbutton').click(); await R.w(1500);
      return { s: R.q('.modal-confirm').length ? 'confirm' : 'sent' };
    },
    // This page has no Save: ticking the box is the save. The Wi-Fi blinks, so the router is asked until it says the new state
    wps: async function (a) {
      await R.open('wa_wps_title_ctrl');
      var c = await R.until(function () { return document.getElementById('wa_wps_status_ctrl'); }, 6000);
      if (!c || c.type !== 'checkbox') throw 'nofield';
      if (c.checked === a.on) return { s: 'already' };
      c.click(); await R.w(1500);
      if (R.ask()) return { s: 'confirm' };
      var ok = await R.until(async function () { return !!(await R.get('/api/ntwk/wlanwps?frequency=2.4GHz')).WpsEnable === a.on; }, 40000);
      return { s: ok ? 'ok' : 'unsure' };
    },
    timeadd: async function (a) {
      var P = 'macfilter_view_data_list_multiedit_', hm = /^([01]\d|2[0-3]):[0-5]\d$/, hosts = await R.get('/api/system/HostInfo'), h = hosts.filter(function (x) { return x.MACAddress.toUpperCase() === a.mac; })[0];
      if (!h) throw 'missing'; if (!hm.test(a.from) || !hm.test(a.to) || a.from >= a.to) throw 'mismatch';
      var old = await R.rules(), k = 1; while (old.some(function (r) { return r.n === 'app' + k; })) k++;
      await R.open('macfilter_title_ctrl');
      for (var i = 0; i < 3 && !R.id(P + 'macfilter_RuleName_ctrl'); i++) { var add = R.id('macfilter_view_data_add_link'); if (add) add.click(); await R.until(function () { return R.id(P + 'macfilter_RuleName_ctrl'); }, 4000); }
      var n = R.id(P + 'macfilter_RuleName_ctrl'), day = R.id(a.days ? '1_macfilter_timemacfilter_ByWeekday_radio' : '0_macfilter_timemacfilter_Daily_radio'); if (!n || !day) throw 'nofield'; if (!day.checked) { day.click(); await R.w(700); }
      R.set(R.id(P + 'macfilter_RuleName_ctrl'), 'app' + k);
      var part = function (d) { var c = R.q('input[type=checkbox][id^="macfilter_' + d + '"][id$="_checkbox_ctrl"]'); return c.length === 1 ? { c: c[0], f: R.id('macfilter_' + d + 'macfilter_from'), t: R.id('macfilter_' + d + 'macfilter_to') } : null; };
      if (!a.days) { R.set(R.id('macfilter_from'), a.from); R.set(R.id('macfilter_to'), a.to); }
      else for (var z = 0; z < 7; z++) { var g = part(R.DAYS[z]), want = a.days.indexOf(z) >= 0; if (!g || !g.f || !g.t) throw 'nofield'; if (g.c.checked !== want) { g.c.click(); await R.w(200); g = part(R.DAYS[z]); } if (want) { R.set(g.f, a.from); R.set(g.t, a.to); } }
      var tail = h.ID.replace(/\./g, '_') + '_check', box = function () { return [].filter.call(document.querySelectorAll('input[type=checkbox][id*="macfilter_Devices_hostlist_"][id$="_check"]'), R.vis); }, on = function (e) { return e.id.slice(-tail.length - 1) === '_' + tail; };
      if (!await R.until(function () { return box().filter(on).length === 1; }, 5000)) throw 'missing';
      box().forEach(function (e) { if (e.checked !== on(e)) e.click(); }); await R.w(500);
      if (box().some(function (e) { return e.checked !== on(e); }) || (a.days ? R.DAYS.some(function (d, z) { var g = part(d), want = a.days.indexOf(z) >= 0; return !g || g.c.checked !== want || want && (g.f.value !== a.from || g.t.value !== a.to); }) : R.id('macfilter_from').value !== a.from || R.id('macfilter_to').value !== a.to)) throw 'mismatch';
      var save = R.id(P + 'submitctrl'); if (!save) throw 'nosave'; save.click();
      var ok = await R.until(async function () { return (await R.rules()).some(function (r) { return r.n === 'app' + k && r.f === a.from && r.t === a.to && String(r.days || '') === String(a.days || '') && r.macs.length === 1 && r.macs[0] === a.mac; }); }, 25000);
      return { s: ok ? 'ok' : 'unsure' };
    },
    timedel: async function (a) {
      if (!(await R.rules()).some(function (r) { return r.id === a.id; })) return { s: 'ok' };
      await R.open('macfilter_title_ctrl');
      var d = await R.until(function () { return R.id('macfilter_view_data_list_' + a.id.replace(/\./g, '_') + '_deleteCtrl'); }, 6000); if (!d) throw 'nofield'; d.click();
      var c = await R.until(function () { return R.q('.modal-confirm', /^ok$/i)[0]; }, 5000); if (!c) throw 'noconfirm';
      if (!/delete the rule/i.test(document.body.innerText)) throw 'noconfirm'; await R.w(300); c.click();
      var ok = await R.until(async function () { return !(await R.rules()).some(function (r) { return r.id === a.id; }); }, 25000);
      return { s: ok ? 'ok' : 'unsure' };
    },
    // Factory reset and firmware upgrade live on the same page: press only the restart button, and only agree to a question about restarting
    restart: async function () {
      var b = await R.until(function () { return R.id('rebootId'); }, 15000); if (!b) throw 'nopage';
      if (!/restart|reboot/i.test(R.text(b)) || /restore|factory|default/i.test(R.text(b))) throw 'nofield';
      b.click();
      var c = await R.until(R.ask, 6000); if (!c || !/restart|reboot/i.test(c.text) || /factory|restore|default settings/i.test(c.text)) throw 'confirm';
      await R.w(300); c.ok.click();
      // Sent only once the router really stops answering
      var gone = await R.until(async function () { try { await R.get('/api/system/deviceinfo'); return false; } catch (e) { return e === 'noanswer'; } }, 30000);
      return { s: gone ? 'sent' : 'unsure' };
    }
  },
  // Called again and again with the same number; starts the job once and reports how it is going
  run: function (n, name, a, begun) {
    // the page reloaded or signed out after the job started: never send the same order twice
    if (begun && (R.pass() || !window.__job || window.__job.n !== n)) return JSON.stringify({ s: 'unsure' });
    if (R.pass()) return JSON.stringify({ s: 'login' });
    var j = window.__job;
    if (!j || j.n !== n) { j = window.__job = { n: n, o: { s: 'busy' } }; R.jobs[name](a).then(function (o) { j.o = o; }, function (e) { j.o = { s: typeof e === 'string' ? e : 'error', d: R.diag() + (typeof e === 'string' ? '' : ' ' + e) }; }); }
    return JSON.stringify(j.o);
  },
  // Page structure only (no typed values, no device names), to fix the app for other firmware versions
  diag: function () { return JSON.stringify({ at: location.hash, heads: [].map.call(document.querySelectorAll('a[id$="_title_ctrl"]'), function (e) { return e.id; }).slice(0, 15), buttons: R.q('button').map(function (e) { return e.id; }).slice(0, 12), modal: R.q('.modal-confirm').length }); }
};
