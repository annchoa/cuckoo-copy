# cuckoo-copy

A copy of Cuckoo (cuckoo.team), a productivity timer. The original site is offline.
The design comes from the Wayback Machine copy of 2026-11-01.

## Run

```
make up
```

Open http://localhost:4000.

Port 4000 does not clash with wiski-app (5173, 3000).

## Test

```
make test
```

## GitHub Pages

The workflow `.github/workflows/pages.yml` tests, builds and deploys on each push to `main`.
Live site: https://annchoa.github.io/cuckoo-copy/

One-time setup: in the repository, open Settings > Pages and set Source to "GitHub Actions".

## Design

The design is in Penpot, one board per screen. Colors are design tokens in the set `cuckoo`.

## Scope

Done: work time, then break time.
Not done: shared sessions, roadmap, sounds.
