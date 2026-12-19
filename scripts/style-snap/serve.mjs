/* Serves the static export and the style snapshot page, and saves snapshots.
   Usage: node scripts/style-snap/serve.mjs <outDir> <port> <snapDir>
   Open http://127.0.0.1:<port>/__snap?run=<name> to capture every route in
   routes.json at every size into <snapDir>/<name>/. Node built-ins only. */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
export const MAX_SNAP_BYTES = 10 * 1024 * 1024; // 10 MB per snapshot payload

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp",
  ".avif": "image/avif", ".woff2": "font/woff2", ".ico": "image/x-icon", ".txt": "text/plain", ".xml": "application/xml",
  ".webmanifest": "application/manifest+json",
};

/** Resolve `rel` inside `rootDir`; returns null if it escapes `rootDir`. */
export function resolveWithin(rootDir, rel) {
  const root = path.resolve(rootDir);
  const cleaned = rel.replace(/\\/g, "/").replace(/^\/+/, "");
  const target = path.resolve(root, cleaned);
  if (target !== root && !target.startsWith(root + path.sep)) return null;
  return target;
}

/** True when Host/Origin refer strictly to this local loopback server. */
export function isLocalOrigin(origin, port) {
  if (!origin) return true;
  return origin === `http://localhost:${port}` || origin === `http://127.0.0.1:${port}`;
}

export function isLocalHost(host, port) {
  if (!host) return false;
  return host === `localhost:${port}` || host === `127.0.0.1:${port}`;
}

/** Sanitize a snapshot run or filename segment; rejects empty or dot-only names. */
export function safeSnapName(raw, allowAt = false) {
  const cleaned = (raw ?? "").replace(allowAt ? /[^\w@-]/g : /[^\w-]/g, "");
  return cleaned && cleaned !== "." && cleaned !== ".." ? cleaned : "";
}

/** @param {http.ServerResponse} res @param {string} file @param {number} [status] */
function send(res, file, status = 200) {
  if (!isFile(file)) {
    res.writeHead(status, { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" });
    res.end(status === 404 ? "Not Found" : "Error");
    return;
  }
  const stream = fs.createReadStream(file);
  stream.on("error", () => {
    if (!res.headersSent) res.writeHead(500).end();
    else res.destroy();
  });
  res.writeHead(status, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream", "cache-control": "no-store" });
  stream.pipe(res);
}

/** @param {string} p */
const isFile = (p) => fs.existsSync(p) && fs.statSync(p).isFile();

export function createSnapServer(outDir = "out", port = 4320, snapDir = ".superpowers/snaps") {
  const outRoot = path.resolve(outDir);
  const snapRoot = path.resolve(snapDir);
  return http.createServer((req, res) => {
    if (!isLocalHost(req.headers.host, port)) return res.writeHead(403).end("Forbidden host");
    const url = new URL(req.url ?? "/", `http://127.0.0.1:${port}`);
    if (url.pathname === "/__snap/routes.json") return send(res, path.join(here, "routes.json"));
    if (url.pathname === "/__snap") return send(res, path.join(here, "snap.html"));
    if (url.pathname === "/__snap/save" && req.method === "POST") {
      if (!isLocalOrigin(req.headers.origin, port)) return res.writeHead(403).end("Forbidden origin");
      const run = safeSnapName(url.searchParams.get("run"), false);
      const name = safeSnapName(url.searchParams.get("file"), true);
      if (!run || !name) return res.writeHead(400).end();
      const targetDir = resolveWithin(snapRoot, run);
      const targetFile = targetDir ? resolveWithin(targetDir, `${name}.json`) : null;
      if (!targetDir || !targetFile) return res.writeHead(400).end();
      const chunks = [];
      let total = 0;
      let tooLarge = false;
      req.on("data", (c) => {
        total += c.length;
        if (total > MAX_SNAP_BYTES) {
          tooLarge = true;
          res.writeHead(413).end("Payload too large");
          req.destroy();
          return;
        }
        chunks.push(c);
      });
      req.on("end", () => {
        if (tooLarge) return;
        fs.mkdirSync(targetDir, { recursive: true });
        fs.writeFileSync(targetFile, Buffer.concat(chunks));
        res.writeHead(204).end();
      });
      return;
    }
    let decoded;
    try {
      decoded = decodeURIComponent(url.pathname);
    } catch {
      return res.writeHead(400).end("Bad Request");
    }
    const base = resolveWithin(outRoot, decoded);
    if (!base) return res.writeHead(403).end("Forbidden");
    for (const f of [base, `${base}.html`, path.join(base, "index.html")]) {
      if (resolveWithin(outRoot, path.relative(outRoot, f)) && isFile(f)) return send(res, f);
    }
    send(res, path.join(outRoot, "404.html"), 404);
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [outDir = "out", portArg = "4320", snapDir = ".superpowers/snaps"] = process.argv.slice(2);
  const port = Number(portArg);
  createSnapServer(outDir, port, snapDir).listen(port, "127.0.0.1", () =>
    console.log(`style-snap on http://127.0.0.1:${port}/__snap`),
  );
}
