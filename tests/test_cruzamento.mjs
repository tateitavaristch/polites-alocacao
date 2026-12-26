// Cruzamento Cockpit × Greenblatt isolada: faixas, selos, posições,
// registro semanal congelado e fundo verde.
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
// Âncora da seção cruzada com pai, para garantirSecaoCruzamento inserir.
const pai = mkEl('pai'); pai.insertBefore = (novo) => { els[novo.id] = novo; };
mkEl('cockpit-greenblatt').parentNode = pai;

set('socialista', 'alta', 'alta', 'saida', 'baixa');
ctx.executarOtimizacaoGeral();
const state = vm.runInContext('state', ctx);
ok('ranking cockpit completo (piso da tese)', state.cockpitRanking.length >= 6, state.cockpitRanking.length);
ok('ranking greenblatt completo', state.gbRanking.length === ctx.FUNDAMENTUS_DATABASE.length, state.gbRanking.length);
ok('greenblatt sem multiplicador macro', state.gbFinalPortfolio.every(x => x.macroMult === 1));
const raizes = state.gbFinalPortfolio.map(x => x.stock.ticker.slice(0, 4));
ok('greenblatt sem duas classes da mesma empresa', new Set(raizes).size === raizes.length, raizes.join(','));

const linhas = ctx.calcularCruzamento(state.cockpitRanking, state.gbRanking);
ok('cruzada nao vazia', linhas.length > 0, linhas.length);
ok('selos validos', linhas.every(l => [0, 1, 2].includes(l.seloOrdem)));
ok('ordenada por selo', linhas.every((l, i) => i === 0 || linhas[i - 1].seloOrdem <= l.seloOrdem));
ok('forte = nas duas faixas', linhas.filter(l => l.seloOrdem === 0)
  .every(l => l.rankCockpit <= 12 && l.rankGreenblatt <= 30));
ok('posicoes presentes ou fora do universo declarado',
  linhas.every(l => l.rankCockpit === null || l.rankCockpit >= 1));
console.log('fortes:', linhas.filter(l => l.seloOrdem === 0).map(l => `${l.ticker} ck#${l.rankCockpit} gb#${l.rankGreenblatt}`).join(' | ') || 'nenhum');
console.log('top cruzada:', linhas.slice(0, 8).map(l => `${l.ticker}(${l.seloOrdem})`).join(' '));

// Registro semanal: congela, forçar sobrescreve.
const r1 = ctx.registrarCruzamentoSemanal(false);
ok('registro semanal criado', !!r1 && r1.cockpit_top.length === Math.min(12, state.cockpitRanking.length) && r1.greenblatt_top.length === 30);
const r2 = ctx.registrarCruzamentoSemanal(false);
ok('registro semanal congelado', r1.registrado_em === r2.registrado_em);
ok('semana ISO formato', /^\d{4}-S\d{2}$/.test(ctx.politesSemanaISO(new Date())));

// Render da seção (clique simulado nos handlers reais via render).
ctx.renderizarCruzamento();
const html = els['cruzamento-cockpit-greenblatt'].innerHTML;
ok('secao cruzada renderiza selos', html.includes('passa nos dois') || html.includes('só um filtro'));
ok('secao mostra posicoes', html.includes('Posição Cockpit') && html.includes('Posição Greenblatt'));
ok('secao tem botoes registro/exportar', html.includes('Registrar agora') && html.includes('Exportar registro'));

// Fundo verde.
const css = fs.readFileSync('assets/polites.css', 'utf8');
const index = fs.readFileSync('index.html', 'utf8');
ok('identidade propria no css (sem verde do sistema privado)', !fs.readFileSync('assets/polites.css','utf8').includes('#04120B'));
ok('index sem fundo verde do sistema privado', !fs.readFileSync('index.html','utf8').includes('#04120B'));
ok('app-08 carregado', index.includes('app-08-cruzamento.js'));

console.log(`\n${pass} PASS / ${fail} FAIL`); process.exit(fail ? 1 : 0);
