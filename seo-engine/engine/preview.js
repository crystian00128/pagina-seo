#!/usr/bin/env node
// Servidor local simples para visualizar o site gerado em dist/.
// Uso: npm run preview  -> abre http://localhost:5000
const http = require("http");
const fs = require("fs");
const path = require("path");

const DIST = path.resolve(__dirname, "..", "dist");
const PORT = process.env.PORT || 5000;
const TIPOS = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".xml": "application/xml", ".txt": "text/plain", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml" };

http
  .createServer((req, res) => {
    let p = decodeURIComponent(req.url.split("?")[0]);
    if (p === "/") p = "/index.html";
    let file = path.join(DIST, p);
    if (!fs.existsSync(file) && fs.existsSync(file + ".html")) file += ".html";
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404, { "content-type": "text/html" });
      return res.end("<h1>404</h1><p>Rode <code>npm run build</code> primeiro.</p>");
    }
    res.writeHead(200, { "content-type": TIPOS[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  })
  .listen(PORT, () => console.log(`Preview em http://localhost:${PORT}  (Ctrl+C para parar)`));
