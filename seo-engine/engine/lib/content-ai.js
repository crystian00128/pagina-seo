// ============================================================
// CONTEUDO VIA IA (opcional, liga/desliga em config.ai.enabled)
// Provedores suportados:
//   - "command"   : roda QUALQUER CLI (claude, codex, kiro-cli...) via commandTemplate
//   - "kiro-cli"  : Kiro CLI headless
//   - "anthropic" : API Anthropic (env ANTHROPIC_API_KEY)
//   - "openai"    : API OpenAI (env OPENAI_API_KEY)
// Saida da IA em LINHAS MARCADAS (robusto, nao quebra como JSON):
//   @TITLE@ / @META@ / @H1@ / @INTRO@ / @SEC@ / @P@ / @FAQ@ (pergunta :: resposta)
// Cache por pagina em data/cache/<slug>.json -> nao paga duas vezes.
// ============================================================
const fs = require("fs");
const path = require("path");
const os = require("os");
const { execSync } = require("child_process");

function stripAnsi(s) {
  return String(s).replace(/\x1b\[[0-9;]*m/g, "");
}

function prompt(cfg, servico, local) {
  const empresa = cfg.site.name;
  return [
    `Voce e redator de SEO. Escreva o conteudo de uma pagina sobre "${servico.name}" em "${local.name}, ${local.city}" para a empresa "${empresa}".`,
    `Nicho/descricao: ${cfg.site.description}`,
    `Tom: profissional, humano, natural, sem exageros. Portugues do Brasil.`,
    `Responda EXATAMENTE neste formato de linhas marcadas (sem comentarios, sem markdown):`,
    `@TITLE@ <titulo SEO ate 60 caracteres>`,
    `@META@ <meta description ate 155 caracteres>`,
    `@H1@ <titulo h1>`,
    `@INTRO@ <paragrafo de introducao>`,
    `@SEC@ <titulo de secao>`,
    `@P@ <paragrafo da secao>`,
    `@P@ <outro paragrafo da secao>`,
    `@SEC@ <outra secao>`,
    `@P@ <paragrafo>`,
    `@FAQ@ <pergunta> :: <resposta>`,
    `@FAQ@ <pergunta> :: <resposta>`,
    `@FAQ@ <pergunta> :: <resposta>`,
  ].join("\n");
}

function parseMarcado(txt) {
  txt = stripAnsi(txt);
  const out = { title: "", metaDescription: "", h1: "", intro: "", sections: [], faq: [] };
  let sec = null;
  for (let raw of txt.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const m = line.match(/^@(\w+)@\s?(.*)$/);
    if (!m) {
      if (sec) sec.paragraphs.push(line);
      continue;
    }
    const tag = m[1].toUpperCase();
    const val = m[2].trim();
    if (tag === "TITLE") out.title = val;
    else if (tag === "META") out.metaDescription = val;
    else if (tag === "H1") out.h1 = val;
    else if (tag === "INTRO") out.intro = val;
    else if (tag === "SEC") { sec = { title: val, paragraphs: [] }; out.sections.push(sec); }
    else if (tag === "P") { if (sec) sec.paragraphs.push(val); }
    else if (tag === "FAQ") {
      const parts = val.split("::");
      if (parts.length >= 2) out.faq.push({ q: parts[0].trim(), a: parts.slice(1).join("::").trim() });
    }
  }
  return out;
}

function valido(c) {
  return c && c.title && c.intro && c.sections.length >= 1 && c.faq.length >= 1;
}

// --- chamadas aos provedores ---
function viaCommand(cfg, texto) {
  const tpl = cfg.ai.commandTemplate || "claude -p {PROMPT_FILE}";
  const tmp = path.join(os.tmpdir(), `seoeng-${Date.now()}-${Math.random().toString(36).slice(2)}.txt`);
  fs.writeFileSync(tmp, texto);
  try {
    const cmd = tpl.includes("{PROMPT_FILE}")
      ? tpl.replace("{PROMPT_FILE}", JSON.stringify(tmp))
      : `${tpl} < ${JSON.stringify(tmp)}`;
    return execSync(cmd, { encoding: "utf8", maxBuffer: 1024 * 1024 * 16, stdio: ["ignore", "pipe", "ignore"] });
  } finally {
    try { fs.unlinkSync(tmp); } catch (e) {}
  }
}

function viaKiroCli(cfg, texto) {
  const bin = process.env.KIRO_CLI_BIN || "kiro-cli";
  const tmp = path.join(os.tmpdir(), `kiro-${Date.now()}.txt`);
  fs.writeFileSync(tmp, texto);
  try {
    return execSync(`${bin} chat --no-interactive < ${JSON.stringify(tmp)}`, {
      encoding: "utf8", maxBuffer: 1024 * 1024 * 16, stdio: ["ignore", "pipe", "ignore"],
    });
  } finally {
    try { fs.unlinkSync(tmp); } catch (e) {}
  }
}

async function viaApi(cfg, texto) {
  const prov = cfg.ai.provider;
  if (prov === "anthropic") {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({ model: cfg.ai.model, max_tokens: 1500, messages: [{ role: "user", content: texto }] }),
    });
    const d = await r.json();
    return (d.content && d.content[0] && d.content[0].text) || "";
  }
  // openai
  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({ model: cfg.ai.model, messages: [{ role: "user", content: texto }] }),
  });
  const d = await r.json();
  return (d.choices && d.choices[0] && d.choices[0].message.content) || "";
}

async function gerarConteudoIA(cfg, servico, local, baseDeterministica, cacheDir) {
  const slug = `${servico.slug}-${local.slug}`;
  const cacheFile = path.join(cacheDir, slug + ".json");

  if (fs.existsSync(cacheFile)) {
    try {
      const cached = JSON.parse(fs.readFileSync(cacheFile, "utf8"));
      return { conteudo: Object.assign({}, baseDeterministica, cached, { fonte: "cache" }), fonte: "cache" };
    } catch (e) {}
  }

  const texto = prompt(cfg, servico, local);
  try {
    let saida;
    const prov = cfg.ai.provider;
    if (prov === "command") saida = viaCommand(cfg, texto);
    else if (prov === "kiro-cli") saida = viaKiroCli(cfg, texto);
    else saida = await viaApi(cfg, texto);

    const parsed = parseMarcado(saida);
    if (!valido(parsed)) throw new Error("conteudo da IA incompleto");
    fs.mkdirSync(cacheDir, { recursive: true });
    fs.writeFileSync(cacheFile, JSON.stringify(parsed, null, 2));
    return { conteudo: Object.assign({}, baseDeterministica, parsed, { fonte: "ia" }), fonte: "ia" };
  } catch (e) {
    return { conteudo: Object.assign({}, baseDeterministica, { fonte: "fallback" }), fonte: "fallback", erro: e.message };
  }
}

module.exports = { gerarConteudoIA };
