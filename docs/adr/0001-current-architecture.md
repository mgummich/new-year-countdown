# 0001: Static site without a build step

- **Status:** accepted
- **Date:** 2027-01-01

## Context

Families open the page on whatever phone, tablet or TV is at hand, often on weak Wi-Fi, and it has to work at one exact moment. Anyone should be able to host it.

## Decision

- **No build step:** `public/` is the site. Tests stay outside, or they would be published.
- **Wall clock instead of ticks:** the remaining time always comes from the target time, so throttled tabs and sleeping phones cannot drift.
- **Synthesised sound:** no audio files to ship or license.
- **Optional features fail softly:** storage, screen lock, full screen, sound and offline mode may all be missing.
- **One ink on paper:** all drawings and controls share two colours.
- **No requests to other servers:** no tracking, cookies or CDN.

## Consequences

- Hosting means copying a folder, and there is no toolchain to keep alive.
- Without a bundler, every module is a request of its own, and `sw.js` must list each file. A test checks this.
- Browsers must support JavaScript modules.
- This documentation does have a build step (Zensical). It stays separate, so the countdown never depends on it.
