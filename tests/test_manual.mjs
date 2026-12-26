// Manual "?" por secao (26/12/2026): cobertura de titulos, injecao
// idempotente, janela por clique/toque, fechar por x/Esc/fundo.
import fs from 'fs'; import vm from 'vm';
let pass = 0, fail = 0;
const ok = (n, c, x = '') => { c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n, x); };
const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// DOM minimo fiel ao que app-09 usa
class El {
  constructor(tag) {
    this.tagName = tag.toUpperCase(); this.children = []; this.parentNode = null;
    this.dataset = {}; this.className = ''; this._text = ''; this.listeners = {};
    this.style = {}; this.id = '';
    this.classList = { contains: c => this.className.split(' ').includes(c) };
  }
  get textContent() { return this._text + this.children.map(c => c.textContent).join(' '); }
  set textContent(v) { this._text = v; this.children = []; }
  get nextElementSibling() {
    if (!this.parentNode) return null;
    const i = this.parentNode.children.indexOf(this);
    return this.parentNode.children[i + 1] || null;
  }
  appendChild(c) { c.parentNode = this; this.children.push(c); return c; }
  insertBefore(c, ref) {
    c.parentNode = this;
    const i = ref ? this.children.indexOf(ref) : -1;
    if (i < 0) this.children.push(c); else this.children.splice(i, 0, c);
    return c;
  }
  remove() {
    if (this.parentNode) this.parentNode.children =
      this.parentNode.children.filter(c => c !== this);
    this.parentNode = null;
  }
  contains(o) { return o === this || this.children.some(c => c.contains(o)); }
  closest(sel) {
    let e = this;
    while (e) { if (sel.startsWith('#') && e.id === sel.slice(1)) return e; e = e.parentNode; }
    return null;
  }
  querySelector(sel) {
    const cls = sel.replace('.', '');
    for (const c of this.children) {
      if (c.className.split(' ').includes(cls)) return c;
      const r = c.querySelector(sel); if (r) return r;
    }
    return null;
  }
  setAttribute(k, v) { this[k] = v; }
  addEventListener(t, f) { (this.listeners[t] ||= []).push(f); }
  dispatch(t, ev = {}) { (this.listeners[t] || []).forEach(f => f({ preventDefault() {}, stopPropagation() {}, target: this, ...ev })); }
  focus() { this._foco = true; }
}
const body = new El('body');
const titulos = [
  'Composição Atual & Balanceamento por Categoria',
  'Carteira Recomendada Otimizada',
  'Cruzamento Cockpit × Greenblatt — terceira lista',
  '1. Venda Coberta (Financiamento)',
  'Cenário Brasil — plano de fundo vivo (alimenta os motores)',
  'Drivers de Cenário & Correlação',
];
for (const t of titulos) {
  const card = new El('div'); const h = new El('h3'); h.textContent = t;
  card.appendChild(h); body.appendChild(card);
}
const docListeners = {};
const documentFake = {
  body, readyState: 'complete',
  createElement: t => new El(t),
  addEventListener: (t, f) => { (docListeners[t] ||= []).push(f); },
  getElementById: id => {
    const busca = e => e.id === id ? e : e.children.map(busca).find(Boolean);
    return busca(body) || null;
  },
  querySelectorAll: () => {
    const out = [];
    const anda = e => { out.push(e); e.children.forEach(anda); };
    body.children.forEach(anda); return out;
  },
};
const ctx = { console, setTimeout, document: documentFake };
ctx.window = ctx; ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync('assets/app-09-manual.js', 'utf8'), ctx);
const M = ctx.POLITES_MANUAL;
ok('manual com 61 secoes', M.length === 61, M.length);
ok('toda secao tem logica/uso/proximo/limite',
  M.every(e => e.length === 7 && e.slice(2).every(x => x && x.length >= 10)));
ok('chaves unicas', new Set(M.map(e => e[0])).size === M.length);

// Cobertura: todo h2-h4 real das secoes tem entrada do manual
let semManual = [];
for (const f of fs.readdirSync('assets/sections').filter(x => x.endsWith('.js'))
  .map(x => 'assets/sections/' + x).concat(['assets/app-07.js', 'assets/app-08-cruzamento.js'])) {
  const s = fs.readFileSync(f, 'utf8').replaceAll('\\\\"', '"').replaceAll('\\"', '"').replaceAll('\\n', '\n');
  for (const m of s.matchAll(/<h[2-4][^>]*>([\s\S]*?)<\/h[2-4]>/g)) {
    const t = m[1].replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
    if (t && !t.includes('${') && !M.some(e => norm(t).startsWith(e[1])))
      semManual.push(f + ': ' + t.slice(0, 60));
  }
}
ok('nenhum titulo de secao sem manual', semManual.length === 0, semManual.join('; '));

// Injecao: um "?" por titulo, idempotente
const botoes = () => documentFake.querySelectorAll()
  .filter(e => e.className.split(' ').includes('polites-help-btn'));
ok('? injetado em cada titulo simulado', botoes().length === titulos.length, botoes().length);
ctx.injetarManualPolites();
ok('injecao idempotente (sem duplicar)', botoes().length === titulos.length, botoes().length);
ok('botao com aria-label de manual',
  botoes().every(b => (b['aria-label'] || '').startsWith('Manual:')));

// Clique abre janela com os 4 blocos; Esc fecha
botoes()[0].dispatch('click');
let ov = documentFake.getElementById('polites-manual-overlay');
ok('clique abre janela do manual', !!ov);
ok('janela com logica/uso/proximo/limite',
  ['Lógica de funcionamento', 'Como usar', 'Próximo passo', 'Limites e cuidados']
    .every(r => ov.textContent.includes(r)));
ok('janela declara que nao e ordem', ov.textContent.includes('não é ordem de compra/venda'));
(docListeners.keydown || []).forEach(f => f({ key: 'Escape' }));
ok('Esc fecha a janela', !documentFake.getElementById('polites-manual-overlay'));

// Reabre e fecha clicando no fundo; e pelo x
botoes()[1].dispatch('click');
ov = documentFake.getElementById('polites-manual-overlay');
ov.dispatch('click', { target: ov });
ok('clique no fundo fecha', !documentFake.getElementById('polites-manual-overlay'));
botoes()[2].dispatch('click');
ov = documentFake.getElementById('polites-manual-overlay');
const fechar = ov.querySelector('.polites-manual-fechar');
fechar.dispatch('click');
ok('botao x fecha', !documentFake.getElementById('polites-manual-overlay'));

// Ligacao no index + CSS celular/computador
const index = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('assets/polites.css', 'utf8');
ok('index carrega app-09-manual', index.includes('assets/app-09-manual.js'));
ok('CSS do ? e da janela', css.includes('.polites-help-btn') && css.includes('.polites-manual-caixa'));
ok('CSS celular (folha inferior)', /@media \(max-width: 640px\)[\s\S]*polites-manual-overlay/.test(css));
const manualSrc = fs.readFileSync('assets/app-09-manual.js', 'utf8');
ok('manual sanitizado (sem nome nem sistema privado)', !/Alex|ARGOS|Heitor|esposa/i.test(manualSrc));
const src = fs.readFileSync('assets/app-09-manual.js', 'utf8');
ok('abre por clique, nao so hover', src.includes("addEventListener('click'") && !src.includes('mouseenter'));
ok('MutationObserver p/ conteudo dinamico', src.includes('MutationObserver'));

console.log(`\n${pass} PASS / ${fail} FAIL`); process.exit(fail ? 1 : 0);
