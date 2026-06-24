// Ícones SVG de traço (stroke), conforme a skill ui-ux-pro-max:
// "SVG icons (no emoji)". Cada ícone é desenhado em viewBox 24x24 e herda
// a cor via currentColor, podendo ser dimensionado por CSS.

const P = 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';

const ICONS = {
  estrutura: `<path ${P} d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6"/>`,
  cobertura: `<path ${P} d="M3 11l9-7 9 7M5 10v10h14V10M3 11h18"/>`,
  galpao: `<path ${P} d="M3 21V9l9-5 9 5v12M3 21h18M8 21v-7h8v7M3 9h18"/>`,
  obra: `<path ${P} d="M3 21h18M6 21V11l6-4 6 4v10M10 21v-4h4v4M9 11h6"/>`,
  reforma: `<path ${P} d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2-2 2.5-2.5z"/>`,
  casa: `<path ${P} d="M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10"/>`,
  ampliacao: `<path ${P} d="M4 4h7v7H4zM14 14h6v6h-6zM14 8h6M17 5v6M8 14v6M5 17h6"/>`,
  industria: `<path ${P} d="M3 21V10l5 3V10l5 3V7l8 5v9H3z"/>`,
  comercial: `<path ${P} d="M4 9h16l-1-4H5L4 9zm0 0v11h16V9M9 20v-6h6v6"/>`,
  whatsapp: `<path ${P} d="M3 21l1.8-5A8 8 0 1 1 8 19.2L3 21z"/><path ${P} d="M9 8c0 4 3 7 7 7M9 8c0-.5.4-1 1-1s2 2 1.5 2.5S10.5 11 11 12s2 1 2.5.5S15 13 15 14s-.5 1-1 1"/>`,
  check: `<path ${P} d="M20 6L9 17l-5-5"/>`,
  arrow: `<path ${P} d="M5 12h14M13 6l6 6-6 6"/>`,
  pin: `<path ${P} d="M12 21s7-6.3 7-12a7 7 0 1 0-14 0c0 5.7 7 12 7 12z"/><circle ${P} cx="12" cy="9" r="2.5"/>`,
  phone: `<path ${P} d="M5 4h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>`,
  mail: `<rect ${P} x="3" y="5" width="18" height="14" rx="2"/><path ${P} d="M3 7l9 6 9-6"/>`,
  instagram: `<rect ${P} x="3" y="3" width="18" height="18" rx="5"/><circle ${P} cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/>`,
  shield: `<path ${P} d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path ${P} d="M9 12l2 2 4-4"/>`,
  clock: `<circle ${P} cx="12" cy="12" r="9"/><path ${P} d="M12 7v5l3 2"/>`,
  ruler: `<path ${P} d="M4 14L14 4l6 6L10 20z"/><path ${P} d="M8 8l2 2M11 5l2 2M5 11l2 2"/>`,
  star: `<path ${P} d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19l1-5.8L3.5 9.2l5.9-.9z"/>`,
  users: `<circle ${P} cx="9" cy="8" r="3.2"/><path ${P} d="M3.5 20a5.5 5.5 0 0 1 11 0M16 8a3 3 0 0 1 0 6M21 20a5.4 5.4 0 0 0-3.5-5"/>`,
  award: `<circle ${P} cx="12" cy="9" r="5"/><path ${P} d="M9 13.5L8 21l4-2 4 2-1-7.5"/>`,
  doc: `<path ${P} d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path ${P} d="M14 3v5h5M9 13h6M9 17h4"/>`,
  layers: `<path ${P} d="M12 3l9 5-9 5-9-5 9-5z"/><path ${P} d="M3 13l9 5 9-5"/>`,
  target: `<circle ${P} cx="12" cy="12" r="8"/><circle ${P} cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>`,
};

// Retorna o SVG inline do ícone (com classe opcional). Fallback: ponto.
function icon(name, cls = "ico-svg") {
  const body = ICONS[name] || `<circle cx="12" cy="12" r="3" fill="currentColor"/>`;
  return `<svg class="${cls}" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">${body}</svg>`;
}

// Mapeia o slug de um serviço para um ícone coerente
function iconForServico(slug) {
  const map = {
    "estruturas-metalicas": "estrutura",
    "coberturas-metalicas": "cobertura",
    "mezaninos-metalicos": "layers",
    "galpoes-comerciais-e-industriais": "galpao",
    "execucao-de-obras": "obra",
    "reformas": "reforma",
    "construcao-de-casas": "casa",
    "obras-residenciais": "casa",
    "obras-comerciais": "comercial",
    "obras-industriais": "industria",
    "ampliacoes-e-adequacoes": "ampliacao",
  };
  return map[slug] || "obra";
}

module.exports = { icon, iconForServico };
