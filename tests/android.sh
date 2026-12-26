#!/bin/bash
# Installiert die APK im Emulator und startet sie wie auf dem Handy und wie auf dem AYN Thor (oben 16:9, unten fast quadratisch).
set -euo pipefail
APK=$1; REPO=$(cd "$(dirname "$0")/.." && pwd); B=$REPO/test-bilder; mkdir -p "$B"
APP=$(python3 -c "import json;print(json.load(open('$REPO/app.json'))['kennung'])"); START="$APP/huelle.Haupt"
trap 'adb logcat -d > "$B/protokoll.txt" || true' EXIT
stirb() { echo "FEHLER: $1"; adb logcat -d -s Spiel Stand AndroidRuntime chromium | tail -60; exit 1; }
adb root; adb wait-for-device; sleep 3
# Hinweise des Emulators selbst würden das Spiel verdecken
adb shell settings put secure immersive_mode_confirmations confirmed; adb shell settings put global hide_error_dialogs 1
adb install -r "$APK"
adb logcat -c

echo "== Handy"
adb shell am start -W -n "$START"; sleep 12
adb exec-out screencap -p > "$B/handy.png"
adb shell pidof "$APP" || stirb "App läuft nicht"
# Mit dem Controller anfangen: Das erste A wählt "Spielen" aus, das zweite drückt es
for _ in 1 2 3 4; do adb shell input gamepad keyevent KEYCODE_BUTTON_A; sleep 3; done
adb exec-out screencap -p > "$B/handy-controller.png"
adb shell ls "/data/data/$APP/files/stand" | tee /tmp/stand.txt
grep -q kerbholz-run2 /tmp/stand.txt || stirb "Kein Spielstand auf dem Gerät"
adb shell am force-stop "$APP"

echo "== Zwei Bildschirme"
adb shell settings put system accelerometer_rotation 0
adb shell wm size 1080x1920; adb shell wm density 320; adb shell settings put system user_rotation 1
adb shell settings put global overlay_display_devices 1240x1080/320; sleep 4
adb logcat -c
adb shell am start -W -n "$START"; sleep 14
adb shell dumpsys SurfaceFlinger --display-id | tee /tmp/anzeigen.txt
adb exec-out screencap -p > "$B/thor-alles.png"
adb logcat -d -s Spiel | tee /tmp/log.txt
adb shell dumpsys window windows | grep -E "Window #.*$APP|Window #.*Presentation|mDisplayId" | head -20 || true
N=$(adb shell dumpsys display | grep -oE 'mDisplayId=[0-9]+' | sort -u | grep -v '=0$' | head -1 | cut -d= -f2)
[ -n "$N" ] || stirb "Kein zweiter Bildschirm im Emulator"
adb shell input -d "$N" tap 620 520; sleep 5
adb exec-out screencap -p > "$B/thor-getippt.png"
adb shell settings put global overlay_display_devices none; sleep 4
adb exec-out screencap -p > "$B/thor-ohne-unten.png"
adb shell pidof "$APP" || stirb "App ist beim Abziehen des zweiten Bildschirms abgestürzt"

if adb logcat -d | grep -E "FATAL EXCEPTION|E Spiel "; then stirb "Fehler im Protokoll"; fi
echo "Android: alles in Ordnung"
