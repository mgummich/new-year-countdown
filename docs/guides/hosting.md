# Hosting

The folder `public/` is the finished site. There is no build step, and the site also works in a subdirectory.

## GitHub Pages

1. Fork [the repository](https://github.com/mgummich/new-year-countdown).
2. In your fork, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Open the **Actions** tab, enable workflows, and run **CI and deploy**.

The site appears at `https://YOUR-NAME.github.io/new-year-countdown/` and this documentation below it at `docs/`. Every push to `main` is tested and then published.

Chat apps show a picture beside a shared link. Its address must be complete, so your copy shows the one of the original site. To use your own, change `og:image` in `public/index.html`.

## Docker

```sh
docker compose up -d            # http://localhost:8080
PORT=9000 docker compose up -d  # another port
```

The image contains nginx, runs without root rights and serves only the countdown, not this documentation.

## Any web server

Copy the contents of `public/` to your server. Two settings help:

- Send `Cache-Control: no-cache`, so that browsers ask for updates on every visit.
- Serve `manifest.webmanifest` as `application/manifest+json`.

`docker/nginx.conf` in the repository shows both.

## Use HTTPS

Offline mode, installing the site as an app and keeping the screen on need HTTPS, for example through a reverse proxy. Browsers make an exception only for `localhost`. The countdown itself also runs over plain HTTP in your home network.
