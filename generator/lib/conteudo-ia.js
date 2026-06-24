// ============================================================
// MOTOR DE CONTEÚDO VIA IA (Anthropic-compatible / Claude Code Router)
//
// Lê a configuração de ambiente (mesma do llm.txt do Claude Code):
//   ANTHROPIC_BASE_URL   ex: http://127.0.0.1:20128/v1
//   ANTHROPIC_AUTH_TOKEN ex: sk-...
//   ANTHROPIC_DEFAULT_SONNET_MODEL (usado por padrão p/ gerar texto)
//
// IMPORTANTE: nenhum token fica no código. Defina as variáveis no seu
// ambiente (o próprio Claude Code já as exporta) ou em config/ia.local.json
// (esse arquivo é ignorado pelo git).
//
// Cada página gerada é CACHEADA em data/cache/<slug>.json para você não
// pagar/recalcular a mesma página em builds seguintes.
// ============================================================

const fs = require("fs");
const path = require("path");
const { gerarConteudoPagina } = require("./conteudo"); // fallback determinístico

const ROOT = path.resolve(__dirname, "..", "..");
const CACHE_DIR = path.join(ROOT, "data", "cache");

// ---- carrega config de IA (env > config/ia.local.json) ----
function carregarConfigIA() {
  let cfg = {
    baseUrl: process.env.ANTHROPIC_BASE_URL,
    token: process.env.ANTHROPIC_AUTH_TOKEN,
    model: process.env.ANTHROPIC_DEFAULT_SONNET_MODEL || process.env.ANTHROPIC_DEFAULT_OPUS_MODEL,
  };
  const local = path.join(ROOT, "config", "ia.local.json");
  if (fs.existsSync(local)) {
    try {
      const j = JSON.parse(fs.readFileSync(local, "utf8"));
      const env = j.env || j;
      cfg.baseUrl = cfg.baseUrl || env.ANTHROPIC_BASE_URL;
      cfg.token = cfg.token || env.ANTHROPIC_AUTH_TOKEN;
      cfg.model = cfg.model || env.ANTHROPIC_DEFAULT_SONNET_MODEL || env.ANTHROPIC_DEFAULT_OPUS_MODEL;
    } catch (e) {
      console.warn("[IA] config/ia.local.json inválido:", e.message);
    }
  }
  return cfg;
}

function iaDisponivel(cfg) {
  return Boolean(cfg.baseUrl && cfg.token && cfg.model);
}

// ---- prompt ----
function montarPrompt(servico, local, negocio) {
  const ondeAtende = local.tipo === "bairro" ? `no bairro ${local.nome}, em ${local.cidade}` : `em ${local.nome}`;
  return `Você é redator de SEO especializado em engenharia civil e construção no Brasil.
Escreva o conteúdo de UMA página de site para a empresa "${negocio.nome}" sobre o serviço "${servico.nome}" ${ondeAtende} (${negocio.atuacao.estado}).

Contexto da empresa:
${negocio.descricao}
Diferenciais: ${negocio.diferenciais.join("; ")}.
Serviço/keyword principal: "${servico.keyword}". Subserviços: ${servico.subservicos.join(", ")}.

Regras de escrita:
- Português do Brasil, tom profissional e humano (não robótico), evite repetição.
- Mencione o local de forma natural, sem encher de palavra-chave (sem keyword stuffing).
- Conteúdo ÚTIL e específico do serviço; nada de promessas falsas.
- Não invente CREA, CNPJ, telefones nem preços.

Responda APENAS com um JSON válido (sem markdown, sem comentários) neste formato exato:
{
  "title": "title da página, até 60 caracteres",
  "metaDescription": "meta description persuasiva, até 155 caracteres",
  "h1": "H1 da página",
  "intro": "parágrafo de abertura, 2-3 frases",
  "secoes": [
    {"titulo": "subtítulo h2", "paragrafos": ["parágrafo", "parágrafo"]},
    {"titulo": "subtítulo h2", "paragrafos": ["parágrafo", "parágrafo"]}
  ],
  "faq": [
    {"q": "pergunta", "a": "resposta"},
    {"q": "pergunta", "a": "resposta"},
    {"q": "pergunta", "a": "resposta"},
    {"q": "pergunta", "a": "resposta"}
  ]
}`;
}

// ---- chamada HTTP (API compatível com Anthropic /v1/messages) ----
async function chamarIA(cfg, prompt) {
  const url = cfg.baseUrl.replace(/\/+$/, "") + "/messages";
  const resp = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": cfg.token,
      authorization: "Bearer " + cfg.token,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: cfg.model,
      max_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!resp.ok) {
    throw new Error("HTTP " + resp.status + " " + (await resp.text()).slice(0, 200));
  }
  const data = await resp.json();
  // formato Anthropic: { content: [ { type:'text', text:'...' } ] }
  const txt = Array.isArray(data.content)
    ? data.content.map((c) => c.text || "").join("")
    : data.choices?.[0]?.message?.content || "";
  const m = txt.match(/\{[\s\S]*\}/);
  if (!m) throw new Error("Resposta da IA sem JSON reconhecível");
  return JSON.parse(m[0]);
}

// ---- merge: usa o determinístico como base e sobrescreve com o da IA ----
function mesclar(base, ia, servico, local) {
  const out = { ...base };
  if (ia.title) out.title = ia.title;
  if (ia.metaDescription) out.metaDescription = ia.metaDescription.slice(0, 158);
  if (ia.h1) out.h1 = ia.h1;
  if (ia.intro) out.intro = ia.intro;
  if (Array.isArray(ia.secoes) && ia.secoes.length) {
    out.secoes = ia.secoes
      .filter((s) => s && s.titulo && Array.isArray(s.paragrafos))
      .map((s) => ({ titulo: s.titulo, paragrafos: s.paragrafos.filter(Boolean) }));
  }
  if (Array.isArray(ia.faq) && ia.faq.length) {
    out.faq = ia.faq.filter((f) => f && f.q && f.a).map((f) => ({ q: f.q, a: f.a }));
  }
  return out;
}

// ---- API pública: gera conteúdo (IA + cache, com fallback) ----
async function gerarConteudoPaginaIA(servico, local, negocio, cfg, opts = {}) {
  const base = gerarConteudoPagina(servico, local, negocio); // estrutura completa garantida
  const slug = `${servico.slug}-${local.slug}`;
  const cacheFile = path.join(CACHE_DIR, slug + ".json");

  // cache hit
  if (!opts.noCache && fs.existsSync(cacheFile)) {
    try {
      const cached = JSON.parse(fs.readFileSync(cacheFile, "utf8"));
      return { conteudo: mesclar(base, cached, servico, local), fonte: "cache" };
    } catch (_) {}
  }

  if (!iaDisponivel(cfg)) {
    return { conteudo: base, fonte: "fallback" };
  }

  try {
    const ia = await chamarIA(cfg, montarPrompt(servico, local, negocio));
    fs.mkdirSync(CACHE_DIR, { recursive: true });
    fs.writeFileSync(cacheFile, JSON.stringify(ia, null, 2));
    return { conteudo: mesclar(base, ia, servico, local), fonte: "ia" };
  } catch (e) {
    console.warn(`[IA] falha em ${slug}: ${e.message} -> usando fallback`);
    return { conteudo: base, fonte: "erro-fallback" };
  }
}

module.exports = { carregarConfigIA, iaDisponivel, gerarConteudoPaginaIA, CACHE_DIR };
