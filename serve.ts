// serve.ts — tiny static file server for local testing of app/ only.
// Usage: node serve.ts [port]   (default port 4173)
// Serves app/index.html at / and every other file under app/ by path.
// Standard library only; not part of the entry's runtime.

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const port = Number(process.argv[2] ?? 4173);
const appDir = new URL("./app/", import.meta.url).pathname;

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};

const server = createServer(async (req, res) => {
  try {
    const urlPath = decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname);
    const rel = normalize(urlPath === "/" ? "index.html" : urlPath.replace(/^\//, ""));
    if (rel.startsWith("..")) {
      res.writeHead(400);
      res.end("bad path");
      return;
    }
    const bytes = await readFile(join(appDir, rel));
    res.writeHead(200, {
      "content-type": TYPES[extname(rel)] ?? "application/octet-stream",
      "cache-control": "no-store", // local testing: always serve fresh files
    });
    res.end(bytes);
  } catch {
    res.writeHead(404);
    res.end("not found");
  }
});

server.listen(port, () => {
  console.log("serving app/ at http://127.0.0.1:" + port + "/");
});
