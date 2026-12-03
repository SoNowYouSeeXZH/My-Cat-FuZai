import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";

const root = resolve("out");
const argument = (name, fallback) => {
  const index = process.argv.indexOf(name);
  return index === -1 ? fallback : process.argv[index + 1];
};
const port = Number(argument("--port", "3000"));
const basePath = argument("--base-path", "").replace(/\/$/, "");
const mimeTypes = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json", ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp",
  ".ico": "image/x-icon", ".woff2": "font/woff2", ".glb": "model/gltf-binary", ".wasm": "application/wasm",
};

await stat(root);
createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405); response.end(); return;
  }
  try {
    let pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    if (basePath) {
      if (pathname !== basePath && !pathname.startsWith(`${basePath}/`)) {
        response.writeHead(404); response.end("Not found"); return;
      }
      pathname = pathname.slice(basePath.length) || "/";
    }
    let file = resolve(root, `.${pathname}`);
    if (file !== root && !file.startsWith(`${root}${sep}`)) {
      response.writeHead(403); response.end(); return;
    }
    if ((await stat(file)).isDirectory()) file = resolve(file, "index.html");
    const body = await readFile(file);
    response.writeHead(200, { "Content-Type": mimeTypes[extname(file)] ?? "application/octet-stream", "Cache-Control": "no-cache" });
    response.end(request.method === "HEAD" ? undefined : body);
  } catch {
    response.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    const fallback = await readFile(resolve(root, "404.html")).catch(() => "Not found");
    response.end(request.method === "HEAD" ? undefined : fallback);
  }
}).listen(port, "127.0.0.1", () => {
  console.log(`Static diary preview: http://localhost:${port}${basePath}/`);
});
