# Silvester-Countdown

Ein Silvester-Countdown für Familien: **Mitternacht ist, wann du willst.** Turmuhr und Digitaluhr laufen passend auf 0 Uhr zu, danach gibt es Feuerwerk und Glocken. So feiern auch kleine Kinder Neujahr und liegen trotzdem rechtzeitig im Bett.

*A New Year's Eve countdown for families: midnight is whenever you say it is. The interface is available in German and English. Run `docker compose up -d`, or serve the `public/` folder with any web server.*

## Funktionen

- Start in 1 bis 60 Minuten oder zu einer festen Uhrzeit, dazu ein Probelauf mit 15 Sekunden
- Feuerwerk zum Mitmachen: Jedes Tippen startet eine Rakete
- Läuft nach dem Neuladen weiter und hält den Bildschirm wach, wenn der Browser das erlaubt
- Funktioniert nach dem ersten Besuch auch offline und lässt sich als App installieren (über HTTPS oder `localhost`)
- Kein Tracking, keine Cookies, keine Anfragen an fremde Server

## Auf GitHub Pages veröffentlichen

1. Lege auf GitHub ein leeres Repository an und schiebe das Projekt hinein:

   ```sh
   git init -b main
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/DEIN-NAME/silvester-countdown.git
   git push -u origin main
   ```

2. Wähle unter **Settings → Pages → Source** den Eintrag **GitHub Actions**.
3. Starte unter **Actions → CI and deploy** den Workflow neu, falls er vor Schritt 2 fehlgeschlagen ist.

Die Seite liegt dann unter `https://DEIN-NAME.github.io/silvester-countdown/`. Jeder weitere Push auf `main` testet und veröffentlicht automatisch.

## Selbst hosten

**Mit Docker:**

```sh
docker compose up -d            # http://localhost:8080
PORT=9000 docker compose up -d  # anderer Port
```

**Ohne Docker:** Kopiere den Inhalt von `public/` auf einen beliebigen Webserver. Es gibt keinen Build-Schritt, und Unterverzeichnisse funktionieren auch.

Offline-Modus, App-Installation und das Wachhalten des Bildschirms brauchen HTTPS, zum Beispiel über einen Reverse Proxy. Der Countdown selbst läuft auch über einfaches HTTP im Heimnetz.

## Entwickeln

Du brauchst Node.js ab Version 22.

```sh
npm ci
npm start      # http://localhost:8080
npm run check  # Linter und Tests
```

| Datei in `public/js/` | Aufgabe |
| --- | --- |
| `main.js` | verbindet alle Teile |
| `config.js` | Einstellungen, z. B. Minuten-Knöpfe und Lautstärke |
| `time.js` | reine Zeitberechnungen |
| `countdown.js` | Zustandsautomat des Countdowns |
| `view.js` | Bedienoberfläche |
| `sky.js`, `town.js` | Himmel mit Feuerwerk, Dorf mit Turmuhr |
| `sound.js` | erzeugt alle Töne im Browser |
| `browser.js` | Speicher, Bildschirmsperre, Vollbild, Offline-Modus |
| `i18n.js` | Übersetzungen |

**Neue Sprache:** Kopiere in `i18n.js` einen Block und übersetze ihn. Mit `?lang=en` in der Adresse testest du eine Sprache gezielt.

**Neue Datei in `public/`:** Trage sie auch in `public/sw.js` ein. Ein Test erinnert dich daran.

## Mitmachen

Issues und Pull Requests sind willkommen. Bitte lass vorher `npm run check` laufen.

## Lizenz

Der Code steht unter der [MIT-Lizenz](LICENSE). Die Schriften Lilita One und Nunito stehen unter der SIL Open Font License; die Lizenztexte liegen in `public/fonts/`.
