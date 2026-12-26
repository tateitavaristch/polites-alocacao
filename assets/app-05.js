// =========================================================================
    // 9. MÓDULO RACIONAL, MINDSET, 20 VIESES, GESTÃO DE RISCO & 7 PILARES
    // =========================================================================
    const STORAGE_KEY_DECISIONS = 'POLITES_DECISIONS_JOURNAL_V1';
    const STORAGE_KEY_PREMARKET = 'POLITES_PREMARKET_CHECKLIST_V1';
    const STORAGE_KEY_BIASES = 'POLITES_BIASES_AUDIT_V1';

    const PREMARKET_STEPS = [
      { id: 'pm1', phase: 'Noite Anterior', text: 'Analisar abertura do mercado asiático e avaliar potenciais impactos e interferências do ocidente' },
      { id: 'pm2', phase: 'Ásia', text: 'Acompanhar evolução do Nikkei 225 e demais índices da região (Hang Seng / China)' },
      { id: 'pm3', phase: 'Câmbio', text: 'Analisar forças dos movimentos e direção do Dólar Americano (relação inversa com moedas e ações)' },
      { id: 'pm4', phase: 'Forex', text: 'Analisar paridade EUR/USD (apreciação do EUR impacta positivamente as ações da B3)' },
      { id: 'pm5', phase: 'Pré-B3', text: 'Verificar desempenho das bolsas que abrem antes da B3 (Europa e Futuros EUA)' },
      { id: 'pm6', phase: 'Agenda', text: 'Verificar calendário de notícias durante o pregão da B3 e nos EUA (COPOM, Fed, CPI, Payroll)' },
      { id: 'pm7', phase: 'ADRs', text: 'Verificar desempenho das ações brasileiras em Tóquio, Londres e Nova York (DJBrazil / EWZ)' },
      { id: 'pm8', phase: 'Commodities', text: 'Analisar preços das commodities (50,00% da B3: Petróleo/Gás, Mineração, Boi, Trigo)' },
      { id: 'pm9', phase: 'Setores', text: 'Complementar análises com outros setores (Financeiro, Utilities, TI, Consumo)' },
      { id: 'pm10', phase: 'Projeção', text: 'Estimar variação média das bolsas, gaps de abertura e leilões pré-pregão' },
      { id: 'pm11', phase: 'NYSE 1ª Hora', text: 'Verificar desempenho do Dow Jones na PRIMEIRA HORA de abertura da NYSE' }
    ];

    const VIESES_CATALOGO = {
      investidor: {
        titulo: 'i. Vieses do Investidor (7)',
        cor: 'border-rose-500/30 text-rose-300',
        itens: [
          { id: 'v_ancoragem', nome: 'Ancoragem', desc: 'Fixar-se em um preço passado (ex: topo histórico ou PM) ignorando os fundamentos atuais.' },
          { id: 'v_aversao_perda', nome: 'Aversão à perda', desc: 'Segurar posições perdedoras para não realizar prejuízo e vender vencedoras cedo demais.' },
          { id: 'v_falacia_jogador', nome: 'Falácia do jogador', desc: 'Achar que um ativo "tem que subir" só porque caiu vários pregões seguidos.' },
          { id: 'v_confirmacao', nome: 'Confirmação', desc: 'Buscar apenas notícias e relatórios que confirmam a tese já adotada, ignorando riscos.' },
          { id: 'v_empatia', nome: 'Lacunas de empatia', desc: 'Subestimar o quanto o pânico ou a euforia futura alterarão sua reação real sob estresse.' },
          { id: 'v_autoconfianca', nome: 'Excesso de autoconfiança', desc: 'Operar acima do limite de 1,00%/10,00% acreditando prever o mercado com certeza.' },
          { id: 'v_enquadramento', nome: 'Efeito do enquadramento', desc: 'Decidir diferente conforme a forma como o dado é apresentado (R$ vs %, ganho vs risco).' }
        ]
      },
      consumidor: {
        titulo: 'ii. Vieses do Consumidor (7)',
        cor: 'border-amber-500/30 text-amber-300',
        itens: [
          { id: 'v_adesao', nome: 'Efeito adesão', desc: 'Entrar em ativos da moda (manada / FOMO) apenas porque outros estão comprando.' },
          { id: 'v_halo', nome: 'Efeito halo', desc: 'Assumir que uma marca admirada ou CEO carismático implica automaticamente uma boa ação.' },
          { id: 'v_custos_irrec', nome: 'Falácia dos custos irrecuperáveis', desc: 'Fazer preço médio em tese quebrada só pelo dinheiro/tempo já investido nela.' },
          { id: 'v_afetividade', nome: 'Afetividade', desc: 'Tomar decisões por simpatia/antipatia emocional a uma empresa ou setor.' },
          { id: 'v_ilusao_controle', nome: 'Ilusão de controle', desc: 'Acreditar que acompanhar o pregão minuto a minuto garante controle sobre o resultado.' },
          { id: 'v_atribuicao', nome: 'Atribuição', desc: 'Atribuir ganhos à própria habilidade e perdas apenas à má sorte ou manipulação externa.' },
          { id: 'v_ponto_cego', nome: 'Ponto cego', desc: 'Enxergar facilmente os vieses dos outros investidores, mas acreditar estar imune a eles.' }
        ]
      },
      poupador: {
        titulo: 'iii. Vieses do Poupador (6)',
        cor: 'border-cyan-500/30 text-cyan-300',
        itens: [
          { id: 'v_status_quo', nome: 'Status quo', desc: 'Manter a carteira inerte por comodismo mesmo quando o cenário macro ou múltiplos mudaram.' },
          { id: 'v_planejamento', nome: 'Falácia do planejamento', desc: 'Subestimar prazos, drawdowns e custos tributários/operacionais de uma estratégia.' },
          { id: 'v_exponencial', nome: 'Crescimento exponencial', desc: 'Subestimar o poder composto de juros/dividendos e o estrago composto de taxas e perdas.' },
          { id: 'v_avestruz', nome: 'Efeito avestruz', desc: 'Evitar abrir o extrato ou auditar a carteira em períodos de queda para fugir do desconforto.' },
          { id: 'v_otimismo', nome: 'Otimismo', desc: 'Projetar cenários excessivamente favoráveis sem margem de segurança ou proteção (hedge).' },
          { id: 'v_hiperbolico', nome: 'Presente e desconto hiperbólico', desc: 'Trocar retornos sólidos de longo prazo por ganhos imediatos e arriscados no curto prazo.' }
        ]
      }
    };

    function alternarModoSimulacao() {
      state.sandboxMode = !state.sandboxMode;
      const banner = document.getElementById('sandbox-warning-banner');
      const dot = document.getElementById('dot-sandbox');
      const label = document.getElementById('label-sandbox');
      const btn = document.getElementById('btn-toggle-sandbox');

      if (state.sandboxMode) {
        if (banner) banner.classList.remove('hidden');
        if (dot) dot.className = 'w-2 h-2 rounded-full bg-amber-400 animate-pulse';
        if (label) label.innerText = 'SIMULAÇÃO';
        if (btn) btn.className = 'px-2.5 py-1 rounded-md bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/60 text-amber-300 font-mono text-[11px] font-bold flex items-center space-x-1.5 transition';
      } else {
        if (banner) banner.classList.add('hidden');
        if (dot) dot.className = 'w-2 h-2 rounded-full bg-emerald-400';
        if (label) label.innerText = 'Produção';
        if (btn) btn.className = 'px-2.5 py-1 rounded-md bg-gray-900 hover:bg-gray-800 border border-gray-700 text-gray-300 font-mono text-[11px] flex items-center space-x-1.5 transition';
      }
    }

    // --- CHECKLIST PRÉ-PREGÃO (ABA 4 - SEÇÃO 3.1) ---
    function carregarChecklistPrePregao() {
      try {
        const today = new Date().toISOString().split('T')[0];
        const raw = localStorage.getItem(STORAGE_KEY_PREMARKET);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.date === today && parsed.checked) return parsed.checked;
        }
      } catch (e) {}
      return {};
    }

    function salvarChecklistPrePregao(checkedMap) {
      try {
        const today = new Date().toISOString().split('T')[0];
        localStorage.setItem(STORAGE_KEY_PREMARKET, JSON.stringify({ date: today, checked: checkedMap }));
      } catch (e) {}
    }

    function togglePrePregaoItem(id) {
      const checked = carregarChecklistPrePregao();
      checked[id] = !checked[id];
      salvarChecklistPrePregao(checked);
      renderizarChecklistPrePregao();
    }

    function resetarChecklistPrePregao() {
      salvarChecklistPrePregao({});
      renderizarChecklistPrePregao();
    }

    function renderizarChecklistPrePregao() {
      const container = document.getElementById('premarket-checklist-container');
      if (!container) return;
      const checked = carregarChecklistPrePregao();
      const radar = window.POLITES_RADAR_INTERMERCADOS || null;
      const passosMap = {};
      if (radar && Array.isArray(radar.passos_pre_pregao)) {
        radar.passos_pre_pregao.forEach(p => { passosMap[p.id] = p; });
      }

      // Atualiza veredito automático do agente no topo do card
      if (radar) {
        const scEl = document.getElementById('radar-score-val');
        const viEl = document.getElementById('radar-vies-val');
        const gpEl = document.getElementById('radar-gap-val');
        const sgEl = document.getElementById('radar-signals-counts');
        const tsEl = document.getElementById('radar-timestamp-val');
        const subEl = document.getElementById('radar-agent-subtitle');

        if (scEl) {
          scEl.innerText = `${radar.score_abertura_b3 >= 0 ? '+' : ''}${radar.score_abertura_b3}`;
          scEl.className = radar.score_abertura_b3 >= 25 ? 'text-emerald-400 font-black' : (radar.score_abertura_b3 <= -25 ? 'text-crimson font-black' : 'text-amber-300 font-black');
        }
        if (viEl) {
          viEl.innerText = radar.vies_pregao || '--';
          viEl.className = radar.score_abertura_b3 >= 25 ? 'text-emerald-300 font-bold' : (radar.score_abertura_b3 <= -25 ? 'text-crimson font-bold' : 'text-amber-300 font-bold');
        }
        if (gpEl) {
          const g = Number(radar.gap_estimado_pct) || 0;
          gpEl.innerText = `${g >= 0 ? '+' : ''}${g.toFixed(2)}%`;
          gpEl.className = g >= 0 ? 'text-emerald-400 font-bold' : 'text-crimson font-bold';
        }
        if (sgEl) {
          sgEl.innerHTML = `<span class="text-emerald-400">${radar.pro_count} Pró</span> • <span class="text-gray-300">${radar.neutro_count} Neutro</span> • <span class="text-crimson">${radar.contra_count} Contra</span>`;
        }
        if (tsEl) tsEl.innerText = `Coleta: ${radar.timestamp_legivel || '--'} (${radar.ativos_ok}/${radar.ativos_total} ao vivo)`;
        if (subEl) subEl.innerText = `${radar.agente} • ${radar.fonte}`;
      }

      container.innerHTML = '';

      let doneCount = 0;
      PREMARKET_STEPS.forEach((step, idx) => {
        const autoInfo = passosMap[step.id];
        const hasManualOverride = Object.prototype.hasOwnProperty.call(checked, step.id);
        const isDone = hasManualOverride ? !!checked[step.id] : !!(autoInfo && autoInfo.auto_checked);
        if (isDone) doneCount++;

        let sinalBadge = '';
        if (autoInfo && autoInfo.sinal) {
          const cls = autoInfo.sinal === 'PRO-B3'
            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
            : (autoInfo.sinal === 'CONTRA-B3' ? 'bg-red-500/20 text-red-300 border-red-500/40' : 'bg-gray-800 text-gray-300 border-gray-700');
          sinalBadge = `<span class="text-[9.5px] font-mono font-bold px-1.5 py-0.5 rounded border ${cls}">${autoInfo.sinal}</span>`;
        }

        const leituraHtml = autoInfo && autoInfo.leitura
          ? `<div class="text-[10.5px] font-mono text-cyan-300/90 mt-0.5">${autoInfo.leitura}</div>`
          : '';

        const row = document.createElement('label');
        row.className = `flex items-start space-x-2.5 p-2 rounded-lg border cursor-pointer transition ${isDone ? 'bg-emerald-500/10 border-emerald-500/30 text-gray-300' : 'bg-gray-900/60 border-gray-800 hover:bg-gray-800/70 text-gray-200'}`;
        row.innerHTML = `
          <input type="checkbox" ${isDone ? 'checked' : ''} onchange="togglePrePregaoItem('${step.id}')" class="mt-0.5 rounded bg-gray-800 border-gray-700 text-emerald-500 focus:ring-0">
          <div class="flex-1">
            <div class="flex flex-wrap items-center justify-between gap-1">
              <span><strong class="font-mono text-emerald-400 mr-1">${idx + 1}.</strong>${step.text}</span>
              <div class="flex items-center space-x-1">
                ${sinalBadge}
                <span class="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-gray-800 text-amber-300 border border-gray-700">${step.phase}</span>
              </div>
            </div>
            ${leituraHtml}
          </div>
        `;
        container.appendChild(row);
      });

      const badge = document.getElementById('badge-premarket-progress');
      if (badge) {
        badge.innerText = `${doneCount}/${PREMARKET_STEPS.length} ${radar ? 'Auto-Verificados' : 'Concluídos'}`;
        badge.className = doneCount === PREMARKET_STEPS.length
          ? 'text-xs font-mono font-bold bg-emerald-500 text-black px-2.5 py-0.5 rounded'
          : 'text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded border border-emerald-500/30';
      }
    }

    function renderizarCorrelacoesIbov() {
      const grid = document.getElementById('ibov-correlacoes-grid');
      if (!grid) return;
      const radar = window.POLITES_RADAR_INTERMERCADOS;
      const lista = (radar && Array.isArray(radar.correlacoes_ibov)) ? radar.correlacoes_ibov : [];
      const resumo = radar && radar.correlacoes_ibov_resumo;

      const ibovBadge = document.getElementById('ibov-corr-live-badge');
      const sumBadge = document.getElementById('ibov-corr-summary-badge');

      if (resumo && ibovBadge) {
        const p = resumo.ibov_price != null ? Number(resumo.ibov_price).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2}) : '--';
        const c = Number(resumo.ibov_change_pct) || 0;
        ibovBadge.innerText = `IBOV ${p} pts (${c >= 0 ? '+' : ''}${c.toFixed(2).replace('.', ',')}%)`;
        ibovBadge.className = `text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${c >= 0 ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' : 'bg-red-500/15 text-red-300 border-red-500/30'}`;
      }

      if (resumo && sumBadge) {
        const cls = resumo.vies === 'PRÓ-IBOV'
          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
          : (resumo.vies === 'CONTRA-IBOV' ? 'bg-red-500/20 text-red-300 border-red-500/40' : 'bg-amber-500/15 text-amber-300 border-amber-500/30');
        sumBadge.innerText = `Timing (30p): ${resumo.vies} (${resumo.pro_ibov} Pró • ${resumo.contra_ibov} Contra • ${resumo.neutro} Neutro)`;
        sumBadge.className = `text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${cls}`;
      }

      if (lista.length === 0) {
        grid.innerHTML = `<div class="col-span-full text-xs text-gray-400 p-2">Execute <strong>coletores/coletar_radar.py</strong> ou clique em <strong>Sincronizar Radar</strong> para carregar as correlações reais (30 pregões) com o IBOV — leitura de momento de entrada, sem efeito na alocação.</div>`;
        return;
      }

      grid.innerHTML = lista.map(item => {
        const dec = 2;
        const priceStr = item.price != null ? Number(item.price).toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : 'N/D';
        const chg = Number(item.change_pct) || 0;
        const chgCls = chg >= 0 ? 'text-emerald-400' : 'text-crimson';
        const rVal = item.corr_real_30d;
        const rStr = rVal != null ? `${rVal >= 0 ? '+' : ''}${rVal.toFixed(2).replace('.', ',')}` : 'N/D';
        const teorStr = item.corr_teorica >= 0 ? '(+)' : '(-)';

        const regCls = item.regime_corr === 'CONFIRMADA'
          ? 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30'
          : (item.regime_corr === 'INVERTIDA' ? 'text-amber-300 bg-amber-500/15 border-amber-500/40' : 'text-gray-400 bg-gray-800 border-gray-700');

        const sigCls = item.sinal_ibov === 'PRO-IBOV'
          ? 'text-emerald-300 bg-emerald-500/15 border-emerald-500/40'
          : (item.sinal_ibov === 'CONTRA-IBOV' ? 'text-red-300 bg-red-500/15 border-red-500/40' : 'text-gray-300 bg-gray-800/80 border-gray-700');
        const sigLbl = item.sinal_ibov === 'PRO-IBOV' ? '▲ Pró-IBOV' : (item.sinal_ibov === 'CONTRA-IBOV' ? '▼ Contra-IBOV' : '• Neutro');

        const borderCard = item.sinal_ibov === 'PRO-IBOV'
          ? 'border-emerald-500/30 bg-emerald-950/10'
          : (item.sinal_ibov === 'CONTRA-IBOV' ? 'border-red-500/30 bg-red-950/10' : 'border-gray-800 bg-gray-900/60');

        return `
          <div class="p-2.5 rounded-lg border ${borderCard} space-y-1.5" title="${item.desc} • Base: ${item.n_pregoes || 0} pregões comuns com ^BVSP">
            <div class="flex justify-between items-center gap-1">
              <div class="truncate">
                <span class="text-white font-sans font-bold">${item.nome}</span>
                <span class="text-[9.5px] text-gray-500 ml-1">${item.ticker}</span>
              </div>
              <span class="text-[9.5px] px-1.5 py-0.5 rounded border font-bold whitespace-nowrap ${sigCls}">${sigLbl}</span>
            </div>
            <div class="flex justify-between items-baseline text-[11px]">
              <span class="text-gray-200 font-bold">${priceStr}</span>
              <span class="${chgCls} font-bold">${chg >= 0 ? '+' : ''}${chg.toFixed(2).replace('.', ',')}% <span class="text-[9.5px] text-gray-500 font-normal">(dia)</span></span>
            </div>
            <div class="flex justify-between items-center pt-1 border-t border-gray-800/70 text-[10px]">
              <span class="text-gray-400">Corr 30d: <strong class="text-cyan-300">r=${rStr}</strong> <span class="text-gray-500">Teór:${teorStr}</span></span>
              <span class="text-[9px] px-1.5 py-0.2 rounded border ${regCls}">${item.regime_corr}</span>
            </div>
          </div>
        `;
      }).join('');
    }

    function recarregarDadosRadarIntermercados(notificar, onDone) {
      const oldScript = document.getElementById('dynamic-radar-script');
      if (oldScript) oldScript.remove();
      const s = document.createElement('script');
      s.id = 'dynamic-radar-script';
      s.src = `radar_intermercados_data.js?t=${Date.now()}`;
      s.onload = () => {
        const autoFeedOn = document.getElementById('painel-auto-feed')?.checked !== false;
        aplicarRetroalimentacaoIntermercados(autoFeedOn);
        if (typeof onDone === 'function') onDone();
        if (notificar && window.POLITES_RADAR_INTERMERCADOS) {
          const r = window.POLITES_RADAR_INTERMERCADOS;
          alert(`Radar Intermercados sincronizado!\n\nColeta: ${r.timestamp_legivel}\nTendência de fundo (alocação): regime ${r.drivers_detectados?.regime}, juros ${r.drivers_detectados?.juros}, fluxo ${r.drivers_detectados?.fluxo}, commodities ${r.drivers_detectados?.commodities}\nCenário Crítico estrutural (50,00% Exterior): ${r.drivers_detectados?.cenario_critico_50_offshore ? 'ATIVADO — conferir evidências antes de agir' : 'inativo'}\nMomento de entrada (timing, sem efeito na alocação): score ${r.score_abertura_b3 >= 0 ? '+' : ''}${r.score_abertura_b3}, gap ${r.gap_estimado_pct >= 0 ? '+' : ''}${Number(r.gap_estimado_pct).toFixed(2)}%`);
        }
      };
      s.onerror = () => {
        renderizarChecklistPrePregao();
        if (typeof onDone === 'function') onDone();
        if (notificar) {
          alert('Arquivo radar_intermercados_data.js não encontrado.\n\nExecute coletores/coletar_radar.py na pasta POLITES_Dashboard para coletar os dados ao vivo.');
        }
      };
      document.head.appendChild(s);
    }

    function aplicarRetroalimentacaoIntermercados(aplicarDrivers) {
      const radar = window.POLITES_RADAR_INTERMERCADOS;
      if (!radar || !radar.ativos) {
        renderizarChecklistPrePregao();
        renderizarCorrelacoesIbov();
        return;
      }

      const a = radar.ativos;
      const fmtP = (val, dec) => val != null ? Number(val).toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : '--';
      const setTxt = (id, txt) => { const el = document.getElementById(id); if (el) el.innerText = txt; };

      // 1. Atualiza Macro Strip no topo com dados reais ao vivo
      if (a.usdbrl && a.usdbrl.ok) {
        setTxt('ms-usdbrl', fmtP(a.usdbrl.price, 2));
        const chgEl = document.getElementById('ms-usdbrl-chg');
        if (chgEl) {
          const c = a.usdbrl.change_pct || 0;
          chgEl.innerText = `(${c >= 0 ? '+' : ''}${c.toFixed(2).replace('.', ',')}%)`;
          chgEl.className = c <= 0 ? 'text-emerald-400' : 'text-crimson';
        }
      }
      if (a.eurusd && a.eurusd.ok) setTxt('ms-eurusd', fmtP(a.eurusd.price, 2));
      if (a.dxy && a.dxy.ok) setTxt('ms-dxy', fmtP(a.dxy.price, 2));
      if (a.us10y && a.us10y.ok) setTxt('ms-us10y', `${fmtP(a.us10y.price, 2)}%`);
      if (a.ouro && a.ouro.ok) setTxt('ms-ouro', `$${Number(a.ouro.price).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`);
      if (a.wti && a.wti.ok) setTxt('ms-wti', `$${fmtP(a.wti.price, 2)}`);

      const fluxoData = (typeof getFluxoSocietarioData === 'function') ? getFluxoSocietarioData() : null;
      if (fluxoData && fluxoData.kpis_fluxo && fluxoData.kpis_fluxo.saldo_ultimo_dia_mi != null) {
        const sDia = Number(fluxoData.kpis_fluxo.saldo_ultimo_dia_mi);
        const fEl = document.getElementById('ms-fluxob3');
        if (fEl) {
          fEl.innerText = `${sDia >= 0 ? '+' : '-'}R$ ${Math.abs(sDia).toFixed(2)}mi`;
          fEl.className = sDia >= 0 ? 'text-emerald-400' : 'text-crimson';
        }
      }

      // 2. Atualiza timestamp no badge do Header
      const syncTimeEl = document.getElementById('live-sync-time');
      if (syncTimeEl && radar.timestamp_legivel) {
        const hora = radar.timestamp_legivel.split(' ')[1] || radar.timestamp_legivel;
        syncTimeEl.innerText = hora.slice(0, 5);
      }

      // 3. Atualiza os 11 passos automáticos e a matriz dinâmica de correlações reais com o IBOV (Aba 5)
      renderizarChecklistPrePregao();
      renderizarCorrelacoesIbov();

      // 4. Drivers de TENDÊNCIA DE FUNDO (3-6 meses) -> cenários de alocação.
      // Timing (score/gap/correlações) nunca entra aqui. Driver "sem_dado"
      // mantém a seleção manual em vez de chutar um cenário.
      if (radar.drivers_detectados) {
        const d = radar.drivers_detectados;
        const ev = d.evidencias || {};
        const tendEl = document.getElementById('tendencia-fundo-resumo');
        if (tendEl) {
          tendEl.innerHTML =
            `Regime: <strong>${d.regime}</strong> · Juros BR: <strong>${d.juros_br || d.juros}</strong> · Juros EUA: <strong>${d.juros_eua || 'sem_dado'}</strong> · Fluxo: <strong>${d.fluxo}</strong> · Commodities: <strong>${d.commodities}</strong>` +
            `<br><span class="text-gray-400">${ev.regime || ''}<br>${ev.juros_br || ''}<br>${ev.juros_eua || ev.juros || ''}<br>${ev.fluxo || ''}<br>${ev.commodities || ''}</span>` +
            `<br>Cenário crítico estrutural: <strong>${d.cenario_critico_50_offshore ? 'ATIVO (50,00% exterior)' : 'inativo'}</strong>`;
        }
        const momEl = document.getElementById('momento-entrada-resumo');
        if (momEl) {
          const m = radar.momento_entrada || {};
          const sc = m.score_abertura_b3 != null ? m.score_abertura_b3 : radar.score_abertura_b3;
          const gp = m.gap_estimado_pct != null ? m.gap_estimado_pct : radar.gap_estimado_pct;
          momEl.innerHTML = `Score de abertura: <strong>${sc >= 0 ? '+' : ''}${sc}</strong> (${m.vies_pregao || radar.vies_pregao || '--'}) · Gap estimado: <strong>${gp >= 0 ? '+' : ''}${Number(gp).toFixed(2)}%</strong>` +
            `<br><span class="text-gray-400">Coleta ${radar.timestamp_legivel || '--'} · correlações de 30 pregões na aba Radar Global.</span>`;
        }
      }
      if (typeof politesRenderCenarioBrasil === 'function') politesRenderCenarioBrasil();
      // Ajuste manual salvo vence o auto-feed até usuário religá-lo.
      const manualVigente = typeof politesDriversManuaisSalvos === 'function' && !!politesDriversManuaisSalvos()?.manual;
      if (aplicarDrivers && !manualVigente && radar.drivers_detectados) {
        const d = radar.drivers_detectados;
        const regimeSel = d.regime === 'pressao_fiscal' ? 'socialista' : (d.regime === 'neutro' ? 'promercado' : null);
        window.__politesAplicandoAutoFeed = true;
        try {
          politesAplicarDriversNaTela({
            regime: regimeSel,
            jurosBr: (d.juros_br || d.juros) !== 'sem_dado' ? (d.juros_br || d.juros) : undefined,
            jurosEua: d.juros_eua !== 'sem_dado' ? d.juros_eua : undefined,
            fluxo: d.fluxo !== 'sem_dado' ? d.fluxo : undefined,
            commodities: d.commodities !== 'sem_dado' ? d.commodities : undefined
          });
        } finally { window.__politesAplicandoAutoFeed = false; }

        if (typeof propagarBalanceamentoParaTodasAbas === 'function') {
          propagarBalanceamentoParaTodasAbas(true);
        }
        if (typeof executarOtimizacaoGeral === 'function' && !window.__isPropagatingMacro) {
          window.__isPropagatingMacro = true;
          try { executarOtimizacaoGeral(); } finally { window.__isPropagatingMacro = false; }
        }
      }
    }

    // --- GESTÃO DE RISCO 1% / 2% / 6% / 10% / 3:1 (ABA 8 & COCKPIT - SEÇÃO 4) ---
    function obterCapitalBaseRisco(effectiveCap) {
      const modeSel = document.getElementById('select-risk-base-mode');
      const mode = modeSel ? modeSel.value : 'global';
      if (mode === 'global' && typeof calcularSnapshotPatrimonial === 'function') {
        const snap = calcularSnapshotPatrimonial();
        if (snap && snap.basePosAporte > 0) return snap.basePosAporte;
      }
      return effectiveCap || state.capital || 40000;
    }

    function atualizarResumoRiscoCockpit(effectiveCap) {
      const estRisco = (typeof politesEstadoAcoes === 'function' && typeof calcularSnapshotPatrimonial === 'function')
        ? politesEstadoAcoes(calcularSnapshotPatrimonial()) : null;
      const capAcoes = estRisco ? Math.max(estRisco.atual, estRisco.metaValor) : (effectiveCap || state.capital || 40000);
      const capRisco = obterCapitalBaseRisco(capAcoes);
      const riskOp = capRisco * 0.01;
      const riskDay = capRisco * 0.02;
      const riskPort = capRisco * 0.06;
      const maxExp = capRisco * 0.10;

      const riskOpAcoes = capAcoes * 0.01;
      const riskDayAcoes = capAcoes * 0.02;
      const riskPortAcoes = capAcoes * 0.06;
      const maxExpAcoes = capAcoes * 0.10;

      const overLimit = (state.currentPortfolio || []).filter(it => it.weight > 10.05);

      const strip = document.getElementById('cockpit-risk-strip');
      if (strip) {
        strip.innerHTML = `
          <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span class="text-rose-400 font-bold">Limites Risco Ações (R$ ${capAcoes.toLocaleString('pt-BR', {maximumFractionDigits: 2})}):</span>
            <span>1,00% Op: <strong class="text-white">R$ ${riskOpAcoes.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</strong></span>
            <span>•</span>
            <span>2,00% Dia: <strong class="text-amber-300">R$ ${riskDayAcoes.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</strong></span>
            <span>•</span>
            <span>6,00% Cart.: <strong class="text-rose-300">R$ ${riskPortAcoes.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</strong></span>
            <span>•</span>
            <span>R:R <strong class="text-emerald-400">&ge; 3:1</strong></span>
          </div>
          <div>
            ${overLimit.length > 0
              ? `<span class="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[10px]">⚠️ ${overLimit.length} ativo(s) &gt; 10,00% teto (Exposição Máx.: R$ ${maxExpAcoes.toLocaleString('pt-BR', {maximumFractionDigits: 2})})</span>`
              : `<span class="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[10px]">✓ Exposição &le; 10,00% por ativo respeitada</span>`
            }
          </div>
        `;
      }

      // Sync Tab 8 KPIs
      const elCap = document.getElementById('risk-capital-base');
      if (elCap) elCap.innerText = `R$ ${capRisco.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
      const elOp = document.getElementById('risk-limit-op');
      if (elOp) elOp.innerText = `R$ ${riskOp.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
      const elDay = document.getElementById('risk-limit-day');
      if (elDay) elDay.innerText = `R$ ${riskDay.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
      const elPort = document.getElementById('risk-limit-port');
      if (elPort) elPort.innerText = `R$ ${riskPort.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
      const elExp = document.getElementById('risk-limit-exp');
      if (elExp) elExp.innerText = `R$ ${maxExp.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;

      renderizarAuditoriaConcentracaoCockpit(capAcoes);
      calcularPositionSizing();
    }

    function calcularPositionSizing() {
      const cap = obterCapitalBaseRisco(state.capital);
      const ticker = (document.getElementById('calc-risk-ticker')?.value || 'ATIVO').toUpperCase().trim();
      const entry = parseFloat(document.getElementById('calc-risk-entry')?.value) || 0;
      const stop = parseFloat(document.getElementById('calc-risk-stop')?.value) || 0;
      const target = parseFloat(document.getElementById('calc-risk-target')?.value) || 0;
      const trend = document.getElementById('calc-risk-trend')?.value || 'favor';
      const out = document.getElementById('calc-risk-output');
      if (!out) return;

      if (entry <= 0 || stop <= 0 || target <= 0 || entry === stop) {
        out.innerHTML = `<div class="text-gray-400">Informe Entrada, Stop Loss e Alvo válidos para calcular o lote permitido.</div>`;
        return;
      }

      const riskPerShare = Math.abs(entry - stop);
      const gainPerShare = Math.abs(target - entry);
      const rrRatio = gainPerShare / riskPerShare;
      const maxRiskMoney = cap * 0.01;
      const maxExpMoney = cap * 0.10;

      const qtyByRisk = Math.floor(maxRiskMoney / riskPerShare);
      const qtyByExp = Math.floor(maxExpMoney / entry);
      const finalQty = Math.min(qtyByRisk, qtyByExp);
      const bindingRule = qtyByExp < qtyByRisk ? 'Teto de 10,00% de Exposição' : 'Limite de 1,00% de Risco';

      const posValue = finalQty * entry;
      const posPct = (posValue / cap) * 100;
      const realRiskMoney = finalQty * riskPerShare;
      const realRiskPct = (realRiskMoney / cap) * 100;
      const potentialGainMoney = finalQty * gainPerShare;

      const rrOk = rrRatio >= 3.0;
      const trendOk = trend === 'favor';
      const approved = rrOk && trendOk && finalQty > 0;

      out.innerHTML = `
        <div class="flex flex-wrap justify-between items-center gap-2 pb-1.5 border-b border-gray-800">
          <span class="font-bold text-white">${ticker} — Lote Máximo Permitido: <strong class="text-amber-300 text-sm">${finalQty} ações</strong></span>
          <span class="px-2 py-0.5 rounded font-bold text-[10px] ${approved ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-red-500/20 text-red-300 border border-red-500/40'}">
            ${approved ? '✓ APROVADO PELO GESTOR DE RISCO' : '✕ BLOQUEADO — VIOLA REGRA'}
          </span>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px]">
          <div><span class="text-gray-400 block text-[10px]">Relação Lucro x Perda:</span><strong class="${rrOk ? 'text-emerald-400' : 'text-crimson'}">${rrRatio.toFixed(2)}x ${rrOk ? '(OK ≥ 3x)' : '(Mín. 3,0x!)'}</strong></div>
          <div><span class="text-gray-400 block text-[10px]">Exposição Financeira:</span><strong class="text-blue-300">R$ ${posValue.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})} (${posPct.toFixed(2)}%)</strong></div>
          <div><span class="text-gray-400 block text-[10px]">Perda Máxima (Stop):</span><strong class="text-rose-400">-R$ ${realRiskMoney.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})} (${realRiskPct.toFixed(2)}%)</strong></div>
          <div><span class="text-gray-400 block text-[10px]">Ganho Projetado (Alvo):</span><strong class="text-emerald-400">+R$ ${potentialGainMoney.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</strong></div>
        </div>
        <div class="text-[10px] text-gray-400 pt-1">
          Restrição ativa: <strong class="text-gray-200">${bindingRule}</strong> ${!trendOk ? ' • <strong class="text-crimson">ALERTA: Operação CONTRA a tendência proibida pela regra!</strong>' : ''}
        </div>
      `;
    }

    function renderizarAuditoriaConcentracaoCockpit(cap) {
      const container = document.getElementById('risk-cockpit-audit');
      if (!container) return;
      const portfolio = state.currentPortfolio || [];
      if (portfolio.length === 0) {
        container.innerHTML = '<div class="text-gray-500">Nenhuma carteira carregada no Cockpit.</div>';
        return;
      }

      const maxExp = (Number(cap) || 0) * 0.10;
      const over = portfolio.filter(it => it.weight > 10.05);
      if (over.length === 0) {
        container.innerHTML = `
          <div class="p-2.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-semibold">
            ✓ Todos os ${portfolio.length} ativos do Cockpit estão enquadrados dentro da exposição máxima de 10,00% (≤ R$ ${maxExp.toLocaleString('pt-BR', {maximumFractionDigits: 2})}/ativo).
          </div>
        `;
      } else {
        const badges = over.map(it => `<span class="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 font-mono">${it.asset.ticker}: ${it.weight.toFixed(2)}%</span>`).join(' ');
        container.innerHTML = `
          <div class="p-2.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-200">
            <strong>⚠️ Atenção (${portfolio.length} papéis ativos):</strong> ${over.length} ativo(s) excedem o limite rígido de 10,00% por posição:
          </div>
          <div class="flex flex-wrap gap-1.5 pt-1">${badges}</div>
        `;
      }
    }

    function ajustarCockpitPara10Ativos() {
      const slider = document.getElementById('input-max-assets');
      if (slider) slider.value = '10';
      ajustarContadorPapeis(10);
      renderizarAbaRacional();
    }

    // --- DIÁRIO DE DECISÕES & REVISÃO FRIA (SEÇÃO 1 - 1b & 1c) ---
    function carregarDiarioDecisoes() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY_DECISIONS);
        return raw ? JSON.parse(raw) : [];
      } catch (e) {
        return [];
      }
    }

    function salvarDiarioDecisoes(list) {
      try {
        localStorage.setItem(STORAGE_KEY_DECISIONS, JSON.stringify(list));
      } catch (e) {}
      renderizarDiarioDecisoes();
    }

    function registrarNovaDecisao() {
      const ativo = (document.getElementById('dec-ativo')?.value || '').trim().toUpperCase();
      const acao = document.getElementById('dec-acao')?.value || 'COMPRAR';
      const vies = document.getElementById('dec-vies')?.value || 'Nenhum identificado';
      const invalidacao = (document.getElementById('dec-invalidacao')?.value || '').trim();
      const justificativa = (document.getElementById('dec-justificativa')?.value || '').trim();

      if (!ativo || !justificativa) {
        alert('Preencha ao menos o Ativo/Estratégia e as Justificativas que embasam a resolução (Item 1b).');
        return;
      }

      const list = carregarDiarioDecisoes();
      list.unshift({
        id: 'DEC_' + Date.now(),
        timestamp: new Date().toLocaleString('pt-BR'),
        ativo,
        acao,
        vies,
        invalidacao: invalidacao || 'Não definido',
        justificativa,
        status: 'PENDENTE_REVISAO'
      });

      salvarDiarioDecisoes(list);
      document.getElementById('dec-ativo').value = '';
      document.getElementById('dec-invalidacao').value = '';
      document.getElementById('dec-justificativa').value = '';
    }

    function registrarDecisaoAutomatica(ativo, acao, justificativa, vies) {
      const list = carregarDiarioDecisoes();
      list.unshift({
        id: 'DEC_' + Date.now(),
        timestamp: new Date().toLocaleString('pt-BR'),
        ativo,
        acao,
        vies,
        invalidacao: 'Monitoramento contínuo de múltiplos e risco 1,00%/6,00%',
        justificativa,
        status: 'VALIDADA_EXECUTADA'
      });
      salvarDiarioDecisoes(list);
    }

    function atualizarStatusDecisao(id, novoStatus) {
      const list = carregarDiarioDecisoes().map(d => d.id === id ? { ...d, status: novoStatus, reviewedAt: new Date().toLocaleString('pt-BR') } : d);
      salvarDiarioDecisoes(list);
    }

    function excluirDecisao(id) {
      if (!confirm('Remover este registro do Diário de Decisões?')) return;
      const list = carregarDiarioDecisoes().filter(d => d.id !== id);
      salvarDiarioDecisoes(list);
    }

    function exportarDiarioDecisoes() {
      const list = carregarDiarioDecisoes();
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(list, null, 2));
      const a = document.createElement('a');
      a.setAttribute('href', dataStr);
      a.setAttribute('download', `POLITES_Diario_Decisoes_${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(a);
      a.click();
      a.remove();
    }

    function escapeHtmlSafe(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function renderizarDiarioDecisoes() {
      const tbody = document.getElementById('decisions-journal-tbody');
      if (!tbody) return;
      const list = carregarDiarioDecisoes();

      const pendingCount = list.filter(d => d.status === 'PENDENTE_REVISAO').length;
      const badge = document.getElementById('badge-decisions-pending');
      if (badge) badge.innerText = `${pendingCount} em Revisão Fria`;

      tbody.innerHTML = '';
      if (list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="py-5 text-center text-gray-500 font-mono">Nenhuma resolução registrada ainda. Use o formulário acima antes de executar operações (Protocolo Mindset 1b &rarr; 1c).</td></tr>`;
        return;
      }

      list.forEach(d => {
        let statusHtml = '';
        if (d.status === 'PENDENTE_REVISAO') {
          statusHtml = '<span class="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono font-bold text-[10px]">⏳ AGUARDANDO REVISÃO FRIA</span>';
        } else if (d.status === 'VALIDADA_EXECUTADA') {
          statusHtml = '<span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono font-bold text-[10px]">✓ VALIDADA / EXECUTADA</span>';
        } else {
          statusHtml = '<span class="px-2 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/30 font-mono font-bold text-[10px]">✕ DESCARTADA NA REVISÃO</span>';
        }

        const tr = document.createElement('tr');
        tr.className = 'hover:bg-gray-800/40 transition';
        tr.innerHTML = `
          <td class="py-2.5 px-3 font-mono text-gray-400 text-[10px] whitespace-nowrap">${escapeHtmlSafe(d.timestamp)}</td>
          <td class="py-2.5 px-2">
            <div class="font-bold text-white font-mono">${escapeHtmlSafe(d.ativo)}</div>
            <span class="text-[9.5px] px-1.5 py-0.2 rounded bg-blue-500/15 text-blue-300 font-mono font-bold">${escapeHtmlSafe(d.acao)}</span>
          </td>
          <td class="py-2.5 px-2 text-gray-300 max-w-md">
            <div>${escapeHtmlSafe(d.justificativa)}</div>
            <div class="text-[10px] text-amber-300/80 font-mono mt-0.5">Stop Tese: ${escapeHtmlSafe(d.invalidacao)}</div>
          </td>
          <td class="py-2.5 px-2 text-purple-300 font-mono text-[10px]">${escapeHtmlSafe(d.vies)}</td>
          <td class="py-2.5 px-2">${statusHtml}</td>
          <td class="py-2.5 px-3 text-right whitespace-nowrap space-x-1">
            ${d.status === 'PENDENTE_REVISAO' ? `
              <button onclick="atualizarStatusDecisao('${d.id}', 'VALIDADA_EXECUTADA')" title="Confirmar que a tese segue válida após revisão fria" class="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px]">✓ Validar</button>
              <button onclick="atualizarStatusDecisao('${d.id}', 'DESCARTADA')" title="Descartar resolução após revisão fria" class="px-2 py-0.5 rounded bg-red-600/80 hover:bg-red-500 text-white font-bold text-[10px]">✕ Descartar</button>
            ` : ''}
            <button onclick="excluirDecisao('${d.id}')" title="Excluir registro" class="px-1.5 py-0.5 rounded text-gray-400 hover:text-crimson text-xs font-bold">&times;</button>
          </td>
        `;
        tbody.appendChild(tr);
      });
    }

    // --- 20 VIESES COMPORTAMENTAIS (SEÇÃO 2) ---
    function carregarViesesAuditados() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY_BIASES);
        return raw ? JSON.parse(raw) : {};
      } catch (e) {
        return {};
      }
    }

    function toggleVies(id) {
      const map = carregarViesesAuditados();
      map[id] = !map[id];
      try { localStorage.setItem(STORAGE_KEY_BIASES, JSON.stringify(map)); } catch (e) {}
      renderizarChecklistVieses();
    }

    function resetarChecklistVieses() {
      try { localStorage.setItem(STORAGE_KEY_BIASES, JSON.stringify({})); } catch (e) {}
      renderizarChecklistVieses();
    }

    function renderizarChecklistVieses() {
      const container = document.getElementById('biases-grid-container');
      if (!container) return;
      const checkedMap = carregarViesesAuditados();
      container.innerHTML = '';

      let total = 0;
      let done = 0;

      Object.values(VIESES_CATALOGO).forEach(grupo => {
        const col = document.createElement('div');
        col.className = `p-3.5 rounded-xl bg-gray-900/70 border ${grupo.cor.split(' ')[0]} space-y-2`;
        let itemsHtml = '';
        grupo.itens.forEach(item => {
          total++;
          const isChecked = !!checkedMap[item.id];
          if (isChecked) done++;
          itemsHtml += `
            <label title="${item.desc}" class="flex items-center space-x-2 px-2 py-1.5 rounded-lg border cursor-pointer transition ${isChecked ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-gray-950/60 border-gray-800 hover:bg-gray-800/50'}">
              <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="toggleVies('${item.id}')" class="rounded bg-gray-800 border-gray-700 text-emerald-500 focus:ring-0">
              <span class="font-semibold text-[11px] ${isChecked ? 'text-emerald-300 line-through' : 'text-gray-200'}">${item.nome}</span>
            </label>
          `;
        });
        col.innerHTML = `<div class="font-bold uppercase tracking-wider text-[11px] ${grupo.cor.split(' ')[1]} pb-1 border-b border-gray-800">${grupo.titulo}</div><div class="grid grid-cols-1 gap-1">${itemsHtml}</div>`;
        container.appendChild(col);
      });

      const pct = total > 0 ? ((done / total) * 100).toFixed(2) : '0.00';
      const badge = document.getElementById('badge-biases-score');
      if (badge) {
        badge.innerText = `Blindagem Cognitiva: ${pct}% (${done}/${total})`;
      }
    }

    // --- RAIO-X DOS 7 PILARES FUNDAMENTALISTAS (SEÇÃO 6) ---
    function popularSeletor7Pilares() {
      const sel = document.getElementById('select-7pilares-ticker');
      if (!sel || sel.options.length > 0) return;

      const added = new Set();
      const grpCockpit = document.createElement('optgroup');
      grpCockpit.label = 'Base Cockpit Principal (B3)';
      Object.keys(ASSETS_DB).sort().forEach(t => {
        const a = ASSETS_DB[t];
        const opt = document.createElement('option');
        opt.value = t;
        opt.text = `${t} — ${a.name} (${a.sector})`;
        if (t === 'VALE3') opt.selected = true;
        grpCockpit.appendChild(opt);
        added.add(t);
      });
      sel.appendChild(grpCockpit);

      if (typeof FUNDAMENTUS_DATABASE !== 'undefined' && Array.isArray(FUNDAMENTUS_DATABASE)) {
        const grpFund = document.createElement('optgroup');
        grpFund.label = 'Base Greenblatt / Fundamentus (Top B3)';
        FUNDAMENTUS_DATABASE.slice(0, 80).forEach(s => {
          if (added.has(s.ticker)) return;
          const opt = document.createElement('option');
          opt.value = s.ticker;
          opt.text = `${s.ticker} — ${s.name || s.ticker} (${s.sector || 'B3'})`;
          grpFund.appendChild(opt);
          added.add(s.ticker);
        });
        sel.appendChild(grpFund);
      }
    }

    function renderizarRaioX7Pilares() {
      popularSeletor7Pilares();
      const sel = document.getElementById('select-7pilares-ticker');
      const container = document.getElementById('grid-7pilares-container');
      if (!sel || !container) return;

      const ticker = sel.value || 'VALE3';
      let a = ASSETS_DB[ticker];
      if (!a && typeof FUNDAMENTUS_DATABASE !== 'undefined') {
        const fs = FUNDAMENTUS_DATABASE.find(x => x.ticker === ticker);
        if (fs) {
          a = {
            ticker: fs.ticker, name: fs.name || fs.ticker, price: Number(fs.price) || 0,
            sector: fs.sector || 'B3', pl: Number(fs.pl) || 0, pvp: Number(fs.pvp) || 0,
            psr: Number(fs.psr) || 0, dy: Number(fs.dy) || 0, pativo: Number(fs.pativo) || 0,
            pcapgiro: Number(fs.pcapgiro) || 0, pebit: Number(fs.pebit) || 0,
            pativcircliq: Number(fs.pativcircliq) || 0, evebit: Number(fs.evebit) || 0,
            evebitda: Number(fs.evebitda) || 0, mrgebit: Number(fs.mrgebit) || 0,
            mrgliq: Number(fs.mrgliq) || 0, liqcorr: Number(fs.liqcorr) || 0,
            roic: Number(fs.roic) || 0, roe: Number(fs.roe) || 0,
            divbrutpl: Number(fs.divbrutpl !== undefined ? fs.divbrutpl : fs.divliqpatr) || 0,
            cresc5a: Number(fs.cresc5a) || 0, isUSD: false, isEstatal: false,
            desc: 'Ativo da base quantitativa Fundamentus (Scanner Greenblatt B3).'
          };
        }
      }
      if (!a) return;

      const bazinPrice = a.dy > 0 ? ((a.price * (a.dy / 100)) / 0.06) : 0;
      const earningsYield = a.pl > 0 ? (100 / a.pl) : 0;
      const bazinMargin = bazinPrice > 0 ? (((bazinPrice / a.price) - 1) * 100) : 0;

      const pilares = [
        {
          num: '1', titulo: 'Análise Setorial & Negócio', cor: 'border-blue-500/30 text-blue-300',
          metrica: a.sector,
          detalhe: `${a.desc} • Moeda Forte: ${a.isUSD ? 'Sim (USD)' : 'Local (BRL)'} • Estatal: ${a.isEstatal ? 'Sim' : 'Privada'}`
        },
        {
          num: '2', titulo: 'Natureza Patrimonial', cor: 'border-cyan-500/30 text-cyan-300',
          metrica: `P/VP: ${a.pvp.toFixed(2)}x | P/Ativo: ${(a.pativo || 0).toFixed(2)}x`,
          detalhe: a.pvp > 0 && a.pvp <= 1.5 ? 'Negociando próximo ou abaixo do valor patrimonial (margem patrimonial).' : 'Negociando com prêmio sobre patrimônio (avaliar qualidade do ROIC/Moat).'
        },
        {
          num: '3', titulo: 'Resultados & Rentabilidades', cor: 'border-emerald-500/30 text-emerald-300',
          metrica: `ROIC: ${a.roic.toFixed(2)}% | ROE: ${a.roe.toFixed(2)}%`,
          detalhe: `Mrg. EBIT: ${a.mrgebit.toFixed(2)}% • Mrg. Líq: ${a.mrgliq.toFixed(2)}% • Cresc. 5a: ${a.cresc5a.toFixed(2)}% a.a.`
        },
        {
          num: '4', titulo: 'Capital de Giro', cor: 'border-amber-500/30 text-amber-300',
          metrica: `Liq. Corrente: ${a.liqcorr.toFixed(2)}x`,
          detalhe: `P/Cap.Giro: ${(a.pcapgiro || 0).toFixed(2)}x • P/Ativ.Circ.Líq: ${(a.pativcircliq || 0).toFixed(2)}x • ${a.liqcorr >= 1.5 ? 'Folga robusta de curto prazo.' : 'Monitorar giro de caixa.'}`
        },
        {
          num: '5', titulo: 'Estrutura de Capital & Dívida', cor: 'border-rose-500/30 text-rose-300',
          metrica: `Dív.Bruta/PL: ${(a.divbrutpl || 0).toFixed(2)}x`,
          detalhe: (a.divbrutpl || 0) <= 0.6 ? 'Alavancagem conservadora / perfil caixa líquido.' : 'Alavancagem moderada/elevada (verificar previsibilidade do EBITDA).'
        },
        {
          num: '6', titulo: 'Múltiplos de Mercado', cor: 'border-purple-500/30 text-purple-300',
          metrica: `P/L: ${a.pl.toFixed(2)}x | EV/EBIT: ${a.evebit.toFixed(2)}x`,
          detalhe: `EV/EBITDA: ${(a.evebitda || 0).toFixed(2)}x • PSR: ${(a.psr || 0).toFixed(2)}x • P/EBIT: ${(a.pebit || 0).toFixed(2)}x`
        },
        {
          num: '7', titulo: 'Valuation (Dividendos & Fluxo de Caixa)', cor: 'border-emerald-400/40 text-emerald-400',
          metrica: `DY: ${a.dy.toFixed(2)}% a.a. | EY (DFC Proxy): ${earningsYield.toFixed(2)}%`,
          detalhe: bazinPrice > 0
            ? `Preço-Teto Bazin (6,00%): R$ ${bazinPrice.toFixed(2)} (${bazinMargin >= 0 ? '+' : ''}${bazinMargin.toFixed(2)}% vs R$ ${a.price.toFixed(2)}).`
            : `Ativo de acumulação/crescimento (DY 0,00% — avaliar via Fluxo de Caixa Descontado e ROIC).`
        }
      ];

      container.innerHTML = '';
      pilares.forEach((p, idx) => {
        const card = document.createElement('div');
        card.className = `p-3 rounded-lg bg-gray-900/80 border ${p.cor.split(' ')[0]} space-y-1 ${idx === 6 ? 'sm:col-span-2 lg:col-span-3 bg-emerald-500/5' : ''}`;
        card.innerHTML = `
          <div class="text-[10px] font-bold uppercase tracking-wider ${p.cor.split(' ')[1]}">Pilar ${p.num} • ${p.titulo}</div>
          <div class="font-mono font-black text-white text-xs">${p.metrica}</div>
          <p class="text-[11px] text-gray-400 leading-snug">${p.detalhe}</p>
        `;
        container.appendChild(card);
      });
    }

    // --- PAINEL INICIAL: COMPOSIÇÃO ATUAL & BALANCEAMENTO DINÂMICO ENTRE ABAS ---
    const STORAGE_KEY_MACRO_ALLOC = 'POLITES_MACRO_ALLOC_V5_FONTE_UNICA_ACOES';
    const STORAGE_KEY_MACRO_ALLOC_ANTERIOR = 'POLITES_MACRO_ALLOC_V4_ENQUADRAMENTO';
    const STORAGE_KEY_MACRO_ALLOC_V3 = 'POLITES_MACRO_ALLOC_V3_SEM_PREVIDENCIA';
    let chartMacroAlloc = null;
    let chartMacroCompare = null;
    window.__isPropagatingMacro = false;

    // Perímetro (decisão de ): a previdência complementar separada fica fora do cômputo gerenciável, em linha separada de acompanhamento
    // e com aporte mantido. As metas abaixo são a alocação-alvo renormalizada sem ela.
    const MACRO_ALLOC_BUCKETS = [
      { id: 'disp_poup_di', nome: 'Liquidez DI / Tesouro Selic', curto: 'Liquidez', sub: 'Poupança em migração + caixa disponível; reserva D+0/D+1', metaPct: 18.8, faixa: '18,80%', cor: '#06B6D4', grupo: 'liquidez' },
      { id: 'fundos_rf', nome: 'Renda Fixa Pós/IPCA', curto: 'RF Pós/IPCA', sub: 'Fundos pós-fixados + resíduo de RF; novos aportes preferem título direto/LCA', metaPct: 25, faixa: '25,00%', cor: '#3B82F6', grupo: 'rf_fii' },
      { id: 'rv_multi_etf', nome: 'Internacional (ETF)', curto: 'Internacional', sub: 'ETF global / jurisdições seguras (Irlanda / UCITS)', metaPct: 22.5, faixa: '22,50%', cor: '#8B5CF6', grupo: 'risco', linkAba: 'wdo', linkLabel: 'ETFs Irlanda →' },
      { id: 'cambial_ouro', nome: 'Cambial / Ouro', curto: 'Cambial/Ouro', sub: 'Proteção cambial e reserva de valor', metaPct: 6.2, faixa: '6,20%', cor: '#F59E0B', grupo: 'risco', linkAba: 'wdo', linkLabel: 'IGLN/Dólar →' },
      { id: 'acoes', nome: 'Ações BR', curto: 'Ações BR', sub: 'Carteira direta B3 / ETF de índice amplo', metaPct: 10, faixa: '10,00%', cor: '#10B981', grupo: 'risco', linkAba: 'alocacao', linkLabel: 'Cockpit →' },
      { id: 'fii_debentures', nome: 'FIIs', curto: 'FIIs', sub: 'Fundos imobiliários feeder isentos; ajuste por diluição', metaPct: 15, faixa: '15,00%', cor: '#6366F1', grupo: 'rf_fii' },
      { id: 'alternativo_btc', nome: 'Alternativo / BTC', curto: 'BTC', sub: 'Alternativo, teto de 2,50% da carteira gerenciável', metaPct: 2.5, faixa: '2,50%', cor: '#F97316', grupo: 'risco' }
    ];

    function getDefaultSaldosExemplo() {
      // Semeia a base gerenciável a partir de data/carteira.json (sem previdência).
      const saldos = {};
      MACRO_ALLOC_BUCKETS.forEach(b => { saldos[b.id] = 0; });
      const c = window.POLITES_CARTEIRA;
      if (c && Array.isArray(c.posicoes) && !c.exemplo) {
        c.posicoes.forEach(p => {
          if (p.fora_do_computo_gerenciavel || p.categoria_polites === 'previdencia') return;
          const id = p.categoria_polites === 'disp_outras' ? 'fundos_rf' : p.categoria_polites;
          if (Object.prototype.hasOwnProperty.call(saldos, id)) saldos[id] += Number(p.valor_atual) || 0;
        });
        saldos.disp_poup_di += Number(c.caixa_disponivel) || 0;
        Object.keys(saldos).forEach(k => { saldos[k] = parseFloat(saldos[k].toFixed(2)); });
        return saldos;
      }
      return { disp_poup_di: 75200, fundos_rf: 100000, rv_multi_etf: 90000, cambial_ouro: 24800, acoes: 40000, fii_debentures: 60000, alternativo_btc: 10000 };
    }

    function criarItemCategoriaVazio() {
      return {
        id: 'IT_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        ativo: '',
        instituicao: '',
        valor: ''
      };
    }

    function getDefaultItensCategorias() {
      // Enquadramento : as linhas de cada categoria nascem
      // das posições reais de data/carteira.json — a carteira atual fica dentro
      // do campo de composição/balanceamento, sem campo separado duplicando.
      const itens = {};
      MACRO_ALLOC_BUCKETS.forEach(b => { itens[b.id] = []; });
      const c = window.POLITES_CARTEIRA;
      if (c && Array.isArray(c.posicoes) && !c.exemplo) {
        c.posicoes.forEach(pos => {
          if (pos.fora_do_computo_gerenciavel || pos.categoria_polites === 'previdencia') return;
          const id = pos.categoria_polites === 'disp_outras' ? 'fundos_rf' : pos.categoria_polites;
          if (itens[id]) itens[id].push({ id: 'REG_' + (pos.ticker || pos.nome), ativo: pos.nome || pos.ticker, instituicao: pos.corretora || '', valor: Number(pos.valor_atual) || 0, registrado: true });
        });
        if (Number(c.caixa_disponivel) > 0) {
          itens.disp_poup_di.push({ id: 'REG_CAIXA', ativo: 'Caixa disponível (aplicação automática XP + conta BMG)', instituicao: 'XP/BMG', valor: Number(c.caixa_disponivel), registrado: true });
        }
      }
      MACRO_ALLOC_BUCKETS.forEach(b => { if (!itens[b.id].length) itens[b.id] = [criarItemCategoriaVazio()]; });
      return itens;
    }

    // =====================================================================
    // FONTE ÚNICA DE VERDADE — POSIÇÃO E META DE AÇÕES 
    // Posição atual = posições de ações em data/carteira.json
    //               + aportes em ações registrados no painel (livro local)
    //               + delta de custódia sincronizado (compras/vendas novas)
    //               + ajuste manual explícito do saldo da categoria.
    // Meta = percentual-base de Ações BR (10%, ou meta personalizada) sobre
    // a carteira gerenciável. Painel Inicial, Cockpit, Greenblatt e Custódia
    // leem TODOS de politesEstadoAcoes()/calcularSnapshotPatrimonial(); nenhum
    // contador paralelo é mantido. Aporte externo aumenta total e posição;
    // aporte via caixa transfere Liquidez -> Ações. Nos dois casos atual
    // sobe, falta cai e o percentual da meta avança na mesma propagação.
    // subcarteira separada é a subcarteira separada (objetivo distinto): o alternador dentro/fora muda
    // só a posição COMPUTADA no Cockpit; posição geral e totais não mudam.
    // =====================================================================
    function politesRound2(v) { return parseFloat((Number(v) || 0).toFixed(2)); }
    function politesPrecoAtualTicker(ticker, fallback) {
      const t = String(ticker || '').toUpperCase();
      const fund = (typeof FUNDAMENTUS_DATABASE !== 'undefined' && Array.isArray(FUNDAMENTUS_DATABASE))
        ? FUNDAMENTUS_DATABASE.find(x => x.ticker === t) : null;
      if (fund && Number(fund.price) > 0) return Number(fund.price);
      if (typeof ASSETS_DB !== 'undefined' && ASSETS_DB[t] && Number(ASSETS_DB[t].price) > 0) return Number(ASSETS_DB[t].price);
      return Number(fallback) || 0;
    }
    function politesBaseAcoesCarteira() {
      const c = window.POLITES_CARTEIRA;
      let geral = 0, subcarteira = 0;
      const posicoes = [];
      if (c && Array.isArray(c.posicoes) && !c.exemplo) {
        c.posicoes.forEach(p => {
          if (p.fora_do_computo_gerenciavel || p.categoria_polites === 'previdencia') return;
          if (p.categoria_polites !== 'acoes') return;
          const v = Number(p.valor_atual) || 0;
          const filho = !!(p.carteira_separada || p.carteira_separada || p.ticker === 'subcarteira separada');
          geral += v;
          if (filho) subcarteira += v;
          posicoes.push({
            ticker: p.ticker, nome: p.nome || p.ticker,
            quantidade: Number(p.quantidade) || 0,
            precoMedio: p.preco_medio != null ? Number(p.preco_medio) : null,
            precoRef: p.quantidade ? v / Number(p.quantidade) : 0,
            valor: politesRound2(v), custodia: p.corretora || '',
            carteiraFilho: filho
          });
        });
      } else {
        geral = getDefaultSaldosExemplo().acoes || 0;
      }
      return { geral: politesRound2(geral), subcarteira: politesRound2(subcarteira), posicoes };
    }
    function politesDeltaCustodiaSincronizada() {
      // Só transações novas marcadas politesSyncAcoes entram no delta; o
      // histórico antigo já está refletido na abertura de carteira.json.
      let delta = 0, deltaSeparada = 0, deducaoCaixa = 0;
      const txs = (typeof state !== 'undefined' && Array.isArray(state.transactions)) ? state.transactions : [];
      txs.forEach(tx => {
        if (!tx || !tx.politesSyncAcoes) return;
        if (tx.simulacao || /\[SIMULA/i.test(tx.notes || '')) return;
        const ticker = String(tx.ticker || '').toUpperCase();
        const qty = parseFloat(tx.quantity != null ? tx.quantity : tx.qty) || 0;
        const price = parseFloat(tx.price) || 0;
        const fees = parseFloat(tx.costs != null ? tx.costs : tx.fees) || 0;
        const viaCaixa = tx.origemRecurso !== 'externo';
        let efeitoPosicao = 0, efeitoCaixa = 0;
        if (tx.type === 'COMPRA_ACAO' || tx.type === 'compra') {
          efeitoPosicao = qty * politesPrecoAtualTicker(ticker, price);
          efeitoCaixa = -(qty * price + fees);
        } else if (tx.type === 'VENDA_ACAO' || tx.type === 'venda') {
          efeitoPosicao = -qty * politesPrecoAtualTicker(ticker, price);
          efeitoCaixa = qty * price - fees;
        } else if (tx.type === 'VENDA_CALL_COBERTA' || tx.type === 'venda_call') {
          efeitoCaixa = qty * price - fees;
        } else if (tx.type === 'RECOMPRA_CALL' || tx.type === 'recompra_call') {
          efeitoCaixa = -(qty * price + fees);
        } else return;
        delta += efeitoPosicao;
        if (tx.carteiraSeparada) deltaSeparada += efeitoPosicao;
        if (viaCaixa) deducaoCaixa -= efeitoCaixa;
      });
      return { deltaPosicao: politesRound2(delta), deltaSeparada: politesRound2(deltaSeparada), deducaoCaixa: politesRound2(deducaoCaixa) };
    }
    function politesComponentesAcoes(data) {
      const base = politesBaseAcoesCarteira();
      const aportes = Array.isArray(data && data.aportesAcoes) ? data.aportesAcoes : [];
      const aportesTotal = aportes.reduce((a, x) => a + (parseFloat(x.valor) || 0), 0);
      const aportesSeparada = aportes.filter(x => x.destino === 'subcarteira_separada').reduce((a, x) => a + (parseFloat(x.valor) || 0), 0);
      const aportesCaixa = aportes.filter(x => x.origem === 'caixa').reduce((a, x) => a + (parseFloat(x.valor) || 0), 0);
      const custodia = politesDeltaCustodiaSincronizada();
      const ajusteManual = parseFloat(data && data.ajusteManualAcoes) || 0;
      const posicaoGeral = politesRound2(base.geral + aportesTotal + custodia.deltaPosicao + ajusteManual);
      const posicaoSeparada = politesRound2(base.subcarteira + aportesSeparada + custodia.deltaSeparada);
      let subcarteiraDentro = true;
      try { subcarteiraDentro = localStorage.getItem('POLITES_SUBCARTEIRA_NO_COCKPIT') !== 'fora'; } catch (e) {}
      return {
        baseGeral: base.geral, baseSeparada: base.subcarteira,
        aportes, aportesTotal: politesRound2(aportesTotal), aportesSeparada: politesRound2(aportesSeparada),
        custodiaDelta: custodia.deltaPosicao, custodiaSubcarteiraDelta: custodia.deltaSeparada,
        ajusteManual: politesRound2(ajusteManual),
        deducaoCaixa: politesRound2(aportesCaixa + custodia.deducaoCaixa),
        posicaoGeral, posicaoSeparada, subcarteiraDentro,
        posicaoComputada: subcarteiraDentro ? posicaoGeral : politesRound2(Math.max(0, posicaoGeral - posicaoSeparada))
      };
    }
    function politesDerivarSaldos(data) {
      const comp = politesComponentesAcoes(data);
      const base = { ...getDefaultSaldosExemplo(), ...(data.saldosBase || {}) };
      const saldos = {};
      MACRO_ALLOC_BUCKETS.forEach(b => { saldos[b.id] = politesRound2(parseFloat(base[b.id]) || 0); });
      saldos.acoes = comp.posicaoGeral;
      saldos.disp_poup_di = politesRound2((parseFloat(base.disp_poup_di) || 0) - comp.deducaoCaixa);
      return { saldos, comp };
    }
    function politesSincronizarItensDerivados(data) {
      if (!data.itens) data.itens = getDefaultItensCategorias();
      const comp = politesComponentesAcoes(data);
      const dinamicoAcoes = politesRound2(comp.aportesTotal + comp.custodiaDelta + comp.ajusteManual);
      const listaAcoes = (data.itens.acoes || []).filter(it => it.id !== 'REG_APORTES_ACOES');
      if (Math.abs(dinamicoAcoes) >= 0.01) {
        listaAcoes.push({ id: 'REG_APORTES_ACOES', ativo: 'Aportes/ajustes em ações registrados no painel', instituicao: 'Painel POLITES', valor: dinamicoAcoes, registrado: true, derivado: true });
      }
      data.itens.acoes = listaAcoes.length ? listaAcoes : [criarItemCategoriaVazio()];
      const listaLiq = (data.itens.disp_poup_di || []).filter(it => it.id !== 'REG_APORTES_VIA_CAIXA');
      if (Math.abs(comp.deducaoCaixa) >= 0.01) {
        listaLiq.push({ id: 'REG_APORTES_VIA_CAIXA', ativo: 'Aportes em ações via caixa (transferência)', instituicao: 'Painel POLITES', valor: politesRound2(-comp.deducaoCaixa), registrado: true, derivado: true });
      }
      data.itens.disp_poup_di = listaLiq.length ? listaLiq : [criarItemCategoriaVazio()];
      return data;
    }
    function politesNormalizarMacroData(data) {
      const defaults = getDefaultSaldosExemplo();
      data.aportesAcoes = Array.isArray(data.aportesAcoes) ? data.aportesAcoes : [];
      data.ajusteManualAcoes = parseFloat(data.ajusteManualAcoes) || 0;
      if (!data.saldosBase || typeof data.saldosBase !== 'object') {
        // Migração: saldos antigos viram base; a diferença da categoria Ações
        // para a posição registrada em carteira.json vira ajuste manual
        // explícito, preservando aportes/edições já efetivados no navegador.
        const antigos = { ...defaults, ...(data.saldos || {}) };
        data.saldosBase = { ...antigos };
        const compSemAjuste = politesComponentesAcoes({ ...data, ajusteManualAcoes: 0 });
        data.ajusteManualAcoes = politesRound2((parseFloat(antigos.acoes) || 0) - compSemAjuste.posicaoGeral);
        data.saldosBase.disp_poup_di = politesRound2((parseFloat(antigos.disp_poup_di) || 0) + compSemAjuste.deducaoCaixa);
      }
      const derivado = politesDerivarSaldos(data);
      data.saldos = derivado.saldos;
      if (!data.itens) data.itens = getDefaultItensCategorias();
      politesSincronizarItensDerivados(data);
      return data;
    }
    function politesEstadoAcoes(snap) {
      // Leitura única para Cockpit/Greenblatt/Custódia/Painel: posição atual,
      // meta, falta/excedente e percentual da meta sempre compensados.
      const data = (snap && snap.data) || carregarMacroAllocStorage();
      const comp = politesComponentesAcoes(data);
      const row = snap && snap.rows ? snap.rows.acoes : null;
      const metaPct = row ? row.metaMomentoPct : ((MACRO_ALLOC_BUCKETS.find(b => b.id === 'acoes') || {}).metaPct || 10);
      const baseMeta = snap ? snap.basePosAporte : MACRO_ALLOC_BUCKETS.reduce((a, b) => a + (parseFloat(data.saldos[b.id]) || 0), 0);
      const metaValor = politesRound2(baseMeta * (metaPct / 100));
      const atual = comp.posicaoComputada;
      const falta = politesRound2(Math.max(0, metaValor - atual));
      const excedente = politesRound2(Math.max(0, atual - metaValor));
      const pctMeta = metaValor > 0 ? (atual / metaValor) * 100 : 0;
      return {
        ...comp, metaPct, metaValor, atual, falta, excedente, pctMeta,
        pctMetaBarra: Math.min(100, Math.max(0, pctMeta)),
        baseGerenciavel: politesRound2(baseMeta),
        aporteSugerido: row ? row.aporteSugerido : 0
      };
    }

    function carregarMacroAllocStorage() {
      const defaultItens = getDefaultItensCategorias();
      const montar = (parsed, saldosSeed, itensSeed) => politesNormalizarMacroData({
        modo: (parsed && parsed.modo) || 'dinamico',
        novoAporte: Number(parsed && parsed.novoAporte) || 0,
        custoMensal: Number(parsed && parsed.custoMensal) || 0,
        syncCockpitMode: (parsed && parsed.syncCockpitMode) || 'meta_total',
        saldos: saldosSeed,
        saldosBase: parsed && parsed.saldosBase && typeof parsed.saldosBase === 'object' ? parsed.saldosBase : null,
        ajusteManualAcoes: parsed && parsed.ajusteManualAcoes != null ? Number(parsed.ajusteManualAcoes) || 0 : null,
        aportesAcoes: parsed && Array.isArray(parsed.aportesAcoes) ? parsed.aportesAcoes : [],
        itens: itensSeed,
        metasCustom: parsed && parsed.metasCustom && typeof parsed.metasCustom === 'object' ? parsed.metasCustom : null
      });
      try {
        let raw = localStorage.getItem(STORAGE_KEY_MACRO_ALLOC);
        let parsed = raw ? JSON.parse(raw) : null;
        if (!parsed || !parsed.saldos) {
          // Migração V4/V3 -> V5 (fonte única de ações): preserva modo, metas,
          // aporte simulado, saldos e linhas; a diferença histórica da
          // categoria Ações vira ajuste manual explícito na normalização.
          const rawAntigo = localStorage.getItem(STORAGE_KEY_MACRO_ALLOC_ANTERIOR) || localStorage.getItem(STORAGE_KEY_MACRO_ALLOC_V3);
          if (rawAntigo) {
            const antigo = JSON.parse(rawAntigo);
            const migrado = montar(antigo, { ...getDefaultSaldosExemplo(), ...(antigo.saldos || {}) }, antigo.itens || defaultItens);
            salvarMacroAllocStorage(migrado);
            return migrado;
          }
          parsed = null;
        }
        if (parsed && parsed.saldos) {
          const mergedItens = {};
          MACRO_ALLOC_BUCKETS.forEach(b => {
            mergedItens[b.id] = parsed.itens && Array.isArray(parsed.itens[b.id]) && parsed.itens[b.id].length > 0
              ? parsed.itens[b.id]
              : defaultItens[b.id];
          });
          return montar(parsed, { ...getDefaultSaldosExemplo(), ...parsed.saldos }, mergedItens);
        }
      } catch (e) {}
      return montar(null, getDefaultSaldosExemplo(), defaultItens);
    }

    function salvarMacroAllocStorage(data) {
      try {
        // Normalização da fonte única: edições manuais de saldo viram ajuste
        // explícito (Ações) ou nova base (Liquidez/demais categorias), nunca
        // um contador paralelo. Aportes registrados já chegam com saldos
        // compensados por quem registrou, então não geram ajuste espúrio.
        if (!data.saldosBase || typeof data.saldosBase !== 'object') {
          politesNormalizarMacroData(data);
        } else {
          const derivadoAntes = politesDerivarSaldos(data).saldos;
          const diffAcoes = politesRound2((parseFloat(data.saldos && data.saldos.acoes) || 0) - derivadoAntes.acoes);
          if (Math.abs(diffAcoes) >= 0.01) data.ajusteManualAcoes = politesRound2((parseFloat(data.ajusteManualAcoes) || 0) + diffAcoes);
          const diffLiq = politesRound2((parseFloat(data.saldos && data.saldos.disp_poup_di) || 0) - derivadoAntes.disp_poup_di);
          if (Math.abs(diffLiq) >= 0.01) data.saldosBase.disp_poup_di = politesRound2((parseFloat(data.saldosBase.disp_poup_di) || 0) + diffLiq);
          MACRO_ALLOC_BUCKETS.forEach(b => {
            if (b.id !== 'acoes' && b.id !== 'disp_poup_di') data.saldosBase[b.id] = politesRound2(parseFloat(data.saldos && data.saldos[b.id]) || 0);
          });
          politesNormalizarMacroData(data);
        }
        localStorage.setItem(STORAGE_KEY_MACRO_ALLOC, JSON.stringify(data));
      } catch (e) {}
    }

    function calcularMetasMomento(modo, metasCustom) {
      const weights = {};
      MACRO_ALLOC_BUCKETS.forEach(b => { weights[b.id] = b.metaPct; });

      // Se o usuário personalizou as metas desejadas, respeita exatamente os percentuais informados
      if (metasCustom && typeof metasCustom === 'object') {
        const customWeights = {};
        let customSum = 0;
        MACRO_ALLOC_BUCKETS.forEach(b => {
          const v = Math.max(0, parseFloat(metasCustom[b.id]));
          customWeights[b.id] = isNaN(v) ? b.metaPct : v;
          customSum += customWeights[b.id];
        });
        const offPct = (customWeights.rv_multi_etf || 0) + (customWeights.cambial_ouro || 0);
        return {
          weights: customWeights,
          totalMetaPct: parseFloat(customSum.toFixed(1)),
          isCustom: true,
          isCenarioCritico: offPct >= 49.5 && typeof politesCenarioCriticoAtivo === 'function' && politesCenarioCriticoAtivo(politesLerDriversDaTela()),
          metaOffshorePct: parseFloat(offPct.toFixed(1)),
          resumo: `Metas Personalizadas ativas na carteira gerenciável (soma ${customSum.toFixed(2)}%): Exterior ${offPct.toFixed(2)}%. Previdência separada fora do cômputo, em linha separada.`
        };
      }

      if (modo === 'fixo') {
        return {
          weights,
          totalMetaPct: 100,
          isCustom: false,
          isCenarioCritico: false,
          metaOffshorePct: (weights.rv_multi_etf || 0) + (weights.cambial_ouro || 0),
          resumo: 'Alvo renormalizado sem previdência: Liquidez 18,80% • RF Pós/IPCA 25,00% • FIIs 15,00% • Ações BR 10,00% • Internacional 22,50% • Cambial/Ouro 6,20% • BTC 2,50%. Previdência separada fora do cômputo.'
        };
      }

      const regime = document.getElementById('painel-macro-regime')?.value || document.getElementById('macro-regime')?.value || 'socialista';
      const juros = document.getElementById('painel-macro-juros')?.value || document.getElementById('macro-juros')?.value || 'alta';
      const jurosEua = document.getElementById('painel-macro-juros-eua')?.value || document.getElementById('macro-juros-eua')?.value || 'alta';
      const fluxo = document.getElementById('painel-macro-fluxo')?.value || document.getElementById('macro-fluxo')?.value || 'saida';
      const commodities = document.getElementById('painel-macro-commodities')?.value || document.getElementById('macro-commodities')?.value || 'alta';

      // CENÁRIO CRÍTICO ESTRUTURAL — definição única coletor=painel
      // (politesCenarioCriticoAtivo): regime + juros BR + fluxo + commodities
      // adversos E fluxo 60p <= -R$ 10 bi. 50% EXTERIOR da gerenciável.
      const driversAtuais = { regime, jurosBr: juros, jurosEua, fluxo, commodities };
      const isCenarioCritico = typeof politesCenarioCriticoAtivo === 'function'
        ? politesCenarioCriticoAtivo(driversAtuais)
        : (regime === 'socialista' && juros === 'alta' && fluxo === 'saida' && commodities === 'alta');
      if (isCenarioCritico) {
        const criticalWeights = {
          disp_poup_di: 10,
          fundos_rf: 20,
          rv_multi_etf: 38,     // ETFs offshore
          cambial_ouro: 12,     // Total exterior = 50,00% da carteira gerenciável
          acoes: 7.5,
          fii_debentures: 10,
          alternativo_btc: 2.5
        };
        return {
          weights: criticalWeights,
          totalMetaPct: 100,
          isCustom: false,
          isCenarioCritico: true,
          metaOffshorePct: 50,
          resumo: '🛡️ CENÁRIO CRÍTICO ESTRUTURAL ATIVO (tendência de fundo persistente): 50,00% Exterior da carteira gerenciável (38,00% ETFs + 12,00% Cambial/Ouro). Previdência separada segue fora do cômputo, com aporte mantido.'
        };
      }

      const notas = [];

      // 1. Juros (Selic / DI)
      if (juros === 'alta') {
        weights.disp_poup_di += 3;
        weights.fundos_rf += 3;
        weights.fii_debentures -= 2;
        weights.acoes -= 2;
        weights.rv_multi_etf -= 2;
        notas.push('Selic/DI Alta (+3,00% Liquidez, +3,00% RF; -2,00% Ações, -2,00% FIIs, -2,00% Internacional)');
      } else {
        weights.disp_poup_di -= 4;
        weights.fundos_rf -= 2;
        weights.acoes += 3;
        weights.fii_debentures += 2;
        weights.rv_multi_etf += 1;
        notas.push('Corte Selic (-4,00% Liquidez, -2,00% RF; +3,00% Ações, +2,00% FIIs, +1,00% Internacional)');
      }

      // 1b. Juros EUA (US 10Y) — driver separado, tilt próprio soma zero
      if (jurosEua === 'alta') {
        weights.cambial_ouro += 1;
        weights.disp_poup_di += 1;
        weights.rv_multi_etf -= 1;
        weights.acoes -= 1;
        notas.push('US 10Y Alto (+1,00% Cambial/Ouro, +1,00% Liquidez; -1,00% Internacional, -1,00% Ações)');
      } else {
        weights.cambial_ouro -= 1;
        weights.disp_poup_di -= 1;
        weights.rv_multi_etf += 1;
        weights.acoes += 1;
        notas.push('US 10Y Baixo (-1,00% Cambial/Ouro, -1,00% Liquidez; +1,00% Internacional, +1,00% Ações)');
      }

      // 2. Regime Político-Fiscal
      if (regime === 'socialista') {
        weights.rv_multi_etf += 6;
        weights.acoes -= 2;
        weights.fii_debentures -= 2;
        weights.fundos_rf -= 2;
        notas.push('Risco Fiscal (+6,00% Internacional; -2,00% Ações/FIIs/RF)');
      } else {
        weights.acoes += 3;
        weights.fii_debentures += 2;
        weights.disp_poup_di -= 3;
        weights.cambial_ouro -= 2;
        notas.push('Pró-Mercado (+3,00% Ações, +2,00% FIIs; -3,00% DI, -2,00% Cambial)');
      }

      // 3. Fluxo Estrangeiro B3
      if (fluxo === 'saida') {
        weights.rv_multi_etf += 2;
        weights.disp_poup_di += 1;
        weights.acoes -= 3;
        notas.push('Saída Gringa (+2,00% ETFs Offshore, +1,00% DI; -3,00% Ações)');
      } else {
        weights.acoes += 3;
        weights.disp_poup_di -= 2;
        weights.cambial_ouro -= 1;
        notas.push('Entrada Gringa (+3,00% Ações; -2,00% DI, -1,00% Cambial)');
      }

      // 4. Commodities Globais
      if (commodities === 'alta') {
        weights.acoes += 1;
        weights.cambial_ouro += 1;
        weights.disp_poup_di -= 2;
        notas.push('Commodities Alta (+1,00% Ações/Cambial; -2,00% Liquidez)');
      } else {
        weights.disp_poup_di += 1;
        weights.fundos_rf += 1;
        weights.acoes -= 1;
        weights.cambial_ouro -= 1;
        notas.push('Commodities Baixa (+1,00% DI/RF; -1,00% Ações/Cambial)');
      }

      // Todos os tilts somam zero sobre a base de 100%: sem clamp nem
      // renormalização, para as notas descreverem exatamente os pesos
      // finais (auditoria 26/12/2026). Arredonda a 1 casa.
      Object.keys(weights).forEach(k => {
        weights[k] = parseFloat(Math.max(0, weights[k]).toFixed(1));
      });

      return {
        weights,
        totalMetaPct: 100,
        isCustom: false,
        isCenarioCritico: false,
        metaOffshorePct: parseFloat(((weights.rv_multi_etf || 0) + (weights.cambial_ouro || 0)).toFixed(1)),
        resumo: `Ajuste por tendência de fundo (3-6 meses): ${notas.join(' • ')}. ${typeof politesCenarioCriticoMotivo === 'function' ? politesCenarioCriticoMotivo(driversAtuais) : ''}`
      };
    }
