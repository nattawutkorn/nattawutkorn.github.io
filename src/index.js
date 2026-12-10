import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const publicDir = path.join(root, "public");
const assetDir = path.join(root, "asset");

const PORT = Number(process.env.PORT) || 3000;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

const SETS = {
  soft: "deep_sex_questions_soft.json",
  medium: "deep_sex_questions_medium.json",
  hard: "deep_sex_questions_hard.json",
  normal: "deeptalk_couples_questions.json",
};

function safeJoin(base, reqPath) {
  const cleaned = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, "");
  const full = path.join(base, cleaned);
  if (!full.startsWith(base)) return null;
  return full;
}

function send(res, status, body, type = "text/plain; charset=utf-8") {
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(body);
  res.writeHead(status, {
    "Content-Type": type,
    "Content-Length": buf.length,
    "Cache-Control": status === 200 ? "no-cache" : "no-store",
  });
  res.end(buf);
}

function loadSet(key) {
  const file = SETS[key];
  if (!file) return null;
  const full = path.join(assetDir, file);
  if (!fs.existsSync(full)) return null;
  return JSON.parse(fs.readFileSync(full, "utf8"));
}

function listSets() {
  return Object.keys(SETS).map((key) => {
    try {
      const data = loadSet(key);
      return {
        id: key,
        name_th: data?.meta?.name_th ?? key,
        description: data?.meta?.description ?? "",
        total_cards: data?.meta?.total_cards ?? 0,
        categories: data?.meta?.categories ?? Object.keys(data?.categories ?? {}),
      };
    } catch {
      return { id: key, name_th: key, description: "", total_cards: 0, categories: [] };
    }
  });
}

function serveFile(full, res) {
  if (!full || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    send(res, 404, "Not found");
    return;
  }
  const ext = path.extname(full).toLowerCase();
  const type = MIME[ext] || "application/octet-stream";
  send(res, 200, fs.readFileSync(full), type);
}

function serveStatic(reqPath, res) {
  const rel = reqPath === "/" ? "/index.html" : reqPath;
  serveFile(safeJoin(publicDir, rel), res);
}

function serveAsset(reqPath, res) {
  const rel = reqPath.replace(/^\/asset\/?/, "");
  if (!rel || rel.includes("\0")) {
    send(res, 404, "Not found");
    return;
  }
  serveFile(safeJoin(assetDir, rel), res);
}

const server = http.createServer((req, res) => {
  try {
    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const pathname = decodeURIComponent(url.pathname);

    if (req.method === "GET" && pathname === "/api/sets") {
      send(res, 200, JSON.stringify({ sets: listSets() }), MIME[".json"]);
      return;
    }

    if (req.method === "GET" && pathname.startsWith("/api/deck/")) {
      const key = pathname.slice("/api/deck/".length).toLowerCase();
      const data = loadSet(key);
      if (!data) {
        send(res, 404, JSON.stringify({ error: "Unknown set" }), MIME[".json"]);
        return;
      }
      send(res, 200, JSON.stringify(data), MIME[".json"]);
      return;
    }

    if (req.method === "GET" && (pathname === "/asset" || pathname.startsWith("/asset/"))) {
      serveAsset(pathname, res);
      return;
    }

    if (req.method === "GET") {
      serveStatic(pathname, res);
      return;
    }

    send(res, 405, "Method not allowed");
  } catch (err) {
    console.error(err);
    send(res, 500, "Server error");
  }
});

server.listen(PORT, () => {
  console.log(`Truth or Deep — http://localhost:${PORT}`);
});
