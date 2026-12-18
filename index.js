"use strict";

// Custom Next.js server entry point.
// Run with: node index.js
// Port comes from config.js (or the PORT env var).

const http = require("http");
const fs = require("fs");
const os = require("os");
const path = require("path");
const next = require("next");

const config = require("./config.js");

function toPort(value) {
  const port = Number.parseInt(value, 10);
  if (!Number.isInteger(port) || port < 0 || port > 65535) return null;
  return port;
}

const port = toPort(process.env.PORT) ?? toPort(config.port) ?? 3000;
const host = process.env.HOST || config.host || "0.0.0.0";

function resolveDevMode() {
  if (typeof config.dev === "boolean") return config.dev;
  if (process.env.NODE_ENV === "development") return true;
  if (process.env.NODE_ENV === "production") return false;
  // No explicit env: a built .next directory means we can serve production.
  const hasBuild = fs.existsSync(path.join(__dirname, ".next", "BUILD_ID"));
  return !hasBuild;
}

const dev = resolveDevMode();

function lanAddresses() {
  const out = [];
  for (const ifaces of Object.values(os.networkInterfaces())) {
    for (const iface of ifaces || []) {
      if (iface.family === "IPv4" && !iface.internal) out.push(iface.address);
    }
  }
  return out;
}

async function main() {
  const app = next({ dev, dir: __dirname, hostname: host, port });
  const handle = app.getRequestHandler();

  await app.prepare();

  const server = http.createServer((req, res) => {
    handle(req, res).catch((err) => {
      console.error("[server] request failed:", err);
      if (!res.headersSent) {
        res.statusCode = 500;
        res.end("Internal Server Error");
      } else {
        res.destroy();
      }
    });
  });

  // Next streams responses; keep sockets alive long enough for slow clients.
  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 70_000;

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.error(`[server] port ${port} is already in use. Pick another in config.js.`);
    } else if (err.code === "EACCES") {
      console.error(`[server] no permission to bind port ${port}.`);
    } else {
      console.error("[server] listen error:", err);
    }
    process.exit(1);
  });

  server.listen(port, host, () => {
    const mode = dev ? "development" : "production";
    console.log(`[server] ${mode} mode`);
    console.log(`[server] local:   http://localhost:${port}`);
    for (const ip of lanAddresses()) {
      console.log(`[server] network: http://${ip}:${port}`);
    }
  });

  let closing = false;
  const shutdown = (signal) => {
    if (closing) return;
    closing = true;
    console.log(`\n[server] ${signal} received, shutting down...`);
    server.close(async () => {
      try {
        await app.close();
      } catch (err) {
        console.error("[server] close error:", err);
      }
      process.exit(0);
    });
    // Don't let idle keep-alive sockets block shutdown.
    if (typeof server.closeIdleConnections === "function") {
      server.closeIdleConnections();
    }
    setTimeout(() => process.exit(0), 10_000).unref();
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

main().catch((err) => {
  console.error("[server] failed to start:", err);
  process.exit(1);
});
