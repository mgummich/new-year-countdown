# Architecture

The countdown is a static site: plain JavaScript modules, CSS and HTML, without a build step or runtime dependencies. `public/` is published exactly as it is in the repository.

## Data flow

```mermaid
flowchart LR
  user([Family]) -->|taps| view[view.js]
  view -->|start, reset| main[main.js]
  main -->|target time| countdown[countdown.js]
  countdown -->|phase, remaining| main
  main --> view
  main --> town[town.js]
  main --> sky[sky.js]
  main --> sound[sound.js]
  main <-->|saved target, screen lock| browser[browser.js]
  worker[sw.js] -.->|files when offline| user
  main <-->|own server only| session[live-session.js]
  session <-.->|countdown| server[server/]
```

`Countdown` is a state machine with four phases: idle, counting, final seconds and celebrating. It reports every change through `onChange({ phase, remaining, targetMs })`, and `main.js` passes that on.

## Modules

Modules are grouped by feature. `main.js` connects the groups.

| Module in `public/js/` | Task |
| --- | --- |
| `main.js` | entry point; the only module that wires others together |
| `config.js` | settings such as minute buttons and volume |
| `deployment.js` | whether this copy has a session server; `compose.yaml` replaces it |
| `sharing/countdown-link.js` | writes countdowns into addresses and reads them; no DOM |
| `sharing/live-session.js` | host or guest of a live session |
| `sharing/qr-code.js` | turns a link into the modules of a QR code; no DOM |
| `countdown/countdown.js` | state machine of the countdown; no DOM |
| `countdown/time.js` | pure time calculations, including time zones; no DOM |
| `scenery/cities.js` | cities with time zone, language and scenery |
| `scenery/designs.js` | the two designs; loads the doodle on demand |
| `scenery/print.js` | scenes of the print |
| `scenery/landmarks.js` | drawings of the print, as SVG markup |
| `scenery/shapes.js` | paths of basic shapes, used by both designs |
| `scenery/doodle/scenes.js` | scenes of the doodle: what stands where in each city |
| `scenery/doodle/landmarks.js` | buildings, bridges and mountains |
| `scenery/doodle/creatures.js` | animals, people, plants and food |
| `scenery/doodle/wildlife.js` | animals that only run in the game |
| `scenery/doodle/vehicles.js` | cars, trains and boats |
| `scenery/doodle/props.js` | trees, houses, flags and the clock tower |
| `scenery/doodle/pen.js` | colours and the hand-drawn line |
| `scenery/town.js` | shows a scene and scrolls it in the game; tower clock |
| `scenery/sky.js` | stars and snow on a canvas; runs the fireworks |
| `scenery/fireworks/fireworks.js` | rockets and sparks: when they fly and how they are drawn |
| `scenery/fireworks/bursts.js` | the kinds of fireworks, as data |
| `scenery/fireworks/shows.js` | the shows that take turns, as data |
| `game/game.js` | the course of a game: controls, frames, score and the panel after a run |
| `game/game-scene.js` | draws a run: the animal, the obstacles and the scrolling town |
| `game/keys.js` | which keys start the game and jump |
| `game/start-signal.js` | counts the taps and key presses that start the game; no DOM |
| `game/run.js` | rules of the game: speed, jumps, obstacles and score; no DOM |
| `game/runners.js` | which animal runs for which country |
| `game/obstacles.js` | drawings of the obstacles |
| `interface/view.js` | texts, buttons and dialog |
| `interface/i18n.js` | loads languages and translates |
| `interface/own-language.js` | finds and loads the visitor's language; starts before `main.js` |
| `interface/visitor-language.js` | decides which language the page speaks, also when one loads late or not at all |
| `device/sound.js` | synthesises and plays all sounds in the browser |
| `device/animal-voices.js` | the voices of the animals, as data |
| `device/firework-sounds.js` | the sounds of the fireworks, as recipes |
| `device/browser.js` | storage, screen lock, full screen, sharing, installing and offline registration |

The texts are in `interface/languages/` and the names of the cities in `interface/city-names/`, one file per language each. The page loads the visitor's language first and the one of a city when its countdown starts. It needs the second one only for a greeting at midnight, so a slow connection never delays a countdown. If not even English can be loaded, the page keeps the English texts of `index.html`, `i18n.js` has the few that the script writes itself, and the countdown still works. The page tries again to load the visitor's language every 30 seconds, and as soon as the browser reports a connection.

## Slow connections and devices

- **Few round trips:** `index.html` preloads every module that the scripts import, so browsers request them all at once instead of one layer after the other. A test compares the list with the imports. The texts of the visitor's language load at the same time, because `own-language.js` does not wait for `main.js`.
- **Stylesheet first:** browsers give it a higher priority than the preloaded modules. GitHub Pages respects that, so the page appears as early as without preloading. Servers that ignore priorities show it later, but usable sooner.
- **Few fonts:** one weight of Nunito serves for all texts. Fonts have a high priority too, so each one delays the scripts.
- **Coarser sky:** if the canvas stays below about 45 frames per second, `sky.js` draws it with one pixel per CSS pixel for the rest of the visit. Filling pixels is what takes the time, not calculating the sparks.
- **Sounds in advance:** `sound.js` calculates the sounds of the fireworks shortly after the first tap, one at a time, and not at midnight.

