# Thin wrappers: the commands themselves live in package.json, which CI uses too.

# List all recipes
default:
    @just --list

# Install dependencies
setup:
    npm ci

# Serve the site on http://localhost:8080
dev:
    npm start

# Format the code
fmt:
    npm run fmt

# Static analysis, changes nothing
lint:
    npm run lint

# Run the unit tests
test:
    npm test

# Test the site in Chrome, Firefox and WebKit; the first run downloads these browsers
test-browser:
    npx playwright install chromium firefox webkit
    npm run test:browser

# Formatting, linter and unit tests
check:
    npm run check

# Build the Docker image
build:
    docker compose build

# Test the Docker image, locked down as in compose.yaml; run `just build` first
test-image:
    npm run test:image

# Preview the documentation on http://localhost:8000
docs:
    uv run --no-project --with-requirements docs/requirements.txt zensical serve

# Check documentation links, build the documentation strictly and check its external files
docs-check:
    node --test tests/docs.test.js
    uv run --no-project --with-requirements docs/requirements.txt zensical build --strict
    node --test tests/docs-build.js
