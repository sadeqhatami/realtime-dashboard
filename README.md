# Service Monitor

A small real-time operations dashboard built with React, TypeScript and Node.js. The project uses a synthetic telemetry feed so the project is easy to run locally without credentials or external data providers. It is an independent portfolio example, not a production monitoring service.

## Run locally

Use Node.js 22 or Docker.

```sh
npm install
npm run dev
```

Open `http://localhost:5173`. For a single production-style process, run `npm run build` and `npm start`, then open `http://localhost:8080`. Alternatively, run `docker compose up --build`.

## Design

```mermaid
flowchart LR
    G[Synthetic generator] --> B[Bounded history]
    B --> W[WebSocket endpoint]
    W --> C[React dashboard]
    B --> H[HTTP snapshot endpoint]
```

- The backend owns the data feed. Clients receive a full snapshot on connection, then incremental updates.
- Sequence numbers make duplicate messages harmless. History is bounded to keep memory usage predictable.
- Reconnects use exponential backoff. A new snapshot replaces stale client state, including after a server restart.
- Ping/pong and a send-buffer limit prevent unhealthy clients from accumulating indefinitely.

The dashboard is intentionally read-only. No financial data, trading account, or third-party integration is involved. This version uses in-memory history and does not provide durable replay or authentication. Before public deployment, add access control, HTTPS, origin checks, rate limits and monitoring.

## Checks

`npm test` exercises the message parser and history reducer; `npm run build` type-checks and builds the client. The CI workflow runs both. To inspect reconnection manually, stop the server, watch the status change to offline, and restart it.

> AI-assisted learning project. Source and validation notes are being added; not an independently verified production deployment.
