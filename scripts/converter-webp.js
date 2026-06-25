#!/usr/bin/env node
// Converte imagens (jpg/jpeg/png) para WebP e remove os originais.
// Uso pontual de otimizacao; os .webp gerados sao commitados no repo.
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const ASSETS = path.join(__dirname, "..", "public", "assets");

function listarImagens(dir) {
  let out = [];
  for (const nome of fs.readdirSync(dir)) {
    const full = path.join(dir, nome);
    const st = fs.statSync(full);
    if (st.isDirectory()) {
      out = out.concat(listarImagens(full));
    } else if (/\.(jpe?g|png)$/i.test(nome)) {
      out.push(full);
    }
  }
  return out;
}

(async () => {
  const arquivos = listarImagens(ASSETS);
  let antes = 0;
  let depois = 0;
  for (const src of arquivos) {
    const ext = path.extname(src);
    const destino = src.slice(0, -ext.length) + ".webp";
    const ehPng = /\.png$/i.test(src);
    const tamanhoAntes = fs.statSync(src).size;
    antes += tamanhoAntes;

    let img = sharp(src);
    const meta = await img.metadata();
    // Limita a largura maxima (fotos enormes nao precisam passar de 1600px).
    if (meta.width && meta.width > 1600) {
      img = img.resize({ width: 1600 });
    }
    // PNG (logos) -> webp com transparencia e qualidade alta; fotos -> qualidade 80.
    await img
      .webp(ehPng ? { quality: 90, alphaQuality: 100 } : { quality: 80 })
      .toFile(destino);

    const tamanhoDepois = fs.statSync(destino).size;
    depois += tamanhoDepois;
    fs.unlinkSync(src);
    const kb = (n) => (n / 1024).toFixed(0) + "KB";
    console.log(
      `${path.basename(src)} (${kb(tamanhoAntes)}) -> ${path.basename(destino)} (${kb(tamanhoDepois)})`
    );
  }
  const mb = (n) => (n / 1024 / 1024).toFixed(2) + "MB";
  console.log(`\nTotal: ${mb(antes)} -> ${mb(depois)}  (economia de ${(100 - (depois / antes) * 100).toFixed(0)}%)`);
})();
