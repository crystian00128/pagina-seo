#!/usr/bin/env node
// ============================================================
// GERADOR DE SITE SEO PROGRAMÁTICO — QUORUM ENGENHARIA
// Cruza serviços x localidades e gera HTML estático otimizado.
//
// Uso:
//   node generator/gerar.js            -> gera TUDO
//   node generator/gerar.js --piloto   -> gera só um piloto (2 serviços x 5 locais)
// ============================================================

const fs = require("fs");
const path = require("path");
const { gerarConteudoPagina } = require("./lib/conteudo");
const { carregarConfigIA, iaDisponivel, gerarConteudoPaginaIA } = require("./lib/conteudo-ia");
const { renderPaginaServico } = require("./lib/template");
const { renderHome, renderMapaSite } = require("./lib/home");
const gerarCss = require("./lib/css");
const { Rng } = require("./lib/random");

const ROOT = path.resolve(__dirname, "..");
const DIST = path.join(ROOT, "dist");

// --------- carregar dados ----------
const negocio = JSON.parse(fs.readFileSync(path.join(ROOT, "config/negocio.json"), "utf8"));
let servicos = JSON.parse(fs.readFileSync(path.join(ROOT, "data/servicos.json"), "utf8"));
let localidades = JSON.parse(fs.readFileSync(path.join(ROOT, "data/localidades.json"), "utf8"));

// --------- modo piloto / IA ----------
const PILOTO = process.argv.includes("--piloto");
const USAR_IA = process.argv.includes("--ia");
// IA_LIMITE: nº máximo de páginas que usam IA (resto = determinístico). 0 = sem limite.
const IA_LIMITE = USAR_IA ? parseInt(process.env.IA_LIMITE || "0", 10) || 0 : 0;
if (PILOTO) {
  servicos = servicos.slice(0, 2);
  localidades = localidades.slice(0, 5);
}

// slug de uma página = servico-local  (ex: estruturas-metalicas-setor-bueno-goiania)
function slugDe(servico, local) {
  return `${servico.slug}-${local.slug}`;
}
// usado no footer para montar links servico+localPrincipal
negocio._localPrincipalSlug = (localidades[0] || {}).slug || "";

// --------- preparar pasta dist ----------
function limparDist() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(path.join(DIST, "assets"), { recursive: true });
}

// copia recursivamente public/ (logo, fotos) para dist/
function copiarPublic() {
  const PUBLIC = path.join(ROOT, "public");
  if (!fs.existsSync(PUBLIC)) return 0;
  let n = 0;
  const walk = (src, dest) => {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
      const s = path.join(src, entry.name);
      const d = path.join(dest, entry.name);
      if (entry.isDirectory()) walk(s, d);
      else { fs.copyFileSync(s, d); n++; }
    }
  };
  walk(PUBLIC, DIST);
  return n;
}

// --------- interlinking ----------
// Para cada página: 3 do mesmo serviço em outros locais + 3 de outros serviços no mesmo local
function relacionadosDe(servico, local, rng) {
  const outrosLocais = localidades.filter((l) => l.slug !== local.slug);
  const outrosServ = servicos.filter((s) => s.slug !== servico.slug);

  const porLocal = rng.sample(outrosLocais, 3).map((l) => ({
    href: `${slugDe(servico, l)}.html`,
    texto: `${servico.nome} em ${l.nome}`,
  }));
  const porServico = rng.sample(outrosServ, 3).map((s) => ({
    href: `${slugDe(s, local)}.html`,
    texto: `${s.nome} em ${local.nome}`,
  }));
  return [...porLocal, ...porServico];
}

