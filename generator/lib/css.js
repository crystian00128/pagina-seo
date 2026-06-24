// Design system profissional para a Quorum Engenharia.
// Baseado nos princípios da skill ui-ux-pro-max (acessibilidade, alvos de toque
// 44px, ícones SVG sem emoji, mobile-first) e do boilerplate de SEO local
// (hero com foto + overlay de marca, cards ricos, timeline, scroll-reveal).
module.exports = function gerarCss(c) {
  return `:root{
  --primaria:${c.primaria};
  --secundaria:${c.secundaria};
  --destaque:${c.destaque};
  --destaque-claro:${c.destaqueClaro || "#5b91f5"};
  --texto:${c.texto};
  --texto-suave:${c.textoSuave || "#51637b"};
  --fundo:#ffffff;
  --fundo-claro:${c.fundoClaro};
  --borda:${c.borda || "#e2e9f3"};
  --wpp:#25d366;
  --wpp-h:#1ebe5a;
  --radius:14px;
  --radius-sm:10px;
  --shadow:0 10px 30px rgba(0,24,48,.10);
  --shadow-lg:0 20px 50px rgba(0,24,48,.16);
  --maxw:1140px;
}
*{margin:0;padding:0;box-sizing:border-box}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:var(--texto);line-height:1.7;background:var(--fundo);-webkit-font-smoothing:antialiased;font-size:16px}
img{max-width:100%;display:block}
a{color:var(--destaque);text-decoration:none}
h1,h2,h3,h4{line-height:1.2;font-weight:800;color:var(--primaria);letter-spacing:-.02em}
.container{max-width:var(--maxw);margin:0 auto;padding:0 22px}
.ico-svg{width:1em;height:1em;display:inline-block;vertical-align:-.125em}

/* Botões */
.btn{display:inline-flex;align-items:center;gap:9px;font-weight:700;border-radius:var(--radius-sm);padding:13px 22px;min-height:46px;transition:.18s;border:none;cursor:pointer;font-size:.97rem;line-height:1}
.btn .ico-svg{width:1.15em;height:1.15em}
.btn-wpp{background:var(--wpp);color:#fff;box-shadow:0 8px 20px rgba(37,211,102,.28)}
.btn-wpp:hover{background:var(--wpp-h);transform:translateY(-2px)}
.btn-ghost{background:rgba(255,255,255,.12);color:#fff;border:1.5px solid rgba(255,255,255,.35);backdrop-filter:blur(4px)}
.btn-ghost:hover{background:rgba(255,255,255,.2)}
.btn-primary{background:var(--destaque);color:#fff}
.btn-primary:hover{background:var(--destaque-claro);transform:translateY(-2px)}
.btn-lg{padding:16px 30px;font-size:1.05rem;min-height:54px}

/* Header claro fixo */
header{position:sticky;top:0;z-index:60;background:rgba(255,255,255,.92);backdrop-filter:blur(10px);border-bottom:1px solid var(--borda)}
.header-in{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 22px;max-width:var(--maxw);margin:0 auto}
.logo img{height:40px;width:auto}
.logo{display:flex;align-items:center}
.header-cta{display:flex;align-items:center;gap:14px}
.header-tel{display:flex;align-items:center;gap:7px;font-weight:700;color:var(--primaria);font-size:.95rem}
.header-tel .ico-svg{color:var(--destaque);width:1.1em;height:1.1em}

/* Hero com foto */
.hero{position:relative;color:#fff;padding:84px 0 76px;overflow:hidden}
.hero-bg{position:absolute;inset:0;z-index:0}
.hero-bg img{width:100%;height:100%;object-fit:cover}
.hero-bg::after{content:"";position:absolute;inset:0;background:linear-gradient(120deg,rgba(0,24,48,.93) 0%,rgba(0,24,48,.82) 45%,rgba(10,42,74,.55) 100%)}
.hero .container{position:relative;z-index:1}
.crumb{font-size:.82rem;color:rgba(255,255,255,.7);margin-bottom:14px;display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.crumb a{color:rgba(255,255,255,.78)}
.crumb .sep{opacity:.5}
.hero h1{font-size:2.45rem;color:#fff;margin-bottom:16px;max-width:880px}
.hero .lead{font-size:1.15rem;color:rgba(255,255,255,.92);max-width:760px;margin-bottom:26px}
.hero-badges{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:30px}
.badge{display:inline-flex;align-items:center;gap:7px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.22);padding:8px 14px;border-radius:50px;font-size:.85rem;font-weight:600}
.badge .ico-svg{color:#7fb0ff}
.hero-cta{display:flex;flex-wrap:wrap;gap:12px}

/* Stats bar */
.stats{background:var(--primaria);color:#fff}
.stats .container{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;padding:26px 22px}
.stat{text-align:center}
.stat b{display:block;font-size:1.8rem;color:#fff;font-weight:800}
.stat span{font-size:.86rem;color:rgba(255,255,255,.72)}

/* Seções */
section.bloco{padding:62px 0}
section.bloco.alt{background:var(--fundo-claro)}
.eyebrow{display:inline-flex;align-items:center;gap:7px;color:var(--destaque);font-weight:700;font-size:.82rem;text-transform:uppercase;letter-spacing:.08em;margin-bottom:10px}
h2{font-size:1.85rem;margin-bottom:14px}
.bloco p{margin-bottom:15px;color:var(--texto-suave);max-width:820px}
.lead-2{font-size:1.08rem;color:var(--texto);font-weight:500}

/* Grid de cards de serviço */
.grid{display:grid;gap:20px}
.grid-3{grid-template-columns:repeat(3,1fr)}
.grid-2{grid-template-columns:repeat(2,1fr)}
.card{position:relative;background:#fff;border:1px solid var(--borda);border-radius:var(--radius);padding:26px;transition:.2s;overflow:hidden}
.card::before{content:"";position:absolute;left:0;top:0;height:3px;width:0;background:var(--destaque);transition:.25s}
.card:hover{box-shadow:var(--shadow);transform:translateY(-4px);border-color:transparent}
.card:hover::before{width:100%}
.chip{width:50px;height:50px;border-radius:13px;background:rgba(46,111,224,.1);color:var(--destaque);display:flex;align-items:center;justify-content:center;margin-bottom:14px}
.chip .ico-svg{width:26px;height:26px}
.card h3{font-size:1.1rem;margin-bottom:7px}
.card p{font-size:.93rem;color:var(--texto-suave);margin:0}
.card-link{display:inline-flex;align-items:center;gap:6px;margin-top:14px;font-weight:700;font-size:.9rem;color:var(--destaque)}
.card-link .ico-svg{transition:.2s}
.card:hover .card-link .ico-svg{transform:translateX(4px)}

/* Lista de benefícios */
.lista-check{list-style:none;display:grid;grid-template-columns:repeat(2,1fr);gap:14px}
.lista-check li{display:flex;gap:11px;align-items:flex-start;font-weight:600;color:var(--texto)}
.lista-check .ico-svg{flex:0 0 24px;width:24px;height:24px;color:#fff;background:var(--destaque);border-radius:50%;padding:5px}

/* Etapas / timeline */
.etapas{display:grid;gap:16px;counter-reset:step}
.etapa{display:flex;gap:18px;align-items:flex-start;background:#fff;border:1px solid var(--borda);border-radius:var(--radius);padding:20px 22px}
.etapa .num{counter-increment:step;flex:0 0 42px;height:42px;background:var(--primaria);color:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1.05rem}
.etapa .num:before{content:counter(step,decimal-leading-zero)}
.etapa h3{font-size:1.05rem;margin-bottom:3px}
.etapa p{font-size:.92rem;color:var(--texto-suave);margin:0}

/* Tags */
.tags{display:flex;flex-wrap:wrap;gap:10px}
.tag{display:inline-flex;align-items:center;gap:7px;background:#fff;border:1px solid var(--borda);border-radius:50px;padding:9px 17px;font-size:.9rem;font-weight:600;color:var(--primaria)}
.tag .ico-svg{color:var(--destaque)}

/* Galeria */
.galeria{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.gal-item{position:relative;border-radius:var(--radius);overflow:hidden;aspect-ratio:4/3;background:var(--fundo-claro)}
.gal-item img{width:100%;height:100%;object-fit:cover;transition:.4s}
.gal-item:hover img{transform:scale(1.07)}
.gal-cap{position:absolute;inset:auto 0 0 0;padding:16px 14px 12px;background:linear-gradient(transparent,rgba(0,24,48,.85));color:#fff}
.gal-cap b{display:block;font-size:.95rem}
.gal-cap span{font-size:.78rem;color:#9ec3ff}

/* FAQ */
.faq details{background:#fff;border:1px solid var(--borda);border-radius:var(--radius-sm);margin-bottom:12px}
.faq summary{padding:17px 20px;font-weight:700;color:var(--primaria);cursor:pointer;list-style:none;position:relative;padding-right:46px;min-height:46px;display:flex;align-items:center}
.faq summary::-webkit-details-marker{display:none}
.faq summary:after{content:"+";position:absolute;right:20px;font-size:1.4rem;color:var(--destaque);font-weight:400}
.faq details[open] summary:after{content:"\\2212"}
.faq .resp{padding:0 20px 17px;color:var(--texto-suave)}

/* Interlinking */
.links-rel{display:grid;grid-template-columns:repeat(3,1fr);gap:11px}
.links-rel a{display:flex;align-items:center;gap:9px;background:#fff;border:1px solid var(--borda);border-radius:var(--radius-sm);padding:14px 16px;font-size:.9rem;font-weight:600;color:var(--primaria);transition:.16s}
.links-rel a .ico-svg{color:var(--destaque)}
.links-rel a:hover{border-color:var(--destaque);transform:translateX(3px)}

/* CTA final com foto */
.cta-final{position:relative;color:#fff;text-align:center;padding:72px 22px;overflow:hidden}
.cta-final .cta-bg{position:absolute;inset:0;z-index:0}
.cta-final .cta-bg img{width:100%;height:100%;object-fit:cover}
.cta-final .cta-bg::after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(0,24,48,.92),rgba(0,24,48,.92))}
.cta-final .container{position:relative;z-index:1}
.cta-final h2{color:#fff;font-size:2rem;margin-bottom:12px}
.cta-final p{color:rgba(255,255,255,.86);max-width:640px;margin:0 auto 26px}

/* Footer */
footer{background:#02101f;color:#9fb3c8;padding:52px 0 26px;font-size:.92rem}
footer h4{color:#fff;margin-bottom:14px;font-size:1rem}
footer a{color:#9fb3c8}
footer a:hover{color:#fff}
.footer-grid{display:grid;grid-template-columns:1.6fr 1fr 1.2fr;gap:34px;margin-bottom:30px}
.footer-logo{font-weight:800;font-size:1.2rem;color:#fff;letter-spacing:.5px;margin-bottom:12px}
.footer-logo span{color:var(--destaque)}
.footer-contato a,.footer-contato span{display:flex;align-items:center;gap:9px;margin-bottom:9px}
.footer-contato .ico-svg{color:var(--destaque)}
.footer-links a{display:block;margin-bottom:8px}
.footer-bottom{border-top:1px solid rgba(255,255,255,.08);padding-top:20px;text-align:center;font-size:.82rem;color:#647a91}

/* WhatsApp flutuante */
.wpp-float{position:fixed;bottom:22px;right:22px;background:var(--wpp);color:#fff;width:58px;height:58px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 24px rgba(37,211,102,.5);z-index:80;transition:.2s}
.wpp-float .ico-svg{width:30px;height:30px}
.wpp-float:hover{transform:scale(1.08)}

/* Scroll reveal */
.reveal{opacity:0;transform:translateY(22px);transition:opacity .6s ease,transform .6s ease}
.reveal.in{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.reveal{opacity:1;transform:none;transition:none}.gal-item img,.btn,.card{transition:none}}

/* Responsivo */
@media(max-width:900px){
  .grid-3{grid-template-columns:repeat(2,1fr)}
  .galeria{grid-template-columns:repeat(2,1fr)}
  .links-rel{grid-template-columns:repeat(2,1fr)}
  .footer-grid{grid-template-columns:1fr 1fr}
}
@media(max-width:640px){
  .hero h1{font-size:1.8rem}
  .hero{padding:60px 0 54px}
  h2{font-size:1.5rem}
  .grid-3,.grid-2,.galeria,.links-rel,.lista-check{grid-template-columns:1fr}
  .stats .container{grid-template-columns:repeat(2,1fr);gap:20px 10px}
  .footer-grid{grid-template-columns:1fr}
  .header-tel{display:none}
  .header-cta .btn span.txt{display:none}
  .header-cta .btn{padding:12px 16px}
}
`;
};
