// Motor de conteúdo: gera texto único e variado por página.
// Estratégia: pools grandes de frases-modelo + dados do serviço/local,
// selecionados por uma seed determinística (serviço+local).
//
// >>> PONTO DE EXTENSÃO PARA IA <<<
// Quando você tiver chave de LLM, basta substituir as funções gerarSecaoX
// por chamadas à API passando {servico, local, negocio}. A estrutura de
// retorno (array de blocos {tipo, ...}) já está pronta pra isso.

const { Rng } = require("./random");

function cap(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// Lista em texto natural: "a, b e c"
function listaNatural(arr) {
  if (arr.length === 1) return arr[0];
  return arr.slice(0, -1).join(", ") + " e " + arr[arr.length - 1];
}

function gerarTitulo(servico, local, rng) {
  const t = [
    `${servico.nome} em ${local.nome}`,
    `${servico.nome} em ${local.nome} - ${negocioNomeCurto}`,
    `${servico.nome} ${local.nome} | ${negocioNomeCurto}`,
  ];
  return rng.pick([
    `${servico.nome} em ${local.nome} | Quorum Engenharia`,
    `${servico.nome} em ${local.nome} - Orçamento Rápido | Quorum Engenharia`,
    `${servico.nome} em ${local.nome} | Quorum Engenharia`,
  ]);
}

let negocioNomeCurto = "Quorum Engenharia";

function gerarMetaDescription(servico, local, rng) {
  const aberturas = [
    `${servico.nome} em ${local.nome}`,
    `Precisa de ${servico.keyword} em ${local.nome}?`,
    `${servico.nome} para ${local.cidade}`,
  ];
  const meios = [
    "com planejamento, qualidade técnica e segurança",
    "com engenharia especializada e prazos cumpridos",
    "com atendimento técnico e soluções sob medida",
    "do projeto à entrega, com compromisso e organização",
  ];
  const fechamentos = [
    "Solicite seu orçamento pelo WhatsApp.",
    "Peça um orçamento sem compromisso.",
    "Fale com a Quorum Engenharia e solicite um orçamento.",
  ];
  return `${rng.pick(aberturas)} ${rng.pick(meios)}. ${rng.pick(fechamentos)}`.slice(0, 158);
}

// Parágrafo de abertura (lead)
function paragrafoIntro(servico, local, negocio, rng) {
  const ondeAtende =
    local.tipo === "bairro"
      ? `no ${local.nome}, em ${local.cidade}`
      : `em ${local.nome} e região`;

  const variantes = [
    `A ${negocio.nome} é referência em ${servico.keyword} ${ondeAtende}. ` +
      `Atuamos com ${listaNatural(rng.sample(servico.subservicos, 3))}, sempre com ${rng.pick(["planejamento detalhado", "rigor técnico", "foco na segurança", "compromisso com o prazo"])} e acabamento profissional.`,

    `Procurando ${servico.keyword} ${ondeAtende}? A ${negocio.nome} oferece soluções completas, ` +
      `desde ${rng.pick(servico.subservicos)} até ${rng.pick(servico.subservicos)}, com a qualidade técnica que a sua obra precisa.`,

    `Quando o assunto é ${servico.keyword} ${ondeAtende}, contar com uma equipe especializada faz toda a diferença. ` +
      `A ${negocio.nome} entrega ${listaNatural(rng.sample(servico.beneficios, 2))}, com atendimento próximo e transparente.`,

    `A ${negocio.nome} executa ${servico.keyword} ${ondeAtende} unindo engenharia, planejamento e ` +
      `${rng.pick(["mão de obra qualificada", "tecnologia construtiva", "gestão de obra eficiente"])}. ` +
      `Cada projeto é tratado com a atenção que ele merece, do orçamento à entrega final.`,
  ];
  return rng.pick(variantes);
}

// Seção: sobre o serviço
function paragrafoSobre(servico, local, negocio, rng) {
  const p1 = rng.pick([
    `${cap(servico.keyword)} exige conhecimento técnico, equipamentos adequados e uma equipe que entende cada etapa do processo. ` +
      `Em ${local.nome}, a ${negocio.nome} aplica metodologia comprovada para garantir resultados duradouros e dentro do orçamento previsto.`,
    `Cada obra de ${servico.keyword} tem suas particularidades. Por isso, em ${local.nome}, começamos com uma análise técnica detalhada antes de qualquer execução, ` +
      `garantindo que a solução seja exatamente o que o seu projeto precisa.`,
    `Na ${negocio.nome}, ${servico.keyword} é tratado com seriedade do primeiro contato à entrega. ` +
      `Nossos clientes em ${local.nome} contam com transparência no orçamento, clareza no cronograma e qualidade em cada detalhe.`,
  ]);

  const p2 = rng.pick([
    `Trabalhamos com ${listaNatural(servico.subservicos)}, sempre seguindo normas técnicas e priorizando a segurança da obra. ` +
      `Isso garante que o resultado final seja sólido, seguro e feito para durar.`,
    `Entre as soluções que oferecemos estão ${listaNatural(rng.sample(servico.subservicos, 4))}. ` +
      `Tudo executado por profissionais experientes e acompanhado de perto pela nossa equipe técnica.`,
    `Nosso portfólio de ${servico.keyword} inclui ${listaNatural(rng.sample(servico.subservicos, 3))} e muito mais, ` +
      `sempre adaptado à realidade e ao orçamento de cada cliente em ${local.cidade}.`,
  ]);

  return [p1, p2];
}

// Seção: contexto local
function paragrafoLocal(servico, local, negocio, rng) {
  const contexto =
    local.tipo === "bairro"
      ? `O ${local.nome} é um dos bairros atendidos pela ${negocio.nome} na ${local.regiao}. ` +
        `Conhecemos bem a região e isso agiliza desde a visita técnica até a logística da obra.`
      : `${local.nome} faz parte da ${local.regiao} e é uma das cidades atendidas pela ${negocio.nome}. ` +
        `Nossa proximidade com a região garante agilidade no atendimento e no andamento da obra.`;

  const p2 = rng.pick([
    `Atender ${local.nome} de perto significa resposta mais rápida para orçamentos, visitas técnicas e acompanhamento da obra. ` +
      `Seja para um projeto residencial, comercial ou industrial, estamos prontos para atender.`,
    `Estar próximo de ${local.nome} permite que a ${negocio.nome} ofereça um atendimento ágil e personalizado, ` +
      `com deslocamento rápido e acompanhamento constante de cada fase da obra.`,
    `Para quem está em ${local.nome}, a ${negocio.nome} oferece um atendimento técnico de confiança, ` +
      `com orçamento transparente e prazos realistas — sem surpresas no meio do caminho.`,
  ]);

  return [contexto, p2];
}

// Seção: como funciona / etapas
function etapasTrabalho(servico, local, rng) {
  const todas = [
    { t: "Contato e entendimento", d: `Você fala com a nossa equipe pelo WhatsApp e explica a necessidade da sua obra em ${local.nome}.` },
    { t: "Visita técnica", d: `Avaliamos o local, tiramos medidas e identificamos os detalhes técnicos do projeto de ${servico.keyword}.` },
    { t: "Orçamento transparente", d: `Você recebe um orçamento claro, com escopo, materiais e prazo bem definidos, sem custos escondidos.` },
    { t: "Planejamento da obra", d: `Organizamos cronograma, equipe e materiais para que tudo aconteça no tempo combinado.` },
    { t: "Execução com acompanhamento", d: `Executamos o serviço com equipe qualificada e acompanhamento técnico em cada etapa.` },
    { t: "Entrega e garantia", d: `Entregamos a obra finalizada, revisada e dentro dos padrões de qualidade e segurança.` },
  ];
  // Sempre 4 a 6 etapas, mantendo início e fim coerentes
  const meio = rng.sample(todas.slice(1, 5), rng.int(2, 3));
  return [todas[0], ...meio, todas[5]];
}

// FAQ — perguntas variadas com respostas geradas
function gerarFaq(servico, local, negocio, rng) {
  const banco = [
    {
      q: `A ${negocio.nome} atende ${servico.keyword} em ${local.nome}?`,
      a: `Sim. A ${negocio.nome} atende ${local.nome} e toda a ${local.regiao} com serviços de ${servico.keyword}, ` +
        `para clientes residenciais, comerciais e industriais.`,
    },
    {
      q: `Como solicitar um orçamento de ${servico.keyword}?`,
      a: `É simples: clique no botão de WhatsApp, conte sobre a sua obra em ${local.nome} e a nossa equipe retorna com um orçamento transparente e sem compromisso.`,
    },
    {
      q: `Quanto tempo leva uma obra de ${servico.keyword}?`,
      a: `O prazo depende do tamanho e da complexidade do projeto. Após a visita técnica em ${local.nome}, definimos um cronograma realista e nos comprometemos a cumpri-lo.`,
    },
    {
      q: `A ${negocio.nome} faz visita técnica antes do orçamento?`,
      a: `Sim. Sempre que necessário, realizamos visita técnica em ${local.nome} para avaliar o local e garantir um orçamento preciso para o seu projeto de ${servico.keyword}.`,
    },
    {
      q: `Vocês atendem obras residenciais e comerciais?`,
      a: `Atendemos os três segmentos: residencial, comercial e industrial. Cada projeto de ${servico.keyword} em ${local.nome} recebe uma solução personalizada conforme a necessidade.`,
    },
    {
      q: `O orçamento tem custo?`,
      a: `Não. O orçamento da ${negocio.nome} é gratuito e sem compromisso. Você só decide seguir em frente quando tiver todas as informações em mãos.`,
    },
  ];
  return rng.sample(banco, 4);
}

// Monta todo o conteúdo da página em blocos estruturados
function gerarConteudoPagina(servico, local, negocio) {
  negocioNomeCurto = negocio.nomeCurto;
  const rng = new Rng(`${servico.slug}::${local.slug}`);

  return {
    title: gerarTitulo(servico, local, rng),
    metaDescription: gerarMetaDescription(servico, local, rng),
    h1: servico.h1.replace("{local}", local.nome),
    intro: paragrafoIntro(servico, local, negocio, rng),
    secoes: [
      {
        titulo: rng.pick([
          `${servico.nome}: o que oferecemos em ${local.nome}`,
          `Sobre nosso serviço de ${servico.keyword} em ${local.nome}`,
          `${servico.nome} com qualidade técnica em ${local.nome}`,
        ]),
        paragrafos: paragrafoSobre(servico, local, negocio, rng),
      },
      {
        titulo: rng.pick([
          `Atendimento em ${local.nome} e região`,
          `${servico.nome} perto de você em ${local.nome}`,
          `Por que escolher quem conhece ${local.nome}`,
        ]),
        paragrafos: paragrafoLocal(servico, local, negocio, rng),
      },
    ],
    beneficios: rng.sample(servico.beneficios, Math.min(5, servico.beneficios.length)),
    aplicacoes: servico.aplicacoes,
    etapas: etapasTrabalho(servico, local, rng),
    faq: gerarFaq(servico, local, negocio, rng),
    tituloEtapas: rng.pick([
      "Como funciona o nosso atendimento",
      "Passo a passo da sua obra",
      "Como trabalhamos",
    ]),
    tituloBeneficios: rng.pick([
      `Vantagens de ${servico.keyword}`,
      `Por que escolher a ${negocio.nomeCurto}`,
      "Nossos diferenciais",
    ]),
  };
}

module.exports = { gerarConteudoPagina, listaNatural, cap };
