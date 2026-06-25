# SEO Engine — motor de site para 1º lugar no Google (sem ADS)

Um **kit de código-fonte** que gera um site de **SEO programático** — dezenas a
milhares de páginas otimizadas (um serviço × uma localidade por página) — para
**qualquer nicho** (dedetizadora, engenharia, advogado, estética, guincho, etc.).

Você guarda esta pasta no seu PC e usa com sua ferramenta de IA favorita
(Codex, Claude Code, Antigravity...). Você preenche os dados da empresa e cria o
design; a IA + o motor fazem o resto.

## O que o motor entrega automaticamente

- Multiplicação de páginas (serviços × localidades) — 50, 500 ou 1000+ páginas
- **Interlinking** (links internos cruzados) — o que faz o Google indexar tudo
- Schema.org rico (empresa, serviço, FAQ, avaliações, horário, GPS)
- `sitemap.xml`, `robots.txt`, canonical, Open Graph
- Telefone clicável + botão de WhatsApp + menu de navegação
- Conteúdo único por página — automático (grátis) **ou** por IA (opcional)
- Imagens em WebP (leves) e visual 100% personalizável (temas)

## Começo rápido (3 comandos)

```bash
npm run build       # gera o site em dist/ (conteúdo automático, sem custo)
npm run preview     # ver em http://localhost:5000
```

Para usar IA no conteúdo: ative `ai.enabled` em `config/site.json` e rode `npm run build:ai`.

## Como criar o site de um cliente

1. Preencha **`config/site.json`** (nome, contato, cores, endereço...). Veja `config/site.example.json`.
2. Liste os serviços em **`data/services.json`** e os bairros/cidades em **`data/locations.json`**.
3. Coloque logo e fotos em **`public/assets/`**.
4. (Design) Crie/edite um tema em **`themes/`** — veja `themes/README.md`.
5. `npm run build` e pronto: o site sai em `dist/`, pronto para publicar (Netlify, Vercel, etc.).

## Para a sua ferramenta de IA

Abra esta pasta no Codex / Claude Code / Antigravity e peça, por exemplo:
*"Leia o AGENTS.md. Crie o site da empresa [nome], nicho [x], em [cidade], com
[serviços] e [bairros]. Faça um tema bonito e rode o build."*

O arquivo **`AGENTS.md`** ensina a IA a operar o motor sem quebrar nada.

## Estrutura

```
config/   dados do cliente        data/     serviços e localidades
public/   imagens do cliente      themes/   designs (HTML+CSS)
engine/   o motor (não editar)    dist/     site gerado
```

## Quantas páginas vou ter?

`nº de serviços × nº de localidades`. Ex.: 8 serviços × 30 bairros = 240 páginas.
É só ajustar as listas em `data/`.
