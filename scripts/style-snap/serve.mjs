/* Serves the static export and the style snapshot page, and saves snapshots.
   Usage: node scripts/style-snap/serve.mjs <outDir> <port> <snapDir>
   Open http://localhost:<port>/__snap?run=<name> to capture every route in
   routes.json at every size into <snapDir>/<name>/. Node built-ins only. */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [outDir = "out", port = "4320", snapDir = ".superpowers/snaps"] = process.argv.slice(2);
const here = path.dirname(fileURLToPath(import.meta.url));
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp",
  ".avif": "image/avif", ".woff2": "font/woff2", ".ico": "image/x-icon", ".txt": "text/plain", ".xml": "application/xml",
  ".webmanifest": "application/manifest+json",
};

/** @param {http.ServerResponse} res @param {string} file @param {number} [status] */
function send(res, file, status = 200) {
  res.writeHead(status, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream", "cache-control": "no-store" });
  fs.createReadStream(file).pipe(res);
}

/** @param {string} p */
const isFile = (p) => fs.existsSync(p) && fs.statSync(p).isFile();

http
  .createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://x");
    if (url.pathname === "/__snap/routes.json") return send(res, path.join(here, "routes.json"));
    if (url.pathname === "/__snap") return send(res, path.join(here, "snap.html"));
    if (url.pathname === "/__snap/save" && req.method === "POST") {
      const run = (url.searchParams.get("run") ?? "").replace(/[^\w-]/g, "");
      const name = (url.searchParams.get("file") ?? "").replace(/[^\w@.-]/g, "_");
      if (!run || !name) return res.writeHead(400).end();
      const chunks = [];
      req.on("data", (c) => chunks.push(c));
      req.on("end", () => {
        fs.mkdirSync(path.join(snapDir, run), { recursive: true });
        fs.writeFileSync(path.join(snapDir, run, `${name}.json`), Buffer.concat(chunks));
        res.writeHead(204).end();
      });
      return;
    }
    const rel = decodeURIComponent(url.pathname).replace(/^\/+/, "").replace(/\.\.+/g, "");
    const base = path.join(outDir, rel);
    for (const f of [base, `${base}.html`, path.join(base, "index.html")]) if (isFile(f)) return send(res, f);
    send(res, path.join(outDir, "404.html"), 404);
  })
  .listen(Number(port), () => console.log(`style-snap on http://localhost:${port}/__snap`));
