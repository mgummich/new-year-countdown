# AGENTS.md

New Year's Eve countdown for families: a static site without a build step or runtime dependencies.

## Commands

```sh
just setup                            # npm ci
just dev                              # http://localhost:8080
node --test tests/countdown.test.js   # a single test file
just fmt                              # format
just check                            # everything CI checks; run before finishing
just build                            # Docker image
```

Without `just`, use `npm ci`, `npm start`, `npm run check` and so on. The recipes only call npm scripts.

## Stack

- Plain JavaScript modules, CSS and HTML; Node.js 22 or later for tooling only
- Tests: `node --test`, no framework
- Published to GitHub Pages (`.github/workflows/ci.yml`) or as an nginx image (`Dockerfile`)

## Architecture

`public/` is the published site, byte for byte. The table in `README.md` lists every module.

- `main.js` is the entry point and the only module that wires others together.
- `countdown.js` (state machine) and `time.js` (pure functions) hold the logic and touch no DOM.
- `view.js`, `sky.js` and `town.js` draw; `sound.js` and `browser.js` wrap browser features.
- Flow: `Countdown` → `onChange({ phase, remaining, targetMs })` in `main.js` → view, town, sky and sound.
- `cities.js` holds the data of the real countdowns, `landmarks.js` the drawings; `showPlace()` in `main.js` switches scenes.
- `sw.js` serves network first, and the offline copy when the network fails or stalls for 3 seconds.

## Decisions

- **No build step:** anyone can host the site by copying `public/`. Keep tests outside it, or they get published.
- **One ink on paper:** all drawings and controls use only `--ink` and `--paper` from `style.css`; `sky.js`, `icon.svg`, the manifest and `theme-color` repeat them.
- **Wall clock, not ticks:** remaining time is always derived from the target time, so throttled background tabs and sleeping phones cannot drift.
- **Synthesised sound:** no audio files to ship or license.
- **Optional browser features fail softly:** storage, wake lock, fullscreen, audio and offline mode may all be missing.

## Rules

**ALWAYS**

- List new files from `public/` in `public/sw.js` (tested).
- Give every language in `i18n.js` the same keys and placeholders (tested).
- Use relative URLs: the site must work below a sub-path such as `/<repo>/`.
- Write user-facing docs in German, code and comments in English.

**ASK FIRST**

- Before adding a dependency or a build step.
- Before changing `storageKey`, cache names, ports or the `docker compose` usage.

**NEVER**

- Add tracking, cookies or requests to other servers.
- Loosen the Content Security Policy in `public/index.html`.
- Remove the second tap that confirms a reset: it keeps children from cancelling the countdown.
