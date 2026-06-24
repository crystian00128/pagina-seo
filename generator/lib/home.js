// Renderiza a HOME e o MAPA DO SITE.
const { wppLink, esc } = require("./template");

function renderHome({ negocio, servicos, localidades, slugDe }) {
  const localPrincipal = localidades[0];

  const cardsServ = servicos
    .map(
      (s) =>
        `<a class="card" href="/${slugDe(s, localPrincipal)}.html">
        <div class="ico">&#128736;</div>
        <h3>${esc(s.nome)}</h3>
        <p>${esc(s.intro.replace("{local}", negocio.atuacao.cidadePrincipal))}</p>
      </a>`
    )
    .join("");

  const cidades = [...new Set(localidades.map((l) => l.cidade))];
  const tagsLocal = localidades
    .map(
      (l) =>
        `<a class="tag" href="/${slugDe(servicos[0], l)}.html">&#128205; ${esc(l.nome)}</a>`
    )
    .join("");

  const dif = negocio.diferenciais
    .map(
      (d) =>
        `<div class="card"><div class="ico">&#10003;</div><h3>${esc(d)}</h3></div>`
    )
    .join("");

  const schema = {
    "@context": "https://schema.org",
    "@type": "GeneralContractor",
    name: negocio.nome,
    description: negocio.descricao,
    url: negocio.url,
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

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${esc(negocio.nome)} | ${esc(negocio.segmento)} em ${esc(negocio.atuacao.cidadePrincipal)}</title>
<meta name="description" content="${esc(negocio.slogan)} Atendimento em ${esc(negocio.atuacao.regiao)}. Solicite seu orçamento pelo WhatsApp.">
<meta name="robots" content="index,follow">
<link rel="canonical" href="${negocio.url}/">
<meta property="og:title" content="${esc(negocio.nome)}">
<meta property="og:description" content="${esc(negocio.slogan)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<link rel="stylesheet" href="/assets/style.css">
<script type="application/ld+json">${JSON.stringify(schema)}</script>
</head>
<body>
<header>
  <div class="header-in">
    <a href="/" class="logo">QUORUM<span> ENGENHARIA</span></a>
    <a class="btn btn-wpp" href="${wppLink(negocio)}" rel="nofollow"><span>&#128241;</span><span class="txt">${esc(negocio.ctaPrincipal)}</span></a>
  </div>
</header>

<div class="hero">
  <div class="container">
    <h1>${esc(negocio.slogan)}</h1>
    <p class="lead">${esc(negocio.sloganAlternativo)} Atuação em ${esc(negocio.atuacao.regiao)}.</p>
    <div class="hero-badges">
      ${negocio.diferenciais.slice(0, 4).map((d) => `<span class="badge">&#9889; ${esc(d)}</span>`).join("")}
    </div>
    <div class="hero-cta">
      <a class="btn btn-wpp" href="${wppLink(negocio)}" rel="nofollow"><span>&#128241;</span> ${esc(negocio.ctaPrincipal)}</a>
    </div>
  </div>
</div>

<section class="bloco">
  <div class="container">
    <h2>Nossos serviços</h2>
    <div class="grid grid-3">${cardsServ}</div>
  </div>
</section>

<section class="bloco alt">
  <div class="container">
    <h2>Por que escolher a ${esc(negocio.nomeCurto)}</h2>
    <div class="grid grid-3">${dif}</div>
  </div>
</section>

<section class="bloco">
  <div class="container">
    <h2>Onde atendemos</h2>
    <p>Atendemos ${esc(negocio.atuacao.regiao)}, incluindo:</p>
    <div class="tags">${tagsLocal}</div>
  </div>
</section>

<div class="cta-final">
  <h2>Vamos tirar seu projeto do papel?</h2>
  <p>${esc(negocio.descricao.slice(0, 180))}...</p>
  <a class="btn btn-wpp" href="${wppLink(negocio)}" rel="nofollow" style="font-size:1.1rem;padding:14px 28px"><span>&#128241;</span> ${esc(negocio.ctaPrincipal)}</a>
</div>

<footer>
  <div class="container">
    <div class="footer-bottom">
      &copy; ${new Date().getFullYear()} ${esc(negocio.nome)} — ${esc(negocio.atuacao.regiao)} |
      <a href="/mapa-do-site.html">Mapa do site</a> |
      <a href="${negocio.contato.instagramUrl}" rel="nofollow">${esc(negocio.contato.instagram)}</a>
    </div>
  </div>
</footer>
<a class="wpp-float" href="${wppLink(negocio)}" rel="nofollow" aria-label="WhatsApp">&#128172;</a>
</body>
</html>`;
}

function renderMapaSite({ negocio, servicos, localidades, slugDe }) {
  const grupos = servicos
    .map((s) => {
      const links = localidades
        .map((l) => `<li><a href="/${slugDe(s, l)}.html">${esc(s.nome)} em ${esc(l.nome)}</a></li>`)
        .join("");
      return `<h2>${esc(s.nome)}</h2><ul>${links}</ul>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>Mapa do Site | ${esc(negocio.nome)}</title>
<meta name="description" content="Mapa do site da ${esc(negocio.nome)} — todos os serviços e localidades atendidas.">
<link rel="stylesheet" href="/assets/style.css">
</head>
<body>
<header><div class="header-in"><a href="/" class="logo">QUORUM<span> ENGENHARIA</span></a>
<a class="btn btn-wpp" href="${wppLink(negocio)}" rel="nofollow"><span>&#128241;</span><span class="txt">${esc(negocio.ctaPrincipal)}</span></a></div></header>
<section class="bloco"><div class="container"><h1 style="color:var(--primaria)">Mapa do Site</h1>${grupos}</div></section>
<a class="wpp-float" href="${wppLink(negocio)}" rel="nofollow" aria-label="WhatsApp">&#128172;</a>
</body></html>`;
}

module.exports = { renderHome, renderMapaSite };
