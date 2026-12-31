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

# Run all tests
test:
    npm test

# Everything CI checks
check:
    npm run check

# Build the Docker image
build:
    docker compose build

# Check links and the module table in the docs
docs-check:
    node --test tests/docs.test.js
