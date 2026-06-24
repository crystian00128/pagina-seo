// Renderiza a HOME e o MAPA DO SITE com o novo design.
const { wppLink, esc, renderHeader, renderStats, renderGaleria, renderFooter, revealScript } = require("./template");
const { icon, iconForServico } = require("./icons");

function renderHome({ negocio, servicos, localidades, slugDe }) {
  const localPrincipal = localidades[0];

  const cardsServ = servicos
    .map(
      (s) =>
        `<a class="card reveal" href="/${slugDe(s, localPrincipal)}.html">
        <div class="chip">${icon(iconForServico(s.slug))}</div>
        <h3>${esc(s.nome)}</h3>
        <p>${esc(s.intro.replace("{local}", negocio.atuacao.cidadePrincipal))}</p>
        <span class="card-link">Saiba mais ${icon("arrow")}</span>
      </a>`
    )
    .join("");

  const cidades = [...new Set(localidades.map((l) => l.cidade))];
  const tagsLocal = localidades
    .map((l) => `<a class="tag" href="/${slugDe(servicos[0], l)}.html">${icon("pin")}${esc(l.nome)}</a>`)
    .join("");

  const dif = negocio.diferenciais
    .map((d) => `<li>${icon("check")}<span>${esc(d)}</span></li>`)
    .join("");

  const schema = {
    "@context": "https://schema.org",
    "@type": "GeneralContractor",
    name: negocio.nome,
    description: negocio.descricao,
    url: negocio.url,
    image: negocio.url + negocio.imagens.hero,
    telephone: "+" + negocio.contato.whatsapp,
    email: negocio.contato.email,
    address: {
      "@type": "PostalAddress",
      addressLocality: negocio.atuacao.cidadePrincipal,
      addressRegion: negocio.atuacao.estado,
      addressCountry: "BR",
    },
    areaServed: cidades.map((c) => ({ "@type": "City", name: c })),
    sameAs: [negocio.contato.instagramUrl],
  };

  // injeta para footer
  negocio._localPrincipalSlug = localPrincipal.slug;

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${esc(negocio.nome)} | Obras, Reformas e Estruturas Metálicas em ${esc(negocio.atuacao.cidadePrincipal)}</title>
<meta name="description" content="${esc(negocio.slogan)} Atuação em ${esc(negocio.atuacao.regiao)}. Solicite seu orçamento pelo WhatsApp.">
<meta name="robots" content="index,follow">
<link rel="canonical" href="${negocio.url}/">
<meta property="og:title" content="${esc(negocio.nome)}">
<meta property="og:description" content="${esc(negocio.slogan)}">
<meta property="og:image" content="${negocio.url}${negocio.imagens.hero}">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<link rel="icon" href="${negocio.marca.logoMark}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/style.css">
<script type="application/ld+json">${JSON.stringify(schema)}</script>
</head>
<body>
${renderHeader(negocio)}

<div class="hero">
  <div class="hero-bg"><img src="${negocio.imagens.hero}" alt="" fetchpriority="high"></div>
  <div class="container">
    <h1>${esc(negocio.slogan)}</h1>
    <p class="lead">${esc(negocio.sloganAlternativo)} Atuação em ${esc(negocio.atuacao.regiao)}.</p>
    <div class="hero-badges">
      ${negocio.diferenciais.slice(0, 3).map((d) => `<span class="badge">${icon("check")}${esc(d)}</span>`).join("")}
    </div>
    <div class="hero-cta">
      <a class="btn btn-wpp btn-lg" href="${wppLink(negocio)}" rel="nofollow">${icon("whatsapp")} ${esc(negocio.ctaPrincipal)}</a>
      <a class="btn btn-ghost btn-lg" href="#servicos">Conheça os serviços</a>
    </div>
  </div>
</div>

${renderStats(negocio)}

<section class="bloco" id="servicos">
  <div class="container">
    <div class="reveal"><span class="eyebrow">${icon("layers")} Nossos serviços</span><h2>Soluções completas em engenharia</h2><p class="lead-2">Da execução de obras às estruturas metálicas, atendemos os segmentos residencial, comercial e industrial.</p></div>
    <div class="grid grid-3">${cardsServ}</div>
  </div>
</section>

<section class="bloco alt">
  <div class="container reveal">
    <span class="eyebrow">${icon("shield")} Diferenciais</span>
    <h2>Por que escolher a ${esc(negocio.nomeCurto)}</h2>
    <ul class="lista-check">${dif}</ul>
  </div>
</section>

<div id="galeria"></div>
${renderGaleria(negocio)}

<section class="bloco">
  <div class="container reveal">
    <span class="eyebrow">${icon("pin")} Onde atendemos</span>
    <h2>${esc(negocio.atuacao.regiao)}</h2>
    <p class="lead-2">Atendemos toda a região metropolitana de ${esc(negocio.atuacao.cidadePrincipal)}. Veja algumas das localidades:</p>
    <div class="tags">${tagsLocal}</div>
  </div>
</section>

<div class="cta-final">
  <div class="cta-bg"><img src="${negocio.imagens.cta}" alt="" loading="lazy"></div>
  <div class="container">
    <h2>Vamos tirar seu projeto do papel?</h2>
    <p>${esc(negocio.descricao.slice(0, 170))}...</p>
    <a class="btn btn-wpp btn-lg" href="${wppLink(negocio)}" rel="nofollow">${icon("whatsapp")} ${esc(negocio.ctaPrincipal)}</a>
  </div>
</div>

${renderFooter(negocio, servicos)}
<a class="wpp-float" href="${wppLink(negocio)}" rel="nofollow" aria-label="Falar no WhatsApp">${icon("whatsapp")}</a>
${revealScript()}
</body>
</html>`;
}

function renderMapaSite({ negocio, servicos, localidades, slugDe }) {
  const grupos = servicos
    .map((s) => {
      const links = localidades
        .map((l) => `<li><a href="/${slugDe(s, l)}.html">${esc(s.nome)} em ${esc(l.nome)}</a></li>`)
        .join("");
      return `<h2 style="margin-top:28px">${esc(s.nome)}</h2><ul style="columns:2;gap:20px">${links}</ul>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>Mapa do Site | ${esc(negocio.nome)}</title>
<meta name="description" content="Mapa do site da ${esc(negocio.nome)} — todos os serviços e localidades atendidas.">
<link rel="icon" href="${negocio.marca.logoMark}">
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/style.css">
</head>
<body>
${renderHeader(negocio)}
<section class="bloco"><div class="container">
  <span class="eyebrow">${icon("doc")} Mapa do site</span>
  <h1 style="font-size:2rem;color:var(--primaria)">Todas as páginas</h1>
  ${grupos}
</div></section>
${renderFooter(negocio, servicos)}
<a class="wpp-float" href="${wppLink(negocio)}" rel="nofollow" aria-label="Falar no WhatsApp">${icon("whatsapp")}</a>
</body></html>`;
}

module.exports = { renderHome, renderMapaSite };
