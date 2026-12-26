// =========================================================================
    // 5.4 RENDER TAB 5: REAL CUSTODY & ORDER BOOK VIEW
    // =========================================================================
    function renderizarAbaCustodia() {
      recalcularCustodia();

      // 1. KPIs
      let totalCustodyVal = 0;
      let totalSharesCount = 0;
      let activeBrokers = new Set();
      let activeOptionIncomeMonthly = 0;
      let activeOptionContracts = 0;

      const estCustodia = (typeof politesEstadoAcoes === 'function' && typeof calcularSnapshotPatrimonial === 'function')
        ? politesEstadoAcoes(calcularSnapshotPatrimonial()) : null;
      for (let k in state.custodia) {
        const item = state.custodia[k];
        if (item.shares > 0) {
          totalCustodyVal += (item.value != null ? item.value : item.shares * item.currentPrice);
          totalSharesCount += item.shares;
          item.corretoras.forEach(b => activeBrokers.add(b));
        }
      }
      // KPI reconcilia com a fonte única (inclui aportes do painel/ajuste).
      if (estCustodia) totalCustodyVal = estCustodia.posicaoGeral;
      const bannerCustodia = document.getElementById('custodia-sync-details');
      if (bannerCustodia && estCustodia) {
        const fmtC = v => 'R$ ' + v.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
        bannerCustodia.innerHTML = `Posição atual de Ações (geral, incl. Subcarteira): <strong class="text-white">${fmtC(estCustodia.posicaoGeral)}</strong> • Meta (${estCustodia.metaPct.toFixed(2)}%): <strong class="text-amber-300">${fmtC(estCustodia.metaValor)}</strong> • ${estCustodia.falta > 0 ? `Falta: <strong class="text-blue-300">${fmtC(estCustodia.falta)}</strong>` : `<strong class="text-emerald-300">Meta alcançada${estCustodia.excedente > 0 ? ' (+' + fmtC(estCustodia.excedente) + ')' : ''}</strong>`} • ${estCustodia.pctMeta.toFixed(2)}% da meta • Subcarteira separada: ${fmtC(estCustodia.posicaoSeparada)} (${estCustodia.subcarteiraDentro ? 'dentro' : 'fora'} do cômputo do Cockpit)`;
      }

      // Check open options
      state.transactions.forEach(t => {
        if (t.type === 'VENDA_CALL_COBERTA') {
          activeOptionIncomeMonthly += (t.quantity * t.price);
          activeOptionContracts += t.quantity;
        }
      });

      if (document.getElementById('kpi-custodia-total')) {
        document.getElementById('kpi-custodia-total').innerText = `R$ ${totalCustodyVal.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
      }
      if (document.getElementById('kpi-custodia-shares')) {
        document.getElementById('kpi-custodia-shares').innerText = `${totalSharesCount} ações em custódia`;
      }
      if (document.getElementById('kpi-custodia-options-income')) {
        document.getElementById('kpi-custodia-options-income').innerText = `R$ ${activeOptionIncomeMonthly.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}/mês`;
      }
      if (document.getElementById('kpi-custodia-options-yield')) {
        document.getElementById('kpi-custodia-options-yield').innerText = `${activeOptionContracts} contratos lançados`;
      }
      if (document.getElementById('kpi-custodia-brokers')) {
        document.getElementById('kpi-custodia-brokers').innerText = `${activeBrokers.size} corretora(s)`;
      }
      if (document.getElementById('kpi-custodia-tx-count')) {
        document.getElementById('kpi-custodia-tx-count').innerText = `${state.transactions.length + ((estCustodia && estCustodia.aportes) ? estCustodia.aportes.length : 0)} registros`;
      }

      // 2. Custodia Table
      const cTbody = document.getElementById('custodia-tbody');
      if (cTbody) {
        cTbody.innerHTML = '';
        const custodyList = Object.values(state.custodia).filter(it => it.shares > 0 || Math.abs(it.value || 0) >= 0.01);

        if (custodyList.length === 0) {
          cTbody.innerHTML = `<tr><td colspan="10" class="py-6 text-center text-gray-500 font-mono">
            Nenhum ativo em custódia no momento. Vá ao Cockpit Ações (aba 3, bloco Greenblatt incluído) e clique em <strong>"Registrar Compra na Custódia"</strong> para efetivar sua alocação.
          </td></tr>`;
        } else {
          custodyList.forEach(item => {
            const currentTotal = (item.value != null ? item.value : item.shares * item.currentPrice);
            const pnlR$ = currentTotal - item.totalCost;
            const pnlPct = item.totalCost > 0 ? (pnlR$ / item.totalCost) * 100 : 0;
            const pnlHtml = item.totalCost > 0
              ? `${pnlR$ >= 0 ? '+' : ''}R$ ${pnlR$.toFixed(2)} (${pnlPct.toFixed(2)}%)`
              : '<span class="text-gray-500">custo médio não informado</span>';
            const pnlClass = pnlR$ >= 0 ? 'text-emerald-400' : 'text-crimson';

            const tr = document.createElement('tr');
            tr.className = "hover:bg-gray-800/40 transition";
            tr.innerHTML = `
              <td class="py-2.5 px-3 font-bold text-white font-mono flex items-center space-x-1.5">
                <span>${item.ticker}</span>${item.carteiraSeparada ? '<span class="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">SUBCARTEIRA</span>' : ''}${item.aberturaCarteira ? '<span class="text-[9px] text-gray-500">carteira.json</span>' : ''}
              </td>
              <td class="py-2.5 px-2 text-gray-300 font-mono text-[11px]">${item.corretorasStr}</td>
              <td class="py-2.5 px-2 font-mono font-bold text-white">${item.shares} ações</td>
              <td class="py-2.5 px-2 font-mono text-gray-300">R$ ${item.precoMedio.toFixed(2)}</td>
              <td class="py-2.5 px-2 font-mono font-bold text-white">R$ ${item.currentPrice.toFixed(2)}</td>
              <td class="py-2.5 px-2 font-mono font-bold text-emerald-400">R$ ${currentTotal.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
              <td class="py-2.5 px-2 font-mono font-bold ${pnlClass}">${pnlR$ >= 0 ? '+' : ''}R$ ${pnlR$.toFixed(2)} (${pnlPct.toFixed(2)}%)</td>
              <td class="py-2.5 px-2 font-mono font-bold ${item.lotesLivres > 0 ? 'text-emerald-400' : 'text-gray-400'}">
                ${item.lotesLivres} lotes (${item.lotesLivres * 100})
              </td>
              <td class="py-2.5 px-2 text-[10px]">
                ${item.hasOptions ? '<span class="text-emerald-400 font-bold">✓ Opções Líquidas</span>' : '<span class="text-gray-500">Sem Opções</span>'}
              </td>
              <td class="py-2.5 px-3 text-right">
                ${item.hasOptions && item.lotesLivres > 0 ? `
                  <button onclick="abrirModalLancarCall('${item.ticker}', ${item.lotesLivres * 100}, '${item.ticker.slice(0,4)}K${Math.round(item.currentPrice * 1.045 * 10)}', ${Math.max(0.10, Math.round(item.currentPrice * 0.021 * 100)/100)}, ${Math.round(item.currentPrice * 1.045 * 100)/100}, '${item.corretorasStr}')" class="text-[10px] bg-amber-500 hover:bg-amber-600 text-black font-bold px-2 py-0.5 rounded transition">
                    Lançar Call
                  </button>
                ` : '<span class="text-gray-500 text-[10px]">Indisponível</span>'}
              </td>
            `;
            cTbody.appendChild(tr);
          });
          const reconciliacao = estCustodia ? Math.round(((estCustodia.aportesTotal || 0) + (estCustodia.ajusteManual || 0)) * 100) / 100 : 0;
          if (Math.abs(reconciliacao) >= 0.01) {
            const tr = document.createElement('tr');
            tr.className = "hover:bg-gray-800/40 transition";
            tr.innerHTML = `
              <td class="py-2.5 px-3 font-bold text-emerald-300 font-mono">APORTES / AJUSTES</td>
              <td class="py-2.5 px-2 text-gray-300 font-mono text-[11px]">Painel POLITES</td>
              <td class="py-2.5 px-2 font-mono text-gray-400">a alocar</td>
              <td class="py-2.5 px-2 font-mono text-gray-500">—</td>
              <td class="py-2.5 px-2 font-mono text-gray-500">—</td>
              <td class="py-2.5 px-2 font-mono font-bold text-emerald-400">R$ ${reconciliacao.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
              <td class="py-2.5 px-2 font-mono text-gray-500">sem ticker ainda</td>
              <td class="py-2.5 px-2 font-mono text-gray-500">—</td>
              <td class="py-2.5 px-2 text-[10px] text-gray-500">fonte única</td>
              <td class="py-2.5 px-3 text-right text-[10px] text-gray-500">Cockpit</td>`;
            cTbody.appendChild(tr);
          }
        }
      }

      // 3. Transactions Order Book
      renderizarTabelaTransacoes();
    }

    function renderizarTabelaTransacoes() {
      const tTbody = document.getElementById('transacoes-tbody');
      if (!tTbody) return;
      tTbody.innerHTML = '';

      let list = [...state.transactions];

      const brokerFilter = document.getElementById('filter-tx-corretora') ? document.getElementById('filter-tx-corretora').value : 'todas';
      if (brokerFilter !== 'todas') {
        list = list.filter(t => t.corretora === brokerFilter);
      }

      const typeFilter = document.getElementById('filter-tx-tipo') ? document.getElementById('filter-tx-tipo').value : 'todos';
      if (typeFilter !== 'todos') {
        list = list.filter(t => t.type === typeFilter);
      }

      const searchInput = document.getElementById('filter-tx-search');
      if (searchInput && searchInput.value.trim() !== '') {
        const q = searchInput.value.trim().toUpperCase();
        list = list.filter(t => t.ticker.toUpperCase().includes(q));
      }

      if (list.length === 0) {
        tTbody.innerHTML = `<tr><td colspan="10" class="py-4 text-center text-gray-500 font-mono">
          Nenhuma transação encontrada com os filtros selecionados.
        </td></tr>`;
        return;
      }

      let monthlySalesVolume = 0;
      let monthlyOptionGains = 0;
      const currentMonthStr = new Date().toISOString().slice(0, 7); // 'YYYY-MM'

      list.forEach(t => {
        const total = (t.quantity * t.price);
        if (t.date && t.date.startsWith(currentMonthStr)) {
          if (t.type === 'VENDA_ACAO') monthlySalesVolume += total;
          if (t.type === 'VENDA_CALL_COBERTA') monthlyOptionGains += total;
        }

        let typeBadge = '';
        if (t.type === 'COMPRA_ACAO') typeBadge = '<span class="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 font-bold">COMPRA AÇÃO</span>';
        else if (t.type === 'VENDA_ACAO') typeBadge = '<span class="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">VENDA AÇÃO</span>';
        else if (t.type === 'VENDA_CALL_COBERTA') typeBadge = '<span class="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">VENDA CALL</span>';
        else typeBadge = '<span class="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 font-bold">RECOMPRA CALL</span>';

        const tr = document.createElement('tr');
        tr.className = "hover:bg-gray-800/40 transition";
        tr.innerHTML = `
          <td class="py-2 px-3 text-gray-300 font-mono">${t.date}</td>
          <td class="py-2 px-2 text-white font-bold font-mono">${t.corretora}</td>
          <td class="py-2 px-2">${typeBadge}</td>
          <td class="py-2 px-2 text-amber-300 font-bold font-mono">${t.ticker}</td>
          <td class="py-2 px-2 text-gray-300 font-mono">${t.quantity}</td>
          <td class="py-2 px-2 text-gray-300 font-mono">R$ ${t.price.toFixed(2)}</td>
          <td class="py-2 px-2 text-white font-bold font-mono">R$ ${total.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
          <td class="py-2 px-2 text-gray-500 font-mono">R$ ${(t.costs || 0).toFixed(2)}</td>
          <td class="py-2 px-2 text-gray-400 text-[10px] truncate max-w-[140px]">${t.notes || '—'}</td>
          <td class="py-2 px-3 text-right">
            <button onclick="excluirTransacao('${t.id}')" title="Excluir Transação" class="text-crimson hover:text-red-400 font-bold text-xs px-2 py-0.5 rounded hover:bg-red-500/10">
              &times;
            </button>
          </td>
        `;
        tTbody.appendChild(tr);
      });

      // Update Tax Stats
      if (document.getElementById('stat-irpf-vendas-mes')) {
        document.getElementById('stat-irpf-vendas-mes').innerText =
          `Vendas no mês: R$ ${monthlySalesVolume.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})} ${monthlySalesVolume <= 20000 ? '(Isento de IRPF)' : '(ACIMA de R$ 20.000,00 - Tributável)'}`;
      }
      if (document.getElementById('stat-irpf-darf-opcoes')) {
        const darfEst = monthlyOptionGains * 0.15;
        document.getElementById('stat-irpf-darf-opcoes').innerText =
          `Prêmios recebidos: R$ ${monthlyOptionGains.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})} -> DARF 6015 (15,00%): R$ ${darfEst.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
      }
    }

    function selecionarSubCarteira(key) {
      state.subCarteiraAtiva = key;
      const sliderElem = document.getElementById('input-max-assets');
      if (sliderElem) {
        sliderElem.value = state.targetAssetsCount;
      }

      // Update button visual styles
      ['c1', 'c2', 'c3'].forEach(k => {
        const btn = document.getElementById(`btn-sub-${k}`);
        const tag = document.getElementById(`tag-${k}`);
        if (`carteira${k.replace('c','')}` === key) {
          btn.className = "p-3 rounded-lg border border-amber-500/50 bg-amber-500/10 text-left transition flex justify-between items-start";
          tag.classList.remove('hidden');
        } else {
          btn.className = "p-3 rounded-lg border border-gray-800 bg-gray-900/60 hover:bg-gray-800 text-left transition flex justify-between items-start";
          tag.classList.add('hidden');
        }
      });

      // Trocar de subcarteira NÃO sobrescreve os drivers de cenário
      // (auditoria 26/12/2026): regime/juros são leitura de mercado ou
      // ajuste manual salvo do usuário, não preset da tese da carteira.

      executarOtimizacaoGeral();
    }

    function ajustarContadorPapeis(val) {
      state.targetAssetsCount = parseInt(val);
      const syncBtnVal = document.getElementById('btn-sync-cockpit-count');
      if (syncBtnVal) syncBtnVal.innerText = val.toString();
      executarOtimizacaoGeral();
    }

    function sincronizarQtdComCockpit() {
      const cockpitCount = state.targetAssetsCount || 6;
      const tcElem = document.getElementById('select-gb-target-count');
      if (tcElem) {
        tcElem.value = cockpitCount.toString();
      }
      state.gbTargetCount = cockpitCount;
      renderizarCarteiraMulticriterioFinal();
    }

    function alterarQtdGreenblattModal(val) {
      const count = parseInt(val) || 6;
      state.gbTargetCount = count;
      const tcElem = document.getElementById('select-gb-target-count');
      if (tcElem) tcElem.value = count.toString();
      renderizarCarteiraMulticriterioFinal();
      renderizarComparativoCarteiras();
    }

    function sincronizarQtdComCockpitModal() {
      const cockpitCount = (state.currentPortfolio || []).length || state.targetAssetsCount || 6;
      const modalSel = document.getElementById('modal-select-gb-count');
      if (modalSel) modalSel.value = cockpitCount.toString();
      alterarQtdGreenblattModal(cockpitCount);
    }

    function atualizarBotoesCapital(val) {
      const presets = [5000, 10000, 20000, 40000, 100000];
      presets.forEach(p => {
        const btn = document.getElementById(`btn-capital-${p}`);
        if (btn) {
          if (Math.abs(p - val) < 1) {
            btn.className = "btn-preset-capital px-1.5 py-0.5 text-[10px] bg-amber-500/25 text-amber-300 font-bold rounded border border-amber-500/50 shadow-sm transition";
          } else {
            btn.className = "btn-preset-capital px-1.5 py-0.5 text-[10px] bg-gray-800 hover:bg-gray-700 rounded text-gray-300 font-normal border border-transparent transition";
          }
        }
      });
    }

    function setCapital(val) {
      const num = parseFloat(val) || 40000;
      const inp = document.getElementById('input-capital');
      if (inp) inp.value = num;
      atualizarBotoesCapital(num);
      executarOtimizacaoGeral();
    }

    function copiarOrdens() {
      document.getElementById('boleta-text-area').value = window.currentBoletaText || '';
      document.getElementById('modal-boleta').classList.remove('hidden');
    }

    function fecharModalBoleta() {
      document.getElementById('modal-boleta').classList.add('hidden');
    }

    function copiarTextoBoleta() {
      const ta = document.getElementById('boleta-text-area');
      ta.select();
      navigator.clipboard.writeText(ta.value).then(() => {
        alert("Boleta copiada com sucesso para envio na sua corretora!");
        fecharModalBoleta();
      });
    }

    // Initialize on load
    
    // =========================================================================
    // 8. MÓDULO DE FLUXO ESTRANGEIRO & GOVERNANÇA SOCIETÁRIA (B3 / CVM / BACEN)
    // =========================================================================
    function getFluxoSocietarioData() {
      if (typeof FLUXO_SOCIETARIO_DATABASE !== 'undefined' && FLUXO_SOCIETARIO_DATABASE.fluxo_macro) {
        return FLUXO_SOCIETARIO_DATABASE;
      }
      return {
        fluxo_macro: {
          saldo_dia_d2: null, saldo_semana_milhoes: null, saldo_mes_milhoes: null,
          serie_diaria_recente: [],
          aviso: "Sem coleta real de fluxo disponível. Rode coletores/coletar_fluxo.py."
        },
        societario_empresas: [], fatos_relevantes: []
      };
    }

    function renderizarAbaSocietario() {
      renderizarKpisFluxoMacro();
      renderizarTabelaSerieFluxo();
      renderizarMatrizCruzamentoEstrategico();
      renderizarTabelaComposicaoSocietaria();
      renderizarFeedFatosRelevantes();
    }

    function sincronizarBaseSocietaria() {
      renderizarAbaSocietario();
      alert("Base de Fluxo Estrangeiro (B3 D+2) e Governança Societária (CVM FRE) sincronizada!");
    }

    function renderizarKpisFluxoMacro() {
      const data = getFluxoSocietarioData().fluxo_macro;
      if (!data) return;

      const d2Val = data.saldo_dia_d2 ? data.saldo_dia_d2.valor_milhoes : null;
      const d2Elem = document.getElementById('kpi-fluxo-d2');
      if (d2Elem) {
        d2Elem.innerText = d2Val == null ? 'sem dado' : ((d2Val >= 0 ? '+' : '') + `R$ ${d2Val.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})} mi`);
        d2Elem.className = `text-xl font-black mt-1 ${d2Val >= 0 ? 'text-emerald-400' : 'text-crimson'}`;
      }

      const d2DataElem = document.getElementById('kpi-fluxo-d2-data');
      if (d2DataElem && data.saldo_dia_d2) {
        d2DataElem.innerText = `Ref: Pregão B3 ${data.saldo_dia_d2.data_pregao} (D+2)`;
      }

      const semElem = document.getElementById('kpi-fluxo-semana');
      if (semElem) {
        const sem = data.saldo_semana_milhoes || 0;
        semElem.innerText = (sem >= 0 ? "+" : "") + `R$ ${(sem / 1000).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})} bi`;
        semElem.className = `text-xl font-black mt-1 ${sem >= 0 ? 'text-emerald-400' : 'text-crimson'}`;
      }

      const mesElem = document.getElementById('kpi-fluxo-mes');
      if (mesElem) {
        const mes = data.saldo_mes_milhoes || 0;
        const fmtMes = Math.abs(mes / 1000).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
        mesElem.innerText = (mes < 0 ? "-R$ " : "+R$ ") + `${fmtMes} bi`;
        mesElem.className = `text-xl font-black mt-1 ${mes >= 0 ? 'text-emerald-400' : 'text-crimson'}`;
      }

      const bacenElem = document.getElementById('kpi-fluxo-bacen');
      if (bacenElem) {
        const bac = data.balanco_cambial_bacen_mes_usd_mi || 0;
        const fmtBac = Math.abs(bac).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
        bacenElem.innerText = (bac < 0 ? "-US$ " : "+US$ ") + `${fmtBac} mi`;
        bacenElem.className = `text-xl font-black mt-1 ${bac >= 0 ? 'text-emerald-400' : 'text-amber-400'}`;
      }
    }

    function renderizarTabelaSerieFluxo() {
      const tbody = document.getElementById('tabela-serie-fluxo-tbody');
      if (!tbody) return;
      tbody.innerHTML = '';

      const serie = (getFluxoSocietarioData().fluxo_macro || {}).serie_diaria_recente || [];
      serie.forEach(item => {
        const tr = document.createElement('tr');
        tr.className = "hover:bg-gray-800/40 transition";
        const isPos = item.saldo_mi >= 0;
        tr.innerHTML = `
          <td class="py-2.5 px-4 font-bold text-gray-200">${item.data}</td>
          <td class="py-2.5 px-3 font-bold ${isPos ? 'text-emerald-400' : 'text-crimson'}">
            ${isPos ? '+' : ''}R$ ${item.saldo_mi.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})} mi
          </td>
          <td class="py-2.5 px-3 text-cyan-300 font-bold">${Number(item.estrangeiro_share).toFixed(2)}% do volume</td>
          <td class="py-2.5 px-3">
            <span class="px-2 py-0.5 rounded text-[10px] font-bold ${isPos ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-red-500/20 text-red-300 border border-red-500/30'}">
              ${isPos ? '▲ ENTRADA LÍQUIDA' : '▼ SAÍDA LÍQUIDA'}
            </span>
          </td>
        `;
        tbody.appendChild(tr);
      });
    }

    function renderizarMatrizCruzamentoEstrategico() {
      const tbody = document.getElementById('tabela-cruzamento-tbody');
      if (!tbody) return;
      tbody.innerHTML = '';

      const filtro = document.getElementById('select-filtro-cruzamento') ? document.getElementById('select-filtro-cruzamento').value : 'todos';
      let list = [...(getFluxoSocietarioData().societario_empresas || [])];

      if (filtro === 'alta') {
        list = list.filter(it => it.cruzamento_score.includes('ALTA'));
      } else if (filtro === 'puro') {
        list = list.filter(it => it.cruzamento_score.includes('PUR'));
      } else if (filtro === 'alerta') {
        list = list.filter(it => it.cruzamento_score.includes('MONITORAR') || it.cruzamento_score.includes('ALERTA'));
      }

      list.forEach(item => {
        const tr = document.createElement('tr');
        tr.className = "hover:bg-gray-800/40 transition";

        let scoreBadgeClass = "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40";
        if (item.cruzamento_score.includes('MONITORAR')) {
          scoreBadgeClass = "bg-amber-500/20 text-amber-300 border border-amber-500/40";
        } else if (item.cruzamento_score.includes('PUR')) {
          scoreBadgeClass = "bg-blue-500/20 text-blue-300 border border-blue-500/40";
        }

        let smartBadgeClass = "text-emerald-400 font-bold";
        if (item.tendencia_smart_money.includes('Saída')) smartBadgeClass = "text-crimson font-bold";
        else if (item.tendencia_smart_money.includes('Estável')) smartBadgeClass = "text-gray-300 font-normal";

        tr.innerHTML = `
          <td class="py-2.5 px-3">
            <div class="font-bold text-white font-mono">${item.ticker}</div>
            <div class="text-[10px] text-gray-400">${item.empresa}</div>
          </td>
          <td class="py-2.5 px-2 text-gray-300 text-[10px]">${item.setor}</td>
          <td class="py-2.5 px-2">
            <span class="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-gray-800 text-gray-300 border border-gray-700">
              ${item.tipo_controle}
            </span>
          </td>
          <td class="py-2.5 px-2 font-mono font-bold text-cyan-300">${Number(item.free_float_pct).toFixed(2)}%</td>
          <td class="py-2.5 px-2 font-mono font-bold text-amber-300">${Number(item.part_estrangeira_est_pct).toFixed(2)}%</td>
          <td class="py-2.5 px-2 ${smartBadgeClass} text-[10px]">${item.tendencia_smart_money}</td>
          <td class="py-2.5 px-2">
            <span class="px-2 py-0.5 rounded text-[9px] font-bold ${scoreBadgeClass}">
              ${item.cruzamento_score}
            </span>
          </td>
          <td class="py-2.5 px-3 text-gray-300 text-[10px] leading-tight max-w-xs">
            ${item.motivo_cruzamento}
          </td>
        `;
        tbody.appendChild(tr);
      });
    }

    function renderizarTabelaComposicaoSocietaria() {
      const tbody = document.getElementById('tabela-societario-tbody');
      if (!tbody) return;
      tbody.innerHTML = '';

      let list = [...(getFluxoSocietarioData().societario_empresas || [])];

      // Busca
      const qElem = document.getElementById('input-search-societario');
      if (qElem && qElem.value.trim() !== '') {
        const q = qElem.value.trim().toUpperCase();
        list = list.filter(it => 
          it.ticker.toUpperCase().includes(q) ||
          it.empresa.toUpperCase().includes(q) ||
          it.controlador.toUpperCase().includes(q) ||
          (it.acionistas_relevantes && it.acionistas_relevantes.some(a => a.nome.toUpperCase().includes(q)))
        );
      }

      // Filtro de controle
      const ctrlElem = document.getElementById('select-filtro-controle');
      if (ctrlElem && ctrlElem.value !== 'todos') {
        const cVal = ctrlElem.value;
        list = list.filter(it => it.tipo_controle.includes(cVal));
      }

      list.forEach(item => {
        const tr = document.createElement('tr');
        tr.className = "hover:bg-gray-800/40 transition";

        // Acionistas formatados
        const acionistasHtml = (item.acionistas_relevantes || []).map(a => {
          const isGringo = a.tipo.includes('Global') || a.tipo.includes('EUA') || a.tipo.includes('Soberano');
          return `<div class="text-[10px] leading-tight ${isGringo ? 'text-cyan-300 font-bold' : 'text-gray-300'}">
            • ${a.nome}: <span class="font-mono">${Number(a.pct).toFixed(2)}%</span>
          </div>`;
        }).join('');

        tr.innerHTML = `
          <td class="py-2.5 px-3">
            <div class="font-bold text-white font-mono flex items-center space-x-1.5">
              <span>${item.ticker}</span>
              <span class="text-[9px] px-1.5 py-0.2 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">CVM</span>
            </div>
            <div class="text-[10px] text-gray-400">${item.empresa}</div>
          </td>
          <td class="py-2.5 px-2">
            <span class="text-[10px] text-emerald-400 font-medium">${item.segmento_listagem}</span>
          </td>
          <td class="py-2.5 px-2">
            <div class="text-white font-semibold text-[10px]">${item.controlador}</div>
            <div class="text-[9px] text-gray-500">${item.tipo_controle}</div>
          </td>
          <td class="py-2.5 px-2 font-mono font-bold text-cyan-300">
            <div>${Number(item.free_float_pct).toFixed(2)}%</div>
            <div class="w-16 h-1 bg-gray-800 rounded-full overflow-hidden mt-0.5">
              <div style="width: ${Math.min(100, item.free_float_pct)}%;" class="h-full bg-cyan-400"></div>
            </div>
          </td>
          <td class="py-2.5 px-2 font-mono font-bold text-amber-300">
            <div>${Number(item.part_estrangeira_est_pct).toFixed(2)}%</div>
            <div class="w-16 h-1 bg-gray-800 rounded-full overflow-hidden mt-0.5">
              <div style="width: ${Math.min(100, item.part_estrangeira_est_pct * 1.5)}%;" class="h-full bg-amber-400"></div>
            </div>
          </td>
          <td class="py-2.5 px-3 space-y-0.5">
            ${acionistasHtml || '<span class="text-gray-500 text-[10px]">Sem acionistas >= 5,00%</span>'}
          </td>
          <td class="py-2.5 px-2">
            <span class="px-1.5 py-0.5 rounded text-[9px] font-bold ${item.acordo_acionistas === 'Sim' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' : 'bg-gray-800 text-gray-400'}">
              ${item.acordo_acionistas === 'Sim' ? 'Sim (Bloqueio)' : 'Não / Livre'}
            </span>
          </td>
        `;
        tbody.appendChild(tr);
      });
    }

    function renderizarFeedFatosRelevantes() {
      const container = document.getElementById('feed-fatos-relevantes-container');
      if (!container) return;
      container.innerHTML = '';

      const fatos = (getFluxoSocietarioData().fatos_relevantes || []);
      fatos.forEach(fato => {
        const card = document.createElement('div');
        card.className = "p-3.5 rounded-xl bg-gray-900/70 border border-gray-800 space-y-1.5 hover:border-gray-700 transition";
        card.innerHTML = `
          <div class="flex flex-wrap justify-between items-center gap-2">
            <div class="flex items-center space-x-2">
              <span class="px-2 py-0.5 rounded text-[10px] font-black bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-mono">${fato.ticker}</span>
              <span class="font-bold text-white text-xs">${fato.empresa}</span>
              <span class="text-gray-500 text-xs">•</span>
              <span class="text-amber-300 font-semibold text-xs">${fato.gestora}</span>
            </div>
            <div class="flex items-center space-x-2 text-[10px]">
              <span class="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-bold">${fato.tipo_movimento}</span>
              <span class="text-gray-400 font-mono">${fato.data}</span>
            </div>
          </div>
          <p class="text-xs text-gray-300 leading-relaxed">${fato.descricao}</p>
          <div class="text-[10px] text-gray-400 font-mono flex items-center space-x-3 pt-1 border-t border-gray-800/60">
            <span>Posição Anterior: <strong class="text-gray-300">${fato.pct_anterior}</strong></span>
            <span>&rarr;</span>
            <span>Nova Posição: <strong class="text-emerald-400 font-bold">${fato.pct_atual}</strong></span>
          </div>
        `;
        container.appendChild(card);
      });
    }
