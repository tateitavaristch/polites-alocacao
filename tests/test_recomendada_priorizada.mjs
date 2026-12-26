// Carteira Recomendada priorizada pelos dois filtros + pisos por tese.
import fs from 'fs'; import vm from 'vm';
const els = {};
const mkEl = id => els[id] ??= { id, value: '', checked: true, innerText: '', innerHTML: '', className: '',
  options: [], style: {}, dataset: {}, children: [], parentNode: null, nextSibling: null,
  classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
  querySelector: () => null, querySelectorAll: () => [], closest: () => null, after() {},
  appendChild(c) { this.children.push(c); }, setAttribute() {}, getContext: () => ({}) };
const store = {};
const ctx = { console, setTimeout, Date, JSON, Math, Number, parseFloat, parseInt, isNaN, alert() {},
  Blob: function () {}, URL: { createObjectURL: () => '', revokeObjectURL() {} },
  localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => store[k] = String(v), removeItem: k => delete store[k] },
  document: { getElementById: mkEl, createElement: () => mkEl('t' + Math.random()), addEventListener() {},
    head: { appendChild() {} }, querySelectorAll: () => [], querySelector: () => null },
  Chart: function () { return { data: { labels: [], datasets: [{ data: [] }, { data: [] }] }, options: {}, update() {}, destroy() {} }; } };
ctx.window = ctx; ctx.globalThis = ctx; vm.createContext(ctx);
ctx.FUNDAMENTUS_DATABASE = JSON.parse(fs.readFileSync('data/fundamentus.json', 'utf8')).papeis;
ctx.POLITES_RADAR_INTERMERCADOS = JSON.parse(fs.readFileSync('data/radar.json', 'utf8'));
for (const f of ['app-00-drivers', 'app-01', 'app-02', 'app-03', 'app-08-cruzamento', 'app-04', 'app-05', 'app-06', 'app-07'])
  vm.runInContext(fs.readFileSync(`assets/${f}.js`, 'utf8'), ctx, { filename: f });
let pass = 0, fail = 0; const ok = (n, c, x = '') => { c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n, x); };
const set = (regime, br, eua, fluxo, comm) => {
  for (const [p, v] of [['regime', regime], ['juros', br], ['juros-eua', eua], ['fluxo', fluxo], ['commodities', comm]]) {
    mkEl('macro-' + p).value = v; mkEl('painel-macro-' + p).value = v;
  }
};
mkEl('input-capital').value = '40000'; mkEl('input-max-assets').value = '6';
mkEl('filter-price-limit').value = 'all';
for (const id of ['filter-jewish', 'filter-no-estatais', 'filter-net-cash', 'filter-sector-cap']) mkEl(id).checked = true;
const pai = mkEl('pai'); pai.insertBefore = (novo) => { els[novo.id] = novo; };
mkEl('cockpit-greenblatt').parentNode = pai;
const state = vm.runInContext('state', ctx);

for (const [cenario, drivers] of [['adverso', ['socialista', 'alta', 'alta', 'saida', 'baixa']],
                                  ['favoravel', ['liberal', 'queda', 'queda', 'entrada', 'alta']]]) {
  set(...drivers);
  for (const sub of ['carteira1', 'carteira2', 'carteira3']) {
    state.subCarteiraAtiva = sub;
    ctx.executarOtimizacaoGeral();
    const p = state.currentPortfolio;
    console.log(cenario, sub, p.map(x => `${x.ticker}(${x.cruzamento.seloOrdem},ck#${x.cruzamento.rankCockpit},gb${x.cruzamento.rankGreenblatt ? '#' + x.cruzamento.rankGreenblatt : 'fora'})`).join(' '));
    ok(`${cenario} ${sub} 6 papeis`, p.length === 6, p.length);
    ok(`${cenario} ${sub} pesos 100`, Math.abs(p.reduce((s, x) => s + x.weight, 0) - 100) < 0.11);
    ok(`${cenario} ${sub} piso da tese`, p.every(x => ctx.politesPisoTese(x.asset, sub)));
    ok(`${cenario} ${sub} ordenada por selo/percentil`, p.every((x, i) => i === 0 ||
      p[i - 1].cruzamento.seloOrdem < x.cruzamento.seloOrdem ||
      (p[i - 1].cruzamento.seloOrdem === x.cruzamento.seloOrdem &&
       p[i - 1].cruzamento.percentilCombinado <= x.cruzamento.percentilCombinado + 1e-9)));
    ok(`${cenario} ${sub} selo/posicoes presentes`, p.every(x => x.cruzamento && x.cruzamento.rankCockpit >= 1 && x.cruzamento.selo));
    if (sub === 'carteira1') ok(`${cenario} c1 sem GOLD11 e ROIC>=18`, p.every(x => x.ticker !== 'GOLD11' && x.asset.roic >= 18));
    if (sub === 'carteira2') ok(`${cenario} c2 DY>=7,50 sem BERK34`, p.every(x => x.asset.dy >= 7.5 && x.ticker !== 'BERK34'));
    if (sub === 'carteira3') ok(`${cenario} c3 so USD/exportadora`, p.every(x => x.asset.isUSD));
  }
}
// Selo renderizado na tabela da recomendada.
const linhasHtml = mkEl('allocation-tbody').children.map(c => c.innerHTML).join('');
ok('tabela mostra selo e posicoes', linhasHtml.includes('Cockpit #') && linhasHtml.includes('Greenblatt'));
ok('insight declara priorizacao', mkEl('optimizer-rationale-text').innerHTML.includes('Priorização'));
console.log(`\n${pass} PASS / ${fail} FAIL`); process.exit(fail ? 1 : 0);
