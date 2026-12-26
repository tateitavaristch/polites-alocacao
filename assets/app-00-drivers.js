// =========================================================================
// DRIVERS DE CENÁRIO — FONTE ÚNICA (auditoria 26/12/2026)
// Cinco drivers de tendência de fundo: regime, juros BR (Selic/DI),
// juros EUA (US 10Y), fluxo estrangeiro e commodities (cesta com
// minério de ferro e Brent). Juros BR e EUA são drivers SEPARADOS:
// o US 10Y nunca mais é rotulado nem interpretado como Selic.
// Ajuste manual persiste em localStorage e desliga o auto-feed até
// usuário religá-lo; recarregar a página não desfaz a escolha dele.
// Cenário crítico tem definição única (coletor e painel): regime em
// pressão fiscal + juros BR em alta + fluxo em saída + commodities em
// alta + fluxo estrangeiro de 60 pregões <= -R$ 10 bilhões.
// =========================================================================
const POLITES_DRIVERS_STORAGE = 'POLITES_DRIVERS_MANUAIS_V1';
window.__politesAplicandoAutoFeed = false;

function politesFluxo60Milhoes() {
  const d = window.POLITES_RADAR_INTERMERCADOS?.drivers_detectados;
  if (d && d.fluxo_60_milhoes != null) return Number(d.fluxo_60_milhoes);
  const t = window.FLUXO_SOCIETARIO_DATABASE?.fluxo_macro?.tendencia;
  if (t && t.saldo_60_pregoes_milhoes != null) return Number(t.saldo_60_pregoes_milhoes);
  return null;
}

function politesCenarioCriticoAtivo(drivers) {
  const fluxo60 = politesFluxo60Milhoes();
  return !!(
    drivers.regime === 'socialista' &&
    drivers.jurosBr === 'alta' &&
    drivers.fluxo === 'saida' &&
    drivers.commodities === 'alta' &&
    fluxo60 != null && fluxo60 <= -10000
  );
}

function politesCenarioCriticoMotivo(drivers) {
  if (politesCenarioCriticoAtivo(drivers)) return 'definição única atendida (4 drivers adversos + fluxo 60p ≤ −R$ 10,00 bi)';
  const fluxo60 = politesFluxo60Milhoes();
  const faltam = [];
  if (drivers.regime !== 'socialista') faltam.push('regime sem pressão fiscal');
  if (drivers.jurosBr !== 'alta') faltam.push('juros BR fora de alta');
  if (drivers.fluxo !== 'saida') faltam.push('fluxo fora de saída');
  if (drivers.commodities !== 'alta') faltam.push('commodities fora de alta');
  if (fluxo60 == null) faltam.push('fluxo 60p sem dado');
  else if (fluxo60 > -10000) faltam.push(`fluxo 60p R$ ${fluxo60.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} mi acima do limiar de −R$ 10.000,00 mi`);
  return 'crítico inativo: ' + faltam.join('; ');
}

function politesLerDriversDaTela() {
  const v = id => document.getElementById(id)?.value;
  return {
    regime: v('painel-macro-regime') || v('macro-regime') || 'socialista',
    jurosBr: v('painel-macro-juros') || v('macro-juros') || 'alta',
    jurosEua: v('painel-macro-juros-eua') || v('macro-juros-eua') || 'alta',
    fluxo: v('painel-macro-fluxo') || v('macro-fluxo') || 'saida',
    commodities: v('painel-macro-commodities') || v('macro-commodities') || 'baixa'
  };
}

function politesAplicarDriversNaTela(drivers) {
  const set = (id, val) => { const el = document.getElementById(id); if (el && val) el.value = val; };
  set('painel-macro-regime', drivers.regime); set('macro-regime', drivers.regime);
  set('painel-macro-juros', drivers.jurosBr); set('macro-juros', drivers.jurosBr);
  set('painel-macro-juros-eua', drivers.jurosEua); set('macro-juros-eua', drivers.jurosEua);
  set('painel-macro-fluxo', drivers.fluxo); set('macro-fluxo', drivers.fluxo);
  set('painel-macro-commodities', drivers.commodities); set('macro-commodities', drivers.commodities);
}

function politesDriversManuaisSalvos() {
  try { return JSON.parse(localStorage.getItem(POLITES_DRIVERS_STORAGE) || 'null'); }
  catch (e) { return null; }
}

