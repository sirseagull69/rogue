# Rogue (Arbeitstitel „Kerbholz“)

Karten-Roguelike im düsteren Holzschnitt-Look. Web-Technik, läuft im Browser und als Android-App aus demselben Code.

## Ordner

| Ordner | Inhalt |
| --- | --- |
| `spiel/` | Das ganze Spiel. `index.html` öffnen (über einen Webserver) und spielen. Genau dieser Ordner geht auch ins Artifact. |
| `spiel/regeln` `karten` `gegner` `figuren` `orte` `packs` `ton` `grafik` | je ein Thema: Regeln, Karten, Gegner, Bube/Dame/König, Orte und Wetter, Packs, Ton, Effekte |
| `spiel/oberflaeche` `menue` | Ablauf und Kampf; Titel, Wege, Händler, Steuerung |
| `spiel/druck` | fertig gedruckte Bilder der Orte und Karten |
| `spiel/geraet` | Speichern auf dem Gerät, Controller der App, zwei Bildschirme |
| `android/` | die App-Hülle, ohne fremde Bibliotheken |
| `werkzeug/` | `umzug.mjs` holt den Stand aus Phase 1, `symbol.py` druckt das App-Symbol |
| `tests/` | spielen das Spiel im Browser und im Android-Emulator durch |

## Name ändern

`app.json`: Name, Paketkennung und Version der App. Die Kennung nach der ersten Veröffentlichung nicht mehr ändern, sonst ist es für Android eine andere App.
Im Spiel selbst steht der Name noch im Titelbild und in ein paar Texten: `grep -rn Kerbholz spiel`.
Die Speicherschlüssel `kerbholz-meta` und `kerbholz-run2` bleiben, sonst sind Spielstände weg.

## Ausprobieren

- Browser: `npx http-server spiel`, zwei Bildschirme mit `?zwei` an der Adresse
- Tests: `node tests/geraet.mjs`, `node tests/bot.mjs`, `node tests/bot.mjs zwei`, `node tests/bot.mjs burg` (Zombie-Burg)
- App: Jeder Stand auf `main` baut die [Testfassung](../../releases/tag/test) mit `spiel.apk`

## Bis zum endgültigen Umzug

Das Original liegt noch in Phase 1. `node werkzeug/umzug.mjs` holt den neuesten Stand und ersetzt alles in `spiel/` außer `geraet` und `schriften`.
Steht das erste Gebiet, kommt eine Datei `spiel/ORIGINAL` dazu. Ab dann läuft das Skript nicht mehr und das Repo ist das Original.

## Schlüssel

Keine Schlüssel ins Repo. Der feste Schlüssel liegt als Geheimnis bei GitHub (Settings → Secrets → Actions): `SIGNATUR` (Datei als Base64, Eintrag `spiel`) und `SIGNATUR_PASSWORT`.
Fehlt er, wird mit einem Wegwerf-Schlüssel gebaut, und neue Fassungen lassen sich nicht über alte installieren.
