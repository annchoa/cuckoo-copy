# MCP

## Status

Draft of 2026-12-18. Grilling round 1 closed. Confirmed by the user on 2026-12-18. Increment 1 is done with 27 tests in green, together with the routes of increment 2 (`POST /timer/start`, `pause`, `resume`, `reset`, `skip`): without them the web could not change the timer when the `api` answers. Increment 3 is done on 2026-12-18: the `/mcp` route with the six tools, 29 api tests in green, checked with JSON-RPC calls against the container. The route is stateless (one server per request). The api tests run with `bun test` in the api container (`make test-api`). Increment 4 is done on 2026-12-18 with 39 api tests in green: the state survives `docker compose down` and `up`. All four increments are done. The user must still approve the spec.

## Goal

Claude controls the timer through an MCP server. Example: "start 25 minutes of work", "how much time is left?". The browser shows the same timer.

## Decided

- The MCP controls the timer (start, pause, reset, status).
- The timer state lives in a new `api` service in Docker, next to `app`.
- Transport: the MCP is a route of the `api` (HTTP transport, path `/mcp`). One server, one process.
- Sync: the browser polls the `api` every second. Server-Sent Events can come later without changing the MCP.
- GitHub Pages: the web uses the `api` timer when the `api` answers, and the local timer (`useTimer`) when it does not.

- Time: the server stores the end time (`endsAt`). A client computes `remaining = endsAt - now`. While paused, the server stores `remainingSeconds`. `timerModel` and the local timer change to the same model.
- Place: folder `api/` at the root of `cuckoo-copy`, with its own `Dockerfile`. Bun and TypeScript. Port 4100 (check it is free). The web calls `/api/...` and Vite forwards it to the `api` container. Moving the web to `app/` is for later.
- Tools of the first increment: `start_work_time(minutes)`, `start_break_time(minutes)`, `pause`, `resume`, `reset`, `get_status`.

- Finish: the server runs no background task. It derives the status when it reads the state. After `endsAt`, the status is `finished` for 2.5 s. Then it is `picking` the other phase.
- Persistence: the server writes the state to `timer.json` on each change and reads it at start. The file lives in a Docker volume mounted at `/data` (variable `TIMER_FILE`). The volume is not under `api/`, because `api/` is a bind mount and a volume inside it would create a folder owned by root on the host. A file that is missing or not valid gives the initial state.

## Increments

Each increment works from end to end.

1. `api` with `GET /timer` and the timer model with `endsAt`. The web polls it and shows it. No MCP yet.
2. The routes that change the timer (`POST /timer/start`, `pause`, `resume`, `reset`). The web uses them instead of `useTimer` when the `api` answers.
3. The `/mcp` route with the six tools.
4. The state survives a restart (`timer.json`).

## Open questions

None.
