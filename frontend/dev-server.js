// Tiny local server: serves this folder and forwards /api to the backend.
// No dependencies, so `npm install` always succeeds.
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 8080;
const BACKEND = new URL(process.env.BACKEND_URL || "http://localhost:5000");
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
};

http
  .createServer((req, res) => {
    if (req.url.startsWith("/api/")) {
      const proxy = http.request(
        {
          hostname: BACKEND.hostname,
          port: BACKEND.port,
          path: req.url,
          method: req.method,
          headers: req.headers,
        },
        (upstream) => {
          res.writeHead(upstream.statusCode, upstream.headers);
          upstream.pipe(res);
        }
      );
      proxy.on("error", () => {
        res.writeHead(502, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Backend is not reachable." }));
      });
      return req.pipe(proxy);
    }

    const name = req.url === "/" ? "index.html" : path.basename(req.url.split("?")[0]);
    const file = path.join(__dirname, name);
    if (!TYPES[path.extname(file)] || !fs.existsSync(file)) {
      res.writeHead(404);
      return res.end("Not found");
    }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] });
    fs.createReadStream(file).pipe(res);
  })
  .listen(PORT, () => console.log(`Frontend on http://localhost:${PORT}`));
