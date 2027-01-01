# Changelog

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## Unreleased

First version:

- Countdown with tower clock, digital clock, fireworks and bells
- Five firework shows that take turns, with eleven kinds of fireworks such as hearts, smileys, flowers and golden rain, and sounds to match: bangs, deep booms, chimes, whistles and crackling, in stereo
- Start in 1 to 60 minutes, at a fixed time with a suggestion, or as a rehearsal
- Real countdown to New Year in one of 39 cities in every whole-hour time zone, each with its own scenery and a greeting in its own language
- Links to a running countdown, with a share button, a QR code and a preview in chat apps; the page asks before a link replaces another countdown
- Live sessions with `docker compose`: guests see at once when the host starts or resets a countdown, and cannot change it
- 21 languages, with a language picker on the page
- Short explanation and a link to the source code on the page
- Two designs to choose from: a print with one ink on paper, and a colourful hand-drawn doodle with sights, animals, vehicles and food of every city
- Play while waiting: the sky scatters stars and plays notes in stereo, the moon winks and giggles, the tower clock wobbles and strikes, and the animals of the doodle hop, each with its own voice from its own side
- Jump-and-run game through the town while waiting, with an animal for each of the 32 countries and territories and an easy level for small children
- Installable as an app, with a button where the browser supports it
- Offline mode that also steps in after 3 seconds on a stalled connection and when the server reports an error
- Quick start on slow connections, and a sky that gets coarser instead of stuttering on slow devices
- Publishing through GitHub Pages or Docker
- Docker image on `ghcr.io` with nothing but nginx and the site: no shell, no root, read-only, no visitor logs, with SBOM and signed provenance
- English documentation at `docs/`, built with Zensical
