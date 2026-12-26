package huelle;

import android.content.Context;
import android.util.AtomicFile;
import android.util.Log;
import android.webkit.JavascriptInterface;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import org.json.JSONException;
import org.json.JSONObject;

/** Der Spielstand als Dateien im App-Ordner. Im Spiel heißt das KB_GERAET, siehe spiel/geraet/speicher.js. */
final class Stand {
    private final File ordner;

    Stand(Context c) {
        ordner = new File(c.getFilesDir(), "stand");
        if (!ordner.isDirectory() && !ordner.mkdirs()) Log.e("Stand", "Ordner fehlt");
    }

    // AtomicFile behält die alte Fassung, bis die neue ganz geschrieben ist. Ein Absturz mittendrin kostet so nie den Stand.
    private AtomicFile datei(String k) {
        if (!k.matches("[A-Za-z0-9_-]{1,64}")) throw new IllegalArgumentException(k);
        return new AtomicFile(new File(ordner, k + ".json"));
    }

    @JavascriptInterface
    public synchronized String alle() {
        JSONObject o = new JSONObject();
        String[] namen = ordner.list();
        if (namen != null) for (String n : namen) {
            // Bei einem abgebrochenen Schreiben kann nur die Sicherung (.bak, ältere Androids) da sein
            String k = n.replaceAll("\\.json(\\.bak|\\.new)?$", "");
            if (o.has(k)) continue;
            try {
                o.put(k, new String(datei(k).readFully(), StandardCharsets.UTF_8));
            } catch (IOException | JSONException | IllegalArgumentException e) {
                Log.e("Stand", "Lesen: " + n, e);
            }
        }
        return o.toString();
    }

    @JavascriptInterface
    public synchronized void schreib(String k, String v) {
        AtomicFile d = datei(k);
        FileOutputStream f = null;
        try {
            f = d.startWrite();
            f.write(v.getBytes(StandardCharsets.UTF_8));
            d.finishWrite(f);
        } catch (IOException e) {
            Log.e("Stand", "Schreiben: " + k, e);
            if (f != null) d.failWrite(f);
        }
    }

    @JavascriptInterface
    public synchronized void loesch(String k) {
        datei(k).delete();
    }
}
