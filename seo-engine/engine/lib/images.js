// Copia assets (imagens, css do tema) para dist/. Opcionalmente converte para WebP se 'sharp' estiver instalado.
const fs = require("fs");
const path = require("path");

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return 0;
  fs.mkdirSync(dest, { recursive: true });
  let n = 0;
  for (const item of fs.readdirSync(src)) {
    const s = path.join(src, item);
    const d = path.join(dest, item);
    if (fs.statSync(s).isDirectory()) n += copyDir(s, d);
    else { fs.copyFileSync(s, d); n++; }
  }
  return n;
}

// Converte jpg/png para webp (se sharp existir). Retorna nº convertidos.
async function converterWebp(dir) {
  let sharp;
  try { sharp = require("sharp"); } catch (e) { return 0; }
  let n = 0;
  const walk = (d) => {
    for (const item of fs.readdirSync(d)) {
      const full = path.join(d, item);
      if (fs.statSync(full).isDirectory()) walk(full);
      else if (/\.(jpe?g|png)$/i.test(item)) walk._list.push(full);
    }
  };
  walk._list = [];
  walk(dir);
  for (const src of walk._list) {
    const dest = src.replace(/\.(jpe?g|png)$/i, ".webp");
    try {
      await sharp(src).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 80 }).toFile(dest);
      fs.unlinkSync(src);
      n++;
    } catch (e) {}
  }
  return n;
}

module.exports = { copyDir, converterWebp };
