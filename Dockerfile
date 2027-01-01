# The server for live sessions, see docs/adr/0004-live-sessions.md. Only compose.yaml builds and runs it.
FROM gcr.io/distroless/nodejs24-debian13:nonroot@sha256:5fdb66b60fd1637afb585b529db7d4a3c58df77d6deecae93e6fb918844497fe AS sessions
LABEL org.opencontainers.image.title="New Year's Eve countdown: live sessions" \
      org.opencontainers.image.description="Passes countdowns from hosts to their guests." \
      org.opencontainers.image.source="https://github.com/mgummich/new-year-countdown" \
      org.opencontainers.image.url="https://github.com/mgummich/new-year-countdown" \
      org.opencontainers.image.authors="https://github.com/mgummich" \
      org.opencontainers.image.vendor="" \
      org.opencontainers.image.licenses="MIT"
WORKDIR /app
COPY package.json server/ ./
CMD ["main.js"]

# The site, and the default target.
# nginx without a shell or package manager, running as a non-root user. Reasons: docs/adr/0003-minimal-image.md
# COPY alone runs nothing, so every platform builds without emulation.
FROM cgr.dev/chainguard/nginx:latest@sha256:87f510fa94ad0a5b217424a61b974ba09e5a5a16918681b85c726e3303720d5d
# Replaces the labels of the base image, which would name its publisher.
LABEL org.opencontainers.image.title="New Year's Eve countdown" \
      org.opencontainers.image.description="A New Year's Eve countdown for families: midnight is whenever you say it is." \
      org.opencontainers.image.source="https://github.com/mgummich/new-year-countdown" \
      org.opencontainers.image.url="https://github.com/mgummich/new-year-countdown" \
      org.opencontainers.image.authors="https://github.com/mgummich" \
      org.opencontainers.image.vendor="" \
      org.opencontainers.image.licenses="MIT"
COPY docker/nginx.conf /etc/nginx/nginx.conf
COPY public/ /srv/countdown/
EXPOSE 8080
