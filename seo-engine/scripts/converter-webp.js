#!/usr/bin/env node
// Converte as imagens de public/assets (jpg/png) para WebP (mais leves).
// Requer: npm install sharp   (rode antes, uma vez)
// Uso: npm run webp
const fs = require("fs");
const path = require("path");

let sharp;
try { sharp = require("sharp"); } catch (e) {
  console.error("Instale o sharp primeiro:  npm install sharp");
  process.exit(1);
}

const DIR = path.resolve(__dirname, "..", "public", "assets");

function listar(dir) {
  let out = [];
  if (!fs.existsSync(dir)) return out;
  for (const item of fs.readdirSync(dir)) {
    const full = path.join(dir, item);
    if (fs.statSync(full).isDirectory()) out = out.concat(listar(full));
    else if (/\.(jpe?g|png)$/i.test(item)) out.push(full);
  }
  return out;
}

(async () => {
  const arquivos = listar(DIR);
  if (!arquivos.length) { console.log("Nenhuma imagem jpg/png em public/assets."); return; }
  let antes = 0, depois = 0;
  for (const src of arquivos) {
    const ehPng = /\.png$/i.test(src);
    const dest = src.replace(/\.(jpe?g|png)$/i, ".webp");
    const a = fs.statSync(src).size; antes += a;
    await sharp(src).resize({ width: 1600, withoutEnlargement: true }).webp(ehPng ? { quality: 90 } : { quality: 80 }).toFile(dest);
    const d = fs.statSync(dest).size; depois += d;
    fs.unlinkSync(src);
    console.log(`${path.basename(src)} -> ${path.basename(dest)}  (${(a/1024).toFixed(0)}KB -> ${(d/1024).toFixed(0)}KB)`);
  }
  console.log(`\nTotal: ${(antes/1048576).toFixed(2)}MB -> ${(depois/1048576).toFixed(2)}MB`);
})();
