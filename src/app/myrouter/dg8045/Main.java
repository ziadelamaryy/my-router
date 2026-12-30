package app.myrouter.dg8045;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.*;
import android.graphics.Bitmap;
import android.net.Uri;
import android.net.http.SslCertificate;
import android.net.http.SslError;
import android.net.wifi.*;
import android.provider.Settings;
import android.os.*;
import android.security.keystore.*;
import android.util.Base64;
import android.view.View;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.security.*;
import java.util.*;
import javax.crypto.*;
import javax.crypto.spec.*;
import org.json.*;

public class Main extends Activity {
  String host = "", base = "https://invalid/", id = "";
  final Map<String, String> once = new HashMap<String, String>(); // passwords the user chose not to save
  WifiManager wm;
  final Handler h = new Handler(Looper.getMainLooper());
  SharedPreferences sp; WebView ui, router; LinearLayout manual; String js;
  boolean busy, tried, fresh, isManual; int ticks, run; String fail;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    sp = getSharedPreferences("app", 0);
    wm = (WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE);
    js = asset("router.js");
    FrameLayout root = new FrameLayout(this);
    router = new WebView(this);
    router.getSettings().setJavaScriptEnabled(true);
    router.getSettings().setDomStorageEnabled(true);
    router.getSettings().setAllowFileAccess(false);
    router.getSettings().setUseWideViewPort(true);
    router.getSettings().setLoadWithOverviewMode(true);
    router.getSettings().setSaveFormData(false);
    router.getSettings().setBuiltInZoomControls(true); router.getSettings().setDisplayZoomControls(false);
    // Ask for the same desktop pages the app's steps were written against
    router.getSettings().setUserAgentString("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36");
    router.setWebViewClient(new RouterClient());
    router.setWebChromeClient(new WebChromeClient());
    manual = new LinearLayout(this);
    manual.setOrientation(LinearLayout.VERTICAL);
    manual.setBackgroundColor(0xFFFFFFFF);
    manual.setAlpha(0); // laid out but unseen, so the launch screen shows until the page is ready
    Button back = new Button(this);
    back.setText("رجوع للتطبيق / Back to app");
    back.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { closeManual(); } });
    manual.addView(back, new LinearLayout.LayoutParams(-1, -2));
    manual.addView(router, new LinearLayout.LayoutParams(-1, 0, 1));
    ui = new WebView(this);
    ui.getSettings().setJavaScriptEnabled(true);
    ui.setBackgroundColor(0);
    ui.getSettings().setTextZoom(100);
    ui.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return true; }
      @Override public void onPageFinished(WebView v, String u) { v.setBackgroundColor(0xFFF4F5F8); }
    });
    ui.addJavascriptInterface(new Api(), "App"); // only our bundled page ever loads here
    root.addView(manual, new FrameLayout.LayoutParams(-1, -1));
    root.addView(ui, new FrameLayout.LayoutParams(-1, -1));
    // Android 15+ draws apps behind the system bars: keep the content clear of them and of the keyboard
    root.setBackgroundColor(0xFFF4F5F8);
    root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() { public android.view.WindowInsets onApplyWindowInsets(View v, android.view.WindowInsets w) {
      v.setPadding(w.getSystemWindowInsetLeft(), w.getSystemWindowInsetTop(), w.getSystemWindowInsetRight(), w.getSystemWindowInsetBottom());
      return w.consumeSystemWindowInsets();
    }});
    setContentView(root);
    if (Build.VERSION.SDK_INT >= 27) { getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | 0x10); getWindow().setNavigationBarColor(0xFFFFFFFF); }
    ui.loadUrl("file:///android_asset/index.html");
  }

  class RouterClient extends WebViewClient {
    @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return !host.equals(Uri.parse(u).getHost()); }
    @Override public void onReceivedSslError(WebView v, SslErrorHandler hd, SslError e) {
      // The router signs its own certificate: remember it at first setup, refuse any other one later.
      String fp = fingerprint(e.getCertificate()), pin = sp.getString("pin_" + id, null);
      if (fp == null || !host.equals(Uri.parse(e.getUrl()).getHost())) { hd.cancel(); fail = "cert"; return; }
      if (pin == null) { sp.edit().putString("pin_" + id, fp).apply(); hd.proceed(); }
      else if (pin.equals(fp)) hd.proceed();
      else { hd.cancel(); other = owner(fp); fail = other.isEmpty() ? "cert" : "other"; }
    }
    @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
      if (r.isForMainFrame() && fail == null) fail = "offline";
    }
  }

  /** The one other saved router at this address that has this certificate, or "". */
  String owner(String fp) {
    String o = ""; JSONArray a = list();
    for (int i = 0; i < a.length(); i++) { JSONObject x = a.optJSONObject(i); String k = x.optString("id");
      if (!k.equals(id) && x.optString("ip").equals(host) && fp.equals(sp.getString("pin_" + k, ""))) { if (!o.isEmpty()) return ""; o = k; } }
    return o;
  }

  static String fingerprint(SslCertificate c) {
    try {
      byte[] raw = SslCertificate.saveState(c).getByteArray("x509-certificate");
      return raw == null ? null : b64(MessageDigest.getInstance("SHA-256").digest(raw));
    } catch (Exception e) { return null; }
  }

  void start() {
    if (jobOn || leaving) { h.postDelayed(new Runnable() { public void run() { start(); } }, leaving ? 500 : 2000); return; } // never interrupt a save
    boolean again = busy; // asked again while still waiting: drop the old try and load from scratch
    if (again) router.stopLoading();
    busy = true; tried = false; ticks = 0; formSeen = 0; after = 0; other = ""; last = ""; why = ""; said = ""; fail = null; run++;
    String now = router.getUrl(); fresh = again || now == null || !now.startsWith(base);
    if (fresh) router.loadUrl(base); // otherwise the open session is reused
    tick(run);
    final int n = run; // last resort: whatever happens to the page, the app never waits for ever
    h.postDelayed(new Runnable() { public void run() { if (n == run && busy) { fresh = true; router.stopLoading(); router.loadUrl("about:blank"); done(gave(), null); } } }, 45000);
  }
  // A page opened, but it is not one this app knows: say so instead of "not found"
  String gave() { return tried ? "login" : "wait".equals(last) ? "model" : "offline"; }
  void tick(final int id) {
    h.postDelayed(new Runnable() { public void run() {
      if (id != run || !busy) return;
      if (fail != null) { done(fail, null); return; }
      if (++ticks > 38) { done(gave(), null); return; }
      String u = router.getUrl();
      if (u == null || !u.startsWith(base)) { tick(id); return; }
      router.evaluateJavascript(js + ";R.probe()", new ValueCallback<String>() { public void onReceiveValue(String v) {
        if (id != run || !busy) return;
        try {
          JSONObject o = new JSONObject(new JSONArray("[" + v + "]").getString(0));
          if ("ok".equals(o.getString("s"))) { extra = o.optJSONObject("x"); done("ok", o.getJSONArray("d")); return; }
          if (!"busy".equals(o.getString("s"))) last = o.getString("s");
          if ("wait".equals(o.getString("s")) && !fresh && ticks > 5) { fresh = true; router.loadUrl(base); }
          // One attempt only, so a wrong password never locks the router.
          if (tried) { said = o.optString("m", said); why = "login " + sent + ", data " + o.optString("e", o.getString("s")); }
          // still on the form well after the only attempt: refused, no need to wait longer
          if (tried && "login".equals(o.getString("s")) && ++after >= (said.isEmpty() ? 8 : 5)) { done("login", null); return; }
          // the form has to stay for a moment first: its button does nothing until the page has finished loading
          if ("login".equals(o.getString("s")) && !tried && router.getProgress() == 100 && ++formSeen >= 2) {
            tried = true; ticks = 10; sent = "?";
            String c = JSONObject.quote(find(Main.this.id).optString("user")) + "," + JSONObject.quote(password(Main.this.id));
            router.evaluateJavascript(js + ";R.login(" + c + ")", new ValueCallback<String>() { public void onReceiveValue(String r) { sent = r; } });
          }
        } catch (Exception e) { /* page still loading */ }
        tick(id);
      }});
    }}, 1000);
  }
  boolean leaving; JSONObject extra; int formSeen, after; String why = "", said = "", other = "", last = "";
  String sent = "";
  void done(String s, JSONArray d) {
    busy = false; run++;
    try { emit(new JSONObject().put("s", s).put("id", id).put("me", myIp()).put("said", said).put("other", other).put("why", why).put("x", extra == null ? new JSONObject() : extra).put("d", d == null ? new JSONArray() : d)); } catch (JSONException e) { }
  }
  void emit(JSONObject o) {
    ui.evaluateJavascript("onRouter(" + o.toString().replace("\u2028", "").replace("\u2029", "") + ")", null);
  }
  // ---- saved routers
  JSONArray list() { try { return new JSONArray(sp.getString("routers", "[]")); } catch (JSONException e) { return new JSONArray(); } }
  JSONObject find(String k) { JSONArray a = list(); for (int i = 0; i < a.length(); i++) if (a.optJSONObject(i).optString("id").equals(k)) return a.optJSONObject(i); return new JSONObject(); }
  String password(String k) { try { return once.containsKey(k) ? once.get(k) : dec(sp.getString("pw_" + k, "")); } catch (Exception e) { return ""; } }
  static boolean local(String ip) { // private addresses only: never send router credentials to the internet
    if (!ip.matches("\\d{1,3}(\\.\\d{1,3}){3}")) return false;
    String[] q = ip.split("\\."); int[] n = new int[4];
    for (int i = 0; i < 4; i++) { n[i] = Integer.parseInt(q[i]); if (n[i] > 255) return false; }
    return n[0] == 10 || (n[0] == 192 && n[1] == 168) || (n[0] == 172 && n[1] >= 16 && n[1] <= 31);
  }
  String myIp() { try { int i = wm.getConnectionInfo().getIpAddress(); return (i & 255) + "." + (i >> 8 & 255) + "." + (i >> 16 & 255) + "." + (i >> 24 & 255); } catch (Exception e) { return ""; } }

  // ---- speed test: hard byte caps, runs only when asked
  volatile boolean testing, asking;
  void speed(final int mb) {
    if (testing) return; testing = true;
    new Thread(new Runnable() { public void run() {
      final Speed t = new Speed(); final long[] last = {0};
      try { t.run(mb > 20, new Speed.Live() { public void now(String ph, double v) { long n = SystemClock.uptimeMillis(); if (n - last[0] < 400 && ph.equals("down")) return; last[0] = n; tell("run", ph, v < 0 ? "" : fmt(v), "", "", 0, ""); } }); }
      catch (Throwable e) { t.why.append(e.getClass().getSimpleName()); }
      testing = false;
      tell(t.d < 0 ? "err" : "ok", "", t.d < 0 ? "" : fmt(t.d), t.u < 0 ? "" : fmt(t.u), t.ping < 0 ? "" : String.valueOf(Math.round(t.ping)), Math.max(1, Math.round(t.used / 1e6)), t.why.toString());
    }}).start();
  }
  void tell(String s, String ph, String d, String u, String p, long mb, String why) {
    try { final JSONObject o = new JSONObject().put("s", s).put("ph", ph).put("d", d).put("u", u).put("p", p).put("mb", mb).put("why", why);
      h.post(new Runnable() { public void run() { ui.evaluateJavascript("onSpeed(" + o + ")", null); } }); } catch (JSONException e) { }
  }
  @Override protected void onResume() { super.onResume(); if (ui != null) ui.evaluateJavascript("window.wake&&wake();window.updBack&&updBack()", null); }
  static String fmt(double v) { return String.format(Locale.US, "%.1f", v); } // bits per nanosecond * 1000 = Mbps

  // ---- new versions of the app (see Update.java and ui/update.js)
  volatile boolean updating; BroadcastReceiver answer;
  void upd(String s, int p, String why) { try { updJs(new JSONObject().put("s", s).put("p", p).put("why", why)); } catch (JSONException e) { } }
  void updJs(final JSONObject o) { h.post(new Runnable() { public void run() { ui.evaluateJavascript("onUpd(" + o.toString().replace("\u2028", "").replace("\u2029", "") + ")", null); } }); }
  boolean canInstall() {
    try { return Build.VERSION.SDK_INT >= 26 ? (Boolean) android.content.pm.PackageManager.class.getMethod("canRequestPackageInstalls").invoke(getPackageManager()) : Settings.Secure.getInt(getContentResolver(), "install_non_market_apps", 0) == 1; } catch (Exception e) { return false; }
  }
  void update(final JSONObject n) {
    if (updating) return; updating = true;
    new Thread(new Runnable() { public void run() {
      try {
        File f = new File(getCacheDir(), "update.apk");
        Update.fetch(Update.BASE, n.getString("file"), n.getLong("size"), n.getString("sha"), f, new Update.Live() { public void now(int p) { upd("load", p, ""); } });
        upd("inst", 100, ""); install(f);
      } catch (Throwable e) { upd("err", 0, String.valueOf(e)); }
      updating = false;
    }}).start();
  }
  void install(File f) throws Exception {
    android.content.pm.PackageInstaller pi = getPackageManager().getPackageInstaller();
    for (android.content.pm.PackageInstaller.SessionInfo x : pi.getMySessions()) try { pi.abandonSession(x.getSessionId()); } catch (Exception e) { }
    android.content.pm.PackageInstaller.SessionParams q = new android.content.pm.PackageInstaller.SessionParams(android.content.pm.PackageInstaller.SessionParams.MODE_FULL_INSTALL);
    q.setAppPackageName(getPackageName()); q.setSize(f.length());
    // Android 12 and newer may then skip its question, once the app has already updated itself
    if (Build.VERSION.SDK_INT >= 31) try { q.getClass().getMethod("setRequireUserAction", int.class).invoke(q, 2); } catch (Exception e) { }
    int id = pi.createSession(q); android.content.pm.PackageInstaller.Session s = pi.openSession(id);
    try {
      OutputStream o = s.openWrite("app", 0, f.length()); InputStream in = new FileInputStream(f); byte[] b = new byte[16384]; int k;
      while ((k = in.read(b)) > 0) o.write(b, 0, k); s.fsync(o); in.close(); o.close();
      listen();
      PendingIntent p = PendingIntent.getBroadcast(this, id, new Intent(getPackageName() + ".UPDATE").setPackage(getPackageName()), PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? 0x02000000 : 0));
      s.commit(p.getIntentSender());
    } finally { s.close(); }
  }
  synchronized void listen() throws Exception {
    if (answer != null) return;
    answer = new BroadcastReceiver() { public void onReceive(Context c, Intent i) {
      int s = i.getIntExtra("android.content.pm.extra.STATUS", 1);
      if (s == -1) { upd("ask", 100, ""); Intent q = i.getParcelableExtra(Intent.EXTRA_INTENT); try { startActivity(q); } catch (Exception e) { upd("err", 0, String.valueOf(e)); } }
      else if (s == 3) upd("ask", 100, ""); // the user said no for now
      else if (s != 0) upd("err", 0, s + " " + i.getStringExtra("android.content.pm.extra.STATUS_MESSAGE"));
    }};
    IntentFilter f = new IntentFilter(getPackageName() + ".UPDATE");
    if (Build.VERSION.SDK_INT >= 33) Context.class.getMethod("registerReceiver", BroadcastReceiver.class, IntentFilter.class, int.class).invoke(this, answer, f, 4); else registerReceiver(answer, f); // 4: from this app only
  }

  // ---- jobs on the router's own pages (see router.js)
  int jobN, jobSeq; boolean jobOn, jobLogin;
  void job(final String name, String hash, String args) {
    if (busy || jobOn || id.isEmpty()) { sendJob(name, "busy", null); return; }
    jobOn = true; jobLogin = false; jobHash = hash; final int seq = ++jobSeq; openJob(name, args);
    h.postDelayed(new Runnable() { public void run() { if (seq == jobSeq && jobOn) { router.stopLoading(); router.loadUrl("about:blank"); endJob(name, "unsure", null); } } }, 100000);
  }
  String jobHash;
  void openJob(String name, String args) {
    jobN++; fail = null;
    router.loadUrl(base + "html/advance.html?" + System.currentTimeMillis() + "#" + jobHash);
    jobTick(name, args, jobN, 0, false);
  }
  void jobTick(final String name, final String args, final int n, final int k, final boolean begun) { h.postDelayed(new Runnable() { public void run() {
    if (n != jobN) return;
    if (!begun && fail != null) { endJob(name, "offline", null); return; }
    if (k > 85) { endJob(name, begun ? "unsure" : "offline", null); return; }
    String u = router.getUrl();
    if (u == null || !u.startsWith(base) || (!begun && router.getProgress() < 100)) { jobTick(name, args, n, k + 1, begun); return; }
    router.evaluateJavascript(js + ";R.run(" + n + ",'" + name + "'," + args + "," + begun + ")", new ValueCallback<String>() { public void onReceiveValue(String v) {
      if (n != jobN) return;
      try {
        JSONObject o = new JSONObject(new JSONArray("[" + v + "]").getString(0)); String s = o.getString("s");
        if ("login".equals(s) && !jobLogin) { // the router's session timed out: sign in once, then start again
          jobLogin = true; final int wait = ++jobN;
          router.evaluateJavascript(js + ";R.login(" + JSONObject.quote(find(id).optString("user")) + "," + JSONObject.quote(password(id)) + ")", null);
          h.postDelayed(new Runnable() { public void run() { if (wait == jobN && jobOn) openJob(name, args); } }, 6000); return;
        }
        if (!"busy".equals(s)) { endJob(name, s, o); return; }
        jobTick(name, args, n, k + 1, true); return;
      } catch (Exception e) { /* page still loading */ }
      jobTick(name, args, n, k + 1, begun);
    }});
  }}, 1000); }
  void endJob(String name, String s, JSONObject o) { jobOn = false; jobN++; sendJob(name, s, o); }
  void sendJob(String name, String s, JSONObject o) {
    try { ui.evaluateJavascript("onJob(" + (o == null ? new JSONObject() : o).put("job", name).put("s", s).toString().replace("\u2028", "").replace("\u2029", "") + ")", null); } catch (JSONException e) { }
  }

  /** The router signs out by itself after a few quiet minutes. If its form is what opens, sign in once instead of asking the user. */
  void manualLogin(final int n, final int seen) { h.postDelayed(new Runnable() { public void run() {
    if (!isManual || n > 12) return;
    String u = router.getUrl(); if (u == null || !u.startsWith(base) || router.getProgress() < 100) { manualLogin(n + 1, 0); return; }
    router.evaluateJavascript("(function(){" + js + ";return R.pass()?1:0})()", new ValueCallback<String>() { public void onReceiveValue(String v) {
      if (!isManual) return;
      if (!"1".equals(v)) { manualLogin(n + 1, 0); return; }
      if (seen < 1) { manualLogin(n + 1, seen + 1); return; }
      String p = password(id); if (p.isEmpty()) return;
      router.evaluateJavascript(js + ";R.login(" + JSONObject.quote(find(id).optString("user")) + "," + JSONObject.quote(p) + ")", null);
    }});
  }}, 700); }

  void closeManual() {
    isManual = false; manual.setAlpha(0); ui.setVisibility(View.VISIBLE);
    ui.evaluateJavascript("refresh()", null);
  }
  @Override public void onBackPressed() { if (isManual) closeManual(); else ui.evaluateJavascript("goBack()", new ValueCallback<String>() { public void onReceiveValue(String v) { if (!"true".equals(v)) finish(); } }); }
  @Override protected void onDestroy() { busy = false; run++; h.removeCallbacksAndMessages(null); if (answer != null) unregisterReceiver(answer); router.destroy(); ui.destroy(); super.onDestroy(); }

  class Api {
    @JavascriptInterface public String get(String k) { return sp.getString("kv_" + k, ""); }
    @JavascriptInterface public void put(String k, String v) { sp.edit().putString("kv_" + k, v).apply(); }
    @JavascriptInterface public String oldNames() { return sp.getString("names", "{}"); }
    @JavascriptInterface public String routers() {
      JSONArray a = list(); try { for (int i = 0; i < a.length(); i++) a.getJSONObject(i).put("saved", sp.contains("pw_" + a.getJSONObject(i).getString("id"))); } catch (JSONException e) { }
      return a.toString();
    }
    /** Returns the router id, or "" when the address is not a private IPv4 address or saving fails. */
    @JavascriptInterface public synchronized String save(String k, String name, String ip, String user, String pass, boolean keep) {
      if (!local(ip)) return "";
      try {
        JSONArray a = list(), o = new JSONArray(); boolean found = false;
        if (k.isEmpty()) k = "r" + System.currentTimeMillis();
        JSONObject n = new JSONObject().put("id", k).put("name", name).put("ip", ip).put("user", user);
        SharedPreferences.Editor e = sp.edit();
        for (int i = 0; i < a.length(); i++) { JSONObject x = a.getJSONObject(i);
          if (x.getString("id").equals(k)) { found = true; o.put(n); if (!x.optString("ip").equals(ip)) e.remove("pin_" + k); } else o.put(x); }
        if (!found) o.put(n);
        if (!pass.isEmpty()) { if (keep) { e.putString("pw_" + k, enc(pass)); once.remove(k); } else once.put(k, pass); }
        if (!keep) { if (pass.isEmpty() && sp.contains("pw_" + k)) once.put(k, password(k)); e.remove("pw_" + k); } // still usable until the app is closed
        e.putString("routers", o.toString()).apply(); return k;
      } catch (Exception e) { return ""; }
    }
    @JavascriptInterface public synchronized void remove(String k) {
      JSONArray a = list(), o = new JSONArray(); for (int i = 0; i < a.length(); i++) if (!a.optJSONObject(i).optString("id").equals(k)) o.put(a.optJSONObject(i));
      once.remove(k); sp.edit().putString("routers", o.toString()).remove("pw_" + k).remove("pin_" + k).remove("kv_seen_" + k).apply();
    }
    /** Closes the session on the router, so someone else can use it. The saved sign-in stays. */
    @JavascriptInterface public void signOut() { h.post(new Runnable() { public void run() {
      if (jobOn || leaving) return;
      once.remove(id); leaving = true; busy = false; run++; extra = null; router.evaluateJavascript(js + ";R.logout()", null);
      h.postDelayed(new Runnable() { public void run() { CookieManager.getInstance().removeAllCookies(null); router.loadUrl("about:blank"); leaving = false; } }, 4000);
    }}); }
    @JavascriptInterface public void forgetPin(String k) { sp.edit().remove("pin_" + k).apply(); }
    @JavascriptInterface public void connect(final String k) { h.post(new Runnable() { public void run() {
      JSONObject x = find(k); if (!local(x.optString("ip"))) return;
      if (!k.equals(id)) { busy = false; jobOn = false; jobN++; extra = null; run++; CookieManager.getInstance().removeAllCookies(null); router.clearSslPreferences(); }
      id = k; host = x.optString("ip"); base = "https://" + host + "/"; start();
    }}); }
    @JavascriptInterface public void openPage(final String hash) { if (!hash.matches("[a-z_]+")) return; h.post(new Runnable() { public void run() { if (busy || jobOn) return; router.loadUrl(base + "html/advance.html?" + System.currentTimeMillis() + "#" + hash); openRouter(); } }); }
    @JavascriptInterface public void openRouter() { h.post(new Runnable() { public void run() { String u = router.getUrl(); if (u == null || !u.startsWith(base)) router.loadUrl(base); isManual = true; manual.setAlpha(1); ui.setVisibility(View.GONE); manualLogin(0, 0); } }); }
    /** Signal of this phone as Android measures it, 0 when unknown. */
    @JavascriptInterface public int signal() { try { WifiInfo i = wm.getConnectionInfo(); int v = i == null ? 0 : i.getRssi(); return v < 0 && v > -120 ? v : 0; } catch (Exception e) { return 0; } }
    @JavascriptInterface public void alive(String json) {
      final List<String> ips = new ArrayList<String>(); try { JSONArray a = new JSONArray(json); for (int i = 0; i < a.length() && i < 60; i++) if (local(a.getString(i))) ips.add(a.getString(i)); } catch (JSONException e) { }
      if (ips.isEmpty() || asking) return; asking = true;
      new Thread(new Runnable() { public void run() {
        try { Alive.check(ips, new Alive.Tell() { public void is(List<String> l, final boolean here) { final JSONArray a = new JSONArray(l); h.post(new Runnable() { public void run() { ui.evaluateJavascript("onAlive(" + a + "," + here + ")", null); } }); } }); } catch (Throwable e) { }
        asking = false;
      }}).start();
    }
    @JavascriptInterface public String updInfo() { try { return new JSONObject().put("code", getPackageManager().getPackageInfo(getPackageName(), 0).versionCode).put("can", canInstall()).toString(); } catch (Exception e) { return "{}"; } }
    @JavascriptInterface public void updCheck() { new Thread(new Runnable() { public void run() {
      try { updJs(new JSONObject(Update.info(Update.BASE)).put("s", "info")); } catch (Exception e) { upd("noinfo", 0, String.valueOf(e)); }
    }}).start(); }
    @JavascriptInterface public void updGo(String json) { try { update(new JSONObject(json)); } catch (JSONException e) { upd("err", 0, "json"); } }
    @JavascriptInterface public void updPerm() { h.post(new Runnable() { public void run() {
      try { startActivity(Build.VERSION.SDK_INT >= 26 ? new Intent("android.settings.MANAGE_UNKNOWN_APP_SOURCES", Uri.parse("package:" + getPackageName())) : new Intent(Settings.ACTION_SECURITY_SETTINGS)); } catch (Exception e) { upd("err", 0, String.valueOf(e)); }
    }}); }
    @JavascriptInterface public void speed(int mb) { Main.this.speed(mb); }
    @JavascriptInterface public void job(final String name, final String args) {
      final String hash = "filter".equals(name) ? "wlan_access" : "channel".equals(name) ? "wlan" : "scan".equals(name) ? "diagnose_tools" : "wifi".equals(name) ? "wlan" : "wps".equals(name) ? "wlan_access" : "rename".equals(name) ? "landevices" : "restart".equals(name) ? "device_mngt" : name.startsWith("time") ? "parent_control" : null; if (hash == null) return;
      final String a; try { a = new JSONObject(args).toString(); } catch (JSONException e) { return; }
      h.post(new Runnable() { public void run() { Main.this.job(name, hash, a); } });
    }
    @JavascriptInterface public void copy(final String x) { h.post(new Runnable() { public void run() { ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("HomeWiFi", x)); } }); }
    @JavascriptInterface public void share(final String x) { h.post(new Runnable() { public void run() { startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, x), null)); } }); }
    @JavascriptInterface public void open(final String w) { h.post(new Runnable() { public void run() {
      Intent i = "wifi".equals(w) ? new Intent(Settings.ACTION_WIFI_SETTINGS)
        : new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()));
      try { startActivity(i); } catch (ActivityNotFoundException e) { }
    }}); }
  }

  static String b64(byte[] b) { return Base64.encodeToString(b, Base64.NO_WRAP); }
  static SecretKey key() throws Exception {
    KeyStore ks = KeyStore.getInstance("AndroidKeyStore"); ks.load(null);
    Key k = ks.getKey("router", null);
    if (k != null) return (SecretKey) k;
    KeyGenerator g = KeyGenerator.getInstance("AES", "AndroidKeyStore");
    g.init(new KeyGenParameterSpec.Builder("router", KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
      .setBlockModes("GCM").setEncryptionPaddings("NoPadding").build());
    return g.generateKey();
  }
  static String enc(String s) throws Exception {
    Cipher c = Cipher.getInstance("AES/GCM/NoPadding"); c.init(Cipher.ENCRYPT_MODE, key());
    return b64(c.getIV()) + ":" + b64(c.doFinal(s.getBytes("UTF-8")));
  }
  static String dec(String s) throws Exception {
    String[] a = s.split(":"); Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
    c.init(Cipher.DECRYPT_MODE, key(), new GCMParameterSpec(128, Base64.decode(a[0], 2)));
    return new String(c.doFinal(Base64.decode(a[1], 2)), "UTF-8");
  }
  String asset(String n) {
    try { InputStream i = getAssets().open(n); ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[4096]; int r;
      while ((r = i.read(b)) > 0) o.write(b, 0, r); i.close(); return o.toString("UTF-8");
    } catch (IOException e) { throw new RuntimeException(e); }
  }
}
