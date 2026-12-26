// Registro semanal oficial das três listas (Cockpit, Greenblatt isolada,
// cruzada) em data/historico/cruzamento-semanal.jsonl — append-only, uma
// linha por semana ISO. Rodar na rotina semanal (docs/rotinas.md) para
// medir assertividade em 3/6/12 meses contra Ibovespa/IDIV.
// Uso: node coletores/registrar_cruzamento.mjs [--forcar]
import fs from 'fs'; import vm from 'vm';

const els = {};
const mkEl = id => els[id] ??= { id, value: '', checked: true, innerText: '', innerHTML: '', className: '',
  options: [], style: {}, dataset: {}, children: [],
  classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
  querySelector: () => null, querySelectorAll: () => [], closest: () => null, after() {},
  appendChild(c) { this.children.push(c); }, setAttribute() {}, getContext: () => ({}) };
const store = {};
const ctx = { console, setTimeout, Date, JSON, Math, Number, parseFloat, parseInt, isNaN, alert() {},
  localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => store[k] = String(v), removeItem: k => delete store[k] },
  document: { getElementById: mkEl, createElement: () => mkEl('t' + Math.random()), addEventListener() {},
    head: { appendChild() {} }, querySelectorAll: () => [], querySelector: () => null },
  Chart: function () { return { data: { labels: [], datasets: [{ data: [] }, { data: [] }] }, options: {}, update() {}, destroy() {} }; } };
ctx.window = ctx; ctx.globalThis = ctx; vm.createContext(ctx);
ctx.FUNDAMENTUS_DATABASE = JSON.parse(fs.readFileSync('data/fundamentus.json', 'utf8')).papeis;
const radar = JSON.parse(fs.readFileSync('data/radar.json', 'utf8'));
ctx.POLITES_RADAR_INTERMERCADOS = radar;
for (const f of ['app-00-drivers', 'app-01', 'app-02', 'app-03', 'app-08-cruzamento', 'app-04', 'app-05', 'app-06', 'app-07'])
  vm.runInContext(fs.readFileSync(`assets/${f}.js`, 'utf8'), ctx, { filename: f });

// Drivers detectados do radar (mesma leitura do painel).
const d = radar.drivers_detectados || {};
const set = (p, v) => { mkEl('macro-' + p).value = v; mkEl('painel-macro-' + p).value = v; };
set('regime', d.regime === 'pressao_fiscal' ? 'socialista' : 'promercado');
set('juros', d.juros_br || 'alta');
set('juros-eua', d.juros_eua || 'alta');
set('fluxo', d.fluxo || 'saida');
set('commodities', d.commodities || 'baixa');
mkEl('input-capital').value = '40000'; mkEl('input-max-assets').value = '6';
mkEl('filter-price-limit').value = 'all';
for (const id of ['filter-grandes-fundos', 'filter-no-estatais', 'filter-net-cash', 'filter-sector-cap']) mkEl(id).checked = true;

ctx.executarOtimizacaoGeral();
const state = vm.runInContext('state', ctx);
const semana = ctx.politesSemanaISO(new Date());
const linhas = ctx.calcularCruzamento(state.cockpitRanking, state.gbRanking);
const precos = {};
ctx.FUNDAMENTUS_DATABASE.forEach(p => { precos[p.ticker] = p.price; });
Object.values(vm.runInContext('ASSETS_DB', ctx)).forEach(a => { if (precos[a.ticker] == null) precos[a.ticker] = a.price; });

const registro = {
  semana,
  registrado_em: new Date().toISOString(),
  drivers: { regime: d.regime, juros_br: d.juros_br, juros_eua: d.juros_eua, fluxo: d.fluxo, commodities: d.commodities },
  subcarteira: state.subCarteiraAtiva,
  cockpit_top12: state.cockpitRanking.slice(0, 12).map(r => r.ticker),
  greenblatt_top30: state.gbRanking.slice(0, 30).map(r => r.ticker),
  cruzada_forte: linhas.filter(l => l.seloOrdem === 0).map(l => l.ticker),
  cruzada: linhas.map(l => ({ ticker: l.ticker, selo: l.selo, rankCockpit: l.rankCockpit, rankGreenblatt: l.rankGreenblatt })),
  precos_registro: Object.fromEntries([...new Set([...state.cockpitRanking.slice(0, 12), ...state.gbRanking.slice(0, 30)].map(r => r.ticker))]
    .map(t => [t, precos[t] ?? null]))
};

const caminho = 'data/historico/cruzamento-semanal.jsonl';
const existentes = fs.existsSync(caminho)
  ? fs.readFileSync(caminho, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
if (existentes.some(r => r.semana === semana) && !process.argv.includes('--forcar')) {
  console.log(`Semana ${semana} já registrada — nada a fazer (use --forcar para substituir).`);
  process.exit(0);
}
const finais = existentes.filter(r => r.semana !== semana);
finais.push(registro);
fs.writeFileSync(caminho, finais.map(r => JSON.stringify(r)).join('\n') + '\n');
console.log(`Registrado ${semana}: cockpit ${registro.cockpit_top12.join(',')} | greenblatt top5 ${registro.greenblatt_top30.slice(0, 5).join(',')} | fortes ${registro.cruzada_forte.join(',') || 'nenhum'}`);
