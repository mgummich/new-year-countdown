# 0002: A second design in colour

- **Status:** accepted
- **Date:** 2027-01-01

## Context

The red print of [decision 1](0001-current-architecture.md) limits drawings to one ink. Children should recognise a city from its picture alone, and colour helps with that: a yellow cab, a red double-decker, a pink tower.

## Decision

- **Two designs to choose from:** the print stays the default, and a colourful doodle can be picked on the start page. The choice is remembered.
- **A design is a function:** it turns a place into a scene for `Town.showScene()`. Controls follow `data-design` on the `html` element in `style.css`.
- **Exact shapes, unsteady pen:** the doodles are written as exact paths, and `pen.js` makes them look drawn by hand. The wobble depends on the position only, so a drawing always looks the same.
- **Original drawings:** nothing is traced or taken from other artwork.

## Consequences

- A new city needs drawings in both designs. A test reports a missing one.
- The doodles load when they are first chosen. If that fails, the print stays.
- Colours live in three places: `style.css` for the page, `doodle/pen.js` for the drawings and `designs.js` for the canvas.
