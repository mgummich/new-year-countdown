<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/logo-dark.svg" />
    <img src="docs/assets/logo-light.svg" alt="Silvester-Countdown" width="480" />
  </picture>
</h1>

<p align="center"><strong>A New Year's Eve countdown for families: midnight is whenever you say it is.</strong></p>

<p align="center">
  <a href="https://github.com/mgummich/new-year-countdown/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/mgummich/new-year-countdown/ci.yml?branch=main&style=flat-square&label=CI" alt="CI status" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-c8321f?style=flat-square" alt="License: MIT" /></a>
  <img src="https://img.shields.io/badge/runtime_dependencies-none-c8321f?style=flat-square" alt="Runtime dependencies: none" />
  <img src="https://img.shields.io/badge/tracking-none-c8321f?style=flat-square" alt="Tracking: none" />
</p>

<p align="center">
  <a href="https://mgummich.github.io/new-year-countdown/"><strong>Open the countdown</strong></a> ·
  <a href="#quickstart">Quickstart</a> ·
  <a href="https://mgummich.github.io/new-year-countdown/docs/">Docs</a> ·
  <a href="CHANGELOG.md">Changelog</a>
</p>

<p align="center">
  <img src="docs/assets/screenshot.png" alt="Village with a clock tower and fireworks, printed in red on cream paper, with the greeting: Frohes neues Jahr! 2027" width="720" />
</p>

A tower clock and a digital clock run towards twelve, then fireworks and bells begin. So small children can celebrate New Year and still be in bed on time.

## Quickstart

[Open the countdown](https://mgummich.github.io/new-year-countdown/) and tap **Rehearsal**: New Year is 15 seconds away.

To run your own copy:

```sh
git clone https://github.com/mgummich/new-year-countdown.git
cd new-year-countdown
docker compose up -d  # http://localhost:8080
```

There is also a small, locked-down [image to run without a copy of the repository](docs/guides/hosting.md#docker). Without Docker, copy the contents of `public/` to any web server. There is no build step.

> [!IMPORTANT]
> Offline mode, installing the site as an app and keeping the screen on need HTTPS or `localhost`. See [Hosting](docs/guides/hosting.md).

## Features

- **Your midnight:** start in 1 to 60 minutes, at a fixed time, or with a 15-second rehearsal
- **The real New Year** in 39 cities, at least one for every whole-hour time zone from UTC+14 to UTC−11, each with its own landmarks and a greeting in its own language
- **Celebrate together:** share a link to your countdown; on [your own server](docs/guides/hosting.md#live-sessions), guests also see every change at once
- **Two designs:** a red print, or a colourful doodle with the sights, animals and food of every city
- **A game for the wait:** tap five times quickly, then jump over gifts and snowballs through the town, with an animal from every country
- **21 languages,** chosen from your browser or on the page: Arabic, Bengali, Chinese, Dutch, English, French, German, Greek, Hindi, Indonesian, Italian, Japanese, Korean, Polish, Portuguese, Russian, Spanish, Swahili, Thai, Turkish and Ukrainian
- **Made for children:** while waiting, the sky plays notes, the moon giggles, the tower clock strikes and the animals of the doodle hop; after midnight, every tap launches a rocket; cancelling needs a second tap
- **An app, if you like:** install it from the page or the browser menu
- **Reliable:** survives a reload, works offline after the first visit, and keeps the screen on where the browser allows it
- **Private:** no tracking, no cookies, no requests to other servers

## Documentation

- [Getting started](docs/tutorials/getting-started.md)
- [Hosting on GitHub Pages, with Docker or on your own server](docs/guides/hosting.md)
- [Add a language or city](docs/guides/add-a-language-or-city.md)
- [Troubleshooting](docs/guides/troubleshooting.md)
- [Configuration](docs/reference/configuration.md)
- [Architecture](docs/explanation/architecture.md)

## Contributing

Issues and pull requests are welcome. [CONTRIBUTING.md](.github/CONTRIBUTING.md) explains the setup. Please report vulnerabilities [privately](.github/SECURITY.md).

## License

The code is available under the [MIT License](LICENSE). The fonts Lilita One and Nunito are available under the SIL Open Font License; their license texts are in `public/fonts/`.
