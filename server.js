require("dotenv").config();
const path = require("path");
const express = require("express");
const LaunchDarkly = require("launchdarkly-node-server-sdk");

const PORT = process.env.PORT || 3000;
const FLAG_KEY = process.env.LD_FLAG_KEY || "cursor-ide-demo";
const SDK_KEY = process.env.LD_SDK_KEY;
const DEV_TOOLBAR_SNIPPET = process.env.LD_DEV_TOOLBAR_SNIPPET || "";
const DEV_SERVER_URL = process.env.LD_DEV_SERVER_URL || "";
const PROJECT_KEY = process.env.LD_PROJECT_KEY || "";

const app = express();

let ldClient;
let ldReadyPromise;

if (SDK_KEY) {
  ldClient = LaunchDarkly.init(SDK_KEY);
  ldReadyPromise = ldClient.waitForInitialization().catch((err) => {
    console.error("LaunchDarkly init failed:", err);
  });
} else {
  console.warn("LD_SDK_KEY is not set; Smart Error Mode will stay OFF.");
}

const demoContext = {
  kind: "user",
  key: "demo-user",
  name: "Demo User"
};

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const getToolbarSnippet = () => {
  if (DEV_TOOLBAR_SNIPPET) {
    return DEV_TOOLBAR_SNIPPET;
  }

  if (!DEV_SERVER_URL) {
    return "";
  }

  const devServerUrl = JSON.stringify(DEV_SERVER_URL);
  const projectKey = PROJECT_KEY ? JSON.stringify(PROJECT_KEY) : null;

  return `
    <script src="/vendor/ld-toolbar.min.js"></script>
    <script>
      if (window.LaunchDarklyToolbar) {
        window.LaunchDarklyToolbar.init({
          devServerUrl: ${devServerUrl},
          position: "right"${projectKey ? `,\n          projectKey: ${projectKey}` : ""}
        });
      }
    </script>
  `;
};

const withToolbar = (html) => `${html}\n${getToolbarSnippet()}\n`;

const getFlagStatus = async () => {
  const smartErrorMode = await getSmartErrorMode();
  return {
    value: smartErrorMode.value,
    source: smartErrorMode.source
  };
};

const getSmartErrorMode = async () => {
  if (DEV_SERVER_URL && PROJECT_KEY) {
    try {
      const response = await fetch(
        `${DEV_SERVER_URL}/dev/projects/${encodeURIComponent(
          PROJECT_KEY
        )}?expand=overrides&expand=availableVariations`,
        { headers: { Accept: "application/json" } }
      );

      if (response.ok) {
        const data = await response.json();
        const overrideValue = data?.overrides?.[FLAG_KEY]?.value;
        if (typeof overrideValue === "boolean") {
          return { value: overrideValue, source: "dev-server-override" };
        }
      }
    } catch (error) {
      console.warn("Dev server override fetch failed:", error);
    }
  }

  if (!ldClient) {
    return { value: false, source: "default" };
  }

  try {
    await ldReadyPromise;
    const value = await ldClient.variation(FLAG_KEY, demoContext, false);
    return { value, source: "launchdarkly" };
  } catch (error) {
    console.error("LaunchDarkly flag evaluation failed:", error);
    return { value: false, source: "default" };
  }
};

app.get("/", async (req, res) => {
  const smartErrorMode = await getSmartErrorMode();
  const statusLabel = smartErrorMode.value ? "ON" : "OFF";
  const statusColor = smartErrorMode.value ? "#22c55e" : "#ef4444";

  res.send(
    withToolbar(`
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Cursor + LaunchDarkly Smart Error Mode</title>
        <style>
          body { font-family: system-ui, -apple-system, sans-serif; margin: 40px; }
          .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; color: white; background: ${statusColor}; }
          code { background: #f1f5f9; padding: 2px 6px; border-radius: 6px; }
          a { color: #2563eb; }
        </style>
      </head>
      <body>
        <h1>Smart Error Mode</h1>
        <p>Status: <span class="badge" id="flag-status">${statusLabel}</span></p>
        <p>
          Toggle the <code>${escapeHtml(FLAG_KEY)}</code> flag in LaunchDarkly,
          then refresh this page.
        </p>
        <p>
          <a href="/boom">Trigger a failing request</a>
        </p>
        <hr />
        <p>
          Demo context: <code>${escapeHtml(JSON.stringify(demoContext))}</code>
        </p>
        <p>
          Server flag source: <code id="flag-source">${escapeHtml(
            smartErrorMode.source
          )}</code>
        </p>
        <script>
          (function () {
            const statusEl = document.getElementById("flag-status");
            const sourceEl = document.getElementById("flag-source");
            if (!statusEl || !sourceEl) return;

            const setStatus = (value, source) => {
              statusEl.textContent = value ? "ON" : "OFF";
              statusEl.style.background = value ? "#22c55e" : "#ef4444";
              sourceEl.textContent = source || "unknown";
            };

            const events = new EventSource("/events");
            events.onmessage = (event) => {
              try {
                const data = JSON.parse(event.data);
                setStatus(data.value, data.source);
              } catch (err) {
                console.error("Invalid flag status payload:", err);
              }
            };

            events.onerror = () => {
              events.close();
            };
          })();
        </script>
      </body>
    </html>
  `)
  );
});

app.get("/vendor/ld-toolbar.min.js", (req, res) => {
  res.sendFile(
    path.join(__dirname, "node_modules/@launchdarkly/toolbar/cdn/toolbar.min.js")
  );
});

app.get("/events", async (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  let lastPayload = null;

  const sendUpdate = async () => {
    const payload = await getFlagStatus();
    const serialized = JSON.stringify(payload);
    if (serialized !== lastPayload) {
      res.write(`data: ${serialized}\n\n`);
      lastPayload = serialized;
    }
  };

  const intervalId = setInterval(sendUpdate, 1500);
  sendUpdate();

  req.on("close", () => {
    clearInterval(intervalId);
    res.end();
  });
});


app.get("/boom", (req, res, next) => {
  const error = new Error("Simulated failure for Smart Error Mode demo.");
  error.status = 500;
  next(error);
});

app.use(async (err, req, res, next) => {
  const smartErrorMode = await getSmartErrorMode();
  const status = err.status || 500;

  if (smartErrorMode.value) {
    res.status(status).send(
      withToolbar(`
      <h1>Smart Error Mode: Developer Details</h1>
      <pre>${escapeHtml(err.stack || err.message)}</pre>
      <p><a href="/">Back</a></p>
    `)
    );
    return;
  }

  const errorId = Math.random().toString(36).slice(2, 10);
  res.status(status).send(
    withToolbar(`
    <h1>Something went wrong</h1>
    <p>Try again or contact support with error id <code>${errorId}</code>.</p>
    <p><a href="/">Back</a></p>
  `)
  );
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

process.on("SIGINT", async () => {
  if (ldClient) {
    await ldClient.close();
  }
  process.exit(0);
});
