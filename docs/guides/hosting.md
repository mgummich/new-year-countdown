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

This builds the images from your copy of the repository and starts two containers: nginx with the countdown, and a small server for [live sessions](#live-sessions). To run the published one instead, for Intel and ARM computers:

```sh
docker run -d --name countdown -p 8080:8080 --restart unless-stopped \
  --read-only --cap-drop ALL --security-opt no-new-privileges \
  ghcr.io/mgummich/new-year-countdown
```

This image contains only nginx and the countdown, not this documentation. It has no live sessions. It has no shell, runs without root rights, and needs neither a writable file system nor any capability. `compose.yaml` sets the same restrictions for both containers.

**Logs:** the server keeps no record of visits and no IP addresses. A reverse proxy in front of it may do so.

**Embedding:** the image forbids other pages to show the countdown in a frame.

**Health checks:** the image has no program that could check itself. Let your monitoring or orchestrator request `/` on port 8080.

To check that GitHub built the image from this repository:

```sh
gh attestation verify oci://ghcr.io/mgummich/new-year-countdown:latest --repo mgummich/new-year-countdown
```

## Live sessions

With `docker compose`, guests who open a shared link follow your countdown: when you start another one or reset it, their page does the same. They cannot change yours. Elsewhere, such as on GitHub Pages, a link gives guests their own copy of the countdown.

There is nothing to set up, but three things to know:

- Live sessions and the share button need [HTTPS](#use-https). Without it, the QR code still passes on a copy of the countdown.
- A reverse proxy must not buffer `api/`, and must allow connections that stay quiet for 25 seconds.
- The server keeps countdowns in memory and logs nothing. It limits the number of sessions and guests, but not the requests of a single visitor. If your copy is open to everybody, do that in the reverse proxy.

To run without live sessions, start only the site and remove the `volumes` entry from `compose.yaml`:

```sh
docker compose up -d silvester-countdown
```

## Any web server

Copy the contents of `public/` to your server. Two settings help:

- Send `Cache-Control: no-cache`, so that browsers ask for updates on every visit.
- Serve `manifest.webmanifest` as `application/manifest+json`.

`docker/nginx.conf` in the repository shows both, and the security headers of the image.

## Use HTTPS

Offline mode, sharing, installing the site as an app and keeping the screen on need HTTPS, for example through a reverse proxy. Browsers make an exception only for `localhost`. The countdown itself also runs over plain HTTP in your home network.
