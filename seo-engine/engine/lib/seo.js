// ============================================================
// SEO COMPARTILHADO (vale para qualquer tema/design)
// Gera meta tags do <head> e os dados estruturados (Schema.org):
// LocalBusiness + (opcional) estrelas, horario, GPS + FAQ + Breadcrumb.
// ============================================================
const { esc } = require("./util");

const DIAS = { Mo: "Monday", Tu: "Tuesday", We: "Wednesday", Th: "Thursday", Fr: "Friday", Sa: "Saturday", Su: "Sunday" };

function metaServico(cfg, conteudo, url) {
  const s = cfg.site;
  return `<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${esc(conteudo.title)}</title>
<meta name="description" content="${esc(conteudo.metaDescription)}">
<meta name="robots" content="index,follow">
<link rel="canonical" href="${url}">
<meta name="geo.region" content="BR-${esc(cfg.area.state)}">
<meta name="geo.placename" content="${esc(conteudo.location)}, ${esc(conteudo.city)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(conteudo.title)}">
<meta property="og:description" content="${esc(conteudo.metaDescription)}">
<meta property="og:image" content="${s.domain}${s.images_hero}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="${esc(s.name)}">
<link rel="icon" href="${s.logoMark}">`;
}

function metaHome(cfg) {
  const s = cfg.site;
  return `<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${esc(s.name)} | ${esc(s.tagline)}</title>
<meta name="description" content="${esc(s.description)} Atuacao em ${esc(cfg.area.region)}.">
<meta name="robots" content="index,follow">
<link rel="canonical" href="${s.domain}/">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(s.name)}">
<meta property="og:description" content="${esc(s.tagline)}">
<meta property="og:image" content="${s.domain}${s.images_hero}">
<meta property="og:locale" content="pt_BR">
<link rel="icon" href="${s.logoMark}">`;
}

function metaSimples(cfg, titulo) {
  return `<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${esc(titulo)} | ${esc(cfg.site.name)}</title>
<meta name="robots" content="index,follow">
<link rel="icon" href="${cfg.site.logoMark}">`;
}

// ---- Objeto base do negocio (reutilizado na home e nas paginas) ----
function negocioBase(cfg, url, areaName) {
  const s = cfg.site;
  const obj = {
    "@context": "https://schema.org",
    "@type": cfg.businessType || "LocalBusiness",
    name: s.name,
    description: s.description,
    url: url || s.domain,
    image: s.domain + (s.images_hero || ""),
    telephone: cfg.contact.phone,
    email: cfg.contact.email,
    priceRange: "$$",
  };
  if (cfg.address && cfg.address.showAddress) {
    obj.address = {
      "@type": "PostalAddress",
      streetAddress: cfg.address.street,
      addressLocality: cfg.address.city,
      addressRegion: cfg.address.region,
      postalCode: cfg.address.postalCode,
      addressCountry: cfg.address.country || "BR",
    };
  }
  if (cfg.address && cfg.address.geo && cfg.address.geo.lat) {
    obj.geo = { "@type": "GeoCoordinates", latitude: cfg.address.geo.lat, longitude: cfg.address.geo.lng };
  }
  if (cfg.hours && cfg.hours.enabled && Array.isArray(cfg.hours.items)) {
    obj.openingHoursSpecification = cfg.hours.items.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days.map((d) => DIAS[d] || d),
      opens: h.opens,
      closes: h.closes,
    }));
  }
  if (cfg.rating && cfg.rating.enabled && cfg.rating.count > 0) {
    obj.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: cfg.rating.value,
      reviewCount: cfg.rating.count,
    };
  }
  if (cfg.contact.instagramUrl) obj.sameAs = [cfg.contact.instagramUrl];
  if (areaName) obj.areaServed = { "@type": "Place", name: areaName };
  return obj;
}

function schemaServico(cfg, servico, local, conteudo, url) {
  const business = negocioBase(cfg, url, `${local.name}, ${local.city} - ${cfg.area.state}`);
  business.makesOffer = {
    "@type": "Offer",
    itemOffered: { "@type": "Service", name: `${servico.name} em ${local.name}` },
  };
  const faq = {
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
      { "@type": "ListItem", position: 1, name: "Inicio", item: cfg.site.domain + "/" },
      { "@type": "ListItem", position: 2, name: servico.name, item: url },
      { "@type": "ListItem", position: 3, name: local.name, item: url },
    ],
  };
  return [business, faq, breadcrumb]
    .map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`)
    .join("\n");
}

function schemaHome(cfg, localidades) {
  const business = negocioBase(cfg, cfg.site.domain);
  const cidades = [...new Set(localidades.map((l) => l.city))];
  business.areaServed = cidades.map((c) => ({ "@type": "City", name: c }));
  return `<script type="application/ld+json">${JSON.stringify(business)}</script>`;
}

module.exports = { metaServico, metaHome, metaSimples, schemaServico, schemaHome };
