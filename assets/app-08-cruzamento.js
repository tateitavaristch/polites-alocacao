// =========================================================================
// 9. CRUZAMENTO COCKPIT × GREENBLATT (decisão de desenho, 26/12/2026)
//
// Mindset: dois filtros ISOLADOS e uma terceira lista cruzada.
//  - Cockpit: drivers de mercado + governança + perfil (universo curado).
//  - Greenblatt: só fundamentalista, sem drivers (universo Fundamentus).
//  - Cruzada: o que passa nos dois, por FAIXAS (não top 6 ∩ top 6, que
//    entrega lista vazia), com selo e posição em cada ranking.
// Registro semanal das três listas para medir assertividade em 3/6/12
// meses contra Ibovespa/IDIV — sem backtest, nenhum percentual inventado.
// =========================================================================

const CRUZAMENTO_FAIXA_COCKPIT = 12;
const CRUZAMENTO_FAIXA_GREENBLATT = 30;
const CRUZAMENTO_STORAGE_KEY = 'POLITES_CRUZAMENTO_SEMANAL_V1';

function politesSemanaISO(data) {
  const d = new Date(Date.UTC(data.getFullYear(), data.getMonth(), data.getDate()));
  const dia = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dia);
  const ano = d.getUTCFullYear();
  const inicioAno = Date.UTC(ano, 0, 1);
  const semana = Math.ceil((((d - inicioAno) / 86400000) + 1) / 7);
  return ano + '-S' + String(semana).padStart(2, '0');
}

// Função pura (testável): rankings completos -> linhas cruzadas ordenadas.
function calcularCruzamento(cockpitRanking, gbRanking) {
  const ck = cockpitRanking || [];
  const gb = gbRanking || [];
  const ckPorTicker = {};
  ck.forEach(r => { ckPorTicker[r.ticker] = r; });
  const gbPorTicker = {};
  gb.forEach(r => { gbPorTicker[r.ticker] = r; });

  const tickers = new Set();
  ck.slice(0, CRUZAMENTO_FAIXA_COCKPIT).forEach(r => tickers.add(r.ticker));
  gb.slice(0, CRUZAMENTO_FAIXA_GREENBLATT).forEach(r => tickers.add(r.ticker));

  const linhas = [...tickers].map(ticker => {
    const c = ckPorTicker[ticker] || null;
    const g = gbPorTicker[ticker] || null;
    const naFaixaCk = !!c && c.rank <= CRUZAMENTO_FAIXA_COCKPIT;
    const naFaixaGb = !!g && g.rank <= CRUZAMENTO_FAIXA_GREENBLATT;
    const pertoCk = !!c && c.rank <= CRUZAMENTO_FAIXA_COCKPIT * 2;
    const pertoGb = !!g && g.rank <= CRUZAMENTO_FAIXA_GREENBLATT * 2;
    let selo, seloOrdem;
    if (naFaixaCk && naFaixaGb) { selo = 'passa nos dois (forte)'; seloOrdem = 0; }
    else if ((naFaixaCk && pertoGb) || (naFaixaGb && pertoCk)) { selo = 'passa em um, perto no outro'; seloOrdem = 1; }
    else { selo = 'só um filtro'; seloOrdem = 2; }
    const pctCk = c ? c.rank / Math.max(1, ck.length) : 1;
    const pctGb = g ? g.rank / Math.max(1, gb.length) : 1;
    return {
      ticker,
      sector: (g && g.sector) || (c && c.sector) || '',
      rankCockpit: c ? c.rank : null,
      rankGreenblatt: g ? g.rank : null,
      naFaixaCockpit: naFaixaCk,
      naFaixaGreenblatt: naFaixaGb,
      selo, seloOrdem,
      percentilCombinado: parseFloat(((pctCk + pctGb) / 2).toFixed(4))
    };
  });

  linhas.sort((a, b) =>
    a.seloOrdem - b.seloOrdem ||
    a.percentilCombinado - b.percentilCombinado ||
    a.ticker.localeCompare(b.ticker));
  return linhas;
}

// Pisos duros por tese (26/12/2026): critério anunciado vira filtro, não
// bônus — o macro desloca dentro da tese, nunca traz papel fora dela.
function politesPisoTese(asset, sub) {
  if (!asset) return false;
  if (sub === 'carteira1') return asset.roic >= 18 && asset.roe >= 15 && asset.ticker !== 'GOLD11';
  if (sub === 'carteira2') return asset.dy >= 7.5;
  return asset.isUSD === true; // carteira3: USD/exportadora; hedge verdadeiro é GOLD11/BERK34
}
function politesHedgeVerdadeiro(ticker) { return ticker === 'GOLD11' || ticker === 'BERK34'; }

