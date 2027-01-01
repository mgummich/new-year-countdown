# Contributing

Issues and pull requests are welcome.

## Setup

You need Node.js 22 or later and, ideally, [just](https://just.systems).

```sh
just setup  # install dependencies
just dev    # http://localhost:8080
just check  # formatting, linter and unit tests
just test-browser  # the site in Chrome, Firefox and WebKit
```

Without `just`, use `npm ci`, `npm start` and `npm run check`. For the browser tests, run `npx playwright install` once, then `npm run test:browser`.

## Before you open a pull request

- Run `just fmt`, then make sure `just check` passes.
- After changes to the site, run `just test-browser` too. CI runs both.
- Add a test for new logic in `tests/`, and one for new behaviour on the page in `tests/browser/`.
- List new files from `public/` in `public/sw.js`. A test reminds you.
- Note visible changes in [CHANGELOG.md](../CHANGELOG.md).

[AGENTS.md](../AGENTS.md) explains how the code is organised and which rules apply.

To add a translation or a city, follow [this guide](../docs/guides/add-a-language-or-city.md). The documentation lives in `docs/`; `just docs` shows a preview and needs [uv](https://docs.astral.sh/uv/).
