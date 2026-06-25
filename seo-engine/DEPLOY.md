# Como publicar o site (3 formas)

Depois de `npm run build`, o site fica pronto na pasta `dist/`.

## 1. Mais facil (arrastar e soltar)
1. Crie conta gratis no Netlify.
2. Rode `npm run build`.
3. Arraste a pasta `dist/` para o painel do Netlify. Pronto, site no ar.

## 2. Automatico (GitHub + Netlify)
1. Suba esta pasta para um repositorio no GitHub.
2. No Netlify, conecte o repositorio. O `netlify.toml` ja define build e publish.
3. Para gerar com IA automaticamente, use o workflow `.github/workflows/deploy.yml`
   e cadastre os secrets `NETLIFY_AUTH_TOKEN`, `NETLIFY_SITE_ID` (e a chave da IA, se usar).

## 3. Outras hospedagens
O resultado e um site estatico (HTML/CSS). Funciona em Vercel, Cloudflare Pages,
GitHub Pages ou qualquer servidor. Basta publicar o conteudo de `dist/`.

## Depois de publicar (importante para o Google)
1. Cadastre o site no **Google Search Console**.
2. Envie o `sitemap.xml` (ex.: `https://seudominio.com.br/sitemap.xml`).
3. Conecte o dominio proprio (passa mais credibilidade que `.netlify.app`).
