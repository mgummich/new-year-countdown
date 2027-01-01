# 0003: A minimal Docker image

- **Status:** accepted
- **Date:** 2027-01-01

## Context

The image was built on `nginxinc/nginx-unprivileged:stable-alpine`. A scan on 2027-01-01 found an nginx release with known critical vulnerabilities in it, because that image lags behind nginx. It also contains a shell, a package manager and a download tool, and it logs the IP address of every visitor. The image is now also published, so others rely on it.

Measured on arm64, without the site except in the first row:

| Base | Unpacked | Download | Known vulnerabilities | Remarks |
| --- | --- | --- | --- | --- |
| `nginx-unprivileged:stable-alpine`, as before | 55.6 MB | 26 MB | many, some critical | shell, package manager |
| `nginx-unprivileged:stable-alpine-slim` | 13.9 MB | 9 MB | many, some critical | shell, package manager |
| Chainguard nginx | 18.0 MB | 7 MB | none | no shell, rebuilt when a package is fixed |
| nginx copied from Alpine into an empty image | 8.9 MB, with the site | 5 MB | only false or irrelevant reports | a list of libraries to maintain by hand |
| static-web-server | 6.9 MB | 4 MB | none | 25 security advisories since 2024 |

## Decision

- **Base:** Chainguard nginx, pinned by digest. It has no shell or package manager and runs as a non-root user.
- **nginx stays:** its configuration is known, and `docker/nginx.conf` doubles as an example for other servers.
- **Locked down by default:** `compose.yaml` makes the file system read-only, drops all capabilities and forbids new privileges. nginx writes only its process number, to `/dev/shm`.
- **No visitor data:** no access log, and only failures of the server itself are reported, because messages about requests contain IP addresses.
- **Publishing:** `image.yml` builds, tests and scans on both platforms, and publishes from `main` with an SBOM and signed provenance.

## Consequences

- The image shrinks to 18.4 MB, a download of 7.5 MB, without known vulnerabilities on that day.
- Security fixes arrive only with a new digest. Dependabot proposes one every week, and somebody has to merge it.
- Chainguard offers only the newest version for free. If that ends, copying nginx into an empty image is the next best choice.
- There is no built-in health check: it would need another program in the image. Whatever runs the container can request `/`.
- Problems with single requests cannot be seen in the log.