## Offline mode

`public/sw.js` asks the network first, so a new version shows up on the next visit. It always checks with the server whether a file has changed, so versions do not mix after a deployment. It answers from its copy when the network fails, stalls for 3 seconds, or the server reports an error. Files that no longer belong to the site are removed from the copy. A test makes sure it lists every file of the site. It ignores this documentation, which is published below the site at `docs/`, and live sessions below `api/`.

## Languages and places

A pretend countdown shows a village, a real one a city. The page always speaks the visitor's language, whatever the place; at midnight the greeting is repeated in the language of the city. `showPlace()` in `main.js` switches the place.

The year on display is the one after the year that is ending just before the target. A pretend New Year on 1 January 2027 therefore celebrates 2028. For a city, its own time zone decides.

## Sharing

While a countdown runs, the address contains its target time and, for a real New Year, its city: `?at=2026-12-31T15:00Z&city=Asia/Tokyo`. So the address is a link to the same countdown. The share button passes it on without `lang`, so that guests see their own language. The button is missing where the browser can neither share nor copy, such as on pages without HTTPS. A QR code of the same link is always available; the page draws it itself, without a library or a request to another server.

Such a link gives every guest an independent copy. If another countdown runs on the guest's device, the page asks before it replaces that one. For the first 5 minutes after midnight a link joins the celebration; after that it opens the start screen.

### Live sessions

Only a copy with its own server has them, see [Hosting](../guides/hosting.md#live-sessions). There the link also names a session, and guests see every change of the host at once.

- **Host:** the device that shared the link or showed its QR code. It keeps a random key and sends each start and reset to `PUT api/sessions/<id>`.
- **Guests:** devices that opened the link. They only listen, to server-sent events from `api/sessions/<id>/events`. Resetting or starting a countdown of their own means leaving.
- **Nobody can take over a session:** its id is the SHA-256 hash of the key. The server checks that both belong together, and nobody can calculate the key from the id in the link.
- **The link keeps working without the server,** because it also carries the countdown. Host and guests keep trying to reconnect.
- **The session ends** when the host opens the page again and no countdown is left to resume. The next one gets a new id.

The server in `server/` consists of `server.js` (HTTP), `session-store.js` (who listens to what) and `main.js` (start and stop). It has no dependencies, writes no log and keeps countdowns only in memory. The reasons are in [decision 4](../adr/0004-live-sessions.md).

## Fireworks

A celebration goes through five shows of 12 seconds each. The first round follows the list in `shows.js`, later rounds are shuffled. A tap adds a rocket that fits the current show.

A kind of firework only says where its sparks come to rest. `sparkAt()` calculates the way there from the age of the spark, so the picture does not depend on the frame rate. To add a kind, describe it in `bursts.js`, with one of the sounds in `firework-sounds.js`, and name it in a show. With reduced motion, the sky shows a still picture instead.

## Play during the countdown

The list `toys` in `main.js` says what a tap does while the clock runs: on the moon, on the tower clock, on an animal of the doodle or, everywhere else, on the sky. `toy()` in `pen.js` marks the animals and names their voice, which comes from the side where they stand. To add a toy, put its selector and reaction before the sky. The notes are pentatonic, so any tapping sounds like a tune, and come from the side that was tapped. In the final seconds taps do nothing. With reduced motion, only the sounds remain.

### The game

Five taps in quick succession start a jump-and-run game through the town on display, and so do five presses of the space bar, Enter or an arrow key. From the third on, a hint says how many are missing. `gameStart` in `config.js` has the numbers. The code of the game starts to load with the hint, so that it is ready for the fifth tap. The animal comes from the country of the city or, for a pretend New Year, from the city suggested to the visitor; after a run, children can pick any other, and an easy level; the page remembers both. The best score of each level lasts until the page is closed.

- **Rules apart from drawing:** `Run` in `run.js` moves the animal in seconds and units of the SVG, so a run does not depend on the frame rate or the size of the screen. Tests play it without a browser. `gameLevels` in `config.js` says how hard each level is: speed, jumps and gaps.
- **The town repeats:** `town.js` lines up copies of the scene. Each design names a `lap`, a stretch whose two ends look the same, so that no seam shows.
- **Nothing in the way:** while `data-game` is on the `html` element, `style.css` hides the title, the time of the fireworks, the foreground, and the buttons for sharing, resetting and full screen. They are back when the game stops, at the latest for the final seconds.
- **One drawing per animal:** `style.css` reduces the colours to ink and paper for the print.
- With reduced motion, the town stands still and only the obstacles move.

## Designs

Each design draws a scene for every place: scenery, tower, foreground and ground. `useDesign()` in `main.js` switches the drawings, the colours of the sky and `data-design` on the `html` element, which `style.css` uses for the controls.

The reasons are in [decision 1](../adr/0001-current-architecture.md) and, for the designs, [decision 2](../adr/0002-second-design.md).
