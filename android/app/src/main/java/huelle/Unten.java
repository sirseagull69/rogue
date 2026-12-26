package huelle;

import android.app.Presentation;
import android.content.Context;
import android.os.Bundle;
import android.view.Display;
import android.view.KeyEvent;
import android.view.MotionEvent;

/** Der untere Bildschirm. Was darauf steht, füllt spiel/geraet/zwei.js. */
final class Unten extends Presentation {
    final Seite seite;
    private final Haupt haupt;

    Unten(Haupt h, Display d) {
        super(h, d);
        haupt = h;
        seite = new Seite(getContext(), new Seite.Ereignis() {
            @Override public void fertig() { }
            @Override public void abgestuerzt() { haupt.neuStarten(); }
        });
    }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        setCancelable(false);
        setContentView(seite);
        Haupt.vollbild(getWindow());
    }

    // Je nachdem, welcher Bildschirm zuletzt berührt wurde, kommen die Tasten hier an
    @Override public boolean dispatchKeyEvent(KeyEvent e) { return haupt.taste(e) || super.dispatchKeyEvent(e); }
    @Override public boolean dispatchGenericMotionEvent(MotionEvent e) { return haupt.pad.bewegung(e) || super.dispatchGenericMotionEvent(e); }
}
