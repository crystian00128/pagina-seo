// Renderiza a página HTML de serviço x localidade com design profissional:
// logo da marca, hero com foto + overlay, ícones SVG, galeria de obras reais,
// stats, timeline, FAQ, interlinking, Schema.org e scroll-reveal.

const { icon, iconForServico } = require("./icons");

function wppLink(negocio, contexto) {
  const msg = encodeURIComponent(
    `${negocio.ctaMensagemWhatsapp}${contexto ? " (" + contexto + ")" : ""}`
  );
  return `https://wa.me/${negocio.contato.whatsapp}?text=${msg}`;
}

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function schemaJsonLd(negocio, servico, local, conteudo, url) {
  const localBusiness = {
    "@context": "https://schema.org",
    "@type": "GeneralContractor",
    name: negocio.nome,
    description: conteudo.metaDescription,
    url: url,
    image: negocio.url + negocio.imagens.hero,
    telephone: "+" + negocio.contato.whatsapp,
    email: negocio.contato.email,
    areaServed: {
      "@type": local.tipo === "bairro" ? "Place" : "City",
      name: `${local.nome}, ${local.cidade} - ${negocio.atuacao.estado}`,
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: negocio.atuacao.cidadePrincipal,
      addressRegion: negocio.atuacao.estado,
      addressCountry: "BR",
    },
    makesOffer: {
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: `${servico.nome} em ${local.nome}` },
    },
    sameAs: [negocio.contato.instagramUrl],
  };
  const faqPage = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: conteudo.faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: negocio.url + "/" },
      { "@type": "ListItem", position: 2, name: servico.nome, item: url },
      { "@type": "ListItem", position: 3, name: local.nome, item: url },
    ],
  };
  return [localBusiness, faqPage, breadcrumb]
    .map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`)
    .join("\n");
}

function renderHeader(negocio) {
  return `<header>
  <div class="header-in">
    <a href="/" class="logo" aria-label="${esc(negocio.nome)}"><img src="${negocio.marca.logoHorizontal}" alt="${esc(negocio.nome)}" width="180" height="40"></a>
    <div class="header-cta">
      <span class="header-tel">${icon("phone")} ${esc(negocio.contato.whatsappExibicao)}</span>
      <a class="btn btn-wpp" href="${wppLink(negocio)}" rel="nofollow">${icon("whatsapp")}<span class="txt">${esc(negocio.ctaCurto)}</span></a>
    </div>
  </div>
</header>`;
}

function renderStats(negocio) {
  const stats = [
    { n: (new Date().getFullYear() - negocio.anoFundacao) + "+", l: "anos de experiência" },
    { n: "100%", l: "foco em prazo e segurança" },
    { n: "3", l: "segmentos atendidos" },
    { n: negocio.atuacao.cidadePrincipal, l: "e região metropolitana" },
  ];
  return `<section class="stats"><div class="container">${stats
    .map((s) => `<div class="stat"><b>${esc(s.n)}</b><span>${esc(s.l)}</span></div>`)
    .join("")}</div></section>`;
}

function renderGaleria(negocio) {
  const items = negocio.galeria
    .map(
      (g) =>
        `<figure class="gal-item reveal"><img src="${g.src}" alt="${esc(g.titulo)}" loading="lazy"><figcaption class="gal-cap"><b>${esc(g.titulo)}</b><span>${esc(g.categoria)}</span></figcaption></figure>`
    )
    .join("");
  return `<section class="bloco alt"><div class="container">
    <span class="eyebrow">${icon("award")} Obras realizadas</span>
    <h2>Projetos executados pela ${esc(negocio.nomeCurto)}</h2>
    <p class="lead-2">Fotos reais de obras residenciais, comerciais e de estruturas metálicas entregues pela nossa equipe.</p>
    <div class="galeria">${items}</div>
  </div></section>`;
}

function renderFooter(negocio, servicos) {
  const linksServ = servicos
    .slice(0, 6)
    .map((s) => `<a href="/${s.slug}-${negocio._localPrincipalSlug}.html">${esc(s.nome)}</a>`)
    .join("");
  return `<footer><div class="container">
    <div class="footer-grid">
      <div>
        <div class="footer-logo">QUORUM<span> ENGENHARIA</span></div>
        <p style="color:#9fb3c8;max-width:none">${esc(negocio.descricao.slice(0, 200))}...</p>
      </div>
      <div class="footer-links">
        <h4>Serviços</h4>
        ${linksServ}
      </div>
      <div class="footer-contato">
        <h4>Contato</h4>
        <a href="${wppLink(negocio)}" rel="nofollow">${icon("whatsapp")} ${esc(negocio.contato.whatsappExibicao)}</a>
        <a href="mailto:${esc(negocio.contato.email)}">${icon("mail")} ${esc(negocio.contato.email)}</a>
        <a href="${negocio.contato.instagramUrl}" rel="nofollow">${icon("instagram")} ${esc(negocio.contato.instagram)}</a>
        <span>${icon("pin")} ${esc(negocio.atuacao.regiao)}</span>
      </div>
    </div>
    <div class="footer-bottom">&copy; ${new Date().getFullYear()} ${esc(negocio.nome)} — Todos os direitos reservados. | <a href="/mapa-do-site.html">Mapa do site</a></div>
  </div></footer>`;
}

function revealScript() {
  return `<script>
