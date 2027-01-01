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
```

`Countdown` is a state machine with four phases: idle, counting, final seconds and celebrating. It reports every change through `onChange({ phase, remaining, targetMs })`, and `main.js` passes that on.

## Modules

Modules are grouped by feature. `main.js` connects the groups.

| Module in `public/js/` | Task |
| --- | --- |
| `main.js` | entry point; the only module that wires others together |
| `config.js` | settings such as minute buttons and volume |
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
| `scenery/doodle/vehicles.js` | cars, trains and boats |
| `scenery/doodle/props.js` | trees, houses, flags and the clock tower |
| `scenery/doodle/pen.js` | colours and the hand-drawn line |
| `scenery/town.js` | shows a scene; tower clock |
| `scenery/sky.js` | stars and snow on a canvas; runs the fireworks |
| `scenery/fireworks/fireworks.js` | rockets and sparks: when they fly and how they are drawn |
| `scenery/fireworks/bursts.js` | the kinds of fireworks, as data |
| `scenery/fireworks/shows.js` | the shows that take turns, as data |
| `interface/view.js` | texts, buttons and dialog |
| `interface/i18n.js` | loads languages and translates |
| `device/sound.js` | synthesises and plays all sounds in the browser |
| `device/animal-voices.js` | the voices of the animals, as data |
| `device/firework-sounds.js` | the sounds of the fireworks, as recipes |
| `device/browser.js` | storage, screen lock, full screen, sharing, installing and offline registration |

The texts are in `interface/languages/` and the names of the cities in `interface/city-names/`, one file per language each. The page loads the visitor's language first and the one of a city when its countdown starts. It needs the second one only for a greeting at midnight, so a slow connection never delays a countdown.

## Offline mode

`public/sw.js` asks the network first, so a new version shows up on the next visit. It always checks with the server whether a file has changed, so versions do not mix after a deployment. It answers from its copy when the network fails, stalls for 3 seconds, or the server reports an error. Files that no longer belong to the site are removed from the copy. A test makes sure it lists every file of the site. It ignores this documentation, which is published below the site at `docs/`.

## Languages and places

A pretend countdown shows a village, a real one a city. The page always speaks the visitor's language, whatever the place; at midnight the greeting is repeated in the language of the city. `showPlace()` in `main.js` switches the place.

The year on display is the one after the year that is ending just before the target. A pretend New Year on 1 January 2027 therefore celebrates 2028. For a city, its own time zone decides.

While the countdown of a city runs, the address names it, as in `?city=Asia/Tokyo`, and so works as a link to the same countdown. The share button passes on that link without `lang`, so that guests see their own language; it is missing where the browser can neither share nor copy, such as on pages without HTTPS. Such a link replaces a countdown saved on the device. For the first 5 minutes after midnight it joins the celebration; later it counts down to the next New Year.

## Fireworks

A celebration goes through five shows of 12 seconds each. The first round follows the list in `shows.js`, later rounds are shuffled. A tap adds a rocket that fits the current show.

A kind of firework only says where its sparks come to rest. `sparkAt()` calculates the way there from the age of the spark, so the picture does not depend on the frame rate. To add a kind, describe it in `bursts.js`, with one of the sounds in `firework-sounds.js`, and name it in a show. With reduced motion, the sky shows a still picture instead.

## Play during the countdown

The list `toys` in `main.js` says what a tap does while the clock runs: on the moon, on the tower clock, on an animal of the doodle or, everywhere else, on the sky. `toy()` in `pen.js` marks the animals and names their voice, which comes from the side where they stand. To add a toy, put its selector and reaction before the sky. The notes are pentatonic, so any tapping sounds like a tune, and come from the side that was tapped. In the final seconds taps do nothing. With reduced motion, only the sounds remain.

## Designs

Each design draws a scene for every place: scenery, tower, foreground and ground. `useDesign()` in `main.js` switches the drawings, the colours of the sky and `data-design` on the `html` element, which `style.css` uses for the controls.

The reasons are in [decision 1](../adr/0001-current-architecture.md) and, for the designs, [decision 2](../adr/0002-second-design.md).
