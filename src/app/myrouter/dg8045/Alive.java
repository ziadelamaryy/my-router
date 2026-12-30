package app.myrouter.dg8045;

import java.io.IOException;
import java.net.*;
import java.util.*;
import java.util.concurrent.*;

/** Asks each address whether it is still on the network. The router keeps showing a phone for a while after its Wi-Fi is turned off. */
class Alive {
  /** true = answered, or silent but present; false = nobody has this address any more ("no route to host" from the phone's own ARP lookup). */
  static boolean here(String ip, int port, int ms) {
    Socket s = new Socket();
    try { s.connect(new InetSocketAddress(ip, port), ms); return true; }
    catch (IOException e) { return !gone(e); }
    finally { try { s.close(); } catch (IOException e) { } }
  }
  static boolean gone(Throwable e) {
    for (; e != null; e = e.getCause()) { String m = String.valueOf(e.getMessage()); if (e instanceof NoRouteToHostException || m.contains("EHOSTUNREACH") || m.contains("No route to host")) return true; }
    return false;
  }
  /** Addresses that are gone. A remembered address needs about 8 s to be given up, so silent ones are asked a second time. */
  interface Tell { void is(List<String> ips, boolean here); }
  static void check(List<String> ips, final Tell tell) {
    final List<String> out = Collections.synchronizedList(new ArrayList<String>());
    ExecutorService x = Executors.newFixedThreadPool(24);
    for (final String ip : ips) x.execute(new Runnable() { public void run() {
      long t = System.currentTimeMillis();
      if (!here(ip, 62078, 4500)) { if (!here(ip, 80, 4500)) { out.add(ip); return; } }
      else if (System.currentTimeMillis() - t > 4000 && !here(ip, 80, 6500) && !here(ip, 62078, 4500)) { out.add(ip); return; }
      tell.is(Collections.singletonList(ip), true);
    }});
    x.shutdown(); try { x.awaitTermination(25, TimeUnit.SECONDS); } catch (InterruptedException e) { }
    // when everyone looks gone, the network keeps devices from seeing each other: that says nothing about them
    if (!out.isEmpty() && (out.size() < ips.size() || ips.size() == 1)) tell.is(new ArrayList<String>(out), false);
  }
}
