package com.safarimalin.app;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.webkit.JavascriptInterface;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Locale;

/**
 * Mise à jour depuis l'espace parents : lit dist/version.json du dépôt public, télécharge l'APK, vérifie son empreinte,
 * puis ouvre l'installateur d'Android (qui refuse tout fichier non signé avec la même clé). Rien n'est envoyé.
 */
class Updater {
    private static final String BASE = "https://raw.githubusercontent.com/b-badis/Game/HEAD/dist/";
    private static final int MAX = 200 * 1024 * 1024;

    interface Report { void send(String js); }

    private final Activity app;
    private final Report report;
    private volatile boolean busy;
    private volatile JSONObject last;
    private volatile boolean waitingForPermission;

    Updater(Activity app, Report report) {
        this.app = app;
        this.report = report;
    }

    static File file(android.content.Context c) {
        return new File(c.getCacheDir(), "maj.apk");
    }

    private void tell(String state, String value) {
        String code = "window.onMaj&&onMaj(" + JSONObject.quote(state) + "," + (value == null ? "null" : value) + ")";
        app.runOnUiThread(() -> report.send(code));
    }

    @JavascriptInterface
    public String version() {
        try {
            return app.getPackageManager().getPackageInfo(app.getPackageName(), 0).versionName;
        } catch (Exception e) {
            return "";
        }
    }

    /** Y a-t-il une version plus récente ? Répond « rien », « trouve » ou « reseau ». */
    @JavascriptInterface
    public void check() {
        run(() -> {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            download(BASE + "version.json?t=" + System.currentTimeMillis() / 60000, out, 64 * 1024, null, 0);
            JSONObject v = new JSONObject(out.toString("UTF-8"));
            if (v.getInt("code") <= code(app.getPackageManager().getPackageInfo(app.getPackageName(), 0))) {
                last = null;
                file(app).delete();
                tell("rien", null);
            } else {
                last = v;
                tell("trouve", v.toString());
            }
        });
    }

    /** Télécharge (si ce n'est pas déjà fait), vérifie, puis ouvre l'installateur. */
    @JavascriptInterface
    public void install() {
        run(() -> {
            JSONObject v = last;
            if (v == null) {
                tell("reseau", null);
                return;
            }
            File f = file(app);
            String want = v.getString("sha256");
            if (!f.exists() || !want.equalsIgnoreCase(hash(f))) {
                try (OutputStream out = new FileOutputStream(f)) {
                    download(BASE + "SafariMalin.apk?v=" + v.getInt("code"), out, MAX, this::progress, v.getLong("size"));
                }
                PackageInfo p = app.getPackageManager().getPackageArchiveInfo(f.getPath(), 0);
                if (!want.equalsIgnoreCase(hash(f)) || p == null || !app.getPackageName().equals(p.packageName)) {
                    f.delete();
                    tell("abime", null);
                    return;
                }
            }
            app.runOnUiThread(this::open);
        });
    }

    /** Au retour des réglages, l'installation reprend toute seule si l'autorisation a été donnée. */
    void resume() {
        if (!waitingForPermission) return;
        waitingForPermission = false;
        if (allowed()) open();
        else tell("permission", null);
    }

    private boolean allowed() {
        return Build.VERSION.SDK_INT < 26 || app.getPackageManager().canRequestPackageInstalls();
    }

    private void open() {
        try {
            if (!allowed()) {
                waitingForPermission = true;
                tell("permission", null);
                app.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + app.getPackageName())));
                return;
            }
            Intent i = new Intent(Intent.ACTION_VIEW);
            i.setDataAndType(ApkProvider.uri(app), "application/vnd.android.package-archive");
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            app.startActivity(i);
            tell("pret", null);
        } catch (RuntimeException e) {
            waitingForPermission = false;
            tell("abime", null);
        }
    }

    private interface Job { void go() throws Exception; }

    private interface Progress { void at(int percent); }

    private void progress(int percent) {
        tell("charge", String.valueOf(percent));
    }

    private void run(Job job) {
        synchronized (this) {
            if (busy) return;
            busy = true;
        }
        new Thread(() -> {
            try {
                job.go();
            } catch (Exception e) {
                tell("reseau", null);
            } finally {
                busy = false;
            }
        }).start();
    }

    private static void download(String url, OutputStream out, int max, Progress p, long size) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(12000);
        c.setReadTimeout(20000);
        c.setUseCaches(false);
        c.setRequestProperty("User-Agent", "SafariMalin"); // nom neutre : ni modèle du téléphone, ni identifiant
        try {
            if (c.getResponseCode() != 200) throw new IOException("http " + c.getResponseCode());
            try (InputStream in = c.getInputStream()) {
                byte[] b = new byte[32768];
                long total = 0;
                int n, shown = -1;
                while ((n = in.read(b)) > 0) {
                    total += n;
                    if (total > max) throw new IOException("trop gros");
                    out.write(b, 0, n);
                    int pc = size > 0 ? (int) Math.min(100, total * 100 / size) : 0;
                    if (p != null && pc != shown) p.at(shown = pc);
                }
            }
        } finally {
            c.disconnect();
        }
    }

    private static String hash(File f) throws Exception {
        MessageDigest d = MessageDigest.getInstance("SHA-256");
        try (InputStream in = new java.io.FileInputStream(f)) {
            byte[] b = new byte[32768];
            int n;
            while ((n = in.read(b)) > 0) d.update(b, 0, n);
        }
        StringBuilder s = new StringBuilder();
        for (byte x : d.digest()) s.append(String.format(Locale.US, "%02x", x));
        return s.toString();
    }

    @SuppressWarnings("deprecation")
    private static long code(PackageInfo p) {
        return Build.VERSION.SDK_INT >= 28 ? p.getLongVersionCode() : p.versionCode;
    }
}
