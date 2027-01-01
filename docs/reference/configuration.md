# Configuration

## Settings in the code

The site reads its settings from [`public/js/config.js`](https://github.com/mgummich/new-year-countdown/blob/main/public/js/config.js). The documentation site shows the file itself here, so it is always current:

```js
--8<-- "public/js/config.js"
```

## Address

| Parameter | Effect |
| --- | --- |
| `?lang=de` | Sets the language. Available: `ar`, `bn`, `de`, `el`, `en`, `es`, `fr`, `hi`, `id`, `it`, `ja`, `ko`, `nl`, `pl`, `pt`, `ru`, `sw`, `th`, `tr`, `uk`, `zh`. Without it, the page uses the language chosen on the page, then the one of the browser, then English. |
| `?at=2026-12-31T18:30Z` | Starts a countdown to this moment. `Z` means UTC. |
| `?city=Asia/Tokyo` | Shows this city. Without `at`, the countdown runs to its next real New Year. The keys in [`cities.js`](https://github.com/mgummich/new-year-countdown/blob/main/public/js/scenery/cities.js) are the possible values. |
| `?session=…` | Follows a [live session](../guides/hosting.md#live-sessions). Ignored by copies without a session server. |

The page sets `at`, `city` and `session` itself while a countdown runs, and removes them when you reset.

## Docker

| Environment variable | Default | Effect |
| --- | --- | --- |
| `PORT` | `8080` | Port on your computer, read by `docker compose` |

Inside the containers nginx always listens on port 8080 and the session server on port 8081, which is not reachable from outside. The published image is `ghcr.io/mgummich/new-year-countdown`; its tags are `latest` and the full commit hash of every version of `main`.
