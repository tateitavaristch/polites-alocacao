// Formatação: valores monetários/percentuais com 2 casas decimais (26/12/2026)
// Auditoria estática de todas as abas + render do painel (metas/desvio/inputs).
import fs from 'fs'; import vm from 'vm';
let pass = 0, fail = 0;
const ok = (n, c, e = '') => { c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n, e); };

const arquivos = ['index.html',
  ...fs.readdirSync('assets').filter(f => f.endsWith('.js')).map(f => 'assets/' + f),
  ...fs.readdirSync('assets/sections').filter(f => f.endsWith('.js')).map(f => 'assets/sections/' + f)];
const codigo = arquivos.map(f => [f, fs.readFileSync(f, 'utf8')]);

// 1. Nenhum toFixed de exibição com 0/1 casa (internos parseFloat/CSS/meses/idade fora)
const toFixedRuins = [];
for (const [f, s] of codigo) for (const linha of s.split('\n')) {
  if (/parseFloat\(|style="width:|idadeH|meses\.toFixed/.test(linha)) continue;
  if (/\.toFixed\([01]\)/.test(linha)) toFixedRuins.push(f + ': ' + linha.trim().slice(0, 80));
}
ok('sem toFixed(0/1) de exibição', toFixedRuins.length === 0, toFixedRuins.join(' | '));

// 2. Nenhum formatador monetário com 0/1 casa
const fmtRuins = codigo.filter(([, s]) => /minimumFractionDigits:\s*[01]\b|maximumFractionDigits:\s*0\b/.test(s)).map(([f]) => f);
ok('sem FractionDigits 0/1', fmtRuins.length === 0, fmtRuins.join(','));

// 3. Percentuais literais visíveis sempre com 2 casas (CSS width/cutout/comentários fora)
const pctRuins = [];
for (const [f, s] of codigo) {
  const limpo = s.replace(/style=\\?"width:\s*[\d.]+%;?\\?"/g, '').replace(/cutout:\s*'68%'/g, '')
    .split('\n').filter(l => !l.trim().startsWith('//')).join('\n');
  for (const m of limpo.matchAll(/(?<![\w.,])\d+(?:[.,]\d+)?%/g))
    if (!/^\d{1,3}(?:\.\d{3})*,\d{2}%$|^\d+\.\d{2}%$/.test(m[0])) pctRuins.push(f + ':' + m[0]);
}
ok('percentuais literais com 2 casas', pctRuins.length === 0, [...new Set(pctRuins)].join(' '));

// 4. Monetários literais sempre com 2 casas (sem abreviação k)
const moneyRuins = [];
for (const [f, s] of codigo) {
  const limpo = s.split('\n').filter(l => !l.trim().startsWith('//')).join('\n');
  for (const m of limpo.matchAll(/(?:R\$|US\$|\$)\s*-?\d[\d.,]*[kKmM]?\b/g))
    if (!/,\d{2}(?:\s*(?:mi|bi|mil))?$/.test(m[0])) moneyRuins.push(f + ':' + m[0]);
}
ok('monetários literais com 2 casas', moneyRuins.length === 0, [...new Set(moneyRuins)].join(' '));

// 5. Coletores: textos exibidos (evidências/leituras) com 2 casas
const coletores = fs.readdirSync('coletores').filter(f => f.endsWith('.py'))
  .map(f => fs.readFileSync('coletores/' + f, 'utf8')).join('\n');
ok('coletores sem formato .0f/.1f', !/:[+,.]*\.[01]f/.test(coletores));

// 6. Base atual: strings exibidas de radar/fluxo com 2 casas
for (const f of ['data/radar.json', 'data/fluxo.json']) {
  const s = fs.readFileSync(f, 'utf8');
  const ruins = [...s.matchAll(/(?<![\w.,])\d+(?:[.,]\d+)?%/g)]
    .map(m => m[0]).filter(v => !/^\d{1,3}(?:\.\d{3})*,\d{2}%$|^\d+\.\d{2}%$/.test(v));
  ok(f + ' percentuais 2 casas', ruins.length === 0, [...new Set(ruins)].join(' '));
}

// 7. Render do painel: legenda, atual %, % da meta, desvio p.p. e inputs com 2 casas
const els = {};
const mkEl = id => els[id] ??= { id, value: '', checked: true, innerText: '', innerHTML: '', className: '', options: [], style: {},
  classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, querySelector: () => null, closest: () => null,
  after() {}, appendChild(c) { (this.children ??= []).push(c); }, setAttribute() {}, focus() {}, getContext: () => ({}) };
const store = {};
const ctx = { console, setTimeout, Date, JSON, Math, Number, parseFloat, parseInt, isNaN,
  localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => store[k] = String(v), removeItem: k => delete store[k] },
  document: { getElementById: id => els[id] ?? null, createElement: () => mkEl('tmp' + Math.random()), addEventListener() {}, head: { appendChild() {} } },
  alert() {}, Chart: function () { this.data = {}; this.update = () => {}; } };
ctx.window = ctx; ctx.globalThis = ctx; vm.createContext(ctx);
for (const f of ['assets/app-00-drivers.js', 'assets/app-01.js', 'assets/app-02.js', 'assets/app-03.js',
                 'assets/app-04.js', 'assets/app-05.js', 'assets/app-06.js', 'assets/app-07.js'])
  vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
ctx.POLITES_RADAR_INTERMERCADOS = { drivers_detectados: { fluxo_60_milhoes: -17178.20 }, cenario_brasil: null };
mkEl('macro-balance-tbody'); mkEl('painel-metas-legenda'); mkEl('painel-botoes-status');
const buckets = ['disp_poup_di', 'fundos_rf', 'rv_multi_etf', 'cambial_ouro', 'acoes', 'fii_debentures', 'alternativo_btc'];
for (const b of buckets)
  for (const pre of ['macro-curpct-', 'macro-pctmeta-', 'macro-saldo-input-', 'macro-meta-input-', 'macro-metaval-', 'macro-diffpct-', 'macro-diffrotulo-', 'macro-action-', 'macro-pospct-'])
    mkEl(pre + b);
for (const [id, v] of [['painel-macro-regime', 'socialista'], ['painel-macro-juros', 'alta'], ['painel-macro-juros-eua', 'alta'],
                       ['painel-macro-fluxo', 'saida'], ['painel-macro-commodities', 'baixa'],
                       ['macro-regime', 'socialista'], ['macro-juros', 'alta'], ['macro-juros-eua', 'alta'],
                       ['macro-fluxo', 'saida'], ['macro-commodities', 'baixa']]) mkEl(id).value = v;
ctx.renderizarPainelInicial();
const snap = ctx.calcularSnapshotPatrimonial();
const liq = snap.rows.disp_poup_di;
ok('legenda meta 2 casas', els['painel-metas-legenda'].innerHTML.includes(liq.metaMomentoPct.toFixed(2) + '%'),
   els['painel-metas-legenda'].innerHTML.slice(0, 120));
ok('atual % 2 casas', /^-?\d+\.\d{2}%$/.test(els['macro-curpct-disp_poup_di'].innerText), els['macro-curpct-disp_poup_di'].innerText);
ok('% da meta 2 casas', /^-?\d+\.\d{2}% da meta$/.test(els['macro-pctmeta-disp_poup_di'].innerText), els['macro-pctmeta-disp_poup_di'].innerText);
ok('desvio p.p. 2 casas', /^[+-]?\d+\.\d{2} p\.p\.$/.test(els['macro-diffpct-disp_poup_di'].innerText), els['macro-diffpct-disp_poup_di'].innerText);
ok('pós % 2 casas', /^-?\d+\.\d{2}%$/.test(els['macro-pospct-disp_poup_di'].innerText), els['macro-pospct-disp_poup_di'].innerText);
ok('input meta 2 casas', /^\d+\.\d{2}$/.test(String(els['macro-meta-input-disp_poup_di'].value)), String(els['macro-meta-input-disp_poup_di'].value));
ok('input saldo 2 casas', /^\d+\.\d{2}$/.test(String(els['macro-saldo-input-disp_poup_di'].value)), String(els['macro-saldo-input-disp_poup_di'].value));
ok('meta R$ 2 casas', /meta R\$ [\d.]+,\d{2}/.test(els['macro-metaval-disp_poup_di'].innerText), els['macro-metaval-disp_poup_di'].innerText);
ok('migração R$ 2 casas', /R\$ [\d.]+,\d{2}/.test(els['macro-action-disp_poup_di'].innerHTML), els['macro-action-disp_poup_di'].innerHTML.slice(0, 120));

console.log(`\n${pass} PASS / ${fail} FAIL`);
process.exit(fail ? 1 : 0);
