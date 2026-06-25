#!/usr/bin/env node
// ============================================================
// MOTOR SEO PROGRAMATICO — orquestrador principal
// Le config + data + tema, gera dist/ com N paginas (servico x local),
// SEO completo, interlinking, sitemap e robots. IA opcional.
//
// Uso:
//   node engine/build.js              -> conteudo automatico (sem custo)
//   node engine/build.js --ai         -> liga a IA (se config.ai.enabled)
//   IA_LIMIT=10 node engine/build.js --ai   -> so 10 paginas com IA (teste)
// ============================================================
const fs = require("fs");
const path = require("path");
const { esc } = require("./lib/util");
const { render } = require("./lib/template");
const seo = require("./lib/seo");
const { urlDe, blocosInterlink, blocosRodape } = require("./lib/interlink");
const { gerarConteudo } = require("./lib/content");
const { gerarConteudoIA } = require("./lib/content-ai");
const { copyDir, converterWebp } = require("./lib/images");

const ROOT = path.resolve(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const CACHE = path.join(ROOT, "data", "cache");

const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "config/site.json"), "utf8"));
const servicos = JSON.parse(fs.readFileSync(path.join(ROOT, "data/services.json"), "utf8"));
const localidades = JSON.parse(fs.readFileSync(path.join(ROOT, "data/locations.json"), "utf8"));

// atalho usado pelo SEO
cfg.site.images_hero = (cfg.images && cfg.images.hero) || "";

const USAR_IA = process.argv.includes("--ai") && cfg.ai && cfg.ai.enabled;
const IA_LIMIT = parseInt(process.env.IA_LIMIT || cfg.ai.limit || "0", 10);

const TEMA_DIR = path.join(ROOT, "themes", cfg.site.theme || "default");
function lerTema(arq) {
  return fs.readFileSync(path.join(TEMA_DIR, arq), "utf8");
}

function wpp(contexto) {
  const msg = encodeURIComponent(cfg.contact.whatsappMessage + (contexto ? ` (${contexto})` : ""));
  return `https://wa.me/${cfg.contact.whatsapp}?text=${msg}`;
}

// dados de marca/contato comuns a todas as paginas (lacunas do tema)
function dadosBase() {
  const c = cfg.brand.colors;
  return {
    SITE_NAME: esc(cfg.site.name),
    SHORT_NAME: esc(cfg.site.shortName || cfg.site.name),
    DOMAIN: cfg.site.domain,
    LANG: cfg.site.lang || "pt-BR",
    LOGO: cfg.site.logo,
    LOGO_MARK: cfg.site.logoMark,
    TAGLINE: esc(cfg.site.tagline),
    TAGLINE_ALT: esc(cfg.site.taglineAlt || ""),
    DESCRIPTION: esc(cfg.site.description),
    COLOR_PRIMARY: c.primary, COLOR_ACCENT: c.accent, COLOR_DARK: c.dark,
    COLOR_LIGHT: c.light, COLOR_TEXT: c.text, COLOR_MUTED: c.muted, COLOR_BORDER: c.border,
    FONT_HEADING: cfg.brand.fontHeading, FONT_BODY: cfg.brand.fontBody,
    WHATSAPP_DISPLAY: esc(cfg.contact.whatsappDisplay),
    PHONE: cfg.contact.phone, PHONE_DISPLAY: esc(cfg.contact.phoneDisplay),
    EMAIL: esc(cfg.contact.email),
    INSTAGRAM: esc(cfg.contact.instagram), INSTAGRAM_URL: cfg.contact.instagramUrl,
    CTA_PRIMARY: esc(cfg.cta.primary), CTA_SHORT: esc(cfg.cta.short), CTA_CALL: esc(cfg.cta.call),
    HERO_IMAGE: (cfg.images && cfg.images.hero) || "", CTA_IMAGE: (cfg.images && cfg.images.cta) || "",
    REGION: esc(cfg.area.region),
    YEAR: new Date().getFullYear(),
    HAS_PHONE: !!cfg.contact.phone,
    HAS_ADDRESS: !!(cfg.address && cfg.address.showAddress),
    ADDRESS: cfg.address ? esc(cfg.address.street + " - " + cfg.address.city + "/" + cfg.address.region) : "",
    HAS_HOURS: !!(cfg.hours && cfg.hours.enabled),
    HOURS_TEXT: cfg.hours ? esc(cfg.hours.humanText || "") : "",
    HAS_MAPS: !!(cfg.address && cfg.address.mapsEmbedUrl),
    MAPS_EMBED: cfg.address ? cfg.address.mapsEmbedUrl : "",
    HAS_RATING: !!(cfg.rating && cfg.rating.enabled && cfg.rating.count > 0),
    RATING_VALUE: cfg.rating ? cfg.rating.value : "",
    RATING_COUNT: cfg.rating ? cfg.rating.count : "",
    NAV: servicos.map((s) => `<li><a href="${urlDe(cfg, s, localidades[0])}">${esc(s.name)}</a></li>`).join(""),
  };
}

function liLista(arr) {
  return arr.map((x) => `<li>${esc(x)}</li>`).join("");
}

