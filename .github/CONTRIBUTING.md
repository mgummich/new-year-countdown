# Mitmachen

Issues und Pull Requests sind willkommen.

## Einrichten

Du brauchst Node.js ab Version 22 und am besten [just](https://just.systems).

```sh
just setup  # Abhängigkeiten installieren
just dev    # http://localhost:8080
just check  # alles, was auch die CI prüft
```

Ohne `just` gehen auch `npm ci`, `npm start` und `npm run check`.

## Vor dem Pull Request

- `just fmt` formatiert den Code, `just check` muss durchlaufen.
- Neue Logik braucht einen Test in `tests/`.
- Neue Dateien in `public/` gehören auch in `public/sw.js`. Ein Test erinnert dich daran.
- Trage sichtbare Änderungen in [CHANGELOG.md](../CHANGELOG.md) ein.

Wie der Code aufgebaut ist und welche Regeln gelten, steht in [AGENTS.md](../AGENTS.md) (auf Englisch).

## Neue Sprache

Kopiere in `public/js/i18n.js` einen Block und übersetze ihn. Mit `?lang=en` in der Adresse testest du eine Sprache gezielt.
