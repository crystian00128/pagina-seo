// ============================================================
// MOTOR DE TEMPLATES (mini "linguagem" de molde)
// Permite que QUALQUER design HTML feito por voce ou por uma IA
// se conecte ao motor usando 3 marcacoes simples:
//
//   1) Lacuna simples:        {{ CHAVE }}
//   2) Bloco que repete:      <!-- @repeat:lista -->  ... {{campo}} ...  <!-- @endrepeat -->
//   3) Bloco condicional:     <!-- @if:flag -->  ...  <!-- @endif -->
//
// O motor preenche tudo com os dados (config + conteudo gerado).
// ============================================================

const RE_REPEAT = /<!--\s*@repeat:([\w.-]+)\s*-->([\s\S]*?)<!--\s*@endrepeat\s*-->/g;
const RE_IF = /<!--\s*@if:([\w.-]+)\s*-->([\s\S]*?)<!--\s*@endif\s*-->/g;
const RE_TOKEN = /\{\{\s*([\w.-]+)\s*\}\}/g;

function truthy(v) {
  if (Array.isArray(v)) return v.length > 0;
  return !!v && v !== "false" && v !== "0";
}

function render(tpl, data) {
  data = data || {};

  // 1) Blocos que repetem
  tpl = tpl.replace(RE_REPEAT, (_m, nome, inner) => {
    const arr = Array.isArray(data[nome]) ? data[nome] : [];
    return arr.map((item) => render(inner, Object.assign({}, data, item))).join("");
  });

  // 2) Blocos condicionais
  tpl = tpl.replace(RE_IF, (_m, flag, inner) => (truthy(data[flag]) ? inner : ""));

  // 3) Lacunas simples
  tpl = tpl.replace(RE_TOKEN, (_m, chave) => {
    const v = data[chave];
    return v == null ? "" : String(v);
  });

  return tpl;
}

module.exports = { render };