async function main() {
  console.log(`\n=== Motor SEO — ${cfg.site.name} ===`);
  console.log(`>> Tema: ${cfg.site.theme} | URLs: ${cfg.urls.structure}`);
  const total = servicos.length * localidades.length;
  console.log(`>> ${servicos.length} servicos x ${localidades.length} locais = ${total} paginas` + (USAR_IA ? `  | IA: ON (${cfg.ai.provider})` : "  | IA: OFF"));
  if (USAR_IA && IA_LIMIT) console.log(`>> Limite de IA: ${IA_LIMIT} paginas (resto = automatico)`);

  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });

  const tplServico = lerTema("service.html");
  const base = dadosBase();
  const urls = [];
  let nIA = 0, nCache = 0, nFallback = 0, nAuto = 0, contadorIA = 0;

  for (const servico of servicos) {
    for (const local of localidades) {
      const url = urlDe(cfg, servico, local);
      const urlAbs = cfg.site.domain + url;

      let conteudo = gerarConteudo(cfg, servico, local);
      if (USAR_IA && (!IA_LIMIT || contadorIA < IA_LIMIT)) {
        contadorIA++;
        const r = await gerarConteudoIA(cfg, servico, local, conteudo, CACHE);
        conteudo = r.conteudo;
        if (r.fonte === "ia") nIA++;
        else if (r.fonte === "cache") nCache++;
        else nFallback++;
      } else {
        nAuto++;
      }

      const il = blocosInterlink(cfg, servico, local, servicos, localidades);
      const rod = blocosRodape(cfg, servicos, localidades, servico, local);

      const dados = Object.assign({}, base, {
        SEO: seo.metaServico(cfg, conteudo, urlAbs),
        SCHEMA: seo.schemaServico(cfg, servico, local, conteudo, urlAbs),
        TITLE: esc(conteudo.title), META_DESCRIPTION: esc(conteudo.metaDescription),
        H1: esc(conteudo.h1), INTRO: esc(conteudo.intro),
        SERVICE: esc(servico.name), LOCATION: esc(local.name), CITY: esc(local.city),
        WHATSAPP_LINK: wpp(`${servico.name} em ${local.name}`),
        APLICACOES: liLista(conteudo.aplicacoes || []),
        BENEFICIOS: liLista(conteudo.beneficios || []),
        INTERLINK_LOCATIONS: il.mesmoServicoOutrosLocais,
        INTERLINK_SERVICES: il.outrosServicosMesmoLocal,
        FOOTER_SERVICES: rod.footerServicos,
        FOOTER_LOCATIONS: rod.footerLocais,
        sections: conteudo.sections.map((s) => ({
          title: esc(s.title),
          paragraphsHtml: s.paragraphs.map((p) => `<p>${esc(p)}</p>`).join(""),
        })),
        faq: conteudo.faq.map((f) => ({ q: esc(f.q), a: esc(f.a) })),
      });

      const html = render(tplServico, dados);
      const destino = path.join(DIST, url.replace(/^\//, ""));
      fs.mkdirSync(path.dirname(destino), { recursive: true });
      fs.writeFileSync(destino, html);
      urls.push(urlAbs);
    }
  }

  // HOME
  const rodHome = blocosRodape(cfg, servicos, localidades);
  const dadosHome = Object.assign({}, base, {
    SEO: seo.metaHome(cfg),
    SCHEMA: seo.schemaHome(cfg, localidades),
    WHATSAPP_LINK: wpp(""),
    DIFERENCIAIS: liLista(cfg.differentials || []),
    FOOTER_SERVICES: rodHome.footerServicos,
    FOOTER_LOCATIONS: rodHome.footerLocais,
    servicos: servicos.map((s) => ({
      SERVICE: esc(s.name), SERVICE_SHORT: esc(s.short || ""),
      SERVICE_LINK: urlDe(cfg, s, localidades[0]),
    })),
    localidades: localidades.map((l) => ({
      LOCATION: esc(l.name), LOCATION_LINK: urlDe(cfg, servicos[0], l),
    })),
  });
  fs.writeFileSync(path.join(DIST, "index.html"), render(lerTema("home.html"), dadosHome));
  urls.unshift(cfg.site.domain + "/");

  // MAPA DO SITE (pagina) — se o tema tiver
  if (fs.existsSync(path.join(TEMA_DIR, "sitemap.html"))) {
    const todos = [];
    for (const s of servicos) for (const l of localidades)
      todos.push({ LINK: urlDe(cfg, s, l), TEXTO: esc(`${s.name} em ${l.name}`) });
    const mapa = render(lerTema("sitemap.html"), Object.assign({}, base, {
      SEO: seo.metaSimples(cfg, "Mapa do Site"), WHATSAPP_LINK: wpp(""), paginas: todos,
    }));
    fs.writeFileSync(path.join(DIST, "mapa-do-site.html"), mapa);
    urls.push(cfg.site.domain + "/mapa-do-site.html");
  }

  // sitemap.xml + robots.txt
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${u}</loc></url>`)
    .join("\n")}\n</urlset>\n`;
  fs.writeFileSync(path.join(DIST, "sitemap.xml"), sitemap);
  fs.writeFileSync(
    path.join(DIST, "robots.txt"),
    `User-agent: *\nAllow: /\n\nSitemap: ${cfg.site.domain}/sitemap.xml\n`
  );

  // assets (tema + cliente)
  let n = copyDir(path.join(TEMA_DIR, "assets"), path.join(DIST, "assets"));
  n += copyDir(path.join(ROOT, "public", "assets"), path.join(DIST, "assets"));
  if (fs.existsSync(path.join(TEMA_DIR, "styles.css")))
    fs.copyFileSync(path.join(TEMA_DIR, "styles.css"), path.join(DIST, "assets", "styles.css"));

  console.log(`\n[OK] Paginas geradas: ${urls.length} (sitemap)`);
  if (USAR_IA) console.log(`[OK] Conteudo -> IA: ${nIA} | cache: ${nCache} | auto: ${nAuto} | fallback: ${nFallback}`);
  console.log(`[OK] Assets copiados: ${n}`);
  console.log(`[OK] Saida: dist/\n`);
}

main().catch((e) => { console.error("ERRO:", e); process.exit(1); });
