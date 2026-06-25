// ============================================================
// MOTOR DE CONTEÚDO VIA IA — dois provedores selecionáveis:
//
//  1) "kiro-cli"      -> roda o Kiro CLI em modo headless (KIRO_API_KEY).
//                        Funciona LOCAL e em CI/CD (GitHub Actions). RECOMENDADO.
//  2) "anthropic-http"-> chama um endpoint Anthropic-compatible (ex.: Claude
//                        Code Router / 9router em http://127.0.0.1:.../v1).
//
// Seleção do provedor (env IA_PROVIDER) ou detecção automática:
//   - KIRO_API_KEY definido        -> kiro-cli
//   - ANTHROPIC_BASE_URL definido  -> anthropic-http
//
// NENHUM token fica no código. Defina por variáveis de ambiente
// (GitHub Secrets em CI) ou em config/ia.local.json (ignorado pelo git).
//
// Cada página é cacheada em data/cache/<slug>.json (ignorado pelo git) para
// não pagar/recalcular o mesmo conteúdo. Apague a pasta para regenerar.
// ============================================================

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { gerarConteudoPagina } = require("./conteudo"); // fallback determinístico

const ROOT = path.resolve(__dirname, "..", "..");
const CACHE_DIR = path.join(ROOT, "data", "cache");
const J_INI = "<<<JSON>>>";
const J_FIM = "<<<FIM>>>";

// ---- carrega config (env > config/ia.local.json) ----
function carregarConfigIA() {
  const cfg = {
    provider: process.env.IA_PROVIDER || null,
    baseUrl: process.env.ANTHROPIC_BASE_URL,
    token: process.env.ANTHROPIC_AUTH_TOKEN,
    model: process.env.ANTHROPIC_DEFAULT_SONNET_MODEL || process.env.ANTHROPIC_DEFAULT_OPUS_MODEL,
    kiroApiKey: process.env.KIRO_API_KEY,
    kiroBin: process.env.KIRO_CLI_BIN || "kiro-cli",
  };
  const local = path.join(ROOT, "config", "ia.local.json");
  if (fs.existsSync(local)) {
    try {
      const j = JSON.parse(fs.readFileSync(local, "utf8"));
      const env = j.env || j;
      cfg.baseUrl = cfg.baseUrl || env.ANTHROPIC_BASE_URL;
      cfg.token = cfg.token || env.ANTHROPIC_AUTH_TOKEN;
      cfg.model = cfg.model || env.ANTHROPIC_DEFAULT_SONNET_MODEL || env.ANTHROPIC_DEFAULT_OPUS_MODEL;
      cfg.kiroApiKey = cfg.kiroApiKey || env.KIRO_API_KEY;
      cfg.provider = cfg.provider || env.IA_PROVIDER;
    } catch (e) {
      console.warn("[IA] config/ia.local.json inválido:", e.message);
    }
  }
  // detecção automática do provedor
  if (!cfg.provider) {
    if (cfg.kiroApiKey) cfg.provider = "kiro-cli";
    else if (cfg.baseUrl && cfg.token) cfg.provider = "anthropic-http";
  }
  return cfg;
}

function iaDisponivel(cfg) {
  if (cfg.provider === "kiro-cli") return Boolean(cfg.kiroApiKey);
  if (cfg.provider === "anthropic-http") return Boolean(cfg.baseUrl && cfg.token && cfg.model);
  return false;
}

// ---- prompt (pede JSON delimitado por marcas, fácil de extrair) ----
function montarPrompt(servico, local, negocio) {
  const ondeAtende = local.tipo === "bairro" ? `no bairro ${local.nome}, em ${local.cidade}` : `em ${local.nome}`;
  return `Você é redator de SEO especializado em engenharia civil e construção no Brasil.
Escreva o conteúdo de UMA página de site para a empresa "${negocio.nome}" sobre o serviço "${servico.nome}" ${ondeAtende} (${negocio.atuacao.estado}).

Contexto da empresa: ${negocio.descricao}
Diferenciais: ${negocio.diferenciais.join("; ")}.
Serviço/keyword principal: "${servico.keyword}". Subserviços: ${servico.subservicos.join(", ")}.

Regras: Português do Brasil, tom profissional e humano, sem repetição; mencione o local de forma natural (sem keyword stuffing); conteúdo útil e específico; NÃO invente CREA, CNPJ, telefones nem preços.

IMPORTANTE: responda SOMENTE com um JSON válido, sem nenhum texto antes ou depois, delimitado EXATAMENTE pelas marcas ${J_INI} e ${J_FIM}, neste formato:
${J_INI}
{"title":"até 60 caracteres","metaDescription":"até 155 caracteres","h1":"H1 da página","intro":"abertura 2-3 frases","secoes":[{"titulo":"h2","paragrafos":["p","p"]},{"titulo":"h2","paragrafos":["p"]}],"faq":[{"q":"pergunta","a":"resposta"},{"q":"pergunta","a":"resposta"},{"q":"pergunta","a":"resposta"}]}
${J_FIM}`;
}

