package huelle;

import android.app.Activity;
import android.content.pm.ApplicationInfo;
import android.graphics.Point;
import android.hardware.display.DisplayManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.Message;
import android.util.Log;
import android.view.Display;
import android.view.DisplayCutout;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.ConsoleMessage;
import android.webkit.WebChromeClient;
import android.webkit.WebView;
import android.widget.FrameLayout;
import java.util.Locale;

/** Zeigt das Spiel im Vollbild. Hat das Gerät einen zweiten Bildschirm zum Spielen, kommt dort die Bedienung hin. */
public final class Haupt extends Activity implements DisplayManager.DisplayListener {
    private Seite seite;
    private Unten unten;
    private DisplayManager anzeigen;
    private boolean geladen;
    Pad pad;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
        seite = new Seite(this, new Seite.Ereignis() {
            @Override public void fertig() { geladen = true; pruefeBildschirme(); }
            @Override public void abgestuerzt() { neuStarten(); }
        });
        pad = new Pad(seite);
        seite.addJavascriptInterface(new Stand(this), "KB_GERAET");
        seite.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onCreateWindow(WebView w, boolean dialog, boolean tipp, Message m) { return oeffneUnten(m); }
            @Override public boolean onConsoleMessage(ConsoleMessage m) {
                Log.println(m.messageLevel() == ConsoleMessage.MessageLevel.ERROR ? Log.ERROR : Log.INFO, "Spiel", m.message() + " " + m.sourceId() + ":" + m.lineNumber());
                return true;
            }
        });
        FrameLayout rahmen = new FrameLayout(this);
        rahmen.addView(seite);
        // Kamera-Loch und runde Ecken frei lassen
        if (Build.VERSION.SDK_INT >= 28) rahmen.setOnApplyWindowInsetsListener((v, i) -> {
            DisplayCutout c = i.getDisplayCutout();
            v.setPadding(c == null ? 0 : c.getSafeInsetLeft(), c == null ? 0 : c.getSafeInsetTop(), c == null ? 0 : c.getSafeInsetRight(), c == null ? 0 : c.getSafeInsetBottom());
            return i;
        });
        setContentView(rahmen);
        vollbild(getWindow());
        anzeigen = getSystemService(DisplayManager.class);
        anzeigen.registerDisplayListener(this, new Handler(Looper.getMainLooper()));
        seite.loadUrl(Seite.ADRESSE + "index.html");
    }

    static void vollbild(Window w) {
        if (Build.VERSION.SDK_INT >= 30) {
            w.setDecorFitsSystemWindows(false);
            WindowInsetsController c = w.getDecorView().getWindowInsetsController();
            if (c != null) {
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                c.hide(WindowInsets.Type.systemBars());
            }
        } else w.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    // ===== Zweiter Bildschirm =====

    /** Der untere Bildschirm eines Handhelds wie dem AYN Thor: fast quadratisch. Fernseher und Beamer sind breit und zählen nicht. */
    private Display zweiter() {
        Display meiner = getWindow().getDecorView().getDisplay();
        for (Display d : anzeigen.getDisplays(DisplayManager.DISPLAY_CATEGORY_PRESENTATION)) {
            Point p = new Point();
            d.getRealSize(p);
            float form = (float) Math.max(p.x, p.y) / Math.max(1, Math.min(p.x, p.y));
            Log.i("Spiel", "Bildschirm " + d.getDisplayId() + " " + d.getName() + " " + p.x + "x" + p.y);
            if ((meiner == null || d.getDisplayId() != meiner.getDisplayId()) && (form < 1.4f || istThor())) return d;
        }
        return null;
    }

    private static boolean istThor() {
        return (Build.MANUFACTURER + " " + Build.MODEL).toLowerCase(Locale.ROOT).matches(".*\\bayn\\b.*\\bthor\\b.*");
    }

    private void pruefeBildschirme() {
        if (!geladen) return;
        Display d = zweiter();
        if (unten != null && (d == null || d.getDisplayId() != unten.getDisplay().getDisplayId())) schliesseUnten();
        if (unten == null && d != null) seite.js("KB_ZWEI.auf()"); // öffnet ein Fenster, das landet in oeffneUnten
    }

    private boolean oeffneUnten(Message m) {
        Display d = zweiter();
        if (d == null || unten != null) return false;
        unten = new Unten(this, d);
        try {
            unten.show();
        } catch (RuntimeException e) { // Bildschirm ist in diesem Moment verschwunden
            Log.e("Spiel", "Zweiter Bildschirm", e);
            unten.seite.destroy();
            unten = null;
            return false;
        }
        ((WebView.WebViewTransport) m.obj).setWebView(unten.seite);
        m.sendToTarget();
        return true;
    }

    private void schliesseUnten() {
        if (unten == null) return;
        seite.js("KB_ZWEI.zu()");
        Unten u = unten;
        unten = null;
        u.dismiss();
        u.seite.destroy();
    }

    @Override public void onDisplayAdded(int id) { pruefeBildschirme(); }
    @Override public void onDisplayRemoved(int id) { pruefeBildschirme(); }
    @Override public void onDisplayChanged(int id) { }

    // ===== Tasten =====

    boolean taste(KeyEvent e) {
        if (e.getKeyCode() == KeyEvent.KEYCODE_BACK) {
            if (e.getAction() == KeyEvent.ACTION_UP && !e.isCanceled()) zurueck();
            return true;
        }
        return pad.taste(e);
    }

    private void zurueck() {
        seite.evaluateJavascript("window.KB_ZURUECK?KB_ZURUECK():1", r -> { if ("1".equals(r)) moveTaskToBack(true); });
    }

    @Override public boolean dispatchKeyEvent(KeyEvent e) { return taste(e) || super.dispatchKeyEvent(e); }
    @Override public boolean dispatchGenericMotionEvent(MotionEvent e) { return pad.bewegung(e) || super.dispatchGenericMotionEvent(e); }

    // ===== Leben der App =====

    @Override protected void onStart() {
        super.onStart();
        seite.onResume();
        pruefeBildschirme();
    }

    // Im Hintergrund soll nichts spielen und nichts zeichnen. Der untere Bildschirm wird dabei frei.
    @Override protected void onStop() {
        schliesseUnten();
        seite.onPause();
        super.onStop();
    }

    @Override public void onWindowFocusChanged(boolean da) {
        super.onWindowFocusChanged(da);
        if (da) vollbild(getWindow());
    }

    void neuStarten() { unten = null; recreate(); }

    @Override protected void onDestroy() {
        anzeigen.unregisterDisplayListener(this);
        if (unten != null) { unten.dismiss(); unten.seite.destroy(); unten = null; }
        ((FrameLayout) seite.getParent()).removeView(seite);
        seite.destroy();
        super.onDestroy();
    }
}
