package com.hayat.app;

import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.LinkedHashMap;
import java.util.Map;

/*
 * Over-the-air updates for the pages (HTML, JS, CSS, pictures). No Android classes here so it can be tested on a PC.
 * update.txt:  "version N", "native N", then one "sha256 name" line per file.
 */
final class Updater {
    static final int MAX_FILE = 5 * 1024 * 1024, MAX_FILES = 100;

    static final class Manifest {
        long version;
        int minNative;
        final Map<String, String> files = new LinkedHashMap<>();
    }

    static Manifest parse(String text) throws IOException {
        Manifest m = new Manifest();
        try {
            for (String line : text.split("\n")) {
                String[] p = line.trim().split("\\s+");
                if (p.length != 2) continue;
                if (p[0].equals("version")) m.version = Long.parseLong(p[1]);
                else if (p[0].equals("native")) m.minNative = Integer.parseInt(p[1]);
                else if (p[0].matches("[0-9a-f]{64}") && p[1].matches("[A-Za-z0-9_-][A-Za-z0-9_.-]*")) m.files.put(p[1], p[0]);
                else throw new IOException("bad line");
            }
        } catch (NumberFormatException e) {
            throw new IOException("bad number");
        }
        if (m.version <= 0 || !m.files.containsKey("index.html") || m.files.size() > MAX_FILES) throw new IOException("bad manifest");
        return m;
    }

    static byte[] read(InputStream in) throws IOException {
        try (InputStream s = in; ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] buf = new byte[16384];
            for (int n; (n = s.read(buf)) > 0; ) {
                out.write(buf, 0, n);
                if (out.size() > MAX_FILE) throw new IOException("too big");
            }
            return out.toByteArray();
        }
    }

    private static byte[] get(String url) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(30000);
        c.setInstanceFollowRedirects(false);
        c.setUseCaches(false);
        try {
            if (c.getResponseCode() != 200) throw new IOException("http " + c.getResponseCode());
            return read(c.getInputStream());
        } finally {
            c.disconnect();
        }
    }

    static String sha256(byte[] data) throws IOException {
        try {
            StringBuilder s = new StringBuilder();
            for (byte b : MessageDigest.getInstance("SHA-256").digest(data)) s.append(String.format("%02x", b & 0xff));
            return s.toString();
        } catch (java.security.NoSuchAlgorithmException e) {
            throw new IOException(e);
        }
    }

    static void delete(File f) {
        File[] kids = f.listFiles();
        if (kids != null) for (File k : kids) delete(k);
        f.delete();
    }

    /* Downloads a newer version into root/<version>. Returns it, or 0 when there is nothing to install. */
    static long fetch(String base, File root, long have, long bad, int nativeVersion) throws IOException {
        Manifest m = parse(new String(get(base + "update.txt?t=" + System.currentTimeMillis()), StandardCharsets.UTF_8));
        if (m.version <= have || m.version == bad || m.minNative > nativeVersion) return 0;
        File tmp = new File(root, "tmp"), dest = new File(root, Long.toString(m.version));
        delete(tmp);
        if (!tmp.mkdirs()) throw new IOException("mkdir");
        try {
            for (Map.Entry<String, String> f : m.files.entrySet()) {
                byte[] data = get(base + f.getKey() + "?v=" + m.version);
                if (!sha256(data).equals(f.getValue())) throw new IOException("checksum " + f.getKey());
                try (FileOutputStream out = new FileOutputStream(new File(tmp, f.getKey()))) {
                    out.write(data);
                }
            }
            delete(dest);
            if (!tmp.renameTo(dest)) throw new IOException("rename");
        } finally {
            delete(tmp);
        }
        return m.version;
    }
}
