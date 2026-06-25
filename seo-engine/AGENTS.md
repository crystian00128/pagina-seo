# AGENTS.md — Instruções para ferramentas de IA (Codex, Claude Code, Antigravity, etc.)

Você é um agente de IA operando dentro do **SEO Engine**: um motor que gera um site
de SEO programático (centenas/milhares de páginas otimizadas) para **qualquer nicho**.

Seu trabalho ao receber um pedido como *"crie o site da empresa X"*:

1. **Preencher os dados** (sem inventar — pergunte ao usuário o que faltar).
2. **Criar/ajustar o design** (um *tema* em HTML+CSS, do jeito que você quiser).
3. **Rodar o build**. O motor cuida do resto (multiplicação de páginas, SEO,
   interlinking, schema, sitemap, robots).

NÃO reescreva a lógica do motor (`engine/`). Você só mexe em **dados** e **temas**.

---

## Mapa do projeto

```
config/site.json        -> TODOS os dados do cliente (nome, contato, cores, endereço, IA...)
config/site.example.json-> exemplo preenchido (referência)
data/services.json      -> lista de serviços (o "eixo 1" das páginas)
data/locations.json     -> lista de bairros/cidades (o "eixo 2" das páginas)
public/assets/          -> imagens do cliente (logo, fotos) — coloque aqui
themes/<nome>/          -> o DESIGN (HTML com lacunas + CSS). Você cria/edita aqui.
engine/                 -> o motor (NÃO EDITAR). Lê tudo acima e gera dist/.
dist/                   -> resultado final (site pronto para publicar)
```

**Quantidade de páginas = nº de serviços × nº de localidades.**
Ex.: 5 serviços × 10 bairros = 50 páginas. 20 × 50 = 1000 páginas.
Para mais/menos páginas, adicione/remova itens em `services.json` e `locations.json`.

---

## Passo a passo para criar um site

1. **Dados do negócio** → edite `config/site.json` (use `site.example.json` como molde).
   Não deixe campos de avaliação (`rating`) ativos sem nota real do Google Meu Negócio.
2. **Serviços** → edite `data/services.json`. Cada serviço:
   `{ "slug", "name", "short", "keywords":[], "applications":[], "benefits":[] }`
   - **Variações de palavra-chave (opcional, recomendado):** adicione `"variations": [{ "slug", "name" }]`
     para criar páginas extras de termos relacionados (ex.: "Dedetizacao de Baratas",
     "Dedetizacao 24 Horas"). Cada variação vira uma página a mais e entra no interlinking.
3. **Localidades** → edite `data/locations.json`. Cada item:
   `{ "slug", "name", "city", "type":"bairro|cidade", "region" }`
4. **Imagens** → coloque logo/fotos em `public/assets/` (caminhos batem com `config`).
   Opcional: `npm install sharp && npm run webp` converte para WebP (mais leve).
5. **Design (tema)** → crie `themes/<nome>/` com `home.html`, `service.html`,
   `sitemap.html`, `styles.css`. Aponte `site.theme` no config para esse nome.
   Use o tema `default/` como referência. **Regras do molde em `themes/README.md`.**
6. **Gerar** → `npm run build` (sem IA) ou `npm run build:ai` (com IA).
7. **Ver** → `npm run preview` e abra http://localhost:5000

---

## A regra de ouro do design (contrato do tema)

O design é HTML normal. Onde entra conteúdo dinâmico, use **3 marcações**:

- Lacuna: `{{ CHAVE }}`
- Lista que repete: `<!-- @repeat:lista --> ... {{campo}} ... <!-- @endrepeat -->`
- Bloco condicional: `<!-- @if:flag --> ... <!-- @endif -->`

Duas lacunas **obrigatórias** no `<head>` (o motor injeta SEO/Schema):
`{{SEO}}` e `{{SCHEMA}}`.

A lista completa de lacunas disponíveis está em **`themes/README.md`**. Sempre inclua:
- o menu (`{{NAV}}`), o WhatsApp (`{{WHATSAPP_LINK}}`), o telefone (`tel:{{PHONE}}`),
- os blocos de **interlinking** (`{{INTERLINK_SERVICES}}` e `{{INTERLINK_LOCATIONS}}`),
- os links do rodapé (`{{FOOTER_SERVICES}}`, `{{FOOTER_LOCATIONS}}`),
- as seções (`@repeat:sections`) e o FAQ (`@repeat:faq`).
Esses itens são o que faz o site ranquear — não os remova do tema.

---

## Conteúdo com IA (opcional)

Em `config/site.json` → bloco `ai`:
- `enabled: false` → textos automáticos do motor (grátis, bons, variados).
- `enabled: true` + `provider`:
  - `"command"` → roda QUALQUER CLI. Ex.: `commandTemplate: "claude -p {PROMPT_FILE}"`
    ou `"codex exec {PROMPT_FILE}"`. O motor passa o prompt e lê a resposta.
  - `"anthropic"` / `"openai"` → usa API (chave em `.env`).
  - `"kiro-cli"` → Kiro CLI headless.
- A IA responde em linhas marcadas (`@TITLE@`, `@INTRO@`, `@SEC@`, `@P@`, `@FAQ@`).
- Cache em `data/cache/<slug>.json` → não paga 2x pela mesma página.
- Teste barato: `IA_LIMIT=10 npm run build:ai` (só 10 páginas com IA).

---

## O que o motor já entrega (não precisa reimplementar)

Títulos/descrições/H1 dinâmicos, **interlinking cruzado**, Schema.org
(LocalBusiness, Service, FAQPage, BreadcrumbList, GeoCoordinates, OpeningHours,
AggregateRating), `sitemap.xml` (com prioridade/lastmod), `robots.txt`, canonical, Open Graph,
telefone clicável, menu de navegação, **variações de palavra-chave**, **página 404**,
**minificação de HTML + cache de assets (PageSpeed)** e estrutura de URL configurável
(`urls.structure`: `flat` ou `folders`).

Para publicar, veja `DEPLOY.md` (Netlify arrastar-soltar, GitHub Actions ou outra hospedagem).
`netlify.toml` e `.github/workflows/deploy.yml` já vêm prontos.
