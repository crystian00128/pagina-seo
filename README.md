# Quorum SEO — Gerador de Site SEO Programático

Gerador de site estático no estilo **SEO Programático** (mesma estratégia da plataforma Pagi):
cruza **serviços × localidades** e produz centenas de páginas HTML otimizadas para o Google,
cada uma com conteúdo único, Schema.org, interlinking e CTA de WhatsApp.

Feito para a **QUORUM ENGENHARIA** (Goiânia/GO), mas 100% reaproveitável para qualquer outro
cliente ou nicho — basta trocar os arquivos de dados.

---

## Como funciona

```
PÁGINAS = SERVIÇOS  ×  LOCALIDADES  (+ home + mapa do site)
```

Atualmente: **11 serviços × 28 localidades = 308 páginas** + home + mapa = **310 páginas**.

Cada página gerada contém:
- Title, meta description, H1 e canonical únicos
- Schema.org: `GeneralContractor` + `FAQPage` + `BreadcrumbList` (JSON-LD)
- Open Graph + geo tags (`geo.region`, `geo.placename`)
- Conteúdo textual variado (motor de variação determinístico)
- Lista de benefícios, aplicações, etapas de trabalho e FAQ
- Interlinking automático (links para serviços/locais relacionados)
- CTA de WhatsApp no topo, no meio e botão flutuante

---

## Estrutura do projeto

```
quorum-seo/
├── config/
│   └── negocio.json        # dados do negócio (nome, contato, cores, slogan)
├── data/
│   ├── servicos.json       # lista de serviços + blocos de conteúdo
│   └── localidades.json    # bairros e cidades atendidas
├── generator/
│   ├── gerar.js            # orquestrador principal
│   ├── servidor.js         # servidor de preview local
│   └── lib/
│       ├── random.js       # aleatoriedade determinística (seeded)
│       ├── conteudo.js     # motor de geração de conteúdo  <-- plugar IA aqui
│       ├── css.js          # estilos
│       ├── template.js     # template da página de serviço
│       └── home.js         # template da home e do mapa do site
└── dist/                   # SAÍDA: site pronto para deploy (gerado)
```

---

## Comandos

```bash
# Gerar o site completo
npm run build           # ou: node generator/gerar.js

# Gerar só um piloto (2 serviços × 5 locais) — útil para testar
npm run piloto          # ou: node generator/gerar.js --piloto

# Pré-visualizar localmente em http://localhost:8080
npm run preview
```

A saída fica na pasta `dist/`, pronta para subir em qualquer hospedagem estática.

---

## Como editar / escalar

- **Adicionar um serviço:** acrescente um objeto em `data/servicos.json`.
- **Adicionar bairro/cidade:** acrescente um objeto em `data/localidades.json`.
- **Trocar contato, cores ou textos:** edite `config/negocio.json`.
- Rode `npm run build` novamente — o número de páginas escala automaticamente.

> Dica: 11 serviços × 50 localidades já daria 550 páginas. O limite é o quanto
> de conteúdo *genuinamente útil* você consegue manter por página.

---

## Plugar IA para conteúdo (próximo passo)

O motor em `generator/lib/conteudo.js` foi feito para ser substituível por um LLM.
A função `gerarConteudoPagina(servico, local, negocio)` retorna a estrutura de blocos.
Basta trocar a geração interna por chamadas a uma API (OpenAI, Claude, Gemini),
mantendo o mesmo formato de retorno. Recomenda-se **cachear** o conteúdo gerado
(salvar em `data/cache/`) para não pagar API a cada build.

---

## Deploy (grátis)

A pasta `dist/` é HTML estático puro. Opções recomendadas:

- **Cloudflare Pages** / **Netlify** / **Vercel**: conecte o repositório,
  defina o comando de build `npm run build` e o diretório de saída `dist`.
- Aponte o domínio (`quorumengenharia.com.br`) para a hospedagem.
- Cadastre o `sitemap.xml` no **Google Search Console** para acelerar a indexação.

---

## Aviso de SEO

O Google penaliza páginas em massa de baixa qualidade ("doorway pages"). Este gerador
foca em variação real de conteúdo, mas o sucesso depende de manter as páginas
**genuinamente úteis** (dados locais verdadeiros, serviços reais). Use com responsabilidade.


---

## Atualização de design (v2) — identidade visual da Quorum

O site foi reestilizado com base na skill **ui-ux-pro-max** e no boilerplate de
SEO local, usando a identidade visual real da Quorum Engenharia:

- **Paleta da marca** extraída da logo: preto `#000000` + azul-marinho `#001830`,
  com azul de destaque `#2e6fe0` para links, ícones e CTAs.
- **Logo oficial** no header (versão horizontal) e no favicon (símbolo).
- **Hero com foto real de obra** + overlay em degradê na cor da marca.
- **Ícones SVG de traço** (sem emoji — anti-pattern de UX), em `generator/lib/icons.js`.
- **Galeria de obras reais** (fotos de casas, galpões e showroom) com hover zoom.
- **Tipografia** Plus Jakarta Sans, **barra de estatísticas**, **timeline de processo**
  e **scroll-reveal** respeitando `prefers-reduced-motion`.
- **Acessibilidade**: contraste alto, alvos de toque de 46px+, `alt` e `aria-label`.

### Onde ficam os assets

