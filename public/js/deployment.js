/**
 * What the server of this copy can do. This file describes a plain web server such as GitHub Pages;
 * compose.yaml replaces it with docker/deployment.js, because there the session server runs too.
 */
export const deployment = Object.freeze({ liveSessions: false });