// Prioriza candidatos do Cockpit (já ordenados pelos drivers selecionados)
// pela proximidade nos DOIS filtros: selo do cruzamento, depois percentil
// combinado Cockpit × Greenblatt. É a ordem/seleção da Carteira
// Recomendada Otimizada (decisão de desenho, 26/12/2026).
function priorizarCandidatosRecomendada(candidates, gbRanking) {
  const ck = candidates || [];
  const gb = gbRanking || [];
  const gbPorTicker = {};
  gb.forEach(r => { gbPorTicker[r.ticker] = r; });
  const anotados = ck.map((asset, i) => {
    const rankCockpit = i + 1;
    const g = gbPorTicker[asset.ticker] || null;
    const rankGreenblatt = g ? g.rank : null;
    const naFaixaCk = rankCockpit <= CRUZAMENTO_FAIXA_COCKPIT;
    const naFaixaGb = !!g && g.rank <= CRUZAMENTO_FAIXA_GREENBLATT;
    const pertoCk = rankCockpit <= CRUZAMENTO_FAIXA_COCKPIT * 2;
    const pertoGb = !!g && g.rank <= CRUZAMENTO_FAIXA_GREENBLATT * 2;
    let selo, seloOrdem;
    if (naFaixaCk && naFaixaGb) { selo = 'passa nos dois (forte)'; seloOrdem = 0; }
    else if ((naFaixaCk && pertoGb) || (naFaixaGb && pertoCk)) { selo = 'passa em um, perto no outro'; seloOrdem = 1; }
    else { selo = 'só um filtro'; seloOrdem = 2; }
    const pctCk = rankCockpit / Math.max(1, ck.length);
    const pctGb = g ? g.rank / Math.max(1, gb.length) : 1;
    asset._cruzamento = {
      rankCockpit, totalCockpit: ck.length,
      rankGreenblatt, totalGreenblatt: gb.length,
      selo, seloOrdem,
      percentilCombinado: parseFloat(((pctCk + pctGb) / 2).toFixed(4))
    };
    return asset;
  });
  return anotados.slice().sort((a, b) =>
    a._cruzamento.seloOrdem - b._cruzamento.seloOrdem ||
    a._cruzamento.percentilCombinado - b._cruzamento.percentilCombinado ||
    a._cruzamento.rankCockpit - b._cruzamento.rankCockpit ||
    a.ticker.localeCompare(b.ticker));
}

