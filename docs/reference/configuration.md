# Configuration

## Settings in the code

The site reads its settings from [`public/js/config.js`](https://github.com/mgummich/silvester-countdown/blob/main/public/js/config.js). The documentation site shows the file itself here, so it is always current:

```js
--8<-- "public/js/config.js"
```

## Address

| Parameter | Effect |
| --- | --- |
| `?lang=de` | Sets the language. Available: `ar`, `bn`, `de`, `el`, `en`, `ja`, `pt`, `th`, `tr`, `zh`. Without it, the page follows the browser and falls back to English. |

## Docker

| Environment variable | Default | Effect |
| --- | --- | --- |
| `PORT` | `8080` | Port on your computer, read by `docker compose` |

Inside the container nginx always listens on port 8080.
