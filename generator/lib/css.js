// CSS compartilhado por todas as páginas (servido como arquivo único = cacheável).
module.exports = function gerarCss(c) {
  return `:root{
  --primaria:${c.primaria};
  --secundaria:${c.secundaria};
  --destaque:${c.destaque};
  --texto:${c.texto};
  --fundo-claro:${c.fundoClaro};
  --branco:#ffffff;
  --cinza:#64748b;
  --borda:#e2e8f0;
}
*{margin:0;padding:0;box-sizing:border-box}
html{scroll-behavior:smooth}
body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:var(--texto);line-height:1.7;background:var(--branco);-webkit-font-smoothing:antialiased}
img{max-width:100%;display:block}
a{color:var(--destaque);text-decoration:none}
.container{max-width:1080px;margin:0 auto;padding:0 20px}

/* Header */
header{background:var(--primaria);color:#fff;position:sticky;top:0;z-index:50;box-shadow:0 2px 12px rgba(0,0,0,.12)}
.header-in{display:flex;align-items:center;justify-content:space-between;padding:14px 20px;max-width:1080px;margin:0 auto}
.logo{font-weight:800;font-size:1.25rem;letter-spacing:.5px;color:#fff}
.logo span{color:var(--secundaria)}
.btn{display:inline-flex;align-items:center;gap:8px;font-weight:700;border-radius:8px;padding:11px 18px;transition:.2s;border:none;cursor:pointer;font-size:.95rem}
.btn-wpp{background:#25d366;color:#fff}
.btn-wpp:hover{background:#1ebe5a;transform:translateY(-1px)}
.btn-outline{background:transparent;border:2px solid var(--secundaria);color:var(--secundaria)}

/* Hero */
.hero{background:linear-gradient(135deg,var(--primaria) 0%,var(--destaque) 100%);color:#fff;padding:64px 0 56px}
.hero h1{font-size:2.2rem;line-height:1.2;margin-bottom:16px;font-weight:800}
.hero p.lead{font-size:1.15rem;opacity:.95;max-width:760px;margin-bottom:28px}
.hero-badges{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:30px}
.badge{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);padding:7px 14px;border-radius:50px;font-size:.85rem;font-weight:600}
.hero-cta{display:flex;flex-wrap:wrap;gap:12px}

/* Seções */
section.bloco{padding:48px 0}
section.bloco.alt{background:var(--fundo-claro)}
h2{font-size:1.6rem;color:var(--primaria);margin-bottom:18px;font-weight:800}
.bloco p{margin-bottom:16px;color:#334155}

/* Grid de cards */
.grid{display:grid;gap:18px}
.grid-3{grid-template-columns:repeat(3,1fr)}
.grid-2{grid-template-columns:repeat(2,1fr)}
.card{background:#fff;border:1px solid var(--borda);border-radius:12px;padding:22px;transition:.2s}
.card:hover{box-shadow:0 8px 24px rgba(10,37,64,.1);transform:translateY(-2px)}
.card .ico{width:44px;height:44px;background:var(--secundaria);color:#fff;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:1.3rem;margin-bottom:12px;font-weight:700}
.card h3{font-size:1.05rem;color:var(--primaria);margin-bottom:6px}
.card p{font-size:.92rem;color:var(--cinza);margin:0}

/* Lista de benefícios */
.lista-check{list-style:none;display:grid;grid-template-columns:repeat(2,1fr);gap:12px}
.lista-check li{padding-left:30px;position:relative;font-weight:600;color:#334155}
.lista-check li:before{content:"\\2713";position:absolute;left:0;top:0;width:20px;height:20px;background:var(--secundaria);color:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:.7rem}

/* Etapas */
.etapas{counter-reset:step;display:grid;gap:14px}
.etapa{display:flex;gap:16px;align-items:flex-start;background:#fff;border:1px solid var(--borda);border-radius:12px;padding:18px}
.etapa .num{counter-increment:step;flex:0 0 38px;height:38px;background:var(--primaria);color:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800}
.etapa .num:before{content:counter(step)}
.etapa h3{font-size:1rem;color:var(--primaria);margin-bottom:2px}
.etapa p{font-size:.9rem;color:var(--cinza);margin:0}

/* Tags de aplicação */
.tags{display:flex;flex-wrap:wrap;gap:10px}
.tag{background:#fff;border:1px solid var(--borda);border-radius:50px;padding:8px 16px;font-size:.9rem;font-weight:600;color:var(--primaria)}

/* FAQ */
.faq details{background:#fff;border:1px solid var(--borda);border-radius:10px;margin-bottom:12px;padding:0}
.faq summary{padding:16px 18px;font-weight:700;color:var(--primaria);cursor:pointer;list-style:none;position:relative}
.faq summary::-webkit-details-marker{display:none}
.faq summary:after{content:"+";position:absolute;right:18px;font-size:1.3rem;color:var(--secundaria)}
.faq details[open] summary:after{content:"\\2212"}
.faq .resp{padding:0 18px 16px;color:#334155}

/* CTA final */
.cta-final{background:var(--primaria);color:#fff;text-align:center;padding:56px 20px}
.cta-final h2{color:#fff;font-size:1.7rem}
.cta-final p{color:rgba(255,255,255,.85);max-width:600px;margin:0 auto 24px}

/* Interlinking */
.links-rel{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.links-rel a{background:#fff;border:1px solid var(--borda);border-radius:8px;padding:12px 14px;font-size:.88rem;font-weight:600;color:var(--primaria);transition:.15s}
.links-rel a:hover{border-color:var(--secundaria);color:var(--destaque)}

/* Footer */
footer{background:#06192e;color:#cbd5e1;padding:40px 0 24px;font-size:.9rem}
footer h4{color:#fff;margin-bottom:12px;font-size:1rem}
footer a{color:#cbd5e1}
footer a:hover{color:var(--secundaria)}
.footer-grid{display:grid;grid-template-columns:2fr 1fr 1fr;gap:30px;margin-bottom:28px}
.footer-bottom{border-top:1px solid rgba(255,255,255,.1);padding-top:18px;text-align:center;color:#64748b;font-size:.82rem}

/* Botão flutuante WhatsApp */
.wpp-float{position:fixed;bottom:22px;right:22px;background:#25d366;color:#fff;width:60px;height:60px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1.8rem;box-shadow:0 6px 20px rgba(37,211,102,.5);z-index:99;transition:.2s}
.wpp-float:hover{transform:scale(1.08)}

@media(max-width:768px){
  .hero h1{font-size:1.65rem}
  .grid-3,.grid-2,.links-rel{grid-template-columns:1fr}
  .lista-check{grid-template-columns:1fr}
  .footer-grid{grid-template-columns:1fr}
  .header-in .btn span.txt{display:none}
}
`;
};