function politesRegistroCruzamento() {
  try {
    const raw = localStorage.getItem(CRUZAMENTO_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) { return {}; }
}

// Congela o registro da semana na primeira vez; "registrar agora" sobrescreve.
function registrarCruzamentoSemanal(forcar) {
  const ck = state.cockpitRanking || [];
  const gb = state.gbRanking || [];
  if (!ck.length || !gb.length) return null;
  const semana = politesSemanaISO(new Date());
  const registro = politesRegistroCruzamento();
  if (registro[semana] && !forcar) return registro[semana];
  const linhas = calcularCruzamento(ck, gb);
  registro[semana] = {
    semana,
    registrado_em: new Date().toISOString(),
    subcarteira: state.subCarteiraAtiva || null,
    cockpit_top: ck.slice(0, CRUZAMENTO_FAIXA_COCKPIT).map(r => r.ticker),
    greenblatt_top: gb.slice(0, CRUZAMENTO_FAIXA_GREENBLATT).map(r => r.ticker),
    cruzada_forte: linhas.filter(l => l.seloOrdem === 0).map(l => l.ticker),
    cruzada: linhas.map(l => ({ ticker: l.ticker, selo: l.selo, rankCockpit: l.rankCockpit, rankGreenblatt: l.rankGreenblatt }))
  };
  try { localStorage.setItem(CRUZAMENTO_STORAGE_KEY, JSON.stringify(registro)); } catch (e) {}
  return registro[semana];
}

function exportarRegistroCruzamento() {
  const registro = politesRegistroCruzamento();
  const blob = new Blob([JSON.stringify(registro, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'polites-cruzamento-semanal.json';
  a.click();
  URL.revokeObjectURL(a.href);
}

function garantirSecaoCruzamento() {
  let secao = document.getElementById('cruzamento-cockpit-greenblatt');
  if (secao) return secao;
  const ancora = document.getElementById('cockpit-greenblatt');
  if (!ancora || !ancora.parentNode) return null;
  secao = document.createElement('section');
  secao.id = 'cruzamento-cockpit-greenblatt';
  secao.className = 'card-glass rounded-xl p-4 shadow-lg border-emerald-500/30 space-y-3';
  ancora.parentNode.insertBefore(secao, ancora.nextSibling);
  return secao;
}

function renderizarCruzamento() {
  const secao = garantirSecaoCruzamento();
  if (!secao) return;
  const ck = state.cockpitRanking || [];
  const gb = state.gbRanking || [];
  if (!ck.length || !gb.length) {
    secao.innerHTML = '<h3 class="text-sm font-bold text-white uppercase tracking-wider">Cruzamento Cockpit × Greenblatt</h3>' +
      '<p class="text-xs text-gray-400">Aguardando os dois rankings (Cockpit e Greenblatt isolada).</p>';
    return;
  }
  const linhas = calcularCruzamento(ck, gb);
  const fortes = linhas.filter(l => l.seloOrdem === 0);
  const registroSemana = registrarCruzamentoSemanal(false);
  const totalSemanas = Object.keys(politesRegistroCruzamento()).length;
  const seloClass = [
    'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40',
    'bg-amber-500/15 text-amber-300 border border-amber-500/30',
    'bg-gray-700/40 text-gray-400 border border-gray-600/40'
  ];
  const posCk = l => l.rankCockpit ? '#' + l.rankCockpit + '/' + ck.length : 'fora do universo/filtro';
  const posGb = l => l.rankGreenblatt ? '#' + l.rankGreenblatt + '/' + gb.length : 'fora do universo';

  secao.innerHTML =
    '<div class="flex flex-wrap justify-between items-center gap-2">' +
      '<h3 class="text-sm font-bold text-white uppercase tracking-wider">🔀 Cruzamento Cockpit × Greenblatt — terceira lista</h3>' +
      '<span class="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30 font-mono">' +
        fortes.length + ' forte(s) nos dois filtros</span>' +
    '</div>' +
    '<p class="text-xs text-gray-400">Dois filtros isolados: <strong class="text-gray-200">Cockpit</strong> (drivers + governança + perfil, faixa top ' +
      CRUZAMENTO_FAIXA_COCKPIT + ' de ' + ck.length + ') e <strong class="text-gray-200">Greenblatt isolada</strong> (só fundamentalista, faixa top ' +
      CRUZAMENTO_FAIXA_GREENBLATT + ' de ' + gb.length + '). Ordenado por selo e percentil combinado. Papel fora de um universo não é demérito — é ausência de cobertura daquele filtro.</p>' +
    '<div class="overflow-x-auto"><table class="w-full text-xs"><thead><tr class="text-left text-gray-400 border-b border-gray-700/60">' +
      '<th class="py-2 px-2">Papel</th><th class="py-2 px-2">Setor</th><th class="py-2 px-2">Posição Cockpit</th>' +
      '<th class="py-2 px-2">Posição Greenblatt</th><th class="py-2 px-2">Selo</th></tr></thead><tbody>' +
      linhas.map(l =>
        '<tr class="border-b border-gray-800/50 ' + (l.seloOrdem === 0 ? 'bg-emerald-500/10' : '') + '">' +
        '<td class="py-1.5 px-2 font-black text-white">' + l.ticker + '</td>' +
        '<td class="py-1.5 px-2 text-gray-400">' + (l.sector || '') + '</td>' +
        '<td class="py-1.5 px-2 font-mono ' + (l.naFaixaCockpit ? 'text-emerald-300 font-bold' : 'text-gray-400') + '">' + posCk(l) + '</td>' +
        '<td class="py-1.5 px-2 font-mono ' + (l.naFaixaGreenblatt ? 'text-emerald-300 font-bold' : 'text-gray-400') + '">' + posGb(l) + '</td>' +
        '<td class="py-1.5 px-2"><span class="text-[9px] px-1.5 py-0.5 rounded font-bold ' + seloClass[l.seloOrdem] + '">' + l.selo + '</span></td></tr>'
      ).join('') +
    '</tbody></table></div>' +
    '<div class="flex flex-wrap items-center gap-2 text-[11px] text-gray-400">' +
      '<span>Registro semanal: <strong class="text-gray-200">' + (registroSemana ? registroSemana.semana : '—') + '</strong> congelado (' +
        totalSemanas + ' semana(s) no navegador; série oficial em data/historico/cruzamento-semanal.jsonl).</span>' +
      '<button onclick="registrarCruzamentoSemanal(true); renderizarCruzamento();" class="px-2 py-1 rounded bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-300 border border-emerald-500/40 font-bold transition">Registrar agora</button>' +
      '<button onclick="exportarRegistroCruzamento()" class="px-2 py-1 rounded bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-600/50 font-bold transition">Exportar registro</button>' +
    '</div>';
  state.cruzamentoLinhas = linhas;
}
