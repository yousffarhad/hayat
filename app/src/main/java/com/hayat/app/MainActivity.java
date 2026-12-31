package com.hayat.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.SharedPreferences;
import java.io.File;
import java.nio.charset.StandardCharsets;
import android.content.Intent;
import android.net.Uri;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.os.Bundle;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private WebView web;
    private ValueCallback<Uri[]> picker;
    private String resetLink;
    private boolean ready;

    // ---- self update: newer pages are downloaded from our own site and kept inside the app ----
    private static final String UPDATES = "https://yousffarhad.github.io/hayat/";
    private long running;

    private SharedPreferences prefs() {
        return getSharedPreferences("update", MODE_PRIVATE);
    }

    private long bundled() {
        try {
            return Updater.parse(new String(Updater.read(getAssets().open("update.txt")), StandardCharsets.UTF_8)).version;
        } catch (java.io.IOException e) {
            return 0;
        }
    }

    // picks the newest working copy; a download that failed to start twice is dropped
    private String startPage() {
        SharedPreferences p = prefs();
        File root = new File(getFilesDir(), "web");
        long built = bundled(), got = p.getLong("got", 0);
        running = built;
        if (got > built) {
            File page = new File(new File(root, Long.toString(got)), "index.html");
            int tries = p.getLong("ok", 0) == got ? 0 : p.getInt("tries", 0);
            if (page.isFile() && tries < 2) {
                if (p.getLong("ok", 0) != got) p.edit().putInt("tries", tries + 1).apply();
                running = got;
                return Uri.fromFile(page).toString();
            }
            p.edit().putLong("bad", got).remove("got").apply();
        }
        return "file:///android_asset/index.html";
    }

    private void checkUpdate() {
        SharedPreferences p = prefs();
        File root = new File(getFilesDir(), "web");
        long have = Math.max(running, p.getLong("got", 0));
        new Thread(() -> {
            try {
                long v = Updater.fetch(UPDATES, root, have, p.getLong("bad", 0), BuildConfig.VERSION_CODE);
                if (v == 0) return;
                p.edit().putLong("got", v).putInt("tries", 0).commit();
                File[] old = root.listFiles();
                if (old != null) for (File f : old)
                    if (!f.getName().equals(Long.toString(v)) && !f.getName().equals(Long.toString(running))) Updater.delete(f);
                runOnUiThread(() -> {
                    if (isFinishing() || isDestroyed()) return;
                    new AlertDialog.Builder(this)
                            .setTitle("تحديث جديد لحياة 🌿")
                            .setMessage("انزل التحديث وجاهز. تشغله هسه؟\nA new update is ready.")
                            .setPositiveButton("شغّله هسه", (d, w) -> web.loadUrl(startPage()))
                            .setNegativeButton("بعدين", null)
                            .show();
                });
            } catch (java.io.IOException ignored) {
                // offline or a half-finished upload: try again next time
            }
        }).start();
    }

    // password reset links (hayat://reset#...) are handed to the page
    private void takeLink(Intent intent) {
        Uri u = intent == null ? null : intent.getData();
        if (u != null && "hayat".equals(u.getScheme())) resetLink = u.toString();
        deliver();
    }

    private void deliver() {
        if (ready && resetLink != null) {
            web.evaluateJavascript("window.hayatRecovery&&hayatRecovery(" + JSONObject.quote(resetLink) + ")", null);
            resetLink = null;
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        takeLink(intent);
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        if (request == 1 && picker != null) {
            picker.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
            picker = null;
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript("goBack()", r -> { if (!"true".equals(r)) finish(); });
    }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(0xFF06170F);
        getWindow().getDecorView().setBackgroundColor(0xFF06170F);
        getWindow().setStatusBarColor(0xFF06170F);
        getWindow().setNavigationBarColor(0xFF06170F);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(true); // downloaded pages live in the app's private folder
        web.setFitsSystemWindows(true);
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (picker != null) picker.onReceiveValue(null);
                picker = callback;
                try {
                    startActivityForResult(params.createIntent(), 1);
                } catch (android.content.ActivityNotFoundException e) {
                    picker = null;
                    return false;
                }
                return true;
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                ready = true;
                deliver();
            }

            // web links (picture sources and so on) open in the browser, not inside the app
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if (!"https".equals(u.getScheme()) && !"http".equals(u.getScheme())) return false;
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, u));
                } catch (android.content.ActivityNotFoundException ignored) {
                }
                return true;
            }
        });
        // only the bundled page runs here (web links open in the browser)
        web.addJavascriptInterface(new Object() {
            @android.webkit.JavascriptInterface
            public void schedule(String json) {
                Reminders.schedule(getApplicationContext(), json);
            }

            @android.webkit.JavascriptInterface
            public boolean allowed() {
                return getSystemService(android.app.NotificationManager.class).areNotificationsEnabled();
            }

            @android.webkit.JavascriptInterface
            public void booted() {
                prefs().edit().putLong("ok", running).putInt("tries", 0).apply();
            }

            @android.webkit.JavascriptInterface
            public void ask() {
                if (android.os.Build.VERSION.SDK_INT >= 33)
                    runOnUiThread(() -> requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 2));
            }
        }, "HayatNative");
        setContentView(web);
        web.loadUrl(startPage());
        checkUpdate();
        if (state == null) takeLink(getIntent());
    }
}
