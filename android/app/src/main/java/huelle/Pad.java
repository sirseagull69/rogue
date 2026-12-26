package huelle;

import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.MotionEvent;
import java.util.Locale;

/** Reicht Controller-Tasten und Sticks an spiel/geraet/pad.js weiter. */
final class Pad {
    private final Seite seite;
    private final boolean[] kreuz = new boolean[4];
    private float x, y;

    Pad(Seite s) { seite = s; }

    boolean taste(KeyEvent e) {
        int i = nummer(e);
        if (i < 0) return false;
        if (e.getRepeatCount() == 0) sende(i, e.getAction() == KeyEvent.ACTION_DOWN);
        return true;
    }

    boolean bewegung(MotionEvent e) {
        if (!e.isFromSource(InputDevice.SOURCE_JOYSTICK) || e.getAction() != MotionEvent.ACTION_MOVE) return false;
        float hx = e.getAxisValue(MotionEvent.AXIS_HAT_X), hy = e.getAxisValue(MotionEvent.AXIS_HAT_Y);
        halte(0, hy < -.5f); halte(1, hy > .5f); halte(2, hx < -.5f); halte(3, hx > .5f);
        float nx = e.getAxisValue(MotionEvent.AXIS_X), ny = e.getAxisValue(MotionEvent.AXIS_Y);
        if (Math.abs(nx - x) > .04f || Math.abs(ny - y) > .04f) {
            x = nx; y = ny;
            seite.js(String.format(Locale.ROOT, "window.KB_PAD&&KB_PAD.stick(%.2f,%.2f)", x, y));
        }
        return true;
    }

    private void halte(int k, boolean an) { if (kreuz[k] != an) { kreuz[k] = an; sende(12 + k, an); } }

    private void sende(int i, boolean an) { seite.js("window.KB_PAD&&KB_PAD.taste(" + i + "," + (an ? 1 : 0) + ")"); }

    // Nummern wie beim Standard-Controller im Browser
    private static int nummer(KeyEvent e) {
        switch (e.getKeyCode()) {
            case KeyEvent.KEYCODE_BUTTON_A: return 0;
            case KeyEvent.KEYCODE_BUTTON_B: return 1;
            case KeyEvent.KEYCODE_BUTTON_X: return 2;
            case KeyEvent.KEYCODE_BUTTON_Y: return 3;
            case KeyEvent.KEYCODE_BUTTON_L1: return 4;
            case KeyEvent.KEYCODE_BUTTON_R1: return 5;
            case KeyEvent.KEYCODE_BUTTON_L2: return 6;
            case KeyEvent.KEYCODE_BUTTON_R2: return 7;
            case KeyEvent.KEYCODE_BUTTON_SELECT: return 8;
            case KeyEvent.KEYCODE_BUTTON_START: return 9;
            case KeyEvent.KEYCODE_DPAD_UP: return 12;
            case KeyEvent.KEYCODE_DPAD_DOWN: return 13;
            case KeyEvent.KEYCODE_DPAD_LEFT: return 14;
            case KeyEvent.KEYCODE_DPAD_RIGHT: return 15;
            case KeyEvent.KEYCODE_DPAD_CENTER: return 0;
            default: return -1;
        }
    }
}
