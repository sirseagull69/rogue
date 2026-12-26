#!/bin/bash
# Installiert die APK im Emulator und spielt an. Aufruf: tests/android.sh <apk> handy|zwei
# "zwei" stellt einen AYN Thor nach: quer, dazu ein zweiter, fast quadratischer Bildschirm.
set -euo pipefail
APK=$1; ART=$2; REPO=$(cd "$(dirname "$0")/.." && pwd); B=$REPO/test-bilder; mkdir -p "$B"
APP=$(python3 -c "import json;print(json.load(open('$REPO/app.json'))['kennung'])"); START="$APP/huelle.Haupt"; LOG=$B/protokoll-$ART.txt
adb() { timeout 90 "$(command -v adb)" "$@"; } # stirbt der Emulator, soll der Test scheitern statt ewig warten
bild() { adb exec-out screencap -p > "$B/$1.png"; }
stirb() { echo "FEHLER: $1"; grep -E " (Spiel|Stand|AndroidRuntime|DEBUG) *:|lowmemory|Killing" "$LOG" | tail -60; exit 1; }
# Der Emulator rechnet ohne Grafikkarte und braucht mal 5, mal 30 Sekunden. Also nachsehen statt fest warten.
warte() { local was=$1; shift; for i in $(seq "${MAL:-30}"); do "$@" && return; sleep 2; done; bild "$ART-fehler"; stirb "$was"; }
gespeichert() { adb shell ls "/data/data/$APP/files/stand" 2>/dev/null | grep -q kerbholz-run2; }
protokoll() { grep -qE "$1" "$LOG"; }
druecke_a() { adb shell input gamepad keyevent KEYCODE_BUTTON_A; sleep 3; gespeichert; }
# Ruckelt der Emulator stark, geht ein einzelnes Tippen auch mal unter (vermutlich gilt es dann als langes Drücken). Ein Mensch tippt noch mal.
tippe_unten() { adb shell input -d "$N" tap 620 380; for _ in 1 2 3 4 5; do sleep 2; gespeichert && return; done; return 1; } # "Spielen"
lebt() { adb shell pidof "$APP" > /dev/null || stirb "$1"; }

# Direkt nach dem Hochfahren nimmt adb manchmal noch keine Verbindung an
for i in 1 2 3 4 5 6; do adb wait-for-device; adb root && break; [ "$i" != 6 ] || { echo "FEHLER: adb antwortet nicht"; exit 1; }; sleep 5; done
sleep 3; adb wait-for-device
# Hinweise des Emulators selbst würden das Spiel verdecken
adb shell settings put secure immersive_mode_confirmations confirmed; adb shell settings put global hide_error_dialogs 1; adb shell settings put global heads_up_notifications_enabled 0
# Die Play-Dienste hängen sich im frisch gestarteten Emulator manchmal auf. Android beendet dann jede App mit, deren WebView
# gerade die Schriften der Play-Dienste nutzt. Das Spiel braucht sie nicht, also bleiben sie hier aus.
adb shell pm disable-user --user 0 com.google.android.gms
adb install -r "$APK"; adb logcat -c
"$(command -v adb)" logcat > "$LOG" & trap 'kill %1 || true' EXIT

if [ "$ART" = handy ]; then
  adb shell am start -W -n "$START"; sleep 12; bild handy; lebt "App läuft nicht"
  # Mit dem Controller anfangen: Das erste A wählt "Spielen" aus, das zweite drückt es
  warte "Controller fängt keinen Lauf an, kein Spielstand auf dem Gerät" druecke_a
  sleep 4; bild handy-controller
  adb shell am force-stop "$APP"; adb shell am start -W -n "$START"; sleep 10; bild handy-weiterspielen
else
  adb shell settings put system accelerometer_rotation 0; adb shell settings put system user_rotation 1
  adb shell settings put global overlay_display_devices 1240x1080/320; sleep 5
  adb shell am start -W -n "$START"; warte "App sieht keinen zweiten Bildschirm" protokoll " Spiel *: Bildschirm"
  sleep 8; bild thor-start; lebt "App läuft nicht"
  adb shell dumpsys window windows | grep -E "Window\{.*$APP" | grep -v "huelle.Haupt" | head -3 | grep . || stirb "Auf dem zweiten Bildschirm liegt kein Fenster der App"
  N=$(grep -oE " Spiel *: Bildschirm [0-9]+" "$LOG" | tail -1 | grep -oE '[0-9]+$')
  # Bis hier hat nur der Finger unten etwas ausgelöst
  MAL=6 warte "Tippen auf dem unteren Bildschirm bewirkt nichts" tippe_unten
  echo "Tippen unten hat einen Lauf angefangen, beim $i. Tippen"; sleep 4; bild thor-getippt
  for _ in 1 2 3; do adb shell input gamepad keyevent KEYCODE_BUTTON_A; sleep 3; done; bild thor-controller
  adb shell settings put global overlay_display_devices none; sleep 5; bild thor-ohne-unten; lebt "App ist beim Wegfallen des zweiten Bildschirms abgestürzt"
fi
if grep -E "FATAL EXCEPTION|E Spiel " "$LOG"; then stirb "Fehler im Protokoll"; fi
echo "Android ($ART): alles in Ordnung"
