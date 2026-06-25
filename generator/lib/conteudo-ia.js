// ============================================================
// MOTOR DE CONTEÚDO VIA IA — provedores "kiro-cli" e "anthropic-http".
//
// Formato de saída ROBUSTO (à prova de CLI tagarela): em vez de pedir JSON
// (que quebra com aspas/markdown/ANSI), pedimos LINHAS MARCADAS (@TITLE@,
// @H1@, @SEC@, @P@, @FAQ@). O parser ignora qualquer ruído ao redor.
//
// Cache em data/cache/<slug>.json. Fallback determinístico em qualquer falha.
// ============================================================

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { gerarConteudoPagina } = require("./conteudo");

const ROOT = path.resolve(__dirname, "..", "..");
const CACHE_DIR = path.join(ROOT, "data", "cache");

// ---- config (env > config/ia.local.json) ----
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

// ---- prompt em LINHAS MARCADAS (robusto) ----
function montarPrompt(servico, local, negocio) {
  const ondeAtende = local.tipo === "bairro" ? `no bairro ${local.nome}, em ${local.cidade}` : `em ${local.nome}`;
  return `Você é redator de SEO especializado em engenharia civil e construção no Brasil.
Escreva o conteúdo de UMA página de site para a empresa "${negocio.nome}" sobre o serviço "${servico.nome}" ${ondeAtende} (${negocio.atuacao.estado}).
Contexto: ${negocio.descricao}
Diferenciais: ${negocio.diferenciais.join("; ")}. Subserviços: ${servico.subservicos.join(", ")}.
Regras: PT-BR, tom profissional e humano, sem repetição; cite o local naturalmente (sem keyword stuffing); conteúdo útil; NÃO invente CREA, CNPJ, telefones ou preços.

RESPONDA SOMENTE com as linhas marcadas abaixo, NADA antes ou depois, SEM markdown, SEM aspas extras, cada item em UMA única linha (sem quebras de linha dentro do texto):
@TITLE@ título até 60 caracteres
@META@ meta description até 155 caracteres
@H1@ título principal da página
@INTRO@ parágrafo de abertura com 2 a 3 frases
@SEC@ subtítulo da primeira seção
@P@ parágrafo da primeira seção
@P@ outro parágrafo da primeira seção
@SEC@ subtítulo da segunda seção
@P@ parágrafo da segunda seção
@FAQ@ pergunta 1 :: resposta 1
@FAQ@ pergunta 2 :: resposta 2
@FAQ@ pergunta 3 :: resposta 3`;
}

// ---- parser tolerante (ignora ruído, ANSI, e linhas fora do formato) ----
function stripAnsi(s) {
  return s.replace(/\x1B\[[0-9;]*[A-Za-z]/g, "");
}
function parseMarcado(txt) {
  const linhas = stripAnsi(String(txt)).replace(/\r/g, "").split("\n");
  const out = { secoes: [], faq: [] };
  let sec = null;
  for (const raw of linhas) {
    const m = raw.trim().match(/^@([A-Z0-9]+)@\s?(.*)$/);
    if (!m) continue;
    const k = m[1];
    const v = m[2].trim().replace(/^["']|["']$/g, "");
    if (k === "TITLE") out.title = v;
    else if (k === "META") out.metaDescription = v;
    else if (k === "H1") out.h1 = v;
    else if (k === "INTRO") out.intro = v;
    else if (k === "SEC") { sec = { titulo: v, paragrafos: [] }; out.secoes.push(sec); }
    else if (k === "P") { if (!sec) { sec = { titulo: "", paragrafos: [] }; out.secoes.push(sec); } if (v) sec.paragrafos.push(v); }
    else if (k === "FAQ") { const i = v.indexOf("::"); if (i > 0) out.faq.push({ q: v.slice(0, i).trim(), a: v.slice(i + 2).trim() }); }
  }
  if (!out.h1 && !out.intro && out.secoes.length === 0 && out.faq.length === 0) {
    throw new Error("saída da IA sem conteúdo reconhecível (verifique o formato @MARCAS@)");
  }
  return out;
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
  return parseMarcado(r.stdout || "");
}

// ---- provedor 2: HTTP Anthropic-compatible ----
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
  return parseMarcado(txt);
}

// ---- merge: determinístico como base, IA sobrescreve ----
function mesclar(base, ia) {
  const out = { ...base };
  if (ia.title) out.title = ia.title;
  if (ia.metaDescription) out.metaDescription = ia.metaDescription.slice(0, 158);
  if (ia.h1) out.h1 = ia.h1;
  if (ia.intro) out.intro = ia.intro;
  const secoes = (ia.secoes || []).filter((s) => s.titulo && s.paragrafos && s.paragrafos.length);
  if (secoes.length) out.secoes = secoes;
  const faq = (ia.faq || []).filter((f) => f.q && f.a);
  if (faq.length) out.faq = faq;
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