// --------- geração ----------
async function gerar() {
  console.log(`\n=== Gerador SEO — ${negocio.nome} ===`);
  console.log(PILOTO ? ">> MODO PILOTO" : ">> MODO COMPLETO");

  // configura IA (opcional)
  const cfgIA = USAR_IA ? carregarConfigIA() : {};
  if (USAR_IA) {
    if (iaDisponivel(cfgIA)) {
      if (cfgIA.provider === "kiro-cli") {
        console.log(`>> IA ATIVA — provedor: kiro-cli (Kiro CLI headless) | binário: ${cfgIA.kiroBin}`);
      } else {
        console.log(`>> IA ATIVA — provedor: anthropic-http | modelo: ${cfgIA.model} | endpoint: ${cfgIA.baseUrl}`);
      }
      console.log(IA_LIMITE ? `>> LIMITE de IA: ${IA_LIMITE} páginas (resto = determinístico) — modo teste/econômico` : ">> Sem limite de IA (todas as páginas).");
    } else {
      console.log(">> IA solicitada (--ia) mas SEM configuração válida. Usando fallback determinístico.");
    }
  }
  const fontes = { ia: 0, cache: 0, fallback: 0, "erro-fallback": 0 };
  let iaAttempts = 0;

  limparDist();

  // copia assets estáticos (logo + fotos) de public/ para dist/
  const nAssets = copiarPublic();

  // CSS
  fs.writeFileSync(path.join(DIST, "assets/style.css"), gerarCss(negocio.cor));

  const urlsSitemap = [];
  let count = 0;

  for (const servico of servicos) {
    // injeta lista de todos os serviços (usado no footer)
    servico._todosServicos = servicos;

    for (const local of localidades) {
      const slug = slugDe(servico, local);
      const url = `${negocio.url}/${slug}.html`;
      const rng = new Rng(`rel::${slug}`);

      let conteudo;
      const dentroDoLimite = !IA_LIMITE || iaAttempts < IA_LIMITE;
      if (USAR_IA && dentroDoLimite) {
        iaAttempts++;
        const r = await gerarConteudoPaginaIA(servico, local, negocio, cfgIA);
        conteudo = r.conteudo;
        fontes[r.fonte] = (fontes[r.fonte] || 0) + 1;
      } else {
        conteudo = gerarConteudoPagina(servico, local, negocio);
      }
      const relacionados = relacionadosDe(servico, local, rng);

      const html = renderPaginaServico({ negocio, servico, local, conteudo, url, relacionados });
      fs.writeFileSync(path.join(DIST, `${slug}.html`), html);

      urlsSitemap.push({ loc: url, priority: "0.9" });
      count++;
    }
  }

  // HOME
  fs.writeFileSync(path.join(DIST, "index.html"), renderHome({ negocio, servicos, localidades, slugDe }));
  urlsSitemap.unshift({ loc: `${negocio.url}/`, priority: "1.0" });

  // MAPA DO SITE
  fs.writeFileSync(path.join(DIST, "mapa-do-site.html"), renderMapaSite({ negocio, servicos, localidades, slugDe }));
  urlsSitemap.push({ loc: `${negocio.url}/mapa-do-site.html`, priority: "0.5" });

  // SITEMAP.XML
  const hoje = new Date().toISOString().slice(0, 10);
  const sitemap =
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urlsSitemap
      .map(
        (u) =>
          `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${hoje}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
      )
      .join("\n") +
    `\n</urlset>\n`;
  fs.writeFileSync(path.join(DIST, "sitemap.xml"), sitemap);

  // ROBOTS.TXT
  fs.writeFileSync(
    path.join(DIST, "robots.txt"),
    `User-agent: *\nAllow: /\n\nSitemap: ${negocio.url}/sitemap.xml\n`
  );

  // RESUMO
  console.log(`\n[OK] Assets copiados de public/: ${nAssets}`);
  console.log(`[OK] Páginas de serviço geradas: ${count}`);
  if (USAR_IA) {
    console.log(`[OK] Fontes do conteúdo -> IA: ${fontes.ia} | cache: ${fontes.cache} | fallback: ${fontes.fallback + fontes["erro-fallback"]}`);
  }
  console.log(`[OK] + home + mapa-do-site + sitemap.xml + robots.txt`);
  console.log(`[OK] Total de URLs no sitemap: ${urlsSitemap.length}`);
  console.log(`[OK] Saída: ${path.relative(process.cwd(), DIST)}/\n`);
}

gerar().catch((e) => {
  console.error("[ERRO] Falha na geração:", e);
  process.exit(1);
});
