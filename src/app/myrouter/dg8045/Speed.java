package app.myrouter.dg8045;

import java.io.*;
import java.net.*;
import java.util.*;
import java.util.concurrent.atomic.*;

/** Speed test with a hard byte cap. Small pieces, and other public test servers if one says no. Plain Java, so it can be tested off the phone. */
class Speed {
  interface Live { void now(String phase, double mbps); }
  // "%d" = the server makes a piece of that size; otherwise a big public test file that is read only up to the cap
  String[] down = { "https://speed.cloudflare.com/__down?bytes=%d", "https://speedtest.fra1.de.leaseweb.net/100mb.bin", "https://speedtest.ams1.nl.leaseweb.net/100mb.bin", "https://fsn1-speed.hetzner.com/100MB.bin" };
  String up = "https://speed.cloudflare.com/__up";
  static final int PIECE = 1000000, LANES = 3;
  int connectMs = 6000, readMs = 7000; long maxNs = 14000000000L;
  double d = -1, u = -1, ping = -1; long used; final StringBuffer why = new StringBuffer();

  HttpURLConnection open(String a) throws IOException {
    HttpURLConnection c = (HttpURLConnection) new URL(a).openConnection();
    c.setConnectTimeout(connectMs); c.setReadTimeout(readMs); c.setUseCaches(false);
    c.setRequestProperty("User-Agent", "MyRouter/0.9.1 (Android)"); c.setRequestProperty("Accept-Encoding", "identity"); return c;
  }
  static String name(String a) { try { return new URL(a.replace("%d", "1")).getHost(); } catch (MalformedURLException e) { return a; } }
  void note(String a, Object x) { if (why.length() < 400) why.append(name(a)).append(' ').append(x instanceof Exception ? x.getClass().getSimpleName() : x).append("; "); }

  void run(boolean big, Live live) {
    long cap = big ? 40000000 : 8000000;
    for (String s : down) { long left = cap - used; if (left < cap / 3) break; if (download(s, left, live)) { latency(s); break; } }
    if (d >= 0) upload(big ? 3 : 1, big ? 2000000 : 1500000, live);
  }
  boolean download(final String src, final long cap, Live live) {
    final boolean pieces = src.contains("%d"); final AtomicLong got = new AtomicLong(), asked = new AtomicLong(); final AtomicBoolean stop = new AtomicBoolean();
    final AtomicInteger lanes = new AtomicInteger(LANES); final long t0 = System.nanoTime();
    for (int i = 0; i < LANES; i++) { Thread t = new Thread(new Runnable() { public void run() {
      byte[] b = new byte[16384]; HttpURLConnection c = null;
      try { while (!stop.get()) {
        long want = PIECE; if (pieces && (want = Math.min(PIECE, cap - asked.getAndAdd(PIECE))) <= 0) break;
        c = open(pieces ? src.replace("%d", String.valueOf(want)) : src);
        int code = c.getResponseCode(); if (code != 200) { note(src, code); break; }
        InputStream in = c.getInputStream(); int k; while (!stop.get() && (k = in.read(b)) > 0) if (got.addAndGet(k) >= cap) stop.set(true);
        if (stop.get() || !pieces) break; in.close();
      } } catch (Exception e) { if (!stop.get()) note(src, e); }
      finally { if (c != null && (stop.get() || !pieces)) c.disconnect(); lanes.decrementAndGet(); }
    }}); t.setDaemon(true); t.start(); }
    // speed = what arrived after the slow start, over the time it took
    long t1 = 0, n1 = 0, n, now;
    while (true) {
      try { Thread.sleep(50); } catch (InterruptedException e) { break; }
      n = got.get(); now = System.nanoTime();
      if (t1 == 0 && n > cap / 6) { t1 = now; n1 = n; }
      if (t1 != 0 && now - t1 > 400000000L && live != null) live.now("down", (n - n1) * 8e3 / (now - t1));
      if (n >= cap || lanes.get() == 0 || now - t0 > maxNs || (n == 0 && now - t0 > 10000000000L)) break;
    }
    now = System.nanoTime(); n = got.get(); stop.set(true); used += n;
    if (t1 == 0 || now - t1 < 200000000L) { t1 = t0; n1 = 0; }
    if (n < 300000 || (n < cap / 4 && lanes.get() == 0)) { if (n == 0 && why.indexOf(name(src)) < 0) note(src, "no answer"); return false; }
    d = (n - n1) * 8e3 / (now - t1); return true;
  }
  void latency(String src) {
    try { byte[] b = new byte[2048]; boolean p = src.contains("%d");
      for (int i = 0; i < 5; i++) { long t = System.nanoTime(); HttpURLConnection c = open(p ? src.replace("%d", "1") : src); if (!p) c.setRequestMethod("HEAD");
        if (c.getResponseCode() != 200) { note(src, "ping " + c.getResponseCode()); return; }
        InputStream in = c.getInputStream(); while (in.read(b) > 0) { } in.close(); double ms = (System.nanoTime() - t) / 1e6; if (i > 0 && (ping < 0 || ms < ping)) ping = ms; }
    } catch (Exception e) { note(src, e); }
  }
  void upload(int times, int size, Live live) {
    long bytes = 0, ns = 0; byte[] b = new byte[16384]; new Random().nextBytes(b);
    for (int i = 0; i < times; i++) try {
      HttpURLConnection c = open(up); c.setRequestMethod("POST"); c.setDoOutput(true); c.setFixedLengthStreamingMode(size); c.setReadTimeout(25000); c.setRequestProperty("Content-Type", "application/octet-stream");
      if (live != null) live.now("up", u); long t = System.nanoTime(); OutputStream o = c.getOutputStream(); int w = 0;
      while (w < size) { int q = Math.min(b.length, size - w); o.write(b, 0, q); w += q; } o.close();
      int code = c.getResponseCode(); used += size; if (code != 200) { note(up, code); return; }
      InputStream in = c.getInputStream(); while (in.read(b) > 0) { } in.close(); bytes += size; ns += System.nanoTime() - t; u = bytes * 8e3 / ns;
      if (ns > 12000000000L) return;
    } catch (Exception e) { note(up, e); return; }
  }
}