function politesPersistirDriversManuais() {
  const drivers = politesLerDriversDaTela();
  try {
    localStorage.setItem(POLITES_DRIVERS_STORAGE, JSON.stringify({
      ...drivers, manual: true, autoFeed: false,
      atualizadoEm: new Date().toISOString()
    }));
  } catch (e) {}
  const cb = document.getElementById('painel-auto-feed');
  if (cb) cb.checked = false;
  politesRenderStatusDrivers();
}

function politesLimparDriversManuais() {
  try { localStorage.removeItem(POLITES_DRIVERS_STORAGE); } catch (e) {}
  politesRenderStatusDrivers();
}

// Retorna true se há ajuste manual vigente (auto-feed desligado).
function politesRestaurarDriversManuais() {
  politesInjetarControlesDrivers();
  const salvo = politesDriversManuaisSalvos();
  const cb = document.getElementById('painel-auto-feed');
  if (salvo && salvo.manual) {
    politesAplicarDriversNaTela(salvo);
    if (cb) cb.checked = false;
    politesRenderStatusDrivers();
    return true;
  }
  if (cb) cb.checked = true;
  politesRenderStatusDrivers();
  return false;
}

function politesRenderStatusDrivers() {
  const el = document.getElementById('drivers-fonte-status');
  if (!el) return;
  const salvo = politesDriversManuaisSalvos();
  el.innerText = salvo && salvo.manual
    ? 'Drivers: ajuste manual salvo (persiste ao recarregar; auto-feed desligado)'
    : 'Drivers: auto-feed do radar (tendência de fundo)';
}

// Injeta seletores de juros EUA e o bloco Cenário Brasil sem remodelar
// as seções existentes (HTML das abas é gerado por document.write).
function politesInjetarControlesDrivers() {
  const painelJuros = document.getElementById('painel-macro-juros');
  if (painelJuros && !document.getElementById('painel-macro-juros-eua')) {
    painelJuros.title = 'Juros BR (Selic / DI)';
    [...painelJuros.options].forEach(o => {
      o.text = o.value === 'alta' ? 'Selic/DI Alta' : 'Selic/DI Queda';
    });
    const sel = document.createElement('select');
    sel.id = 'painel-macro-juros-eua';
    sel.title = 'Juros EUA (US 10Y)';
    sel.className = painelJuros.className;
    sel.innerHTML = '<option value="alta">US 10Y Alto</option><option value="queda">US 10Y Baixo</option>';
    sel.onchange = () => { if (typeof sincronizarDriversDoPainel === 'function') sincronizarDriversDoPainel(); };
    painelJuros.after(sel);
    const status = document.createElement('span');
    status.id = 'drivers-fonte-status';
    status.className = 'text-[10px] text-gray-400';
    sel.after(status);
  }
  const macroJuros = document.getElementById('macro-juros');
  if (macroJuros && !document.getElementById('macro-juros-eua')) {
    const wrap = macroJuros.parentElement;
    const label = wrap?.querySelector('span');
    if (label) label.innerText = 'Juros BR (Selic / DI):';
    [...macroJuros.options].forEach(o => {
      o.text = o.value === 'alta' ? 'Selic/DI em Alta' : 'Corte de Selic / Afrouxamento';
    });
    const div = document.createElement('div');
    div.innerHTML = '<span class="text-gray-400 text-[10px] block mb-0.5 font-medium">Juros EUA (US 10Y):</span>' +
      '<select id="macro-juros-eua" onchange="executarOtimizacaoGeral()" class="' + macroJuros.className + '">' +
      '<option value="alta">US 10Y Elevado</option><option value="queda">US 10Y em Queda</option></select>';
    wrap.after(div);
  }
  const tend = document.getElementById('tendencia-fundo-resumo');
  if (tend && !document.getElementById('cenario-brasil-bloco')) {
    const card = tend.closest('section') || tend.parentElement;
    const bloco = document.createElement('section');
    bloco.id = 'cenario-brasil-bloco';
    bloco.className = 'card-glass rounded-xl px-4 py-3 shadow border border-emerald-500/30 space-y-1';
    bloco.innerHTML =
      '<div class="font-bold text-emerald-300 uppercase tracking-wider text-[11px]">Cenário Brasil — plano de fundo vivo (alimenta os motores)</div>' +
      '<div id="cenario-brasil-resumo" class="text-gray-200 font-mono text-[11px]">Aguardando coleta do Cenário Brasil (BCB/Focus/Tesouro/Ipeadata)…</div>' +
      '<div class="text-gray-500 text-[10px]">Juros BR, expectativas, risco-país e commodities do Ibovespa recalculados a cada coleta diária; leitura de cenário entra nos tilts, Cockpit, Greenblatt e Prioridades. Decisão e ordem sempre do usuário.</div>';
    if (card && card.parentElement) card.parentElement.insertBefore(bloco, card);
  }
}

