package com.hayat.app;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebView;

public class MainActivity extends Activity {
    private WebView web;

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
        web.setFitsSystemWindows(true);
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }
}
