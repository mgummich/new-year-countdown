# AGENTS.md

New Year's Eve countdown for families: a static site without a build step or runtime dependencies, and an optional small server for live sessions.

## Commands

```sh
just setup                            # npm ci
just dev                              # http://localhost:8080
node --test tests/countdown.test.js   # a single test file
just fmt                              # format
just check                            # formatting, linter and tests; run before finishing
just test-browser                     # the site in three browsers, about a minute; run after changes to public/
just docs                             # preview the documentation on http://localhost:8000
just docs-check                       # documentation links and a strict Zensical build without foreign scripts
just build                            # Docker image
just test-image                       # the built images, locked down; run after changes to Dockerfile, docker/, server/ or compose.yaml
```

Without `just`, use `npm ci`, `npm start`, `npm run check` and so on; the recipes only call other tools. The two docs recipes need [uv](https://docs.astral.sh/uv/).

## Stack

- Plain JavaScript modules, CSS and HTML; Node.js 22 or later for tooling and for `server/`
- Tests: `node --test` for logic (`tests/*.test.js`), Playwright for the site in real browsers (`tests/browser/*.spec.js`), `tests/image/image.js` for the Docker image, `tests/docs-build.js` for the built documentation
- Documentation: Zensical, which reads `mkdocs.yml`; pinned in `docs/requirements.txt`
- Published to GitHub Pages (`.github/workflows/ci.yml`) or as an nginx image (`Dockerfile`, `.github/workflows/image.yml`)

## Architecture

`public/` is the published site, byte for byte. `docs/explanation/architecture.md` has the data flow and lists every module; `docs/adr/` records the reasons.

- `public/js/` is grouped by feature: `countdown/` (logic), `scenery/` (drawings), `interface/` (texts and controls), `game/` (the jump-and-run game), `device/` (sound and browser features), `sharing/` (links and live sessions).
- `main.js` is the entry point and the only module that wires others together.
- `countdown.js` (state machine) and `time.js` (pure functions) hold the logic and touch no DOM.
- `view.js`, `sky.js` and `town.js` draw; `sound.js` and `browser.js` wrap browser features.
- Flow: `Countdown` → `onChange({ phase, remaining, targetMs })` in `main.js` → view, town, sky and sound.
- `cities.js` holds the data of the real countdowns, `landmarks.js` the drawings of the print and `scenery/doodle/` those of the doodle; `designs.js` lists both designs, `showPlace()` in `main.js` switches scenes.
- `server/` passes countdowns from hosts to guests. Only `compose.yaml` runs it and announces it by replacing `deployment.js`; the site must work fully without it.
- `sw.js` serves network first, and the offline copy when the network fails, stalls for 3 seconds or reports an error.

## Rules

**ALWAYS**

- List new files from `public/` in `public/sw.js` (tested).
- List modules that are imported statically as `modulepreload` in `public/index.html` (tested).
- Give every language in `interface/languages/` the same keys and placeholders, and every city a name in each file of `interface/city-names/` (tested).
- Derive the remaining time from the target time; never count ticks.
- Let optional browser features fail softly: storage, wake lock, fullscreen, audio and offline mode may all be missing.
- Draw every city in both designs (tested). The print uses only `--ink` and `--paper`; `designs.js`, the icons, the manifest, `theme-color` and `docs/stylesheets/print.css` repeat them. The doodle takes its colours from `scenery/doodle/pen.js`.
- Give every country in `cities.js` an animal in `game/runners.js` (tested).
- Use only the colour variables from `style.css` for controls, so that they follow the design.
- Use relative URLs: the site must work below a sub-path such as `/<repo>/`. Only `og:image` needs a full address.
- Let links carry the whole countdown, so that they work without the session server.
- Keep tests outside `public/`, or they get published.
- Pin GitHub Actions to a commit and the base images to a digest (actions tested).
- Write documentation, code and comments in English. Texts on the page live in `interface/languages/`, names of cities in `interface/city-names/`.

**ASK FIRST**

- Before adding a dependency, or a build step for `public/`.
- Before changing `storageKey`, `languageStorageKey`, `designStorageKey`, `sessionStorageKey`, `gameAnimalStorageKey` or `gameLevelStorageKey`, cache names, ports or the `docker compose` usage.

**NEVER**

- Add tracking, cookies or requests to other servers, in the site or its documentation.
- Send the key of a session anywhere but to the session server, or let anybody without it change the session.
- Loosen the Content Security Policy in `public/index.html`.
- Remove the second tap that confirms a reset: it keeps children from cancelling the countdown.
