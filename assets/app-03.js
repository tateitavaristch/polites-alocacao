// =========================================================================
    // 6. GREENBLATT OTIMIZADA ENGINE (MULTICRITERIO + DESCORRELACAO SETORIAL)
    // =========================================================================
    function renderizarAbaGreenblatt() {
      renderizarCarteiraMulticriterioFinal();
      renderizarTabelaMultiplos();
    }

    function atualizarParametrosGreenblatt() {
      const tcElem = document.getElementById('select-gb-target-count');
      const scElem = document.getElementById('select-gb-sector-cap');
      if (tcElem) state.gbTargetCount = parseInt(tcElem.value) || 6;
      if (scElem) state.gbSectorCap = parseInt(scElem.value) || 1;
      renderizarCarteiraMulticriterioFinal();
      if (typeof propagarBalanceamentoParaTodasAbas === 'function') {
        propagarBalanceamentoParaTodasAbas(false);
      }
    }

    function renderizarCarteiraMulticriterioFinal(snapOpt) {
      // Bloco Greenblatt do Cockpit: orçamento = falta para a meta, da mesma
      // fonte de verdade (snapshot + politesEstadoAcoes). Cada aporte,
      // realocação ou alternância subcarteira separada recalcula entradas,
      // quantidades aproximadas e percentuais pós-aporte.
      const tbody = document.getElementById('gb-final-portfolio-tbody');
      if (!tbody) return;
      tbody.innerHTML = '';

      const dataset = getFundamentusData();
      const targetCount = state.gbTargetCount || 6;
      const maxPerSector = state.gbSectorCap || 1;

      // Current macro regime from Cockpit
      const regime = (document.getElementById('macro-regime') ? document.getElementById('macro-regime').value : 'socialista');
      const juros = (document.getElementById('macro-juros') ? document.getElementById('macro-juros').value : 'alta');
      const fluxo = (document.getElementById('macro-fluxo') ? document.getElementById('macro-fluxo').value : 'saida');
      const commodities = (document.getElementById('macro-commodities') ? document.getElementById('macro-commodities').value : 'alta');

      // Update macro summary in Tab 2
      const statusElem = document.getElementById('macro-status-greenblatt');
      if (statusElem) {
        statusElem.innerHTML = `<strong>Ponderação Macroeconômica Ativa:</strong> ` +
          `<span class="${regime === 'socialista' ? 'text-crimson' : 'text-emerald-400'} font-bold">${regime.toUpperCase()}</span> • ` +
          `<span class="text-amber-300">SELIC/DI ${juros.toUpperCase()}</span> • ` +
          `<span class="${fluxo === 'saida' ? 'text-red-400' : 'text-emerald-300'}">FLUXO ${fluxo.toUpperCase()}</span> • ` +
          `<span class="text-yellow-400">COMMODITIES ${commodities.toUpperCase()}</span>`;
      }

      // Calculate Macro Multiplier for each stock in Fundamentus dataset
      const scoredList = dataset.map(s => {
        // Base multiple score (lower rank is better -> invert to higher positive score)
        const baseScore = Math.max(10, 300 - s.score_sintese);
        let macroMult = 1.0;
        const sec = s.sector || '';

        // Juros (Selic Alta favorece float, bancos, seguradoras e caixas líquidos)
        if (juros === 'alta') {
          if (sec.includes('Segur') || sec.includes('Banc') || sec.includes('Financeir')) macroMult += 0.30;
          else if (sec.includes('Constru') || sec.includes('Varejo') || sec.includes('Educa')) macroMult -= 0.15;
          if (s.liqcorr >= 2.0) macroMult += 0.15; // Bônus de caixa líquido sob juros altos
        } else {
          if (sec.includes('Constru') || sec.includes('Varejo')) macroMult += 0.25; // Corte de juros destrava consumo
        }

        // Commodities (Superciclo)
        if (commodities === 'alta') {
          if (sec.includes('Petr') || sec.includes('Miner') || sec.includes('Agro') || sec.includes('Papel')) macroMult += 0.30;
        }

        // Risco Político-Fiscal (Privilegia dívida zero e caixas líquidos deprimidos)
        if (regime === 'socialista') {
          if (s.liqcorr >= 2.0) macroMult += 0.20;
          if (s.divliqpatr <= 0.2) macroMult += 0.15;
        }

        const finalScore = baseScore * Math.max(0.3, macroMult);

        return {
          stock: s,
          baseScore: parseFloat(baseScore.toFixed(1)),
          macroMult: parseFloat(macroMult.toFixed(2)),
          finalScore: parseFloat(finalScore.toFixed(1))
        };
      });

      // Sort descending by finalScore
      scoredList.sort((a, b) => b.finalScore - a.finalScore);

      // Greedily pick assets while enforcing strict sector descorrelation (maxPerSector)
      const selected = [];
      const sectorCounts = {};

      for (let i = 0; i < scoredList.length; i++) {
        const item = scoredList[i];
        const sec = item.stock.sector || 'Outros';
        const currentCount = sectorCounts[sec] || 0;
        if (currentCount < maxPerSector) {
          selected.push(item);
          sectorCounts[sec] = currentCount + 1;
          if (selected.length === targetCount) break;
        }
      }

      state.gbFinalPortfolio = selected;

      // Equal weight or normalized
      const equalWeight = (100 / selected.length).toFixed(1);
      const pesoFrac = selected.length > 0 ? 1 / selected.length : 0;

      // Estado dinâmico posição/meta/falta + posições atuais por ticker.
      let estGb = null;
      try {
        const snapGb = snapOpt || (typeof calcularSnapshotPatrimonial === 'function' ? calcularSnapshotPatrimonial() : null);
        if (snapGb && typeof politesEstadoAcoes === 'function') estGb = politesEstadoAcoes(snapGb);
      } catch (e) {}
      const faltaGb = estGb ? estGb.falta : 0;
      const metaGb = estGb ? estGb.metaValor : 0;
      const posicoesGb = {};
      if (typeof politesBaseAcoesCarteira === 'function') {
        politesBaseAcoesCarteira().posicoes.forEach(pos => {
          posicoesGb[String(pos.ticker).toUpperCase()] = pos;
        });
      }
      Object.values(posicoesGb).forEach(pos => {
        if (pos.carteiraSeparada && estGb) pos.valor = estGb.posicaoSeparada;
      });
      const fmtGb = v => `R$ ${v.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
      const entradasEl = document.getElementById('gb-entradas-resumo');
      if (entradasEl && estGb) {
        entradasEl.innerHTML = faltaGb > 0
          ? `Com a falta de <strong class="text-blue-300">${fmtGb(faltaGb)}</strong> (${estGb.pctMeta.toFixed(1)}% da meta de ${fmtGb(metaGb)}), entram primeiro, em peso igual: <strong class="text-white">${selected.map(it => it.stock.ticker).join(' → ')}</strong> — ${fmtGb(faltaGb * pesoFrac)} por papel. A cada aporte a falta cai, o orçamento por papel encolhe e os percentuais pós-aporte se reescrevem.`
          : `<strong class="text-emerald-300">Meta de ações alcançada</strong> (${estGb.pctMeta.toFixed(1)}% de ${fmtGb(metaGb)}${estGb.excedente > 0 ? ', excedente ' + fmtGb(estGb.excedente) : ''}): o ranking abaixo vira filtro de manutenção/troca, sem orçamento de entrada.`;
      }

      let totalDy = 0;
      let totalPl = 0;
      let totalRoic = 0;

      selected.forEach((item, idx) => {
        const s = item.stock;
        totalDy += s.dy;
        totalPl += s.pl;
        totalRoic += s.roic;

        const jaTemGb = posicoesGb[String(s.ticker).toUpperCase()] || null;
        const entradaGb = faltaGb * pesoFrac;
        const qtdGb = s.price > 0 ? Math.floor(entradaGb / s.price) : 0;
        const dbGb = (typeof ASSETS_DB !== 'undefined' && ASSETS_DB[s.ticker]) ? ASSETS_DB[s.ticker] : null;
        const grandesFundosGb = '<span class="text-[9px] text-gray-500">sem dado</span>';
        const tr = document.createElement('tr');
        tr.className = "hover:bg-gray-800/40 transition";
        tr.innerHTML = `
          <td class="py-2.5 px-3 font-bold text-amber-400">#${idx + 1}</td>
          <td class="py-2.5 px-3">
            <div class="font-black text-white text-xs flex items-center space-x-1.5">
              <span>${s.ticker}</span>
              <span class="text-[9px] px-1.5 py-0.2 rounded font-normal ${s.badgeClass}">${s.classificacao.split(':')[0]}</span>
            </div>
            <div class="text-[10px] text-gray-400 truncate max-w-[170px]">${s.name || s.ticker}</div>
          </td>
          <td class="py-2.5 px-2 text-gray-300 font-bold text-[11px]">${s.sector}</td>
          <td class="py-2.5 px-2 text-white font-bold font-mono">R$ ${s.price.toFixed(2)}</td>
          <td class="py-2.5 px-2 text-emerald-400 font-bold font-mono">${s.pl.toFixed(1)}</td>
          <td class="py-2.5 px-2 text-emerald-400 font-bold font-mono">${s.evebit.toFixed(1)}</td>
          <td class="py-2.5 px-2 text-amber-300 font-bold font-mono">${s.roic.toFixed(1)}%</td>
          <td class="py-2.5 px-2 text-amber-300 font-bold font-mono">${s.roe.toFixed(1)}%</td>
          <td class="py-2.5 px-2 text-emerald-300 font-bold font-mono">${s.dy.toFixed(1)}%</td>
          <td class="py-2.5 px-2 font-mono ${s.liqcorr >= 2.0 ? 'text-blue-300 font-bold' : 'text-gray-300'}">${s.liqcorr.toFixed(2)}x</td>
          <td class="py-2.5 px-2 font-mono text-xs font-bold text-amber-400">x${item.macroMult}</td>
          <td class="py-2.5 px-2 font-mono font-black text-emerald-400">${item.finalScore}</td>
          <td class="py-2.5 px-2 font-mono font-bold text-white bg-amber-500/10">${equalWeight}%</td>
          <td class="py-2.5 px-2 font-mono ${jaTemGb ? 'text-emerald-300 font-bold' : 'text-gray-500'}">${jaTemGb ? fmtGb(jaTemGb.valor) + (jaTemGb.carteiraSeparada ? ' (subcarteira' + (estGb && !estGb.subcarteiraDentro ? ', fora' : '') + ')' : '') : '—'}</td>
          <td class="py-2.5 px-2 font-mono ${entradaGb > 0 ? 'text-blue-200 font-bold' : 'text-gray-500'}">${entradaGb > 0 ? fmtGb(entradaGb) + ' · ~' + qtdGb.toLocaleString('pt-BR') + ' ações' : '—'}</td>
          <td class="py-2.5 px-2 font-mono text-gray-200">${metaGb > 0 ? (((jaTemGb ? jaTemGb.valor : 0) + entradaGb) / metaGb * 100).toFixed(1) + '%' : '—'}</td>
          <td class="py-2.5 px-3 text-right">${grandesFundosGb}</td>
        `;
        tbody.appendChild(tr);
      });

      // Update summary stats
      const distinctSectorsCount = Object.keys(sectorCounts).length;
      const avgDy = selected.length > 0 ? (totalDy / selected.length).toFixed(1) : 0;
      const avgPl = selected.length > 0 ? (totalPl / selected.length).toFixed(1) : 0;
      const avgRoic = selected.length > 0 ? (totalRoic / selected.length).toFixed(1) : 0;

      if (document.getElementById('stat-gb-sectors')) {
        document.getElementById('stat-gb-sectors').innerText = `${distinctSectorsCount} Setores Distintos (${distinctSectorsCount === selected.length ? '100% Descorrelacionada' : 'Baixa Correlação'})`;
      }
      if (document.getElementById('stat-gb-dy')) {
        document.getElementById('stat-gb-dy').innerText = `DY Médio: ${avgDy}% a.a.`;
      }
      if (document.getElementById('stat-gb-pl')) {
        document.getElementById('stat-gb-pl').innerText = `P/L Médio: ${avgPl}x`;
      }
      if (document.getElementById('stat-gb-roic')) {
        document.getElementById('stat-gb-roic').innerText = `ROIC Médio: ${avgRoic}%`;
      }
    }

    function renderizarTabelaMultiplos() {
      const tbody = document.getElementById('multiples-tbody');
      if (!tbody) return;
      tbody.innerHTML = '';

      let list = [...getFundamentusData()];

      // Filter by Level
      const levelFilter = document.getElementById('select-gb-level-filter') ? document.getElementById('select-gb-level-filter').value : 'todos';
      if (levelFilter === '1nivel') {
        list = list.filter(it => it.classificacao.includes('1º'));
      } else if (levelFilter === '2nivel') {
        list = list.filter(it => it.classificacao.includes('1º') || it.classificacao.includes('2º'));
      }

      // Search term
      const searchInput = document.getElementById('input-gb-search');
      if (searchInput && searchInput.value.trim() !== '') {
        const q = searchInput.value.trim().toUpperCase();
        list = list.filter(it => 
          it.ticker.toUpperCase().includes(q) || 
          (it.name && it.name.toUpperCase().includes(q)) ||
          (it.sector && it.sector.toUpperCase().includes(q))
        );
      }

      // Sort
      const sortCriteria = document.getElementById('select-sort-multiples') ? document.getElementById('select-sort-multiples').value : 'score_sintese';
      if (sortCriteria === 'dy') list.sort((a, b) => b.dy - a.dy);
      else if (sortCriteria === 'pe') list.sort((a, b) => a.pl - b.pl);
      else if (sortCriteria === 'roe') list.sort((a, b) => b.roe - a.roe);
      else if (sortCriteria === 'cr') list.sort((a, b) => b.liqcorr - a.liqcorr);
      else if (sortCriteria === 'greenblatt') list.sort((a, b) => a.rk_gb1 - b.rk_gb1);
      else list.sort((a, b) => a.score_sintese - b.score_sintese);

      list.forEach((asset, idx) => {
        const tr = document.createElement('tr');
        tr.className = "hover:bg-gray-800/40 transition";
        tr.innerHTML = `
          <td class="py-2 px-3 text-amber-400 font-bold">#${idx + 1}</td>
          <td class="py-2 px-3 font-bold text-white font-mono flex items-center space-x-1">
            <span>${asset.ticker}</span>
          </td>
          <td class="py-2 px-2 text-gray-300 font-bold text-[11px] truncate max-w-[130px]">${asset.name || asset.ticker}</td>
          <td class="py-2 px-2 text-gray-400 text-[10px] truncate max-w-[120px]">${asset.sector}</td>
          <td class="py-2 px-2 text-gray-200 font-mono font-bold">R$ ${asset.price.toFixed(2)}</td>
          <td class="py-2 px-2 ${asset.pl > 0 && asset.pl < 8 ? 'text-emerald-400 font-bold' : 'text-gray-300'} font-mono">${asset.pl.toFixed(1)}</td>
          <td class="py-2 px-2 text-gray-400 font-mono">${asset.pvp.toFixed(2)}</td>
          <td class="py-2 px-2 text-amber-300 font-bold font-mono">${asset.dy.toFixed(1)}%</td>
          <td class="py-2 px-2 ${asset.evebit > 0 && asset.evebit < 6 ? 'text-emerald-400 font-bold' : 'text-gray-300'} font-mono">${asset.evebit.toFixed(1)}</td>
          <td class="py-2 px-2 ${asset.roic > 20 ? 'text-emerald-400 font-bold' : 'text-gray-300'} font-mono">${asset.roic.toFixed(1)}%</td>
          <td class="py-2 px-2 ${asset.roe > 20 ? 'text-emerald-400 font-bold' : 'text-gray-300'} font-mono">${asset.roe.toFixed(1)}%</td>
          <td class="py-2 px-2 text-gray-400 font-mono">${asset.mrgebit.toFixed(1)}%</td>
          <td class="py-2 px-2 text-gray-400 font-mono">${asset.mrgliq.toFixed(1)}%</td>
          <td class="py-2 px-2 ${asset.liqcorr >= 2.0 ? 'text-blue-300 font-bold' : 'text-gray-300'} font-mono">${asset.liqcorr.toFixed(2)}</td>
          <td class="py-2 px-2 text-gray-400 font-mono">${asset.divliqpatr.toFixed(2)}</td>
          <td class="py-2 px-2 text-gray-400 font-mono">${asset.cresc5a >= 0 ? '+' : ''}${asset.cresc5a.toFixed(1)}%</td>
          <td class="py-2 px-3 text-right">
            <span class="text-[9px] px-2 py-0.5 rounded-full font-bold ${asset.badgeClass}">${asset.classificacao}</span>
          </td>
        `;
        tbody.appendChild(tr);
      });
    }

    function mostrarModalAtualizarFundamentus() {
      const m = document.getElementById('modal-atualizar-fundamentus');
      if (m) m.classList.remove('hidden');
    }

    function fecharModalAtualizarFundamentus() {
      const m = document.getElementById('modal-atualizar-fundamentus');
      if (m) m.classList.add('hidden');
    }

    function aplicarCarteiraGreenblattNoCockpit() {
      if (!state.gbFinalPortfolio || state.gbFinalPortfolio.length === 0) return;
      const tickers = state.gbFinalPortfolio.map(it => it.stock.ticker).join(', ');
      alert(`Carteira Greenblatt Otimizada com ${state.gbFinalPortfolio.length} papéis selecionados com descorrelação setorial estrita:

${tickers}

Estes ativos foram sincronizados e estão prontos para simulação no Cockpit Principal!`);
    }

    

    // =========================================================================
    // 7. CHARTS
    // =========================================================================
    function atualizarGraficos(usdPct, brlPct) {
      const ctxAlloc = document.getElementById('chart-allocation').getContext('2d');
      const labels = state.currentPortfolio.map(it => it.ticker);
      const dataWeights = state.currentPortfolio.map(it => it.weight);
      const bgColors = ['#D4AF37', '#10B981', '#3B82F6', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4', '#64748B'];

      if (chartAlloc) chartAlloc.destroy();
      chartAlloc = new Chart(ctxAlloc, {
        type: 'doughnut',
        data: {
          labels: labels,
          datasets: [{ data: dataWeights, backgroundColor: bgColors.slice(0, labels.length), borderColor: '#080C14', borderWidth: 2 }]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { position: 'right', labels: { boxWidth: 10, color: '#9CA3AF', font: { size: 10 } } } },
          cutout: '68%'
        }
      });

      const ctxCurr = document.getElementById('chart-currency').getContext('2d');
      if (chartCurr) chartCurr.destroy();
      chartCurr = new Chart(ctxCurr, {
        type: 'bar',
        data: {
          labels: ['Moeda Forte / Ativo Real', 'Risco Doméstico (BRL)'],
          datasets: [{ data: [usdPct, brlPct], backgroundColor: ['#3B82F6', '#10B981'], borderRadius: 5 }]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { max: 100, ticks: { callback: v => v + '%', color: '#6B7280', font: { size: 10 } }, grid: { color: '#1F2E4D' } },
            x: { ticks: { color: '#9CA3AF', font: { size: 10 } }, grid: { display: false } }
          }
        }
      });
    }

    // =========================================================================
    // 8. CONTROLS & SUB-CARTEIRAS
    // =========================================================================
    
    // =========================================================================
    // 5.1 RENDER COVERED CALLS (FINANCIAMENTO SISTEMÁTICO B3)
    // =========================================================================
    // =========================================================================
    // 5.1 RENDER COVERED CALLS (FINANCIAMENTO SISTEMÁTICO B3 & CUSTÓDIA REAL)
    // =========================================================================
    // =========================================================================
    // 5.1 RENDER COVERED CALLS (FINANCIAMENTO SISTEMÁTICO B3 COM CRONOGRAMA)
    // =========================================================================
    function getThirdFridayOfMonth(year, month) {
      let d = new Date(year, month, 1);
      let count = 0;
      while (d.getMonth() === month) {
        if (d.getDay() === 5) { // Friday
          count++;
          if (count === 3) return new Date(d);
        }
        d.setDate(d.getDate() + 1);
      }
      return null;
    }

    function calcularDiasUteis(d1, d2) {
      let cur = new Date(d1);
      cur.setHours(0, 0, 0, 0);
      let end = new Date(d2);
      end.setHours(0, 0, 0, 0);
      let businessDays = 0;
      while (cur < end) {
        cur.setDate(cur.getDate() + 1);
        const day = cur.getDay();
        if (day !== 0 && day !== 6) businessDays++;
      }
      return businessDays;
    }

    function alterarOrigemVendaCoberta(origem) {
      state.coveredCallsOrigin = origem;
      renderizarSecaoVendaCoberta();
    }

    function alterarSerieVendaCoberta(offset) {
      state.coveredCallsSeriesOffset = parseInt(offset) || 0;
      renderizarSecaoVendaCoberta();
    }

    function renderizarSecaoVendaCoberta() {
      const tbody = document.getElementById('covered-calls-tbody');
      if (!tbody) return;
      tbody.innerHTML = '';

      const capital = state.capital;
      let totalMonthlyIncome = 0;
      let boletaOpcoesLines = [];

      // CALL Expiration letters: A=Jan, B=Fev, C=Mar, D=Abr, E=Mai, F=Jun, G=Jul, H=Ago, I=Set, J=Out, K=Nov, L=Dez
      const callMonthLetters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];
      const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

      const now = new Date();
      const currentMonthIndex = now.getMonth();
      const currentYear = now.getFullYear();

      const thirdFridayCurrentMonth = getThirdFridayOfMonth(currentYear, currentMonthIndex);
      let isPastExpiry = now > thirdFridayCurrentMonth;

      // Base offset: if today is past 3rd Friday of this month, base is next month
      let baseOffset = isPastExpiry ? 1 : 0;
      let selectedOffset = (state.coveredCallsSeriesOffset !== undefined) ? state.coveredCallsSeriesOffset : baseOffset;

      const targetMonthIndex = (currentMonthIndex + selectedOffset) % 12;
      const targetYear = currentYear + Math.floor((currentMonthIndex + selectedOffset) / 12);
      const targetExpiryDate = getThirdFridayOfMonth(targetYear, targetMonthIndex);
      const monthLetter = callMonthLetters[targetMonthIndex] || 'K';
      const monthName = monthNames[targetMonthIndex];

      const businessDaysLeft = calcularDiasUteis(now, targetExpiryDate);
      const calendarDaysLeft = Math.max(0, Math.ceil((targetExpiryDate - now) / (1000 * 60 * 60 * 24)));

      // Populate / Update Series Selector
      const selectSeries = document.getElementById('select-covered-series');
      if (selectSeries) {
        const opt0Month = (currentMonthIndex + baseOffset) % 12;
        const opt1Month = (currentMonthIndex + baseOffset + 1) % 12;
        selectSeries.innerHTML = `
          <option value="${baseOffset}" ${selectedOffset === baseOffset ? 'selected' : ''}>Série Vigente: ${callMonthLetters[opt0Month]} (${monthNames[opt0Month]})</option>
          <option value="${baseOffset + 1}" ${selectedOffset === baseOffset + 1 ? 'selected' : ''}>Próxima Série: ${callMonthLetters[opt1Month]} (${monthNames[opt1Month]})</option>
        `;
      }

      // Update Timeline Badges
      const letterBadge = document.getElementById('call-expiry-letter-badge');
      if (letterBadge) {
        letterBadge.innerText = `CALL Série ${monthLetter} (${monthName} / ${targetYear})`;
      }

      const dateDisplay = document.getElementById('call-expiry-date-display');
      if (dateDisplay) {
        dateDisplay.innerText = targetExpiryDate.toLocaleDateString('pt-BR');
      }

      const daysLeftBadge = document.getElementById('call-days-left-badge');
      if (daysLeftBadge) {
        daysLeftBadge.innerText = `${businessDaysLeft} dias úteis (${calendarDaysLeft} dias corridos)`;
      }

      // Determine items source: 'recomendada' (Cockpit active portfolio) OR 'custodia' (Real holdings)
      const isCustodiaMode = (state.coveredCallsOrigin === 'custodia');
      let itemsToCover = [];

      if (isCustodiaMode) {
        itemsToCover = Object.values(state.custodia || {}).filter(it => it.shares > 0);
        if (itemsToCover.length === 0) {
          tbody.innerHTML = `<tr><td colspan="11" class="py-6 text-center text-gray-500 font-mono">
            Nenhuma ação em custódia real no momento. Use o botão <strong>"Registrar Compra na Custódia"</strong> na tabela acima ou adicione transações na Aba 5 para liberar vendas cobertas com garantia de custódia real.
          </td></tr>`;
          if (document.getElementById('badge-total-covered-income')) {
            document.getElementById('badge-total-covered-income').innerText = 'R$ 0,00/mês';
          }
          return;
        }
      } else {
        itemsToCover = (state.currentPortfolio || []).map(it => {
          const allocatedR$ = capital * (it.weight / 100);
          const shares = Math.floor(allocatedR$ / it.asset.price);
          return {
            ticker: it.asset.ticker,
            price: it.asset.price,
            shares: shares,
            lotesLivres: Math.floor(shares / 100),
            corretora: 'Recomendada (A definir)'
          };
        });
      }

      itemsToCover.forEach(item => {
        const ticker = item.ticker;
        const price = item.price || (ASSETS_DB[ticker] ? ASSETS_DB[ticker].price : 20.0);
        const shares = item.shares;
        const lotes = isCustodiaMode ? item.lotesLivres : Math.floor(shares / 100);
        const corretora = item.corretorasStr || item.corretora || 'Corretora de exemplo';
        const hasOptions = hasOptionsLiquidity(ticker);

        const tr = document.createElement('tr');
        tr.className = 'hover:bg-gray-800/40 transition';

        // 1. Assets without liquid options on B3 (e.g. Small caps, BDRs, ETFs)
        if (!hasOptions || false) {
          tr.innerHTML = `
            <td class="py-2 px-3 font-bold text-white">
              <div class="flex items-center space-x-1.5">
                <span>${ticker}</span>
                <span class="text-[9px] px-1.5 py-0.2 rounded bg-gray-800 text-gray-400 font-normal">R$ ${price.toFixed(2)}</span>
              </div>
            </td>
            <td class="py-2 px-2 text-gray-400 font-mono">${shares} ações</td>
            <td colspan="7" class="py-2 px-2 text-amber-400/80 italic text-[10px]">
              <span class="font-bold">Sem Liquidez em Opções B3</span> — Ativo para custódia de valor &amp; dividendos (sem balcão de varejo na B3).
            </td>
            <td class="py-2 px-2 text-right text-gray-500 text-[10px]">—</td>
            <td class="py-2 px-3 text-right">
              <span class="text-[9px] px-2 py-0.5 rounded bg-gray-800 text-gray-500 font-mono">Custódia Pura</span>
            </td>
          `;
          tbody.appendChild(tr);
          return;
        }

        // 2. Fractional position (< 100 shares)
        if (lotes <= 0) {
          tr.innerHTML = `
            <td class="py-2 px-3 font-bold text-white">
              <div class="flex items-center space-x-1.5">
                <span>${ticker}</span>
                <span class="text-[9px] text-gray-400 font-mono">R$ ${price.toFixed(2)}</span>
              </div>
            </td>
            <td class="py-2 px-2 text-amber-400 font-bold font-mono">${shares}F (Frac.)</td>
            <td colspan="7" class="py-2 px-2 text-gray-400 italic text-[10px]">
              Lote mínimo para lançamento coberto: 100 ações (Custódia atual: ${shares} cotas).
            </td>
            <td class="py-2 px-2 text-right text-gray-500 text-[10px]">—</td>
            <td class="py-2 px-3 text-right">
              <span class="text-[9px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 font-mono">Aguardando Lote</span>
            </td>
          `;
          tbody.appendChild(tr);
          return;
        }

        // 3. Liquid B3 stock with standard lots (Financiamento Sistemático OTM ~4.5%)
        const strike = Math.round(price * 1.045 * 100) / 100;
        const otmPct = (((strike - price) / price) * 100).toFixed(1);
        const optTicker = `${ticker.slice(0, 4)}${monthLetter}${Math.round(strike * 10)}`;
        const unitPremium = Math.max(0.10, Math.round(price * 0.021 * 100) / 100);
        const monthlyIncome = lotes * 100 * unitPremium;
        totalMonthlyIncome += monthlyIncome;

        const yieldMonthly = ((unitPremium / price) * 100).toFixed(2);
        const yieldAnnual = (yieldMonthly * 12).toFixed(1);
        const breakEven = (price - unitPremium).toFixed(2);
        const maxProfitPct = (((strike - price + unitPremium) / price) * 100).toFixed(2);

        tr.innerHTML = `
          <td class="py-2 px-3 font-bold text-white">
            <div class="flex items-center space-x-1.5">
              <span>${ticker}</span>
              <span class="text-gray-400 text-[10px] font-mono">R$ ${price.toFixed(2)}</span>
            </div>
            <div class="text-[9px] text-gray-500 truncate max-w-[130px]">${corretora}</div>
          </td>
          <td class="py-2 px-2 font-bold text-emerald-400 font-mono">${lotes} lotes (${lotes * 100})</td>
          <td class="py-2 px-2 font-mono">
            <div class="font-bold text-amber-300 text-xs">${optTicker}</div>
            <div class="text-[9px] text-gray-400">CALL Americana • Série ${monthLetter}</div>
          </td>
          <td class="py-2 px-2 font-mono text-gray-300">R$ ${strike.toFixed(2)} <span class="text-[10px] text-emerald-400">(+${otmPct}%)</span></td>
          <td class="py-2 px-2 font-mono text-emerald-400 font-bold">R$ ${unitPremium.toFixed(2)}</td>
          <td class="py-2 px-2 font-mono text-white font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded">R$ ${monthlyIncome.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
          <td class="py-2 px-2 font-mono text-emerald-300 font-bold">+${yieldMonthly}% a.m.</td>
          <td class="py-2 px-2 font-mono text-gray-400">${yieldAnnual}% a.a.</td>
          <td class="py-2 px-2 font-mono text-gray-300">R$ ${breakEven}</td>
          <td class="py-2 px-2 text-right font-mono font-bold text-emerald-400">+${maxProfitPct}%</td>
          <td class="py-2 px-3 text-right">
            <button onclick="abrirModalLancarCall('${ticker}', ${lotes * 100}, '${optTicker}', ${unitPremium}, ${strike}, '${corretora}')" class="text-[10px] bg-amber-500 hover:bg-amber-600 text-black font-bold px-2 py-1 rounded transition shadow">
              Lançar Call
            </button>
          </td>
        `;
        tbody.appendChild(tr);

        boletaOpcoesLines.push(
          `VENDA ABERTURA: ${lotes * 100} ${optTicker} (CALL Série ${monthLetter} - Venc. ${targetExpiryDate.toLocaleDateString('pt-BR')}) a R$ ${unitPremium.toFixed(2)} ` +
          `(Strike R$ ${strike.toFixed(2)} | Cobertura: ${lotes * 100} ${ticker} | Renda: R$ ${monthlyIncome.toLocaleString('pt-BR', {minimumFractionDigits: 2})} | Corretora: ${corretora})`
        );
      });

      // Update badge
      const badgeElem = document.getElementById('badge-total-covered-income');
      if (badgeElem) {
        badgeElem.innerText = `+ R$ ${totalMonthlyIncome.toLocaleString('pt-BR', {minimumFractionDigits: 2})}/mês`;
      }

      // Build options boleta text
      window.currentBoletaOpcoesText =
        `=== BOLETA DE FINANCIAMENTO COBERTO B3 (Polites) ===\n` +
        `Data de Emissão: ${new Date().toLocaleDateString('pt-BR')}\n` +
        `Série Vigente B3: Série ${monthLetter} (Vencimento 3ª Sexta-feira: ${targetExpiryDate.toLocaleDateString('pt-BR')} - Faltam ${businessDaysLeft} dias úteis)\n` +
        `Base: ${isCustodiaMode ? 'PATRIMÔNIO EM CUSTÓDIA REAL' : 'CARTEIRA RECOMENDADA OTIMIZADA'}\n` +
        `Estratégia: Venda Coberta Sistemática de CALL OTM (~4,5% acima do spot)\n` +
        `Garantia Exigida: 100% Coberta pelas ações em custódia (Margem Zero)\n` +
        `----------------------------------------------------------------------\n` +
        (boletaOpcoesLines.length > 0 ? boletaOpcoesLines.join('\n') : 'Nenhuma opção com lote padrão (mín. 100 ações) disponível para venda coberta.') +
        `\n----------------------------------------------------------------------\n` +
        `Renda Mensal Estimada em Prêmios: + R$ ${totalMonthlyIncome.toLocaleString('pt-BR', {minimumFractionDigits: 2})}/mês\n` +
        `Renda Anualizada Estimada: + R$ ${(totalMonthlyIncome * 12).toLocaleString('pt-BR', {minimumFractionDigits: 2})}/ano\n`;
    }

    function copiarBoletaOpcoes() {
      document.getElementById('boleta-text-area').value = window.currentBoletaOpcoesText || '';
      document.getElementById('modal-boleta').classList.remove('hidden');
    }

    // =========================================================================
// =========================================================================
    // 5.4 MODAL COMPARADOR DE CARTEIRAS (COCKPIT VS GREENBLATT OTIMIZADA)
    // =========================================================================
    function abrirModalCompararCarteiras() {
      // Ensure both portfolios are computed
      if (!state.currentPortfolio || state.currentPortfolio.length === 0) {
        executarOtimizacaoGeral();
      }
      if (!state.gbFinalPortfolio || state.gbFinalPortfolio.length === 0) {
        executarScannerGreenblatt();
      }

      const modalSel = document.getElementById('modal-select-gb-count');
      if (modalSel) modalSel.value = (state.gbTargetCount || 6).toString();
      renderizarComparativoCarteiras();
      const modal = document.getElementById('modal-comparar-carteiras');
      if (modal) modal.classList.remove('hidden');
    }

    function fecharModalCompararCarteiras() {
      const modal = document.getElementById('modal-comparar-carteiras');
      if (modal) modal.classList.add('hidden');
    }

    function renderizarComparativoCarteiras() {
      const capital = Number(state.capital) || 0;
      const cockpitPortfolio = state.currentPortfolio || [];
      const gbPortfolio = state.gbFinalPortfolio || [];

      const cockpitTickers = new Set(cockpitPortfolio.map(it => it.asset.ticker));
      const gbTickers = new Set(gbPortfolio.map(it => it.stock.ticker));

      // 1. Cockpit Metrics
      let cockpitDyWeighted = 0;
      let cockpitPlWeighted = 0;
      let cockpitRoicWeighted = 0;
      let cockpitRoeWeighted = 0;
      let cockpitUsdWeight = 0;

      cockpitPortfolio.forEach(it => {
        const a = it.asset;
        const w = (it.weight / 100);
        cockpitDyWeighted += (a.dy * w);
        cockpitPlWeighted += (((a.pl !== undefined && a.pl !== null) ? a.pl : (a.pe || 8.0)) * w);
        cockpitRoicWeighted += ((a.roic || 12.0) * w);
        cockpitRoeWeighted += ((a.roe || 15.0) * w);
        if (a.isUSD) cockpitUsdWeight += it.weight;
      });
      const cockpitAnnualIncome = capital * (cockpitDyWeighted / 100);

      // 2. Greenblatt Metrics
      const gbCount = gbPortfolio.length || 1;
      const gbEqualWeight = 100 / gbCount;
      let gbDyWeighted = 0;
      let gbPlWeighted = 0;
      let gbRoicWeighted = 0;
      let gbRoeWeighted = 0;

      gbPortfolio.forEach(it => {
        const s = it.stock;
        gbDyWeighted += (s.dy / gbCount);
        gbPlWeighted += (s.pl / gbCount);
        gbRoicWeighted += (s.roic / gbCount);
        gbRoeWeighted += (s.roe / gbCount);
      });
      const gbAnnualIncome = capital * (gbDyWeighted / 100);

      // Deltas
      const deltaDy = gbDyWeighted - cockpitDyWeighted;
      const deltaIncome = gbAnnualIncome - cockpitAnnualIncome;
      const deltaPl = gbPlWeighted - cockpitPlWeighted;
      const deltaRoic = gbRoicWeighted - cockpitRoicWeighted;
      const deltaRoe = gbRoeWeighted - cockpitRoeWeighted;

      const cockpitEy = cockpitPlWeighted > 0 ? (100 / cockpitPlWeighted) : 0;
      const gbEy = gbPlWeighted > 0 ? (100 / gbPlWeighted) : 0;
      const plDiscountPct = cockpitPlWeighted > 0 ? ((gbPlWeighted / cockpitPlWeighted - 1) * 100) : 0;

      // Update KPI Elements
      // Card 1: Dividend Yield
      const dyCkpElem = document.getElementById('cmp-dy-cockpit');
      if (dyCkpElem) dyCkpElem.innerText = `${cockpitDyWeighted.toFixed(2)}% a.a.`;

      const dyGbElem = document.getElementById('cmp-dy-gb');
      if (dyGbElem) dyGbElem.innerText = `${gbDyWeighted.toFixed(2)}% a.a.`;

      const dyDeltaElem = document.getElementById('cmp-dy-delta');
      if (dyDeltaElem) {
        dyDeltaElem.innerText = `${deltaDy >= 0 ? '+' : ''}${deltaDy.toFixed(2)}% p.p. vs Cockpit`;
        dyDeltaElem.className = `text-[9.5px] font-mono font-bold pt-1 border-t border-gray-700/60 ${deltaDy >= 0 ? 'text-emerald-400' : 'text-crimson'}`;
      }

      // Card 2: Proventos Anuais em R$ e Rentabilidade Percentual
      const incCkpElem = document.getElementById('cmp-income-cockpit');
      if (incCkpElem) incCkpElem.innerText = `R$ ${cockpitAnnualIncome.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;

      const incCkpPct = document.getElementById('cmp-income-cockpit-pct');
      if (incCkpPct) incCkpPct.innerText = `${cockpitDyWeighted.toFixed(2)}% a.a.`;

      const incGbElem = document.getElementById('cmp-income-gb');
      if (incGbElem) incGbElem.innerText = `R$ ${gbAnnualIncome.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;

      const incGbPct = document.getElementById('cmp-income-gb-pct');
      if (incGbPct) incGbPct.innerText = `${gbDyWeighted.toFixed(2)}% a.a.`;

      const incDeltaElem = document.getElementById('cmp-income-delta');
      if (incDeltaElem) {
        incDeltaElem.innerText = `${deltaIncome >= 0 ? '+' : ''} R$ ${deltaIncome.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}/ano (${deltaDy >= 0 ? '+' : ''}${deltaDy.toFixed(2)}% p.p.)`;
        incDeltaElem.className = `text-[9.5px] font-mono font-bold pt-1 border-t border-gray-700/60 ${deltaIncome >= 0 ? 'text-emerald-400' : 'text-crimson'}`;
      }

      // Card 3: Valuation e Earnings Yield
      const plCkpElem = document.getElementById('cmp-pl-cockpit');
      if (plCkpElem) plCkpElem.innerText = `${cockpitPlWeighted.toFixed(1)}x P/L`;

      const eyCkpElem = document.getElementById('cmp-ey-cockpit');
      if (eyCkpElem) eyCkpElem.innerText = `EY: ${cockpitEy.toFixed(1)}% a.a.`;

      const plGbElem = document.getElementById('cmp-pl-gb');
      if (plGbElem) plGbElem.innerText = `${gbPlWeighted.toFixed(1)}x P/L`;

      const eyGbElem = document.getElementById('cmp-ey-gb');
      if (eyGbElem) eyGbElem.innerText = `EY: ${gbEy.toFixed(1)}% a.a.`;

      const plDeltaElem = document.getElementById('cmp-pl-delta');
      if (plDeltaElem) {
        const descText = plDiscountPct <= 0 ? `${Math.abs(plDiscountPct).toFixed(1)}% de desconto` : `+${plDiscountPct.toFixed(1)}% prêmio`;
        plDeltaElem.innerText = `${deltaPl < 0 ? 'Barganha: ' : ''}${deltaPl.toFixed(1)}x (${descText})`;
        plDeltaElem.className = `text-[9.5px] font-mono font-bold pt-1 border-t border-gray-700/60 ${deltaPl <= 0 ? 'text-blue-300' : 'text-gray-400'}`;
      }

      // Card 4: ROIC e ROE
      const roicCkpElem = document.getElementById('cmp-roic-cockpit');
      if (roicCkpElem) roicCkpElem.innerText = `ROIC: ${cockpitRoicWeighted.toFixed(1)}%`;

      const roeCkpElem = document.getElementById('cmp-roe-cockpit');
      if (roeCkpElem) roeCkpElem.innerText = `ROE: ${cockpitRoeWeighted.toFixed(1)}%`;

      const roicGbElem = document.getElementById('cmp-roic-gb');
      if (roicGbElem) roicGbElem.innerText = `ROIC: ${gbRoicWeighted.toFixed(1)}%`;

      const roeGbElem = document.getElementById('cmp-roe-gb');
      if (roeGbElem) roeGbElem.innerText = `ROE: ${gbRoeWeighted.toFixed(1)}%`;

      const roicDeltaElem = document.getElementById('cmp-roic-delta');
      if (roicDeltaElem) {
        roicDeltaElem.innerText = `${deltaRoic >= 0 ? '+' : ''}${deltaRoic.toFixed(1)}% p.p. ROIC | ${deltaRoe >= 0 ? '+' : ''}${deltaRoe.toFixed(1)}% p.p. ROE`;
        roicDeltaElem.className = `text-[9.5px] font-mono font-bold pt-1 border-t border-gray-700/60 ${deltaRoic >= 0 ? 'text-amber-300' : 'text-gray-400'}`;
      }

      // Title & Counts
      const titleCkp = document.getElementById('cmp-title-cockpit');
      if (titleCkp) titleCkp.innerText = `Cockpit: ${(state.subCarteiraAtiva || 'BUNKER').toUpperCase()}`;

      const badgeCkpCount = document.getElementById('cmp-badge-cockpit-count');
      if (badgeCkpCount) badgeCkpCount.innerText = `${cockpitPortfolio.length} papéis`;

      const badgeGbCount = document.getElementById('cmp-badge-gb-count');
      if (badgeGbCount) badgeGbCount.innerText = `${gbPortfolio.length} papéis`;

      // 3. Render Cockpit Table Column (6 columns)
      const tbodyCkp = document.getElementById('cmp-tbody-cockpit');
      if (tbodyCkp) {
        tbodyCkp.innerHTML = '';
        cockpitPortfolio.forEach(it => {
          const a = it.asset;
          const isCommon = gbTickers.has(a.ticker);
          const tr = document.createElement('tr');
          tr.className = isCommon ? 'bg-emerald-500/10' : '';
          tr.innerHTML = `
            <td class="p-2 font-bold text-white flex items-center space-x-1.5">
              <span>${a.ticker}</span>
              ${isCommon ? '<span class="text-[9px] bg-emerald-500/20 text-emerald-300 px-1 rounded font-bold">Em Ambas</span>' : ''}
              ${a.isUSD ? '<span class="text-[9px] bg-blue-500/20 text-blue-300 px-1 rounded font-bold">USD</span>' : ''}
            </td>
            <td class="p-2 font-mono font-bold text-amber-400">${it.weight.toFixed(1)}%</td>
            <td class="p-2 font-mono text-gray-300">R$ ${a.price.toFixed(2)}</td>
            <td class="p-2 font-mono font-bold text-emerald-400">${a.dy.toFixed(2)}% a.a.</td>
            <td class="p-2 font-mono text-amber-300 font-bold">${(a.roic || 12.0).toFixed(1)}%</td>
            <td class="p-2 text-right font-mono text-gray-300">${((a.pl !== undefined && a.pl !== null) ? a.pl : (a.pe || 8.0)).toFixed(1)}x</td>
          `;
          tbodyCkp.appendChild(tr);
        });
      }

      // Update Cockpit Tfoot
      const tfDyCkp = document.getElementById('cmp-tfoot-dy-cockpit');
      if (tfDyCkp) tfDyCkp.innerText = `${cockpitDyWeighted.toFixed(2)}% a.a.`;

      const tfRoicCkp = document.getElementById('cmp-tfoot-roic-cockpit');
      if (tfRoicCkp) tfRoicCkp.innerText = `${cockpitRoicWeighted.toFixed(1)}%`;

      const tfPlCkp = document.getElementById('cmp-tfoot-pl-cockpit');
      if (tfPlCkp) tfPlCkp.innerText = `${cockpitPlWeighted.toFixed(1)}x`;

      // 4. Render Greenblatt Table Column (6 columns)
      const tbodyGb = document.getElementById('cmp-tbody-gb');
      if (tbodyGb) {
        tbodyGb.innerHTML = '';
        gbPortfolio.forEach(it => {
          const s = it.stock;
          const isCommon = cockpitTickers.has(s.ticker);
          const tr = document.createElement('tr');
          tr.className = isCommon ? 'bg-emerald-500/10' : '';
          tr.innerHTML = `
            <td class="p-2 font-bold text-white flex items-center space-x-1.5">
              <span>${s.ticker}</span>
              ${isCommon ? '<span class="text-[9px] bg-emerald-500/20 text-emerald-300 px-1 rounded font-bold">Em Ambas</span>' : ''}
              <span class="text-[9px] text-gray-500">${s.sector.slice(0, 8)}</span>
            </td>
            <td class="p-2 font-mono font-bold text-emerald-400">${gbEqualWeight.toFixed(1)}%</td>
            <td class="p-2 font-mono text-gray-300">R$ ${s.price.toFixed(2)}</td>
            <td class="p-2 font-mono font-bold text-emerald-300">${s.dy.toFixed(2)}% a.a.</td>
            <td class="p-2 font-mono text-amber-300 font-bold">${s.roic.toFixed(1)}%</td>
            <td class="p-2 text-right font-mono text-blue-300 font-bold">${s.pl.toFixed(1)}x</td>
          `;
          tbodyGb.appendChild(tr);
        });
      }

      // Update Greenblatt Tfoot
      const tfDyGb = document.getElementById('cmp-tfoot-dy-gb');
      if (tfDyGb) tfDyGb.innerText = `${gbDyWeighted.toFixed(2)}% a.a.`;

      const tfRoicGb = document.getElementById('cmp-tfoot-roic-gb');
      if (tfRoicGb) tfRoicGb.innerText = `${gbRoicWeighted.toFixed(1)}%`;

      const tfPlGb = document.getElementById('cmp-tfoot-pl-gb');
      if (tfPlGb) tfPlGb.innerText = `${gbPlWeighted.toFixed(1)}x`;

      // Overlap calculation
      const commonCount = [...cockpitTickers].filter(t => gbTickers.has(t)).length;
      const overlapElem = document.getElementById('cmp-overlap-text');
      if (overlapElem) {
        overlapElem.innerText = `${commonCount} ativo(s) em comum (${((commonCount / (cockpitPortfolio.length || 1)) * 100).toFixed(0)}% de convergência)`;
      }

      // 5. Algorithmic Verdict
      const vereditoCard = document.getElementById('cmp-veredito-card');
      if (vereditoCard) {
        let vText = '';
        if (state.subCarteiraAtiva === 'carteira3') {
          vText = `<strong>Diagnóstico Polites:</strong> Seu Cockpit atual está configurado na <strong>Carteira 3 (Bunker Macro)</strong> com ${cockpitUsdWeight.toFixed(0)}% de exposição em moeda forte e ouro, visando blindagem patrimonial absoluta contra estresse fiscal. Em contrapartida, a <strong>Carteira Greenblatt Otimizada</strong> foca em pura barganha e proventos, entregando <strong>${deltaDy >= 0 ? '+' : ''}${deltaDy.toFixed(1)}% a mais de Dividend Yield</strong> (+R$ ${deltaIncome.toLocaleString('pt-BR', {minimumFractionDigits: 2})} adicionais/ano) com P/L de apenas <strong>${gbPlWeighted.toFixed(1)}x</strong>. Se o objetivo no momento for renda passiva imediata com múltiplos deprimidos, a importação da Greenblatt é altamente atrativa.`;
        } else if (state.subCarteiraAtiva === 'carteira2') {
          vText = `<strong>Diagnóstico Polites:</strong> Tanto a <strong>Carteira 2 (Previdenciária)</strong> quanto a <strong>Greenblatt Otimizada</strong> compartilham forte perfil gerador de caixa. A Greenblatt oferece maior dispersão multissetorial e desconto em P/L (<strong>${gbPlWeighted.toFixed(1)}x</strong> vs ${cockpitPlWeighted.toFixed(1)}x do Cockpit), gerando ${deltaIncome >= 0 ? 'um acréscimo' : 'uma variação'} de R$ ${Math.abs(deltaIncome).toLocaleString('pt-BR', {minimumFractionDigits: 2})} nos proventos anuais para o capital de R$ ${capital.toLocaleString('pt-BR')}.`;
        } else {
          vText = `<strong>Diagnóstico Polites:</strong> A <strong>Carteira 1 (Compounders / Buffett)</strong> foca em qualidade secular de lucros e moats competitivos (ROIC ${cockpitRoicWeighted.toFixed(1)}%), enquanto a <strong>Greenblatt Otimizada</strong> prioriza valuation descontado no quartil de múltiplos (P/L ${gbPlWeighted.toFixed(1)}x) e yield imediato de ${gbDyWeighted.toFixed(1)}% a.a.`;
        }
        vereditoCard.innerHTML = vText;
      }
    }

    // =========================================================================
    // 5.5 LIVE DATA WORKER & SYNC REFRESH
    // =========================================================================
    function forcarAtualizacaoDadosVivos() {
      const syncStatus = document.getElementById('live-sync-status');
      if (syncStatus) syncStatus.innerHTML = 'Sync <span class="text-amber-400 animate-pulse">...</span>';

      recarregarDadosRadarIntermercados(false, () => {
        const now = new Date();
        const timeStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        if (syncStatus) {
          syncStatus.innerHTML = `Sync <strong class="text-white" id="live-sync-time">${timeStr}</strong>`;
        }
        executarOtimizacaoGeral();
        renderizarTabelaAlocacao();
        renderizarSecaoVendaCoberta();
      });
    }

    // 5.2 PERSISTENCE ENGINE & REAL CUSTODY MANAGEMENT (LOCALSTORAGE)
    // =========================================================================
    const STORAGE_KEY = 'POLITES_TRANSACTIONS_V2';

    function carregarTransacoesDoStorage() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          state.transactions = JSON.parse(raw);
        } else {
          state.transactions = [];
        }
      } catch (e) {
        console.warn("Storage read error:", e);
        state.transactions = [];
      }
      recalcularCustodia();
    }

    function salvarTransacoesNoStorage() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state.transactions));
      } catch (e) {
        console.error("Storage write error:", e);
      }
      recalcularCustodia();
      renderizarSecaoVendaCoberta();
      renderizarAbaCustodia();
      if (typeof renderizarPainelInicial === 'function') renderizarPainelInicial();
      if (typeof propagarBalanceamentoParaTodasAbas === 'function') propagarBalanceamentoParaTodasAbas(true);
    }

    function recalcularCustodia() {
      // Custódia deriva da mesma fonte única: abertura de data/carteira.json
      // + delta de transações sincronizadas. Aportes do painel sem ticker e
      // ajuste manual entram como linha de reconciliação na renderização.
      // Transações antigas não sincronizadas ficam no livro, sem somar em
      // dobro sobre a posição já registrada em carteira.json.
      const custodiaObj = {};
      const base = (typeof politesBaseAcoesCarteira === 'function') ? politesBaseAcoesCarteira() : { posicoes: [] };
      (base.posicoes || []).forEach(pos => {
        if (!pos.ticker) return;
        custodiaObj[pos.ticker] = {
          ticker: pos.ticker,
          shares: pos.quantidade || 0,
          totalCost: (pos.quantidade || 0) * (pos.precoMedio || 0),
          corretoras: new Set(pos.custodia ? [pos.custodia] : []),
          coveredContracts: 0,
          aberturaCarteira: true,
          carteirasubcarteira: !!pos.carteiraSeparada,
          value: pos.valor || 0
        };
      });
      (state.transactions || []).forEach(t => {
        const ticker = (t.ticker || '').toUpperCase();
        const qty = parseFloat(t.quantity != null ? t.quantity : t.qty) || 0;
        const price = parseFloat(t.price) || 0;
        const simulada = !!t.simulacao || /\[SIMULA/i.test(t.notes || '');
        if ((t.type === 'VENDA_CALL_COBERTA' || t.type === 'venda_call') && !simulada) {
          const base4 = ticker.slice(0, 4);
          for (let k in custodiaObj) if (k.startsWith(base4)) custodiaObj[k].coveredContracts += qty;
          return;
        }
        if ((t.type === 'RECOMPRA_CALL' || t.type === 'recompra_call') && !simulada) {
          const base4 = ticker.slice(0, 4);
          for (let k in custodiaObj) if (k.startsWith(base4)) custodiaObj[k].coveredContracts = Math.max(0, custodiaObj[k].coveredContracts - qty);
          return;
        }
        if (!t.politesSyncAcoes || simulada || !ticker) return;
        if (!custodiaObj[ticker]) {
          custodiaObj[ticker] = { ticker, shares: 0, totalCost: 0, corretoras: new Set(), coveredContracts: 0, aberturaCarteira: false, carteirasubcarteira: !!t.carteirasubcarteira, value: 0 };
        }
        const pos = custodiaObj[ticker];
        const precoAtual = (typeof politesPrecoAtualTicker === 'function') ? politesPrecoAtualTicker(ticker, price) : price;
        if (t.type === 'COMPRA_ACAO' || t.type === 'compra') {
          pos.shares += qty;
          pos.totalCost += qty * price + (parseFloat(t.costs != null ? t.costs : t.fees) || 0);
          pos.value = (pos.value || 0) + qty * precoAtual;
        } else if (t.type === 'VENDA_ACAO' || t.type === 'venda') {
          const avg = pos.shares > 0 ? pos.totalCost / pos.shares : price;
          pos.shares = Math.max(0, pos.shares - qty);
          pos.totalCost = pos.shares * avg;
          pos.value = Math.max(0, (pos.value || 0) - qty * precoAtual);
        }
        if (t.corretora) pos.corretoras.add(t.corretora);
        if (t.carteirasubcarteira) pos.carteirasubcarteira = true;
      });
      for (let k in custodiaObj) {
        const item = custodiaObj[k];
        item.value = Math.round((item.value || 0) * 100) / 100;
        item.precoMedio = item.shares > 0 ? item.totalCost / item.shares : 0;
        item.corretorasStr = Array.from(item.corretoras).join(' • ') || '—';
        item.lotesLivres = Math.floor(Math.max(0, item.shares - item.coveredContracts) / 100);
        item.hasOptions = typeof hasOptionsLiquidity === 'function' ? hasOptionsLiquidity(k) : false;
        item.currentPrice = item.shares > 0 && item.value > 0
          ? item.value / item.shares
          : ((typeof politesPrecoAtualTicker === 'function') ? politesPrecoAtualTicker(k, item.precoMedio) : item.precoMedio);
      }
      state.custodia = custodiaObj;
    }
    // =========================================================================
    // 5.3 MODAL HANDLERS FOR REGISTERING BUY & COVERED CALLS
    // =========================================================================
    function abrirModalRegistrarCompraCarteira(origem) {
      const modal = document.getElementById('modal-registrar-compra-carteira');
      if (!modal) return;

      const tbody = document.getElementById('modal-buy-preview-tbody');
      tbody.innerHTML = '';
      const dateInput = document.getElementById('modal-buy-date');
      if (dateInput) dateInput.value = new Date().toISOString().split('T')[0];

      let items = [];
      const capital = state.capital;

      if (origem === 'cockpit') {
        document.getElementById('modal-buy-title').innerText = `Efetivar Carteira Recomendada (${state.subCarteiraAtiva.toUpperCase()})`;
        if (!state.customShares) state.customShares = carregarLotesCustomizados();
        items = state.currentPortfolio.map(it => {
          const theoreticalAllocated = capital * (it.weight / 100);
          const suggestedShares = Math.floor(theoreticalAllocated / it.asset.price);
          const isCustom = state.customShares && state.customShares[it.asset.ticker] !== undefined && state.customShares[it.asset.ticker] !== null;
          const effectiveShares = isCustom ? Math.max(0, parseInt(state.customShares[it.asset.ticker]) || 0) : suggestedShares;
          const totalVal = effectiveShares * it.asset.price;
          const proventos = totalVal * (it.asset.dy / 100);
          return {
            ticker: it.asset.ticker,
            sector: it.asset.sector,
            price: it.asset.price,
            shares: effectiveShares,
            isCustom: isCustom,
            suggestedShares: suggestedShares,
            totalValue: totalVal,
            proventos: proventos
          };
        });
      } else {
        document.getElementById('modal-buy-title').innerText = `Efetivar Carteira Multicritério Greenblatt Otimizada`;
        const equalWeight = 100 / (state.gbFinalPortfolio.length || 1);
        items = state.gbFinalPortfolio.map(it => {
          const allocated = capital * (equalWeight / 100);
          const shares = Math.floor(allocated / it.stock.price);
          return {
            ticker: it.stock.ticker,
            sector: it.stock.sector,
            price: it.stock.price,
            shares: shares,
            totalValue: shares * it.stock.price
          };
        });
      }

      state.pendingBuyCarteira = items;

      let totalModalVal = 0;
      let totalModalDiv = 0;

      items.forEach(it => {
        totalModalVal += it.totalValue;
        totalModalDiv += (it.proventos || 0);

        const tr = document.createElement('tr');
        tr.className = it.isCustom ? "bg-amber-500/[0.04]" : "";
        tr.innerHTML = `
          <td class="p-2 font-bold text-white font-mono flex items-center space-x-1.5">
            <span>${it.ticker}</span>
            ${it.isCustom ? '<span class="text-[9px] bg-amber-500/20 text-amber-300 px-1 py-0.2 rounded font-bold">Lote Ajustado</span>' : '<span class="text-[9px] text-gray-500">(Sugerido)</span>'}
          </td>
          <td class="p-2 text-gray-400 text-[11px]">${it.sector}</td>
          <td class="p-2 font-bold ${it.isCustom ? 'text-amber-300' : 'text-emerald-400'} font-mono">${it.shares} cotas</td>
          <td class="p-2 font-mono">R$ ${it.price.toFixed(2)}</td>
          <td class="p-2 font-mono font-bold ${it.isCustom ? 'text-amber-300' : 'text-white'}">R$ ${it.totalValue.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
          <td class="p-2 text-right font-mono text-emerald-400 font-bold">R$ ${(it.proventos || 0).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
        `;
        tbody.appendChild(tr);
      });

      // Update total summary line in modal if present
      const modalTotElem = document.getElementById('modal-buy-total-amount');
      if (modalTotElem) {
        modalTotElem.innerText = `R$ ${totalModalVal.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
      }

      const chkFria = document.getElementById('modal-buy-cold-review');
      if (chkFria) chkFria.checked = false;

      modal.classList.remove('hidden');
    }

    function fecharModalRegistrarCompraCarteira() {
      const modal = document.getElementById('modal-registrar-compra-carteira');
      if (modal) modal.classList.add('hidden');
    }

    function confirmarRegistroCompraCarteira() {
      const chkFria = document.getElementById('modal-buy-cold-review');
      if (chkFria && !chkFria.checked) {
        alert("Protocolo de Mindset (Item 1c): Antes de executar a compra, revise friamente os ativos, os lotes e os limites de risco (1%/2%/6%/10%) e marque a caixa de Revisão Fria.");
        return;
      }

      const corretora = document.getElementById('modal-buy-corretora').value;
      const dataOp = document.getElementById('modal-buy-date').value || new Date().toISOString().split('T')[0];

      if (!state.pendingBuyCarteira || state.pendingBuyCarteira.length === 0) return;

      const tickersComprados = [];
      state.pendingBuyCarteira.forEach(it => {
        if (it.shares <= 0) return;
        tickersComprados.push(`${it.ticker} (${it.shares})`);
        state.transactions.unshift({
          id: 'TX_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
          date: dataOp,
          corretora: corretora,
          type: 'COMPRA_ACAO',
          ticker: it.ticker,
          quantity: it.shares,
          price: it.price,
          costs: 0.0,
          notes: (state.sandboxMode ? '[SIMULAÇÃO] ' : '') + 'Aquisição da Carteira Recomendada Polites',
          politesSyncAcoes: true, origemRecurso: 'caixa', simulacao: !!state.sandboxMode, carteirasubcarteira: false
        });
      });

      // Registrar automaticamente no Diário de Resoluções (Mindset 1b/1c)
      if (typeof registrarDecisaoAutomatica === 'function' && tickersComprados.length > 0) {
        registrarDecisaoAutomatica(
          tickersComprados.slice(0, 4).join(', ') + (tickersComprados.length > 4 ? ` +${tickersComprados.length - 4}` : ''),
          'COMPRAR',
          `Execução via ${corretora} após Revisão Fria. Sub-carteira: ${(state.subCarteiraAtiva || '').toUpperCase()}.`,
          'Revisão Fria Pré-Execução Confirmada'
        );
      }

      salvarTransacoesNoStorage();
      fecharModalRegistrarCompraCarteira();

      alert(`Sucesso! ${state.pendingBuyCarteira.length} ativos foram adicionados à sua Custódia Real na ${corretora}.\n\nRegistro salvo também no Diário de Resoluções (Aba 7). Agora você pode navegar para a Aba 5 para visualizar seu Livro de Ordens ou lançar Vendas Cobertas de CALL OTM!`);
    }

    // Modal Lançar Call
    function abrirModalLancarCall(underlying, maxContracts, optTicker, premium, strike, corretora) {
      const modal = document.getElementById('modal-lancar-call');
      if (!modal) return;

      document.getElementById('modal-call-ticker').value = optTicker;
      document.getElementById('modal-call-underlying').value = underlying;
      document.getElementById('modal-call-strike').value = strike.toFixed(2);
      document.getElementById('modal-call-premium').value = premium.toFixed(2);
      document.getElementById('modal-call-contracts').value = maxContracts;
      document.getElementById('modal-call-contracts').max = maxContracts;

      if (corretora && corretora.includes('Exemplo')) document.getElementById('modal-call-corretora').value = 'Corretora de exemplo';
      else if (corretora && corretora.includes('Exemplo B')) document.getElementById('modal-call-corretora').value = 'Corretora de exemplo B';
      else if (corretora && corretora.includes('Exemplo A')) document.getElementById('modal-call-corretora').value = 'Corretora de exemplo A';

      recalcularRendaCallModal();
      modal.classList.remove('hidden');
    }

    function fecharModalLancarCall() {
      const modal = document.getElementById('modal-lancar-call');
      if (modal) modal.classList.add('hidden');
    }

    function recalcularRendaCallModal() {
      const contracts = parseInt(document.getElementById('modal-call-contracts').value) || 0;
      const premium = parseFloat(document.getElementById('modal-call-premium').value) || 0;
      const income = contracts * premium;
      document.getElementById('modal-call-total-income').innerText = `R$ ${income.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
    }

    function confirmarLancarCall() {
      const optTicker = document.getElementById('modal-call-ticker').value;
      const underlying = document.getElementById('modal-call-underlying').value;
      const strike = parseFloat(document.getElementById('modal-call-strike').value) || 0;
      const premium = parseFloat(document.getElementById('modal-call-premium').value) || 0;
      const contracts = parseInt(document.getElementById('modal-call-contracts').value) || 0;
      const corretora = document.getElementById('modal-call-corretora').value;

      if (contracts <= 0 || premium <= 0) {
        alert("Por favor, preencha contratos e prêmio válidos.");
        return;
      }

      state.transactions.unshift({
        id: 'TX_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        date: new Date().toISOString().split('T')[0],
        corretora: corretora,
        type: 'VENDA_CALL_COBERTA',
        ticker: optTicker,
        quantity: contracts,
        price: premium,
        costs: 0.0,
        notes: `Venda coberta OTM (Strike R$ ${strike.toFixed(2)} sobre custódia ${underlying})`,
        politesSyncAcoes: true, origemRecurso: 'caixa', simulacao: !!state.sandboxMode, carteirasubcarteira: false
      });

      salvarTransacoesNoStorage();
      fecharModalLancarCall();

      alert(`Venda coberta registrada com sucesso!\n\nOpção: ${optTicker} (${contracts} contratos)\nPrêmio recebido: R$ ${(contracts * premium).toFixed(2)}\nCorretora: ${corretora}`);
    }

    // Modal Nova Transacao Manual
    function abrirModalNovaTransacaoManual() {
      const modal = document.getElementById('modal-transacao-manual');
      if (!modal) return;
      document.getElementById('manual-tx-date').value = new Date().toISOString().split('T')[0];
      document.getElementById('manual-tx-ticker').value = '';
      document.getElementById('manual-tx-qtd').value = '';
      document.getElementById('manual-tx-preco').value = '';
      document.getElementById('manual-tx-notas').value = '';
      modal.classList.remove('hidden');
    }

    function fecharModalNovaTransacaoManual() {
      const modal = document.getElementById('modal-transacao-manual');
      if (modal) modal.classList.add('hidden');
    }

    function confirmarTransacaoManual() {
      const date = document.getElementById('manual-tx-date').value || new Date().toISOString().split('T')[0];
      const corretora = document.getElementById('manual-tx-corretora').value;
      const type = document.getElementById('manual-tx-tipo').value;
      const ticker = document.getElementById('manual-tx-ticker').value.toUpperCase().trim();
      const qtd = parseInt(document.getElementById('manual-tx-qtd').value);
      const price = parseFloat(document.getElementById('manual-tx-preco').value);
      const notes = document.getElementById('manual-tx-notas').value || 'Registro manual';

      if (!ticker || isNaN(qtd) || isNaN(price) || qtd <= 0 || price <= 0) {
        alert("Preencha todos os campos corretamente.");
        return;
      }

      state.transactions.unshift({
        id: 'TX_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        date: date,
        corretora: corretora,
        type: type,
        ticker: ticker,
        quantity: qtd,
        price: price,
        costs: 0.0,
        notes: notes,
        politesSyncAcoes: true, origemRecurso: 'caixa', simulacao: !!state.sandboxMode,
        carteirasubcarteira: /subcarteira/i.test(notes)
      });

      salvarTransacoesNoStorage();
      fecharModalNovaTransacaoManual();
      alert(`Transação salva com sucesso no Livro de Ordens!`);
    }

    function excluirTransacao(id) {
      if (!confirm("Tem certeza que deseja excluir esta transação do histórico?")) return;
      state.transactions = state.transactions.filter(t => t.id !== id);
      salvarTransacoesNoStorage();
    }

    function exportarHistoricoTransacoes() {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state.transactions, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `POLITES_Custodia_Transacoes_${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    }

    function importarHistoricoTransacoes(fileInput) {
      const file = fileInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const parsed = JSON.parse(e.target.result);
          if (Array.isArray(parsed)) {
            state.transactions = parsed;
            salvarTransacoesNoStorage();
            alert(`Histórico importado com sucesso! ${parsed.length} transações carregadas.`);
          } else {
            alert("Arquivo JSON inválido (formato incompatível).");
          }
        } catch (err) {
          alert("Erro ao ler arquivo: " + err.message);
        }
      };
      reader.readAsText(file);
    }
