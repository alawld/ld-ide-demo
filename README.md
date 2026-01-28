# Cursor + LaunchDarkly Smart Error Mode

A tiny Node.js + Express demo that toggles developer-friendly error details
with a LaunchDarkly feature flag.

## Quick start

1. Install dependencies:
   `npm install`
2. Create an environment file:
   `cp env.example .env` and update the values
3. Run:
   `npm start`
4. Open:
   `http://localhost:3000`

## Configuration

- `LD_SDK_KEY` (required): LaunchDarkly server-side SDK key for the `test` env.
- `LD_FLAG_KEY` (optional): defaults to `cursor-ide-demo`.
- `PORT` (optional): defaults to `3000`.
- `LD_CLIENT_SIDE_ID` (optional): enables the Developer Toolbar automatically
  using the CDN setup from LaunchDarkly's docs.
- `LD_DEV_TOOLBAR_SNIPPET` (optional): custom toolbar snippet override. If set,
  it takes precedence over `LD_CLIENT_SIDE_ID`.

## Demo flow

- Toggle the `cursor-ide-demo` flag in LaunchDarkly.
- Visit `/boom` to see the Smart Error Mode experience.

## Developer Toolbar

If you add `LD_CLIENT_SIDE_ID`, the app injects the CDN-based toolbar setup
so it appears on `/` and `/boom`. The toolbar lets you toggle flags locally
and enter interactive mode, which connects your front end to the LaunchDarkly
MCP server for IDE flows in Cursor. See the official toolbar usage docs:
https://launchdarkly.com/docs/home/getting-started/dev-toolbar-using

When the dev server is enabled, the app checks dev server overrides first so
toolbar changes show up immediately on the page. The server falls back to
LaunchDarkly if no override is present.

## Docker

Run everything (app + dev server) in a container:

1. Create a `.env` with these values:

   LD_SDK_KEY=sdk-...
   LD_ACCESS_TOKEN=...
   LD_PROJECT_KEY=LD-IDE-Demo
   LD_FLAG_KEY=cursor-ide-demo
   LD_DEV_SERVER_URL=http://localhost:8765
   LD_SOURCE_ENV=test

   # Optional: dev server port (default 8765)
   LD_DEV_SERVER_PORT=8765

2. Start:

   docker compose up --build

Then open `http://localhost:3000` and the dev server UI at `http://localhost:8765/ui`.

The container uses `LD_ACCESS_TOKEN` to configure `ldcli`, and starts the dev server automatically.

### Makefile

- `make up`
- `make down`
- `make logs`
- `make rebuild`

The container adds the project to the dev server at startup using `LD_PROJECT_KEY` and `LD_SOURCE_ENV`.
If you change `.env`, restart the container to pick it up.
