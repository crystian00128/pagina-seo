// Renderiza a página HTML final com todos os pilares de SEO técnico:
// meta tags, Open Graph, Schema.org (LocalBusiness + FAQPage + Breadcrumb),
// CTA WhatsApp, interlinking e conteúdo único.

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
    <a href="/" class="logo">QUORUM<span> ENGENHARIA</span></a>
    <a class="btn btn-wpp" href="${wppLink(negocio)}" rel="nofollow">
      <span>&#128241;</span><span class="txt">${esc(negocio.ctaPrincipal)}</span>
    </a>
  </div>
</header>`;
}

function renderFooter(negocio, servicos) {
  const linksServ = servicos
    .slice(0, 6)
    .map((s) => `<a href="/${s.slug}-${negocio._localPrincipalSlug}.html">${esc(s.nome)}</a>`)
    .join("<br>");
  return `<footer>
  <div class="container">
    <div class="footer-grid">
      <div>
        <h4>${esc(negocio.nome)}</h4>
        <p>${esc(negocio.descricao.slice(0, 220))}...</p>
      </div>
      <div>
        <h4>Serviços</h4>
        ${linksServ}
      </div>
      <div>
        <h4>Contato</h4>
        <a href="${wppLink(negocio)}" rel="nofollow">WhatsApp: ${esc(negocio.contato.whatsappExibicao)}</a><br>
        <a href="mailto:${esc(negocio.contato.email)}">${esc(negocio.contato.email)}</a><br>
        <a href="${negocio.contato.instagramUrl}" rel="nofollow">Instagram: ${esc(negocio.contato.instagram)}</a><br>
        <span>Atuação: ${esc(negocio.atuacao.regiao)}</span>
      </div>
    </div>
    <div class="footer-bottom">
      &copy; ${new Date().getFullYear()} ${esc(negocio.nome)} — Todos os direitos reservados. |
      <a href="/mapa-do-site.html">Mapa do site</a>
    </div>
  </div>
</footer>`;
}

function renderPaginaServico({ negocio, servico, local, conteudo, url, relacionados }) {
  const beneficios = conteudo.beneficios
    .map((b) => `<li>${esc(b)}</li>`)
    .join("");

  const aplicacoes = conteudo.aplicacoes
    .map((a) => `<span class="tag">${esc(a)}</span>`)
    .join("");

  const etapas = conteudo.etapas
    .map(
      (e) =>
        `<div class="etapa"><div class="num"></div><div><h3>${esc(e.t)}</h3><p>${esc(e.d)}</p></div></div>`
    )
    .join("");

  const faq = conteudo.faq
    .map(
      (f) =>
        `<details><summary>${esc(f.q)}</summary><div class="resp">${esc(f.a)}</div></details>`
    )
    .join("");

  const secoes = conteudo.secoes
    .map(
      (s, i) =>
        `<section class="bloco${i % 2 === 1 ? " alt" : ""}"><div class="container"><h2>${esc(
          s.titulo
        )}</h2>${s.paragrafos.map((p) => `<p>${esc(p)}</p>`).join("")}</div></section>`
    )
    .join("");

  const linksRel = relacionados
    .map((r) => `<a href="/${r.href}">${esc(r.texto)}</a>`)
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
<meta property="og:url" content="${url}">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="${esc(negocio.nome)}">
<link rel="stylesheet" href="/assets/style.css">
${schemaJsonLd(negocio, servico, local, conteudo, url)}
</head>
<body>
${renderHeader(negocio)}

<div class="hero">
  <div class="container">
    <h1>${esc(conteudo.h1)}</h1>
    <p class="lead">${esc(conteudo.intro)}</p>
    <div class="hero-badges">
      ${negocio.diferenciais
        .slice(0, 4)
        .map((d) => `<span class="badge">&#9889; ${esc(d)}</span>`)
        .join("")}
    </div>
    <div class="hero-cta">
      <a class="btn btn-wpp" href="${wppLink(
        negocio,
        servico.nome + " em " + local.nome
      )}" rel="nofollow"><span>&#128241;</span> ${esc(negocio.ctaPrincipal)}</a>
    </div>
  </div>
</div>

${secoes}

<section class="bloco">
  <div class="container">
    <h2>${esc(conteudo.tituloBeneficios)}</h2>
    <ul class="lista-check">${beneficios}</ul>
  </div>
</section>

<section class="bloco alt">
  <div class="container">
    <h2>Onde aplicamos ${esc(servico.keyword)}</h2>
    <div class="tags">${aplicacoes}</div>
  </div>
</section>

<section class="bloco">
  <div class="container">
    <h2>${esc(conteudo.tituloEtapas)}</h2>
    <div class="etapas">${etapas}</div>
  </div>
</section>

<section class="bloco alt">
  <div class="container">
    <h2>Perguntas frequentes</h2>
    <div class="faq">${faq}</div>
  </div>
</section>

<section class="bloco">
  <div class="container">
    <h2>Veja também</h2>
    <div class="links-rel">${linksRel}</div>
  </div>
</section>

<div class="cta-final">
  <h2>Precisa de ${esc(servico.keyword)} em ${esc(local.nome)}?</h2>
  <p>${esc(negocio.slogan)} Fale agora com a nossa equipe e solicite um orçamento sem compromisso.</p>
  <a class="btn btn-wpp" href="${wppLink(
    negocio,
    servico.nome + " em " + local.nome
  )}" rel="nofollow" style="font-size:1.1rem;padding:14px 28px"><span>&#128241;</span> ${esc(
    negocio.ctaPrincipal
  )}</a>
</div>

${renderFooter(negocio, servico._todosServicos || [])}

<a class="wpp-float" href="${wppLink(
    negocio,
    servico.nome + " em " + local.nome
  )}" rel="nofollow" aria-label="WhatsApp">&#128172;</a>
</body>
</html>`;
}

module.exports = { renderPaginaServico, wppLink, esc };
