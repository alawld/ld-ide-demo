# Cursor + LaunchDarkly Smart Error Mode

A tiny Node.js + Express demo that toggles developer-friendly error details
with a LaunchDarkly feature flag.

## Quick start

1. Install dependencies:
   `npm install`
2. Create an environment file:
   `cp env .env` and update `LD_SDK_KEY`
3. Run:
   `npm start`
4. Open:
   `http://localhost:3000`

## Configuration

- `LD_SDK_KEY` (required): LaunchDarkly server-side SDK key for the `test` env.
- `LD_FLAG_KEY` (optional): defaults to `cursor-ide-demo`.
- `PORT` (optional): defaults to `3000`.
- `LD_DEV_SERVER_URL` (optional): enables the Developer Toolbar in dev server
  mode. This avoids CDN CORS issues and uses the local `ldcli` dev server.
- `LD_PROJECT_KEY` (optional): project key for dev server mode (defaults to
  auto-detect).
- `LD_DEV_TOOLBAR_SNIPPET` (optional): custom toolbar snippet override.

## Demo flow

- Toggle the `cursor-ide-demo` flag in LaunchDarkly.
- Visit `/boom` to see the Smart Error Mode experience.

## Developer Toolbar

If you set `LD_DEV_SERVER_URL`, the app injects the toolbar in **dev server
mode** so it appears on `/` and `/boom`. Start the dev server with CORS enabled:

`ldcli dev-server start --project LD-IDE-Demo --cors-enabled true`

Then set `LD_DEV_SERVER_URL=http://localhost:8765` (or your chosen port).
The toolbar lets you toggle flags locally and enter interactive mode, which
connects your front end to the LaunchDarkly MCP server for IDE flows in Cursor.
See the official toolbar docs:
https://launchdarkly.com/docs/home/getting-started/dev-toolbar-using
https://launchdarkly.com/docs/home/getting-started/dev-toolbar-setup