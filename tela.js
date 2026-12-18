// Desenha o <template id="tela"> com os valores de renderVals() e atualiza a página a cada setState.
class Tela {
  setState(novo) { this.state = { ...this.state, ...novo }; this.desenhar(); }
  desenhar() {
    const nova = document.createElement('div');
    montar(document.getElementById('tela').content, this.renderVals(), nova);
    igualar(document.getElementById('app'), nova);
  }
  static iniciar(Classe) { new Classe().desenhar(); }
}
const valor = (v, caminho) => caminho.trim().split('.').reduce((o, k) => o?.[k], v);
const texto = (v, s) => s.replace(/\{\{([^}]+)\}\}/g, (_, c) => valor(v, c) ?? '');
const inteiro = /^\{\{([^}]+)\}\}$/;

function montar(origem, v, destino) {
  for (const no of origem.childNodes) {
    if (no.nodeType === 3) { destino.append(texto(v, no.data)); continue; }
    if (no.nodeType !== 1) continue;
    if (no.dataset?.para) {
      const { para, lista } = no.dataset;
      for (const item of valor(v, lista.match(inteiro)[1])) elemento(no, { ...v, [para]: item }, destino);
    } else if (no.localName === 'x-se') {
      if (valor(v, no.getAttribute('valor').match(inteiro)[1])) montar(no, v, destino);
    } else elemento(no, v, destino);
  }
}
function elemento(no, v, destino) {
  const el = no.cloneNode(false);
  el.eventos = {}; el.props = {};
  for (const { name, value } of no.attributes) {
    const m = value.match(inteiro);
    if (name === 'data-para' || name === 'data-lista') el.removeAttribute(name);
    else if (m && name.startsWith('on')) { el.removeAttribute(name); el.eventos[name.slice(2)] = valor(v, m[1]); }
    else if (m && (name === 'checked' || name === 'value')) { el.removeAttribute(name); el.props[name] = valor(v, m[1]); }
    else if (value.includes('{{')) el.setAttribute(name, texto(v, value));
  }
  montar(no, v, el);
  destino.append(el);
}
// Reaproveita os elementos que já estão na página, para não perder o foco de quem está digitando.
function igualar(velho, novo) {
  const a = [...velho.childNodes], b = [...novo.childNodes];
  b.forEach((n, i) => {
    const o = a[i];
    if (!o) { velho.append(n); ligar(n); }
    else if (o.nodeType !== n.nodeType || o.nodeName !== n.nodeName) { o.replaceWith(n); ligar(n); }
    else if (n.nodeType === 3) { if (o.data !== n.data) o.data = n.data; }
    else {
      for (const { name } of [...o.attributes]) if (!n.hasAttribute(name)) o.removeAttribute(name);
      for (const { name, value } of n.attributes) if (o.getAttribute(name) !== value) o.setAttribute(name, value);
      o.eventos = n.eventos; o.props = n.props;
      igualar(o, n); aplicar(o);
    }
  });
  a.slice(b.length).forEach((o) => o.remove());
}
function ligar(el) { if (el.nodeType === 1) { el.childNodes.forEach(ligar); aplicar(el); } }
function aplicar(el) {
  for (const [k, x] of Object.entries(el.props ?? {})) if (el[k] !== x) el[k] = x;
  if (el.ouvindo) return;
  el.ouvindo = true;
  for (const tipo of Object.keys(el.eventos ?? {})) {
    const digitado = tipo === 'change' && el.matches('input:not([type=radio]):not([type=checkbox])');
    el.addEventListener(digitado ? 'input' : tipo, (e) => el.eventos[tipo](e));
  }
}
