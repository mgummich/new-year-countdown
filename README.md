<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/logo-dark.svg" />
    <img src="docs/assets/logo-light.svg" alt="Silvester-Countdown" width="480" />
  </picture>
</h1>

<p align="center"><strong>Ein Silvester-Countdown für Familien: Mitternacht ist, wann du willst.</strong></p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/Lizenz-MIT-0c6470?style=flat-square" alt="Lizenz: MIT" /></a>
  <img src="https://img.shields.io/badge/Laufzeit--Abh%C3%A4ngigkeiten-keine-0c6470?style=flat-square" alt="Laufzeit-Abhängigkeiten: keine" />
  <img src="https://img.shields.io/badge/Tracking-keins-0c6470?style=flat-square" alt="Tracking: keins" />
</p>

<p align="center">
  <a href="#schnellstart">Schnellstart</a> ·
  <a href="#auf-github-pages-veröffentlichen">Veröffentlichen</a> ·
  <a href="#entwickeln">Entwickeln</a> ·
  <a href="CHANGELOG.md">Änderungen</a>
</p>

<p align="center">
  <img src="docs/assets/screenshot.png" alt="Verschneites Dorf mit Feuerwerk und dem Schriftzug: Frohes neues Jahr! 2027" width="720" />
</p>

Turmuhr und Digitaluhr laufen passend auf 0 Uhr zu, danach gibt es Feuerwerk und Glocken. So feiern auch kleine Kinder Neujahr und liegen trotzdem rechtzeitig im Bett.

*A New Year's Eve countdown for families: midnight is whenever you say it is. The interface is available in ten languages, including English. Run `docker compose up -d`, or serve the `public/` folder with any web server.*

## Schnellstart

```sh
docker compose up -d  # http://localhost:8080
```

Tippe auf **Probelauf**, dann ist in 15 Sekunden Neujahr. Ohne Docker geht es auch: siehe [Selbst hosten](#selbst-hosten).

## Funktionen

- Start in 1 bis 60 Minuten oder zu einer festen Uhrzeit, dazu ein Probelauf mit 15 Sekunden
- Echtes Neujahr in 17 Städten von Kiritimati bis Honolulu, jeweils mit eigener Kulisse, passender Zeitzone und in der Landessprache; um Mitternacht steht der Gruß zusätzlich in deiner Sprache
- Oberfläche in zehn Sprachen: Deutsch, Englisch, Arabisch, Bengalisch, Chinesisch, Griechisch, Japanisch, Portugiesisch, Thailändisch und Türkisch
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

> [!IMPORTANT]
> Offline-Modus, App-Installation und das Wachhalten des Bildschirms brauchen HTTPS, zum Beispiel über einen Reverse Proxy. Der Countdown selbst läuft auch über einfaches HTTP im Heimnetz.

## Entwickeln

Du brauchst Node.js ab Version 22 und am besten [just](https://just.systems).

```sh
just setup  # oder: npm ci
just dev    # oder: npm start, dann http://localhost:8080
just check  # oder: npm run check
```

| Datei in `public/js/` | Aufgabe |
| --- | --- |
| `main.js` | verbindet alle Teile |
| `cities.js`, `landmarks.js` | Städte mit Zeitzone, Sprache und Kulisse; alle Zeichnungen |
| `config.js` | Einstellungen, z. B. Minuten-Knöpfe und Lautstärke |
| `time.js` | reine Zeitberechnungen |
| `countdown.js` | Zustandsautomat des Countdowns |
| `view.js` | Bedienoberfläche |
| `sky.js`, `town.js` | Himmel mit Feuerwerk, Dorf mit Turmuhr |
| `sound.js` | erzeugt alle Töne im Browser |
| `browser.js` | Speicher, Bildschirmsperre, Vollbild, Offline-Modus |
| `i18n.js` | Übersetzungen |

## Mitmachen

Issues und Pull Requests sind willkommen. Wie du eine Sprache ergänzt und was sonst zu beachten ist, steht in [CONTRIBUTING.md](.github/CONTRIBUTING.md). Sicherheitslücken meldest du bitte [vertraulich](.github/SECURITY.md).

## Lizenz

Der Code steht unter der [MIT-Lizenz](LICENSE). Die Schriften Lilita One und Nunito stehen unter der SIL Open Font License; die Lizenztexte liegen in `public/fonts/`.
