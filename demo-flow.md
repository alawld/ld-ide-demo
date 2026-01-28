# Cursor + LaunchDarkly IDE Demo Flow

Goal: show a developer-centric workflow where Cursor + MCP controls a
LaunchDarkly flag and the app responds instantly.

## Setup (2 minutes)

1. In terminal:
   - `npm install`
   - `npm start`
2. Confirm app is running:
   - Open `http://localhost:3000`
   - You should see "Smart Error Mode" with a status badge

## Demo narrative (10-12 minutes)

### 1) Frame the problem (1 min)

Say:
> "We want devs to ship safely and debug faster without leaving the IDE."

Show:
- This repo in Cursor
- `server.js` and the flag key `cursor-ide-demo`

### 2) Show the app baseline (1 min)

Show:
- Browser tab on `/`
- Badge is OFF
- Click `/boom` to see the friendly error page

Say:
> "With the flag off, users get a safe, friendly error response."

### 3) Toggle flag from Cursor chat (2-3 min)

Say:
> "Now I will flip the flag from inside Cursor using MCP."

Do (in chat):
- Turn `cursor-ide-demo` ON in `test` via MCP

Show:
- Refresh `/` and see badge flip to ON

### 4) Show the developer experience (2-3 min)

Show:
- Click `/boom`
- Now see full stack trace (developer details)

Say:
> "Same code path, no deploy, but now we can debug instantly."

### 4b) Show Developer Toolbar (2-3 min)

Show:
- The toolbar in the browser (dev server mode)
- Use the Feature flags tab to toggle the flag value
- Enter interactive mode and point at a UI element

Say:
> "The toolbar lets me test variations locally, and interactive mode
> connects directly to Cursor via MCP for in-IDE changes."

### 5) Safety + control (2 min)

Do (in chat):
- Turn `cursor-ide-demo` OFF again in `test`

Show:
- Refresh `/` to see badge OFF
- `/boom` goes back to friendly errors

Say:
> "We can roll back instantly without a deploy or rollback."

## Optional extensions

- Target only a single user key for Smart Error Mode
- Add a second variation (redacted vs full stack trace)
- Show code references and flag cleanup in IDE

## One-liner close

> "The IDE is the control plane: write code, flip flags, debug behavior,
> all without leaving Cursor."