function politesRenderCenarioBrasil() {
  const el = document.getElementById('cenario-brasil-resumo');
  if (!el) return;
  const cb = window.POLITES_RADAR_INTERMERCADOS?.cenario_brasil;
  if (!cb) {
    el.innerText = 'Sem coleta do Cenário Brasil nesta base — rode coletores/coletar_radar.py (rotina pré-pregão). Drivers manuais seguem valendo.';
    return;
  }
  const f = (v, dec = 2, suf = '') => v == null ? 'sem dado' :
    Number(v).toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
  const curva = (cb.curva_tesouro_prefixado || [])
    .map(p => `${p.vencimento}: ${f(p.taxa_pct, 2, '%')}`).join(' · ') || 'sem dado';
  const linhas = [
    `Síntese: <strong>${cb.sintese || '—'}</strong> · coleta ${cb.coletado_em || '—'}`,
    `Juros BR: Selic meta ${f(cb.selic_meta_pct, 2, '% a.a.')} · CDI ${f(cb.cdi_anualizado_pct, 2, '% a.a.')} · driver <strong>${cb.driver_juros_br || 'sem_dado'}</strong>`,
    `Curva Tesouro Prefixado (proxy da curva DI): ${curva}`,
    `Juro real NTN-B (Tesouro IPCA+): ${f(cb.ntnb_taxa_real_pct, 2, '% a.a.')}${cb.ntnb_vencimento ? ' (' + cb.ntnb_vencimento + ')' : ''}`,
    `Focus (mediana): Selic ${cb.focus?.ano_ref || ''} ${f(cb.focus?.selic_pct, 2, '%')} · IPCA ${f(cb.focus?.ipca_pct, 2, '%')} · câmbio R$ ${f(cb.focus?.cambio, 2)}`,
    `Inflação: IPCA mês ${f(cb.ipca_mes_pct, 2, '%')} · 12m ${f(cb.ipca_12m_pct, 2, '%')} · IPCA-15 ${f(cb.ipca15_mes_pct, 2, '%')}`,
    `Risco-país: EMBI+ Brasil ${f(cb.embi_bps, 2, ' bps')}${cb.embi_data ? ' (' + cb.embi_data + ', Ipeadata)' : ''} · CDS 5a: ${cb.cds_bps == null ? 'sem fonte gratuita confiável — não estimado' : f(cb.cds_bps, 2, ' bps')}`
  ];
  if (cb.falhas && cb.falhas.length) linhas.push(`Fontes com falha declarada: ${cb.falhas.join('; ')}`);
  el.innerHTML = linhas.join('<br>');
}

// Qualquer troca manual de seletor persiste e desliga o auto-feed.
document.addEventListener('change', ev => {
  const ids = ['painel-macro-regime', 'painel-macro-juros', 'painel-macro-juros-eua',
    'painel-macro-fluxo', 'painel-macro-commodities',
    'macro-regime', 'macro-juros', 'macro-juros-eua', 'macro-fluxo', 'macro-commodities'];
  if (!window.__politesAplicandoAutoFeed && ids.includes(ev.target?.id)) {
    // Espelha antes de persistir para gravar o conjunto completo.
    const d = politesLerDriversDaTela();
    if (ev.target.id.startsWith('macro-')) {
      const mapa = { 'macro-regime': 'regime', 'macro-juros': 'jurosBr', 'macro-juros-eua': 'jurosEua', 'macro-fluxo': 'fluxo', 'macro-commodities': 'commodities' };
      d[mapa[ev.target.id]] = ev.target.value;
    }
    politesAplicarDriversNaTela(d);
    politesPersistirDriversManuais();
  }
  if (ev.target?.id === 'painel-auto-feed') {
    if (ev.target.checked) politesLimparDriversManuais();
    else politesPersistirDriversManuais();
  }
});
