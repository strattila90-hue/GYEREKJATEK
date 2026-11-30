package hu.gyerekjatek.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import java.util.Collections;
import java.util.Locale;

/**
 * Gyerekjáték: könnyű Android-burok a weboldal köré.
 * - teljes képernyő, a képernyő nem alszik el játék közben (a weboldal elengedheti: AndroidScreen.keepOn(false))
 * - a játékok tartalma a weboldalról frissül (offline a weboldal saját gyorsítótárából)
 * - a böngészős felolvasót a telefon magyar felolvasójával pótolja
 * - mikrofon a saját hangfelvételhez, fájlválasztó a fotókhoz
 */
public class MainActivity extends Activity {
    private static final String HOST = "strattila90-hue.github.io";
    private static final String START = "https://" + HOST + "/GYEREKJATEK/";
    private static final int REQ_MIC = 7, REQ_FILE = 8;

    private WebView web;
    private TextToSpeech tts;
    private volatile boolean ttsHu = false;
    private PermissionRequest pendingPerm;
    private ValueCallback<Uri[]> fileCb;

    // A weboldal "speechSynthesis" felületét a telefon felolvasójára köti, már az oldal betöltése előtt.
    private static final String TTS_SHIM =
        "(function(){if(!window.AndroidTTS)return;var L=[];" +
        "var V={lang:'hu-HU',name:'Android magyar',localService:true,'default':true,voiceURI:'android-hu'};" +
        "function U(t){this.text=String(t||'');this.pitch=1;this.rate=1;this.volume=1;this.lang='hu-HU';this.voice=null;}" +
        "window.SpeechSynthesisUtterance=U;" +
        "var S={speaking:false,pending:false,paused:false," +
        "getVoices:function(){try{return AndroidTTS.hasHu()?[V]:[];}catch(e){return[];}}," +
        "speak:function(u){try{AndroidTTS.speak(String(u.text),+u.pitch||1,+u.rate||1);}catch(e){}}," +
        "cancel:function(){try{AndroidTTS.stop();}catch(e){}},pause:function(){},resume:function(){}," +
        "addEventListener:function(n,f){if(n==='voiceschanged')L.push(f);},removeEventListener:function(){}};" +
        "try{Object.defineProperty(window,'speechSynthesis',{value:S,configurable:true});}catch(e){window.speechSynthesis=S;}" +
        "window.__ttsReady=function(){L.forEach(function(f){try{f();}catch(e){}});};})();";

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        hideSystemBars();

