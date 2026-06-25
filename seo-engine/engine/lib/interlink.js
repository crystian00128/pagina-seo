// ============================================================
// INTERLINKING (links internos cruzados)
// Esta e a peca que faltava no nosso site e que o Pagi enfatiza:
// cada pagina aponta para "mesmo servico em outros locais" e
// "outros servicos no mesmo local". E assim que o Google descobre
// e da autoridade para as milhares de paginas.
// ============================================================
const { esc, Rng } = require("./util");

// Monta a URL de uma pagina servico x local conforme a estrutura escolhida.
function urlDe(cfg, servico, local) {
  const slug = `${servico.slug}-${local.slug}`;
  if (cfg.urls && cfg.urls.structure === "folders") {
    return `/${servico.slug}/${slug}.html`;
  }
  return `/${slug}.html`;
}

// Gera os blocos de links internos (em HTML <li><a>...</a></li>) para uma pagina.
function blocosInterlink(cfg, servico, local, servicos, localidades) {
  const cfgI = cfg.interlink || {};
  const rng = new Rng(servico.slug + "-" + local.slug);

  // 1) Mesmo servico, outros locais
  const outrosLocais = rng
    .shuffle(localidades.filter((l) => l.slug !== local.slug))
    .slice(0, cfgI.sameServiceOtherLocations || 8)
    .map((l) => `<li><a href="${urlDe(cfg, servico, l)}">${esc(servico.name)} em ${esc(l.name)}</a></li>`)
    .join("");

  // 2) Outros servicos, mesmo local
  const outrosServicos = rng
    .shuffle(servicos.filter((s) => s.slug !== servico.slug))
    .slice(0, cfgI.otherServicesSameLocation || 6)
    .map((s) => `<li><a href="${urlDe(cfg, s, local)}">${esc(s.name)} em ${esc(local.name)}</a></li>`)
    .join("");

  return {
    mesmoServicoOutrosLocais: outrosLocais,
    outrosServicosMesmoLocal: outrosServicos,
  };
}

// Links do rodape (servicos principais + localidades populares) — presentes em TODAS as paginas.
function blocosRodape(cfg, servicos, localidades, servicoAtual, localAtual) {
  const cfgI = cfg.interlink || {};
  const sAtual = servicoAtual || servicos[0];
  const lAtual = localAtual || localidades[0];

  const footerServicos = (cfgI.footerServices !== false ? servicos : [])
    .map((s) => `<li><a href="${urlDe(cfg, s, lAtual)}">${esc(s.name)}</a></li>`)
    .join("");

  const footerLocais = localidades
    .slice(0, cfgI.footerLocations || 12)
    .map((l) => `<li><a href="${urlDe(cfg, sAtual, l)}">${esc(l.name)}</a></li>`)
    .join("");

  return { footerServicos, footerLocais };
}

module.exports = { urlDe, blocosInterlink, blocosRodape };
