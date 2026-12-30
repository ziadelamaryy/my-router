package app.myrouter.dg8045;

import java.io.*;
import java.net.*;
import java.security.MessageDigest;

/** Reads what the latest release is and fetches it. Plain Java, so it can be tested off the phone. Android itself refuses an update signed with another key. */
class Update {
  static final String BASE = "https://github.com/ziadelamaryy/my-router/releases/latest/download/";
  interface Live { void now(int percent); }

  static HttpURLConnection open(String a) throws IOException {
    HttpURLConnection c = (HttpURLConnection) new URL(a).openConnection();
    c.setConnectTimeout(8000); c.setReadTimeout(15000); c.setUseCaches(false); c.setRequestProperty("User-Agent", "MyRouter (Android)");
    if (c.getResponseCode() != 200) { int k = c.getResponseCode(); c.disconnect(); throw new IOException("http " + k); } return c;
  }
  /** The few lines about the latest version. */
  static String info(String base) throws IOException {
    InputStream in = open(base + "android.json").getInputStream();
    try { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[2048]; int k; while ((k = in.read(b)) > 0) { o.write(b, 0, k); if (o.size() > 20000) throw new IOException("long"); } return o.toString("UTF-8"); } finally { in.close(); }
  }
  static boolean named(String f) { return f.matches("MyRouter-[0-9.]{1,12}\\.apk"); }
  static String sha(File f) throws Exception {
    MessageDigest m = MessageDigest.getInstance("SHA-256"); InputStream in = new FileInputStream(f);
    try { byte[] b = new byte[16384]; int k; while ((k = in.read(b)) > 0) m.update(b, 0, k); } finally { in.close(); }
    StringBuilder s = new StringBuilder(); for (byte x : m.digest()) s.append(String.format("%02x", x)); return s.toString();
  }
  /** Leaves a complete, checked file at "to", or throws. A file that is already there and right is used as it is. */
  static void fetch(String base, String name, long size, String sha, File to, Live live) throws Exception {
    if (!named(name) || size <= 0 || size > 30000000) throw new IOException("name");
    if (to.length() == size && sha.equals(sha(to))) return;
    InputStream in = open(base + name).getInputStream(); FileOutputStream o = new FileOutputStream(to);
    try { byte[] b = new byte[16384]; int k, last = -1; long n = 0;
      while ((k = in.read(b)) > 0) { o.write(b, 0, k); n += k; if (n > size) throw new IOException("size"); int p = (int) (n * 100 / size); if (p >= last + 5 || p == 100 && last < 100) { last = p; live.now(p); } }
    } finally { in.close(); o.close(); }
    if (to.length() != size || !sha.equals(sha(to))) { to.delete(); throw new IOException("incomplete"); }
  }
}
