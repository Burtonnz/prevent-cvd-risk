"use strict";

const crypto = require("crypto");
const fs = require("fs");
const http = require("http");
const path = require("path");
const { calculatePreventRisk } = require("./src/prevent");

const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = path.join(__dirname, "public");
const DATA_DIR = path.join(__dirname, "data");
const STATS_FILE = path.join(DATA_DIR, "stats.json");
const COOKIE_NAME = "preventVisitor";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml; charset=utf-8",
  ".ico": "image/x-icon"
};

let stats = loadStats();

function loadStats() {
  try {
    const parsed = JSON.parse(fs.readFileSync(STATS_FILE, "utf8"));
    return {
      pageViews: Number(parsed.pageViews || 0),
      uniqueVisitors: Number(parsed.uniqueVisitors || 0),
      calculations: Number(parsed.calculations || 0),
      startedAt: parsed.startedAt || new Date().toISOString(),
      updatedAt: parsed.updatedAt || new Date().toISOString()
    };
  } catch {
    return {
      pageViews: 0,
      uniqueVisitors: 0,
      calculations: 0,
      startedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }
}

function persistStats() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  stats.updatedAt = new Date().toISOString();
  const tempFile = `${STATS_FILE}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(stats, null, 2));
  fs.renameSync(tempFile, STATS_FILE);
}

function sendJson(response, statusCode, payload, headers = {}) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...headers
  });
  response.end(JSON.stringify(payload));
}

function parseCookies(request) {
  const header = request.headers.cookie || "";
  return Object.fromEntries(
    header
      .split(";")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const index = part.indexOf("=");
        if (index === -1) {
          return [part, ""];
        }
        return [part.slice(0, index), decodeURIComponent(part.slice(index + 1))];
      })
  );
}

function registerVisit(request) {
  const cookies = parseCookies(request);
  const visitorId = cookies[COOKIE_NAME];
  const headers = {};

  stats.pageViews += 1;

  if (!visitorId) {
    const newVisitorId = crypto.randomUUID();
    stats.uniqueVisitors += 1;
    headers["Set-Cookie"] = `${COOKIE_NAME}=${encodeURIComponent(
      newVisitorId
    )}; Max-Age=31536000; Path=/; HttpOnly; SameSite=Lax`;
  }

  persistStats();
  return headers;
}

function readJsonBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > 100_000) {
        reject(new Error("请求体过大。"));
        request.destroy();
      }
    });
    request.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("JSON 格式无效。"));
      }
    });
    request.on("error", reject);
  });
}

function serveStatic(request, response, pathname) {
  const targetPath = pathname === "/" ? "/index.html" : pathname;
  const filePath = path.normalize(path.join(PUBLIC_DIR, targetPath));

  if (!filePath.startsWith(PUBLIC_DIR)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Not found");
      return;
    }

    const visitHeaders = targetPath === "/index.html" ? registerVisit(request) : {};
    response.writeHead(200, {
      "Content-Type": MIME_TYPES[path.extname(filePath)] || "application/octet-stream",
      "Cache-Control": targetPath === "/index.html" ? "no-store" : "public, max-age=3600",
      ...visitHeaders
    });
    response.end(content);
  });
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);

  if (request.method === "GET" && url.pathname === "/api/stats") {
    sendJson(response, 200, { stats });
    return;
  }

  if (request.method === "GET" && url.pathname === "/health") {
    sendJson(response, 200, { ok: true });
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/calculate") {
    try {
      const input = await readJsonBody(request);
      const result = calculatePreventRisk(input);

      if (result.ok) {
        stats.calculations += 1;
        persistStats();
      }

      sendJson(response, result.ok ? 200 : 422, { ...result, stats });
    } catch (error) {
      sendJson(response, 400, { ok: false, errors: [error.message] });
    }
    return;
  }

  if (request.method === "GET") {
    serveStatic(request, response, decodeURIComponent(url.pathname));
    return;
  }

  response.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
  response.end("Method not allowed");
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`PREVENT risk app is running at http://localhost:${PORT}`);
});
