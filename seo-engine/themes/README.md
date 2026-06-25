# Como criar um tema (design)

Um tema é uma pasta `themes/<nome>/` com 4 arquivos:

```
home.html       -> molde da página inicial
service.html    -> molde da página de serviço (a que se multiplica)
sitemap.html    -> molde do mapa do site
styles.css      -> o CSS (pode ter o visual que você quiser)
assets/         -> (opcional) imagens próprias do tema
```

Para ativar: em `config/site.json` defina `"site": { "theme": "<nome>" }`.

O design é **HTML normal**. Onde entra conteúdo dinâmico, use as 3 marcações:

| Marcação | Para quê |
|---|---|
| `{{ CHAVE }}` | uma lacuna simples (texto) |
| `<!-- @repeat:lista --> ... <!-- @endrepeat -->` | repetir um bloco para cada item |
| `<!-- @if:flag --> ... <!-- @endif -->` | mostrar o bloco só se a flag for verdadeira |

---

## Lacunas disponíveis em TODAS as páginas

**Marca/visual:** `{{SITE_NAME}}` `{{SHORT_NAME}}` `{{DOMAIN}}` `{{LANG}}` `{{LOGO}}`
`{{LOGO_MARK}}` `{{TAGLINE}}` `{{TAGLINE_ALT}}` `{{DESCRIPTION}}` `{{HERO_IMAGE}}` `{{CTA_IMAGE}}`
`{{COLOR_PRIMARY}}` `{{COLOR_ACCENT}}` `{{COLOR_DARK}}` `{{COLOR_LIGHT}}` `{{COLOR_TEXT}}`
`{{COLOR_MUTED}}` `{{COLOR_BORDER}}` `{{FONT_HEADING}}` `{{FONT_BODY}}` `{{YEAR}}` `{{REGION}}`

**Contato/CTA:** `{{WHATSAPP_LINK}}` `{{WHATSAPP_DISPLAY}}` `{{PHONE}}` `{{PHONE_DISPLAY}}`
`{{EMAIL}}` `{{INSTAGRAM}}` `{{INSTAGRAM_URL}}` `{{CTA_PRIMARY}}` `{{CTA_SHORT}}` `{{CTA_CALL}}`

**SEO (obrigatórias no `<head>`):** `{{SEO}}` (meta tags) e `{{SCHEMA}}` (dados estruturados).

**Navegação/rodapé:** `{{NAV}}` (lista de serviços em `<li>`), `{{FOOTER_SERVICES}}`, `{{FOOTER_LOCATIONS}}`.

**Flags condicionais (`@if`):** `HAS_PHONE` `HAS_ADDRESS` `HAS_HOURS` `HAS_MAPS` `HAS_RATING`
e os valores `{{ADDRESS}}` `{{HOURS_TEXT}}` `{{MAPS_EMBED}}` `{{RATING_VALUE}}` `{{RATING_COUNT}}`.

---

## Só na página de serviço (`service.html`)

- Texto: `{{TITLE}}` `{{META_DESCRIPTION}}` `{{H1}}` `{{INTRO}}` `{{SERVICE}}` `{{LOCATION}}` `{{CITY}}`
- Listas em `<li>`: `{{APLICACOES}}` `{{BENEFICIOS}}`
- **Interlinking (não remova!):** `{{INTERLINK_SERVICES}}` (outros serviços, mesmo local)
  e `{{INTERLINK_LOCATIONS}}` (mesmo serviço, outros locais)
- Seções (repete): `<!-- @repeat:sections --> <h2>{{title}}</h2>{{paragraphsHtml}} <!-- @endrepeat -->`
- FAQ (repete): `<!-- @repeat:faq --> <summary>{{q}}</summary><p>{{a}}</p> <!-- @endrepeat -->`

## Só na home (`home.html`)

- `{{DIFERENCIAIS}}` (lista em `<li>`)
- Serviços (repete): `<!-- @repeat:servicos --> {{SERVICE}} {{SERVICE_SHORT}} {{SERVICE_LINK}} <!-- @endrepeat -->`
- Localidades (repete): `<!-- @repeat:localidades --> {{LOCATION}} {{LOCATION_LINK}} <!-- @endrepeat -->`

## Só no mapa (`sitemap.html`)

- Páginas (repete): `<!-- @repeat:paginas --> <a href="{{LINK}}">{{TEXTO}}</a> <!-- @endrepeat -->`

---

> Dica para IA de design: copie o tema `default/`, mantenha as MESMAS lacunas e reescreva
> só o HTML/CSS com o visual desejado. Assim o motor continua preenchendo tudo certo.
