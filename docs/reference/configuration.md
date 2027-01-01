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
| `?city=Asia/Tokyo` | Starts the countdown to the real New Year in that city. The keys in [`cities.js`](https://github.com/mgummich/new-year-countdown/blob/main/public/js/scenery/cities.js) are the possible values. The page adds this parameter itself when you start a city, and removes it when you reset. |

## Docker

| Environment variable | Default | Effect |
| --- | --- | --- |
| `PORT` | `8080` | Port on your computer, read by `docker compose` |

Inside the container nginx always listens on port 8080. The published image is `ghcr.io/mgummich/new-year-countdown`; its tags are `latest` and the full commit hash of every version of `main`.
