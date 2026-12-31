# Contributing

Issues and pull requests are welcome.

## Setup

You need Node.js 22 or later and, ideally, [just](https://just.systems).

```sh
just setup  # install dependencies
just dev    # http://localhost:8080
just check  # formatting, linter and tests
```

Without `just`, use `npm ci`, `npm start` and `npm run check`.

## Before you open a pull request

- Run `just fmt`, then make sure `just check` passes.
- Add a test in `tests/` for new logic.
- List new files from `public/` in `public/sw.js`. A test reminds you.
- Note visible changes in [CHANGELOG.md](../CHANGELOG.md).

[AGENTS.md](../AGENTS.md) explains how the code is organised and which rules apply.

To add a translation or a city, follow [this guide](../docs/guides/add-a-language-or-city.md). The documentation lives in `docs/`; `just docs` shows a preview and needs [uv](https://docs.astral.sh/uv/).