```
public/
└── assets/
    ├── logo-horizontal.png   # logo p/ header
    ├── logo-mark.png         # símbolo p/ favicon / og
    └── img/                  # fotos reais de obras (casa-*, galpao-*, showroom-*)
```

O gerador copia `public/` para `dist/` automaticamente a cada build, então as
imagens entram no deploy junto com as páginas. Para trocar fotos ou logo, basta
substituir os arquivos em `public/assets/` (mantendo os nomes) ou editar as
referências em `config/negocio.json` (campos `marca`, `imagens` e `galeria`).


---

## Integração com IA (geração de conteúdo)

O gerador pode produzir o conteúdo das páginas via IA (API compatível com
Anthropic — funciona com o **Claude Code Router** local, o mesmo do `llm.txt`).

> **Importante:** o endpoint do `llm.txt` é `http://127.0.0.1:20128` — ou seja,
> roda na **sua máquina**. Por isso a geração com IA precisa ser executada
> **localmente** (não num servidor remoto que não enxerga o seu `127.0.0.1`).

### Como usar

1. Garanta que o seu Claude Code Router esteja rodando (porta do `llm.txt`).
2. Forneça a configuração de uma destas formas:
   - **Variáveis de ambiente** (recomendado): `ANTHROPIC_BASE_URL`,
     `ANTHROPIC_AUTH_TOKEN`, `ANTHROPIC_DEFAULT_SONNET_MODEL`.
   - **Arquivo local** `config/ia.local.json` (copie de `config/ia.local.example.json`).
     Esse arquivo é **ignorado pelo git** — nunca será commitado.
3. Rode:
   ```bash
   npm run build:ia        # site completo com conteúdo de IA
   npm run piloto:ia       # piloto (poucas páginas) para testar
   ```

### Como funciona / segurança

- Cada página gerada pela IA é **cacheada** em `data/cache/<slug>.json`
  (pasta ignorada pelo git). Builds seguintes reusam o cache → você não paga/
  recalcula o mesmo conteúdo. Apague a pasta para regenerar.
- Se a IA não estiver configurada ou falhar, o gerador **cai automaticamente no
  motor determinístico** (sem quebrar o build).
- **Nenhum token fica no código nem no repositório.** Os arquivos
  `config/ia.local.json`, `.env` e `data/cache/` estão no `.gitignore`.

> ⚠️ O token presente no `llm.txt` do repositório `.claude` ficou exposto no
> histórico do git. Recomenda-se **revogar/rotacionar** esse token.


---

## 🔴 AÇÃO DE SEGURANÇA NECESSÁRIA — rotacione a chave do Kiro

Uma chave `ksk_...` foi commitada por engano no arquivo `key kiro` (já removido
deste commit). Como o git guarda o histórico, **a chave continua visível em
commits antigos**. Por isso:

1. Acesse [app.kiro.dev/settings/api-keys](https://app.kiro.dev/settings/api-keys)
   e **revogue/exclua** a chave antiga.
2. **Gere uma nova chave** e use-a APENAS como GitHub Secret (passo abaixo).
3. Nunca coloque a chave em arquivos do repositório.

---

## Publicação automática com IA (GitHub Actions + Kiro CLI + Netlify)

O workflow `.github/workflows/build-deploy.yml` gera o site com conteúdo de IA
(via **Kiro CLI headless**) e publica no Netlify — **sem depender do seu PC**.

### 1) Adicione os Secrets no GitHub
Repositório → **Settings → Secrets and variables → Actions → New repository secret**:

| Secret | Onde obter |
|---|---|
| `KIRO_API_KEY` | Nova chave `ksk_...` em app.kiro.dev/settings/api-keys |
| `NETLIFY_AUTH_TOKEN` | Netlify → User settings → Applications → New access token |
| `NETLIFY_SITE_ID` | Netlify → Site settings → General → **Site ID** (API ID) |

### 2) Desative o build automático do Netlify (importante!)
Se o Netlify estiver conectado ao repositório pelo Git dele, ele faria um build
**sem IA** e sobrescreveria o deploy. Em **Netlify → Site → Build & deploy →
Continuous deployment**, use **"Stop builds"** (ou Build command vazio). Quem
publica passa a ser o GitHub Actions.

### 3) Rode
- Automático: a cada `push` na `main` que altere `config/`, `data/`, `generator/` ou `public/`.
- Manual: aba **Actions → "Gerar site com IA (Kiro)..." → Run workflow**.

### Como funciona / custos
- O provedor **`kiro-cli`** (em `generator/lib/conteudo-ia.js`) roda
  `kiro-cli chat --no-interactive` e extrai o JSON do conteúdo.
- O **cache** (`data/cache/`) é preservado entre execuções pelo `actions/cache`,
  então **só páginas novas/alteradas consomem créditos**.
- Modelo padrão: **Claude Opus** (`claude-opus-4.6`). Para reduzir custo no
  volume, troque por um modelo mais barato no step "Definir modelo padrão".
- Se a IA falhar, o gerador cai no **motor determinístico** (build não quebra).

### Rodar localmente (na sua máquina, sem CI)
```bash
export KIRO_API_KEY=ksk_sua_nova_chave
kiro-cli settings chat.defaultModel claude-opus-4.6
IA_PROVIDER=kiro-cli npm run piloto:ia   # testa poucas páginas
IA_PROVIDER=kiro-cli npm run build:ia    # site completo
```