// ---- extrai o JSON da resposta (marcas -> chaves -> erro) ----
function extrairJson(txt) {
  let bloco = null;
  const i = txt.indexOf(J_INI);
  const f = txt.lastIndexOf(J_FIM);
  if (i !== -1 && f !== -1 && f > i) {
    bloco = txt.slice(i + J_INI.length, f);
  } else {
    const m = txt.match(/\{[\s\S]*\}/);
    if (m) bloco = m[0];
  }
  if (!bloco) throw new Error("resposta sem JSON reconhecível");
  return JSON.parse(bloco.trim());
}

// ---- provedor 1: Kiro CLI headless ----
function chamarKiroCli(cfg, prompt) {
  const r = spawnSync(
    cfg.kiroBin,
    ["chat", "--no-interactive", "--trust-tools=read,grep", prompt],
    { encoding: "utf8", maxBuffer: 20 * 1024 * 1024, env: { ...process.env, KIRO_API_KEY: cfg.kiroApiKey } }
  );
  if (r.error) throw new Error("falha ao executar " + cfg.kiroBin + ": " + r.error.message);
  if (r.status !== 0) throw new Error("kiro-cli status " + r.status + " " + (r.stderr || "").slice(0, 200));
  return extrairJson(r.stdout || "");
}

// ---- provedor 2: HTTP Anthropic-compatible (9router) ----
async function chamarAnthropicHttp(cfg, prompt) {
  const url = cfg.baseUrl.replace(/\/+$/, "") + "/messages";
  const resp = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": cfg.token,
      authorization: "Bearer " + cfg.token,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({ model: cfg.model, max_tokens: 2000, messages: [{ role: "user", content: prompt }] }),
  });
  if (!resp.ok) throw new Error("HTTP " + resp.status + " " + (await resp.text()).slice(0, 200));
  const data = await resp.json();
  const txt = Array.isArray(data.content)
    ? data.content.map((c) => c.text || "").join("")
    : data.choices?.[0]?.message?.content || "";
  return extrairJson(txt);
}

// ---- merge: determinístico como base, IA sobrescreve ----
function mesclar(base, ia) {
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

// ---- API pública ----
async function gerarConteudoPaginaIA(servico, local, negocio, cfg, opts = {}) {
  const base = gerarConteudoPagina(servico, local, negocio);
  const slug = `${servico.slug}-${local.slug}`;
  const cacheFile = path.join(CACHE_DIR, slug + ".json");

  if (!opts.noCache && fs.existsSync(cacheFile)) {
    try {
      const cached = JSON.parse(fs.readFileSync(cacheFile, "utf8"));
      return { conteudo: mesclar(base, cached), fonte: "cache" };
    } catch (_) {}
  }
  if (!iaDisponivel(cfg)) return { conteudo: base, fonte: "fallback" };

  try {
    const prompt = montarPrompt(servico, local, negocio);
    const ia = cfg.provider === "kiro-cli" ? chamarKiroCli(cfg, prompt) : await chamarAnthropicHttp(cfg, prompt);
    fs.mkdirSync(CACHE_DIR, { recursive: true });
    fs.writeFileSync(cacheFile, JSON.stringify(ia, null, 2));
    return { conteudo: mesclar(base, ia), fonte: "ia" };
  } catch (e) {
    console.warn(`[IA] falha em ${slug} (${cfg.provider}): ${e.message} -> usando fallback`);
    return { conteudo: base, fonte: "erro-fallback" };
  }
}

module.exports = { carregarConfigIA, iaDisponivel, gerarConteudoPaginaIA, CACHE_DIR };