        web = new WebView(this);
        web.setBackgroundColor(Color.BLACK);
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);

        tts = new TextToSpeech(this, status -> {
            if (status == TextToSpeech.SUCCESS) {
                int r = tts.setLanguage(new Locale("hu", "HU"));
                ttsHu = r >= TextToSpeech.LANG_AVAILABLE;
                if (ttsHu) runOnUiThread(() -> web.evaluateJavascript("window.__ttsReady&&window.__ttsReady()", null));
            }
        });
        web.addJavascriptInterface(new TtsBridge(), "AndroidTTS");
        web.addJavascriptInterface(new ScreenBridge(), "AndroidScreen");
        web.addJavascriptInterface(new LockBridge(), "AndroidLock");
        if (WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) {
            WebViewCompat.addDocumentStartJavaScript(web, TTS_SHIM, Collections.singleton("https://" + HOST));
        }

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                Uri u = req.getUrl();
                if (HOST.equalsIgnoreCase(u.getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
                return true;
            }

            @Override
            public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
                if (!WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) view.evaluateJavascript(TTS_SHIM, null);
                setKeepOn(true); // új oldalon újra ébren tartjuk a képernyőt
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest req, WebResourceError err) {
                if (req.isForMainFrame()) {
                    view.loadDataWithBaseURL(null,
                        "<html><body style='margin:0;height:100vh;display:grid;place-items:center;background:#1b3fd1;color:#fff;font-family:sans-serif;text-align:center;padding:24px'>" +
                        "<div><h1 style='font-size:28px'>Nincs internet</h1><p style='font-size:18px;line-height:1.5'>Az első indításhoz internet kell.<br>Utána a játékok internet nélkül is működnek.</p>" +
                        "<p><a href='" + START + "' style='display:inline-block;margin-top:12px;padding:14px 24px;border-radius:999px;background:#ffd21f;color:#000;text-decoration:none;font-weight:bold;font-size:18px'>Újrapróbálom</a></p></div></body></html>",
                        "text/html", "utf-8", null);
                }
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(PermissionRequest request) {
                runOnUiThread(() -> {
                    boolean wantsMic = false;
                    for (String r : request.getResources()) if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r)) wantsMic = true;
                    if (!wantsMic) { request.deny(); return; }
                    if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                        request.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                    } else {
                        pendingPerm = request;
                        requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_MIC);
                    }
                });
            }

            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (fileCb != null) fileCb.onReceiveValue(null);
                fileCb = cb;
                try { startActivityForResult(params.createIntent(), REQ_FILE); }
                catch (Exception e) { fileCb = null; return false; }
                return true;
            }
        });

        if (savedInstanceState != null) web.restoreState(savedInstanceState);
        else web.loadUrl(START);
    }

    private void setKeepOn(boolean on) {
        if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }

    /** A weboldal elengedheti a képernyőt (pl. az altatós játék végén), hogy a telefon magától elsötétüljön. */
    private class ScreenBridge {
        @JavascriptInterface public void keepOn(boolean on) { runOnUiThread(() -> setKeepOn(on)); }
    }

    /** Gyerekzár: képernyő rögzítése (screen pinning) és szülői kilépés a weboldal szülői kapujáról. */
    private class LockBridge {
        @JavascriptInterface public void pin() { runOnUiThread(() -> { try { startLockTask(); } catch (Exception e) { } }); }
        @JavascriptInterface public void unpin() { runOnUiThread(() -> { try { stopLockTask(); } catch (Exception e) { } }); }
        @JavascriptInterface public boolean isPinned() {
            android.app.ActivityManager am = (android.app.ActivityManager) getSystemService(ACTIVITY_SERVICE);
            return am != null && am.getLockTaskModeState() != android.app.ActivityManager.LOCK_TASK_MODE_NONE;
        }
        @JavascriptInterface public void exit() { runOnUiThread(() -> { try { stopLockTask(); } catch (Exception e) { } finishAndRemoveTask(); }); }
    }

    private class TtsBridge {
        @JavascriptInterface public boolean hasHu() { return ttsHu; }
        @JavascriptInterface public void speak(String text, double pitch, double rate) {
            if (tts == null || !ttsHu) return;
            tts.setPitch((float) Math.max(0.5, Math.min(2.0, pitch)));
            tts.setSpeechRate((float) Math.max(0.5, Math.min(2.0, rate)));
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "gy");
        }
        @JavascriptInterface public void stop() { if (tts != null) tts.stop(); }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] results) {
        if (code == REQ_MIC && pendingPerm != null) {
            if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED)
                pendingPerm.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            else pendingPerm.deny();
            pendingPerm = null;
        }
    }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        if (code == REQ_FILE && fileCb != null) {
            fileCb.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
            fileCb = null;
            return;
        }
        super.onActivityResult(code, result, data);
    }

    @SuppressWarnings("deprecation")
    private void hideSystemBars() {
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
        if (Build.VERSION.SDK_INT >= 28) {
            getWindow().getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemBars();
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        // A Vissza gomb nem lép ki: a weboldal szülői kapuja dönt (3 mp nyomva tartás). Ha az oldalon nincs kapu (pl. hibaoldal), a régi viselkedés marad.
        if (web == null) { super.onBackPressed(); return; }
        web.evaluateJavascript("(function(){if(window.GYJ_back){window.GYJ_back();return 1}return 0})()", v -> {
            if (!"1".equals(v)) { if (web.canGoBack()) web.goBack(); else finish(); }
        });
    }

    @Override protected void onPause() { super.onPause(); if (web != null) web.onPause(); if (tts != null) tts.stop(); }
    @Override protected void onResume() { super.onResume(); if (web != null) web.onResume(); hideSystemBars(); }
    @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); if (web != null) web.saveState(out); }

    @Override
    protected void onDestroy() {
        if (tts != null) { tts.stop(); tts.shutdown(); }
        if (web != null) web.destroy();
        super.onDestroy();
    }
}
