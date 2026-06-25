// ============================================================
// CONTEUDO AUTOMATICO (deterministico, sem IA, sem custo)
// Funciona para QUALQUER nicho usando os dados de services.json.
// Gera textos com variacao (semente por pagina) para nao ficarem iguais.
// E o fallback quando a IA esta desligada ou falha.
// ============================================================
const { esc, Rng, capitalizar } = require("./util");

function gerarConteudo(cfg, servico, local) {
  const rng = new Rng(servico.slug + "|" + local.slug);
  const empresa = cfg.site.name;
  const S = servico.name;
  const L = local.name;
  const ehCidade = local.type === "cidade";
  const proximidade = ehCidade
    ? `${L} faz parte da regiao atendida pela ${empresa}.`
    : `O ${L} e um dos bairros atendidos pela ${empresa}.`;

  const title = `${S} em ${L} | ${cfg.site.shortName || empresa}`;
  const metaDescription = `${S} em ${L} com qualidade, agilidade e garantia. Fale com a ${empresa} e solicite um orcamento sem compromisso.`;
  const h1 = `${S} em ${L}`;

  const introVariantes = [
    `Quando o assunto e ${S.toLowerCase()} em ${L}, contar com uma equipe especializada faz toda a diferenca. A ${empresa} entrega ${rng.pick(servico.benefits)} e ${rng.pick(servico.benefits)}, com atendimento proximo e transparente.`,
    `A ${empresa} realiza ${S.toLowerCase()} em ${L} unindo tecnica, agilidade e compromisso. Cada atendimento e tratado com a atencao que merece, do orcamento a entrega.`,
    `Precisa de ${S.toLowerCase()} em ${L}? A ${empresa} oferece um servico de confianca, com ${rng.pick(servico.benefits)} e foco total na sua satisfacao.`,
  ];

  const apps = rng.shuffle(servico.applications);
  const benef = rng.shuffle(servico.benefits);

  const sections = [
    {
      title: `${S}: o que oferecemos em ${L}`,
      paragraphs: [
        `Na ${empresa}, ${S.toLowerCase()} e tratado com seriedade do primeiro contato a entrega. Nossos clientes em ${L} contam com transparencia no orcamento, clareza no prazo e qualidade em cada detalhe.`,
        `Atendemos ${apps.slice(0, 3).join(", ")} e mais, sempre com profissionais experientes e acompanhamento tecnico.`,
      ],
    },
    {
      title: `${S} perto de voce em ${L}`,
      paragraphs: [
        `${proximidade} Conhecer bem a regiao agiliza desde a visita ate a execucao do servico.`,
        `Para quem esta em ${L}, a ${empresa} oferece atendimento agil, orcamento transparente e prazos realistas — sem surpresas no meio do caminho.`,
      ],
    },
  ];

  const faq = [
    {
      q: `A ${empresa} atende ${S.toLowerCase()} em ${L}?`,
      a: `Sim. A ${empresa} atende ${L} e toda a regiao com servicos de ${S.toLowerCase()}, para clientes residenciais, comerciais e industriais.`,
    },
    {
      q: `O orcamento tem custo?`,
      a: `Nao. O orcamento da ${empresa} e gratuito e sem compromisso. Voce decide seguir em frente quando tiver todas as informacoes.`,
    },
    {
      q: `Quanto tempo leva o servico de ${S.toLowerCase()}?`,
      a: `Depende do tamanho e da complexidade. Apos a avaliacao em ${L}, definimos um prazo realista e nos comprometemos a cumpri-lo.`,
    },
    {
      q: `Como solicitar ${S.toLowerCase()} em ${L}?`,
      a: `E simples: clique no botao de WhatsApp ou ligue, conte sobre a sua necessidade em ${L} e a nossa equipe retorna com um orcamento.`,
    },
  ];

  return {
    title,
    metaDescription,
    h1,
    intro: rng.pick(introVariantes),
    sections,
    faq,
    aplicacoes: apps,
    beneficios: benef,
    location: L,
    city: local.city,
    fonte: "auto",
  };
}

module.exports = { gerarConteudo };
