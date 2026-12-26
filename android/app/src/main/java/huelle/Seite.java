package huelle;

import android.annotation.SuppressLint;
import android.content.Context;
import android.graphics.Color;
import android.view.View;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Map;

/** Eine Webseite, die nur die mitgelieferten Dateien aus spiel/ laden kann. Ins Internet geht nichts. */
@SuppressLint({"SetJavaScriptEnabled", "ViewConstructor"})
final class Seite extends WebView {
    // Von Google für genau diesen Zweck reservierte Adresse, sie führt nie ins Netz
    static final String ADRESSE = "https://appassets.androidplatform.net/";
    private static final Map<String, String> ART = Map.of(
            "html", "text/html", "js", "text/javascript", "css", "text/css", "webp", "image/webp",
            "png", "image/png", "mp3", "audio/mpeg", "woff2", "font/woff2", "json", "application/json");

    interface Ereignis { void fertig(); void abgestuerzt(); }

    Seite(Context c, Ereignis e) {
        super(c);
        setBackgroundColor(Color.rgb(0x15, 0x0c, 0x10));
        setOverScrollMode(View.OVER_SCROLL_NEVER);
        setVerticalScrollBarEnabled(false);
        setHorizontalScrollBarEnabled(false);
        WebSettings s = getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setSupportMultipleWindows(true);
        s.setJavaScriptCanOpenWindowsAutomatically(true);
        s.setAllowFileAccess(false);
        s.setTextZoom(100); // große Systemschrift würde Karten und Schilder sprengen
        setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest r) { return datei(r); }
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) { return !r.getUrl().toString().startsWith(ADRESSE); }
            @Override public void onPageFinished(WebView w, String url) { e.fertig(); }
            @Override public boolean onRenderProcessGone(WebView w, RenderProcessGoneDetail d) { e.abgestuerzt(); return true; }
        });
    }

    private WebResourceResponse datei(WebResourceRequest r) {
        String u = r.getUrl().toString(), p = r.getUrl().getPath();
        if (u.startsWith("data:") || u.startsWith("blob:")) return null;
        if (u.startsWith(ADRESSE) && p != null) try {
            if (p.endsWith("/")) p += "index.html";
            String art = ART.get(p.substring(p.lastIndexOf('.') + 1));
            if (art != null) return new WebResourceResponse(art, art.startsWith("text/") ? "utf-8" : null, getContext().getAssets().open("spiel" + p));
        } catch (IOException e) { /* fehlt, also 404 */ }
        return new WebResourceResponse("text/plain", "utf-8", 404, "Fehlt", null, new ByteArrayInputStream(new byte[0]));
    }

    void js(String code) { evaluateJavascript(code, null); }
}
