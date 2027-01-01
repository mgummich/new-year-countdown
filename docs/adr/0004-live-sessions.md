# 0004: Live sessions only on your own server

- **Status:** accepted
- **Date:** 2027-01-01

## Context

Families in different places want to celebrate together. A link that contains the countdown is enough for that, but it does not pass on later changes. Passing them on needs a server, and GitHub Pages has none. The site promises to work without one, without tracking and offline.

## Decision

- **Links carry the countdown** everywhere. Live sessions are an addition for copies with their own server.
- **The server tells the page** that it can do this: `compose.yaml` replaces `js/deployment.js`. The page does not probe for a server, which would cause a failed request on every visit elsewhere.
- **A second container** runs a small Node.js server without dependencies. nginx passes `api/` on to it and otherwise stays as it is. The published nginx image works alone, without live sessions.
- **Server-sent events** instead of WebSockets: guests only listen, browsers reconnect by themselves, and no library is needed.
- **The id of a session is the hash of a key** that only the host has. No accounts, no registration, and the server needs to remember nothing to recognise the host, not even after a restart.
- **In memory only.** After a restart, the next change of the host reaches the guests again.

## Consequences

- Nobody but the host can change a session. Everybody who has the link can follow it.
- Whoever clears the storage of the browser can no longer change their session.
- There is one server process. More than one would need shared storage.
- The limits are 10,000 sessions and 1,000 guests at a time. They protect the memory of the server, not fairness: a public copy should limit requests per visitor in its reverse proxy.
- The base image of the session server is much larger than that of the site, and needs updates too.
