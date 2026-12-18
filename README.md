# cuckoo-copy

A copy of Cuckoo (cuckoo.team), a productivity timer. The original site is offline.
The design comes from the Wayback Machine copy of 2026-11-01.

## Run

```
make up
```

Open http://localhost:4000.

Port 4000 (web) and port 4100 (api) do not clash with wiski-app (5173, 3000).

The api keeps the timer in `/data/timer.json`, in the Docker volume `api_data`. The timer survives `make down` and `make up`.
To start from zero, run `docker compose down -v`.
The web asks the api for the timer each second.
Without an api (GitHub Pages), the web keeps the timer in the browser.
The timer model in `shared/` is the same code in both places.

## MCP

The api serves an MCP server at `http://localhost:4100/mcp`. Add it to Claude Code:

```
claude mcp add --transport http cuckoo http://localhost:4100/mcp
```

Tools: `start_work_time(minutes)`, `start_break_time(minutes)`, `pause`, `resume`, `reset`, `get_status`.

## Test

```
make test       # web and shared model
make test-api   # api and MCP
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