(function(){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.12});
document.querySelectorAll('.reveal').forEach(function(el){io.observe(el);});})();
</script>`;
}

function renderPaginaServico({ negocio, servico, local, conteudo, url, relacionados }) {
  const ctx = servico.nome + " em " + local.nome;
  const beneficios = conteudo.beneficios.map((b) => `<li>${icon("check")}<span>${esc(b)}</span></li>`).join("");
  const aplicacoes = conteudo.aplicacoes.map((a) => `<span class="tag">${icon("layers")}${esc(a)}</span>`).join("");
  const etapas = conteudo.etapas
    .map((e) => `<div class="etapa reveal"><div class="num"></div><div><h3>${esc(e.t)}</h3><p>${esc(e.d)}</p></div></div>`)
    .join("");
  const faq = conteudo.faq
    .map((f) => `<details><summary>${esc(f.q)}</summary><div class="resp">${esc(f.a)}</div></details>`)
    .join("");
  const secoes = conteudo.secoes
    .map(
      (s, i) =>
        `<section class="bloco${i % 2 === 1 ? " alt" : ""}"><div class="container reveal"><h2>${esc(s.titulo)}</h2>${s.paragrafos
          .map((p) => `<p>${esc(p)}</p>`)
          .join("")}</div></section>`
    )
    .join("");
  const linksRel = relacionados
    .map((r) => `<a href="/${r.href}">${icon("arrow")}${esc(r.texto)}</a>`)
    .join("");

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${esc(conteudo.title)}</title>
<meta name="description" content="${esc(conteudo.metaDescription)}">
<meta name="robots" content="index,follow">
<link rel="canonical" href="${url}">
<meta name="geo.region" content="BR-${negocio.atuacao.estado}">
<meta name="geo.placename" content="${esc(local.nome)}, ${esc(local.cidade)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(conteudo.title)}">
<meta property="og:description" content="${esc(conteudo.metaDescription)}">
<meta property="og:image" content="${negocio.url}${negocio.imagens.hero}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="${esc(negocio.nome)}">
<link rel="icon" href="${negocio.marca.logoMark}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/style.css">
${schemaJsonLd(negocio, servico, local, conteudo, url)}
</head>
<body>
${renderHeader(negocio)}

<div class="hero">
  <div class="hero-bg"><img src="${negocio.imagens.hero}" alt="" fetchpriority="high"></div>
  <div class="container">
    <nav class="crumb"><a href="/">Início</a><span class="sep">/</span><span>${esc(servico.nome)}</span><span class="sep">/</span><span>${esc(local.nome)}</span></nav>
    <h1>${esc(conteudo.h1)}</h1>
    <p class="lead">${esc(conteudo.intro)}</p>
    <div class="hero-badges">
      ${negocio.diferenciais.slice(0, 3).map((d) => `<span class="badge">${icon("check")}${esc(d)}</span>`).join("")}
    </div>
    <div class="hero-cta">
      <a class="btn btn-wpp btn-lg" href="${wppLink(negocio, ctx)}" rel="nofollow">${icon("whatsapp")} ${esc(negocio.ctaPrincipal)}</a>
      <a class="btn btn-ghost btn-lg" href="#galeria">Ver obras realizadas</a>
    </div>
  </div>
</div>

${renderStats(negocio)}

${secoes}

<section class="bloco">
  <div class="container reveal">
    <span class="eyebrow">${icon("star")} ${esc(conteudo.tituloBeneficios)}</span>
    <h2>Por que escolher a ${esc(negocio.nomeCurto)}</h2>
    <ul class="lista-check">${beneficios}</ul>
  </div>
</section>

<section class="bloco alt">
  <div class="container reveal">
    <span class="eyebrow">${icon("target")} Aplicações</span>
    <h2>Onde aplicamos ${esc(servico.keyword)}</h2>
    <div class="tags">${aplicacoes}</div>
  </div>
</section>

<section class="bloco">
  <div class="container">
    <div class="reveal"><span class="eyebrow">${icon("clock")} Processo</span><h2>${esc(conteudo.tituloEtapas)}</h2></div>
    <div class="etapas">${etapas}</div>
  </div>
</section>

<div id="galeria"></div>
${renderGaleria(negocio)}

<section class="bloco">
  <div class="container reveal">
    <span class="eyebrow">${icon("doc")} Dúvidas frequentes</span>
    <h2>Perguntas frequentes sobre ${esc(servico.keyword)} em ${esc(local.nome)}</h2>
    <div class="faq">${faq}</div>
  </div>
</section>

<section class="bloco alt">
  <div class="container reveal">
    <span class="eyebrow">${icon("arrow")} Veja também</span>
    <h2>Outros serviços e localidades</h2>
    <div class="links-rel">${linksRel}</div>
  </div>
</section>

<div class="cta-final">
  <div class="cta-bg"><img src="${negocio.imagens.cta}" alt="" loading="lazy"></div>
  <div class="container">
    <h2>Precisa de ${esc(servico.keyword)} em ${esc(local.nome)}?</h2>
    <p>${esc(negocio.slogan)} Fale agora com a nossa equipe e solicite um orçamento sem compromisso.</p>
    <a class="btn btn-wpp btn-lg" href="${wppLink(negocio, ctx)}" rel="nofollow">${icon("whatsapp")} ${esc(negocio.ctaPrincipal)}</a>
  </div>
</div>

${renderFooter(negocio, servico._todosServicos || [])}
<a class="wpp-float" href="${wppLink(negocio, ctx)}" rel="nofollow" aria-label="Falar no WhatsApp">${icon("whatsapp")}</a>
${revealScript()}
</body>
</html>`;
}

module.exports = { renderPaginaServico, wppLink, esc, renderHeader, renderStats, renderGaleria, renderFooter, revealScript };
