function calcularSnapshotPatrimonial() {
      const data = carregarMacroAllocStorage();
      const metaCalc = calcularMetasMomento(data.modo, data.metasCustom);
      // Sem renormalização posterior (auditoria 26/12/2026): os pesos do
      // tilt/crítico são os pesos finais em todas as abas — notas batem,
      // cenário crítico entrega 50,0% exterior e a meta de Ações segue o
      // cenário (7,5% no crítico), lida via politesEstadoAcoes da mesma fonte.
      const totalAtual = MACRO_ALLOC_BUCKETS.reduce((acc, b) => acc + (parseFloat(data.saldos[b.id]) || 0), 0);
      const novoAporte = Math.max(0, parseFloat(data.novoAporte) || 0);
      const basePosAporte = totalAtual + novoAporte;

      const rows = {};
      MACRO_ALLOC_BUCKETS.forEach(b => {
        const curVal = parseFloat(data.saldos[b.id]) || 0;
        const curPct = totalAtual > 0 ? (curVal / totalAtual) * 100 : 0;
        const metaMomentoPct = metaCalc.weights[b.id];
        const targetVal = basePosAporte * (metaMomentoPct / 100);
        const diffPct = curPct - metaMomentoPct;
        const deltaRebal = targetVal - curVal; // >0 aportar, <0 reduzir
        rows[b.id] = {
          bucket: b,
          curVal,
          curPct,
          metaBasePct: b.metaPct,
          metaMomentoPct,
          tiltDelta: metaMomentoPct - b.metaPct,
          targetVal,
          diffPct,
          deltaRebal,
          deficit: Math.max(0, targetVal - curVal),
          aporteSugerido: 0,
          posAporteVal: curVal,
          posAportePct: curPct,
          // % da posicao em relacao a meta em R$ (100% = na meta)
          pctDaMeta: targetVal > 0 ? (curVal / targetVal) * 100 : 0,
          // Sem aporte novo, o pos e pos-migracao: aplicando a migracao
          // indicada a categoria pousa exatamente na meta desejada.
          posFinalPct: totalAtual > 0 ? metaMomentoPct : 0
        };
      });

      // Distribuição ótima do Aporte Disponível (apenas compra em categorias abaixo da meta, sem vendas)
      if (novoAporte > 0) {
        const sumDeficits = MACRO_ALLOC_BUCKETS.reduce((acc, b) => acc + rows[b.id].deficit, 0);
        MACRO_ALLOC_BUCKETS.forEach(b => {
          const r = rows[b.id];
          r.aporteSugerido = sumDeficits > 0
            ? novoAporte * (r.deficit / sumDeficits)
            : novoAporte * (r.metaMomentoPct / 100);
          r.posAporteVal = r.curVal + r.aporteSugerido;
          r.posAportePct = basePosAporte > 0 ? (r.posAporteVal / basePosAporte) * 100 : 0;
          r.posFinalPct = r.posAportePct;
        });
      }

      return {
        data,
        totalAtual,
        novoAporte,
        basePosAporte,
        rows,
        resumoTilt: metaCalc.resumo,
        totalMetaPct: metaCalc.totalMetaPct || 100,
        isCustomMeta: !!metaCalc.isCustom,
        isCenarioCritico: !!metaCalc.isCenarioCritico,
        metaOffshorePct: metaCalc.metaOffshorePct || 15
      };
    }

    function alterarMetaCategoriaMacro(bucketId, val) {
      const data = carregarMacroAllocStorage();
      const currentSnap = calcularMetasMomento(data.modo, data.metasCustom);
      if (!data.metasCustom) {
        data.metasCustom = { ...currentSnap.weights };
      }
      data.metasCustom[bucketId] = Math.min(100, Math.max(0, parseFloat(val) || 0));
      salvarMacroAllocStorage(data);
      propagarBalanceamentoParaTodasAbas(true);
    }

    function politesStatusPainel(msg) {
      const el = document.getElementById('painel-botoes-status');
      if (el) el.innerText = msg;
    }
    function resetarMetasCustomMacro() {
      const data = carregarMacroAllocStorage();
      data.metasCustom = null;
      salvarMacroAllocStorage(data);
      renderizarPainelInicial();
      propagarBalanceamentoParaTodasAbas(true);
      politesStatusPainel('Metas padrão restauradas (base + tilt do cenário; edite a meta desejada para personalizar).');
    }

    function alterarCustoMensalPainel(val) {
      const data = carregarMacroAllocStorage();
      data.custoMensal = Math.max(0, parseFloat(val) || 0);
      salvarMacroAllocStorage(data);
      propagarBalanceamentoParaTodasAbas(false);
    }

    function calcularAlvoProgressivoLiquidezDI(patrimonioBase, custoMensal) {
      // Regra de Ajuste Fino Progressivo (Poupança/DI — banda 10% a 25%):
      // Se há custo mensal informado, calibra para ~9 meses de despesas (meio de 6–12m) limitado a [10%, 25%].
      // Sem custo mensal, reduz progressivamente do teto (25%) ao piso (10%–15%) conforme o patrimônio cresce.
      if (patrimonioBase > 0 && custoMensal > 0) {
        const pctIdeal = ((custoMensal * 9) / patrimonioBase) * 100;
        return Math.round(Math.min(25, Math.max(10, pctIdeal)));
      }
      if (patrimonioBase >= 1000000) return 10;
      if (patrimonioBase >= 600000) return 15;
      if (patrimonioBase >= 300000) return 20;
      return 25;
    }

    function aplicarAlocacaoOtimizadaCritica() {
      const snap = calcularSnapshotPatrimonial();
      const data = snap.data;
      const baseMeta = calcularMetasMomento(data.modo, null);
      // Aplica o alvo renormalizado sem previdência; no cenário crítico estrutural,
      // eleva o exterior para 50% da carteira gerenciável.
      data.metasCustom = baseMeta.isCenarioCritico
        ? { disp_poup_di: 10, fundos_rf: 20, rv_multi_etf: 38, cambial_ouro: 12, acoes: 7.5, fii_debentures: 10, alternativo_btc: 2.5 }
        : { disp_poup_di: 18.8, fundos_rf: 25, rv_multi_etf: 22.5, cambial_ouro: 6.2, acoes: 10, fii_debentures: 15, alternativo_btc: 2.5 };
      salvarMacroAllocStorage(data);
      renderizarPainelInicial();
      propagarBalanceamentoParaTodasAbas(true);
    }

    function renderizarAuditoriaCriticaAlocacao(snap) {
      const grid = document.getElementById('painel-critica-grid');
      if (!grid || !snap) return;
      const fmtBRL = v => `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      const data = snap.data || {};
      const custoMensal = Number(data.custoMensal) || 0;
      const inpCusto = document.getElementById('input-painel-custo-mensal');
      if (inpCusto && document.activeElement !== inpCusto) inpCusto.value = custoMensal ? custoMensal.toFixed(2) : '';

      const liqVal = snap.rows.disp_poup_di.curVal;
      const liqPct = snap.rows.disp_poup_di.curPct;
      const rfVal = snap.rows.fundos_rf.curVal;
      const rfMeta = snap.rows.fundos_rf.metaMomentoPct;
      const ouroPct = snap.rows.cambial_ouro.curPct;
      const ouroMeta = snap.rows.cambial_ouro.metaMomentoPct;
      const rendaLocalPct = snap.rows.acoes.curPct + snap.rows.fii_debentures.curPct;
      const rendaLocalMeta = snap.rows.acoes.metaMomentoPct + snap.rows.fii_debentures.metaMomentoPct;

      // Verifica se há "Poupança" cadastrada nas sub-linhas
      let usaPoupanca = false;
      if (data.itens && Array.isArray(data.itens.disp_poup_di)) {
        usaPoupanca = data.itens.disp_poup_di.some(it => /poupan[cç]a/i.test(String(it.ativo || '')));
      }

      const checks = [];

      // 1. Liquidez & Cash Drag (Ajuste Fino Progressivo: D+0/D+1 vs 1–3 anos LCI/LCA)
      const diAlvoProg = calcularAlvoProgressivoLiquidezDI(snap.basePosAporte, custoMensal);
      const diMetaAtual = snap.rows.disp_poup_di.metaMomentoPct;
      if (custoMensal > 0) {
        const meses = liqVal / custoMensal;
        const ok = meses >= 6 && meses <= 12 && !usaPoupanca && diMetaAtual <= diAlvoProg + 2;
        const status = usaPoupanca ? 'SUBSTITUIR POUPANÇA' : (meses > 12 ? `CASH DRAG (${meses.toFixed(1)}m)` : (meses < 6 ? `ABAIXO 6m (${meses.toFixed(1)}m)` : `OK (${meses.toFixed(1)}m)`));
        checks.push({
          titulo: 'Liquidez & Ajuste Fino',
          ok,
          badge: status,
          texto: `Reserva ${fmtBRL(liqVal)} (meta 6–12m: ${fmtBRL(custoMensal * 6)}–${fmtBRL(custoMensal * 12)}). Alvo de liquidez da base gerenciável: 18,80%.`
        });
      } else {
        const ok = liqPct <= 22 && !usaPoupanca;
        checks.push({
          titulo: 'Liquidez & Ajuste Fino',
          ok,
          badge: usaPoupanca ? 'MIGRAR POUPANÇA → DI' : (liqPct > 22 ? 'LIQUIDEZ ACIMA DO ALVO' : 'OK (alvo 18,80%)'),
          texto: 'Liquidez alvo de 18,80% da carteira gerenciável; poupança migra para DI/Tesouro Selic após o aniversário e o caixa financia os buracos.'
        });
      }

      // 2. Come-Cotas em Fundos RF
      const okRf = rfVal <= 0 && rfMeta <= 0;
      checks.push({
        titulo: 'Fundos RF (Come-Cotas)',
        ok: okRf,
        badge: okRf ? 'SEM COME-COTAS ✓' : `ATENÇÃO (${rfMeta.toFixed(2)}% meta)`,
        texto: okRf
          ? 'Eficiência tributária otimizada: zero alocação em fundos sujeitos a come-cotas semestral.'
          : 'Fundos RF sofrem come-cotas (15,00%–20,00%) + taxa adm. Prefira Tesouro IPCA+ ou LCI/LCA isentas.'
      });

      // 3. Ouro / Cambial sem Fluxo de Caixa
      const okOuro = ouroMeta <= 10 && ouroPct <= 12;
      checks.push({
        titulo: 'Ouro / Cambial (Cauda)',
        ok: okOuro,
        badge: okOuro ? `EQUILIBRADO (${ouroMeta.toFixed(2)}%)` : `ELEVADO (${ouroMeta.toFixed(2)}%)`,
        texto: okOuro
          ? 'Seguro de cauda calibrado (5,00%–10,00%), deixando o excedente offshore em ETFs Irlanda produtivos.'
          : 'Acima de 10,00% em ativo sem juros/dividendos. Ideal: 5,00%–10,00% (IGLN) + reforço em ETFs Irlanda acumuladores.'
      });

      // 4. Previdência separada: linha separada, fora do cômputo gerenciável
      const carteiraPrev = window.POLITES_CARTEIRA;
      const prevVal = carteiraPrev && Array.isArray(carteiraPrev.posicoes)
        ? carteiraPrev.posicoes.filter(p => p.fora_do_computo_gerenciavel || p.categoria_polites === 'previdencia').reduce((a,p)=>a+(Number(p.valor_atual)||0),0)
        : 0;
      const familiaVal = snap.totalAtual + prevVal;
      checks.push({
        titulo: 'Previdência (linha separada)',
        ok: true,
        badge: prevVal > 0 ? `${fmtBRL(prevVal)} · ${familiaVal > 0 ? (prevVal/familiaVal*100).toFixed(2) : '0,00'}% da família` : 'FORA DO CÔMPUTO',
        texto: 'Previdência complementar separada: preservar no mesmo nível de aporte e acompanhar separada. Não entra nas metas nem nos aportes da carteira gerenciável.'
      });

      // 5. Renda Passiva Isenta Local
      const okRenda = rendaLocalMeta >= 15 || snap.isCenarioCritico;
      checks.push({
        titulo: 'Renda Isenta Local (BR)',
        ok: okRenda,
        badge: `${rendaLocalPct.toFixed(2)}% atual / ${rendaLocalMeta.toFixed(2)}% meta`,
        texto: rendaLocalMeta <= 10
          ? (snap.isCenarioCritico ? 'Reduzida taticamente (10,00%) pelo Cenário Crítico; expandir gradualmente após alívio fiscal.' : 'Peso conservador em Ações + FIIs/Debêntures; crescer gradualmente para renda passiva isenta.')
          : 'Equilíbrio saudável entre dividendos de ações, FIIs e juros de debêntures incentivadas isentas de IR.'
      });

      const okCount = checks.filter(c => c.ok).length;
      const scoreBadge = document.getElementById('painel-critica-score-badge');
      if (scoreBadge) {
        scoreBadge.innerText = `${okCount}/5 Pilares Otimizados`;
        scoreBadge.className = okCount >= 4
          ? 'text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
          : 'text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/40';
      }

      grid.innerHTML = checks.map(c => `
        <div class="p-2.5 rounded-lg border ${c.ok ? 'border-emerald-500/30 bg-emerald-950/10' : 'border-amber-500/35 bg-amber-950/10'} space-y-1">
          <div class="flex justify-between items-center gap-1">
            <span class="font-bold text-white text-[10.5px]">${c.titulo}</span>
            <span class="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded border whitespace-nowrap ${c.ok ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border-amber-500/40'}">${c.badge}</span>
          </div>
          <p class="text-[10px] text-gray-300 leading-snug">${c.texto}</p>
        </div>
      `).join('');
    }

    function setNovoAporteRapido(val) {
      const inp = document.getElementById('input-painel-novo-aporte');
      if (inp) inp.value = Number(val).toFixed(2);
      alterarNovoAportePainel(val);
    }

    function efetivarAporteNosSaldos() {
      const snap = calcularSnapshotPatrimonial();
      if (snap.novoAporte <= 0) return;
      const data = snap.data;
      // A fatia de Ações do aporte geral entra no livro único de aportes:
      // posição atual sobe e falta cai na mesma propagação, sem contador
      // paralelo. As demais categorias efetivam nos saldos-base.
      const fatiaAcoes = politesRound2(snap.rows.acoes.aporteSugerido || 0);
      if (fatiaAcoes >= 0.01) {
        data.aportesAcoes = Array.isArray(data.aportesAcoes) ? data.aportesAcoes : [];
        data.aportesAcoes.push({
          id: 'AP_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          data: new Date().toISOString().slice(0, 10),
          valor: fatiaAcoes, destino: 'geral', origem: 'externo',
          observacao: 'Fatia de Ações do aporte geral efetivado no Painel Inicial'
        });
      }
      MACRO_ALLOC_BUCKETS.forEach(b => {
        data.saldos[b.id] = parseFloat((snap.rows[b.id].posAporteVal).toFixed(2));
      });
      data.novoAporte = 0;
      salvarMacroAllocStorage(data);
      renderizarPainelInicial();
      propagarBalanceamentoParaTodasAbas(true);
      if (typeof renderizarAbaCustodia === 'function') renderizarAbaCustodia();
    }

    function registrarAporteAcoesCockpit() {
      const inpValor = document.getElementById('cockpit-aporte-valor');
      const selDestino = document.getElementById('cockpit-aporte-destino');
      const selOrigem = document.getElementById('cockpit-aporte-origem');
      const valor = politesRound2(parseFloat(inpValor && inpValor.value) || 0);
      if (valor <= 0) { if (inpValor) inpValor.focus(); return; }
      const destino = selDestino && selDestino.value === 'subcarteira_separada' ? 'subcarteira_separada' : 'geral';
      const origem = selOrigem && selOrigem.value === 'caixa' ? 'caixa' : 'externo';
      const data = carregarMacroAllocStorage();
      data.aportesAcoes = Array.isArray(data.aportesAcoes) ? data.aportesAcoes : [];
      data.aportesAcoes.push({
        id: 'AP_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        data: new Date().toISOString().slice(0, 10),
        valor, destino, origem,
        observacao: destino === 'subcarteira_separada' ? 'Aporte na carteira da subcarteira (subcarteira separada)' : 'Aporte em Ações BR registrado no Cockpit'
      });
      // Compensação imediata dos saldos materializados; a normalização ao
      // salvar deriva os mesmos valores do livro (sem ajuste espúrio).
      data.saldos.acoes = politesRound2((parseFloat(data.saldos.acoes) || 0) + valor);
      if (origem === 'caixa') data.saldos.disp_poup_di = politesRound2((parseFloat(data.saldos.disp_poup_di) || 0) - valor);
      salvarMacroAllocStorage(data);
      if (inpValor) inpValor.value = '';
      renderizarPainelInicial();
      propagarBalanceamentoParaTodasAbas(true);
      if (typeof renderizarAbaCustodia === 'function') renderizarAbaCustodia();
    }

    function removerAporteAcoes(id) {
      const data = carregarMacroAllocStorage();
      const lista = Array.isArray(data.aportesAcoes) ? data.aportesAcoes : [];
      const alvo = lista.find(x => x.id === id);
      if (!alvo) return;
      data.aportesAcoes = lista.filter(x => x.id !== id);
      data.saldos.acoes = politesRound2((parseFloat(data.saldos.acoes) || 0) - (parseFloat(alvo.valor) || 0));
      if (alvo.origem === 'caixa') data.saldos.disp_poup_di = politesRound2((parseFloat(data.saldos.disp_poup_di) || 0) + (parseFloat(alvo.valor) || 0));
      salvarMacroAllocStorage(data);
      renderizarPainelInicial();
      propagarBalanceamentoParaTodasAbas(true);
      if (typeof renderizarAbaCustodia === 'function') renderizarAbaCustodia();
    }

    function definirModoBalanceamento(modo) {
      const data = carregarMacroAllocStorage();
      data.modo = modo;
      salvarMacroAllocStorage(data);
      atualizarBotoesModoBalanceamento(modo);
      propagarBalanceamentoParaTodasAbas(true);
    }

    function atualizarBotoesModoBalanceamento(modo) {
      const bFix = document.getElementById('btn-mode-fixed');
      const bDyn = document.getElementById('btn-mode-dynamic');
      if (!bFix || !bDyn) return;
      if (modo === 'fixo') {
        bFix.className = 'px-2.5 py-1 rounded bg-amber-500 text-black font-bold transition';
        bDyn.className = 'px-2.5 py-1 rounded text-gray-400 hover:text-white transition';
      } else {
        bFix.className = 'px-2.5 py-1 rounded text-gray-400 hover:text-white transition';
        bDyn.className = 'px-2.5 py-1 rounded bg-amber-500 text-black font-bold transition';
      }
    }

    function alterarNovoAportePainel(val) {
      const data = carregarMacroAllocStorage();
      data.novoAporte = Math.max(0, parseFloat(val) || 0);
      salvarMacroAllocStorage(data);
      propagarBalanceamentoParaTodasAbas(true);
    }

    function alterarModoSyncCockpit(val) {
      const data = carregarMacroAllocStorage();
      data.syncCockpitMode = val || 'meta_total';
      salvarMacroAllocStorage(data);
      propagarBalanceamentoParaTodasAbas(true);
    }

    function alterarSaldoClasseMacro(bucketId, val) {
      const data = carregarMacroAllocStorage();
      data.saldos[bucketId] = Math.max(0, parseFloat(val) || 0);
      salvarMacroAllocStorage(data);
      propagarBalanceamentoParaTodasAbas(true);
    }

    function sincronizarDriversDoPainel() {
      const r = document.getElementById('painel-macro-regime')?.value;
      const j = document.getElementById('painel-macro-juros')?.value;
      const je = document.getElementById('painel-macro-juros-eua')?.value;
      const f = document.getElementById('painel-macro-fluxo')?.value;
      const c = document.getElementById('painel-macro-commodities')?.value;

      if (r && document.getElementById('macro-regime')) document.getElementById('macro-regime').value = r;
      if (j && document.getElementById('macro-juros')) document.getElementById('macro-juros').value = j;
      if (je && document.getElementById('macro-juros-eua')) document.getElementById('macro-juros-eua').value = je;
      if (f && document.getElementById('macro-fluxo')) document.getElementById('macro-fluxo').value = f;
      if (c && document.getElementById('macro-commodities')) document.getElementById('macro-commodities').value = c;

      propagarBalanceamentoParaTodasAbas(true);
      if (!window.__isPropagatingMacro) {
        window.__isPropagatingMacro = true;
        try {
          executarOtimizacaoGeral();
        } finally {
          window.__isPropagatingMacro = false;
        }
      }
    }

    function puxarAcoesDaCustodiaParaMacro() {
      // Fonte única: a posição de Ações já deriva de carteira.json + aportes
      // do painel + delta de custódia sincronizado. Não há saldo paralelo
      // para "puxar"; este botão só força a releitura/propagação.
      recalcularCustodia();
      renderizarPainelInicial();
      propagarBalanceamentoParaTodasAbas(true);
      renderizarAbaCustodia();
      politesStatusPainel('Ações sincronizadas da custódia (fonte única).');
      const est = politesEstadoAcoes(calcularSnapshotPatrimonial());
      alert(`Posição de Ações sincronizada da fonte única: atual computado R$ ${est.atual.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})} de meta R$ ${est.metaValor.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})} (${est.pctMeta.toFixed(2)}% da meta; falta R$ ${est.falta.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}).`);
    }

    function carregarCarteiraExemploDesbalanceada() {
      const data = carregarMacroAllocStorage();
      const defaults = getDefaultSaldosExemplo();
      data.aportesAcoes = [];
      const comp = politesComponentesAcoes({ ...data, aportesAcoes: [], ajusteManualAcoes: 0 });
      data.ajusteManualAcoes = politesRound2(defaults.acoes - comp.posicaoGeral);
      data.saldosBase = { ...defaults, disp_poup_di: politesRound2(defaults.disp_poup_di + comp.deducaoCaixa) };
      data.saldos = { ...defaults };
      data.novoAporte = 0;
      salvarMacroAllocStorage(data);
      renderizarPainelInicial();
      propagarBalanceamentoParaTodasAbas(true);
      politesStatusPainel('Carteira exemplo 400k carregada (simulação; saldos reais substituídos nesta tela).');
    }

    function preencherSaldosNaMeta() {
      const snap = calcularSnapshotPatrimonial();
      const base = snap.basePosAporte > 0 ? snap.basePosAporte : 400000;
      const data = snap.data;
      MACRO_ALLOC_BUCKETS.forEach(b => {
        data.saldos[b.id] = parseFloat((base * (snap.rows[b.id].metaMomentoPct / 100)).toFixed(2));
      });
      data.novoAporte = 0;
      salvarMacroAllocStorage(data);
      renderizarPainelInicial();
      propagarBalanceamentoParaTodasAbas(true);
      politesStatusPainel('Saldos preenchidos exatamente nas metas desejadas (simulação).');
    }

    function zerarSaldosMacro() {
      const data = carregarMacroAllocStorage();
      data.aportesAcoes = [];
      const comp = politesComponentesAcoes({ ...data, aportesAcoes: [], ajusteManualAcoes: 0 });
      // Ajuste explícito zera a posição derivada sem apagar a fonte
      // (carteira.json/custódia); desfazer é editar o saldo da categoria.
      data.ajusteManualAcoes = politesRound2(-comp.posicaoGeral);
      data.saldosBase = {};
      MACRO_ALLOC_BUCKETS.forEach(b => { data.saldosBase[b.id] = 0; });
      data.saldosBase.disp_poup_di = comp.deducaoCaixa;
      data.saldos = {};
      MACRO_ALLOC_BUCKETS.forEach(b => { data.saldos[b.id] = 0; });
      data.novoAporte = 0;
      salvarMacroAllocStorage(data);
      renderizarPainelInicial();
      propagarBalanceamentoParaTodasAbas(true);
      politesStatusPainel('Saldos zerados nesta tela (simulação; carteira.json intacta).');
    }

    function adicionarItemCategoriaMacro(bucketId) {
      const data = carregarMacroAllocStorage();
      if (!data.itens[bucketId]) data.itens[bucketId] = [];
      data.itens[bucketId].push(criarItemCategoriaVazio());
      const newIdx = data.itens[bucketId].length - 1;
      salvarMacroAllocStorage(data);
      renderizarPainelInicial();
      const newInp = document.getElementById(`macro-item-ativo-${bucketId}-${newIdx}`);
      if (newInp) newInp.focus();
    }

    function removerItemCategoriaMacro(bucketId, idx) {
      const data = carregarMacroAllocStorage();
      const list = data.itens[bucketId] || [];
      if (list.length <= 1) {
        data.itens[bucketId] = [criarItemCategoriaVazio()];
      } else {
        list.splice(idx, 1);
      }
      const hasNumeric = data.itens[bucketId].some(it => it.valor !== '' && !isNaN(parseFloat(it.valor)));
      if (hasNumeric) {
        const sum = data.itens[bucketId].reduce((acc, it) => acc + Math.max(0, parseFloat(it.valor) || 0), 0);
        data.saldos[bucketId] = parseFloat(sum.toFixed(2));
      }
      salvarMacroAllocStorage(data);
      renderizarPainelInicial();
      propagarBalanceamentoParaTodasAbas(true);
    }

    function atualizarItemCategoriaMacro(bucketId, idx, campo, val) {
      const data = carregarMacroAllocStorage();
      if (!data.itens[bucketId] || !data.itens[bucketId][idx]) return;
      data.itens[bucketId][idx][campo] = val;

      if (campo === 'valor') {
        const hasNumeric = data.itens[bucketId].some(it => it.valor !== '' && !isNaN(parseFloat(it.valor)));
        if (hasNumeric) {
          const sum = data.itens[bucketId].reduce((acc, it) => acc + Math.max(0, parseFloat(it.valor) || 0), 0);
          data.saldos[bucketId] = parseFloat(sum.toFixed(2));
          const saldoInp = document.getElementById(`macro-saldo-input-${bucketId}`);
          if (saldoInp) saldoInp.value = data.saldos[bucketId];
        }
        salvarMacroAllocStorage(data);
        propagarBalanceamentoParaTodasAbas(true);
      } else {
        salvarMacroAllocStorage(data);
      }
    }

    function renderizarPainelInicial() {
      const tbody = document.getElementById('macro-balance-tbody');
      if (!tbody) return;
      const data = carregarMacroAllocStorage();

      atualizarBotoesModoBalanceamento(data.modo);
      const inpAporte = document.getElementById('input-painel-novo-aporte');
      if (inpAporte) inpAporte.value = (Number(data.novoAporte) || 0).toFixed(2);
      const selSyncMode = document.getElementById('painel-sync-cockpit-mode');
      if (selSyncMode) selSyncMode.value = data.syncCockpitMode || 'meta_total';

      const escAttr = s => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

      tbody.innerHTML = '';
      MACRO_ALLOC_BUCKETS.forEach((b, idx) => {
        const curVal = parseFloat(data.saldos[b.id]) || 0;
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-gray-800/40 transition';
        tr.innerHTML = `
          <td class="py-1.5 px-3">
            <div class="flex items-center space-x-2">
              <span class="w-2 h-2 rounded-full flex-shrink-0" style="background:${b.cor};"></span>
              <span class="font-bold text-white">${b.nome}</span>
              ${b.linkAba ? `<button type="button" onclick="mudarAba('${b.linkAba}')" class="text-[9.5px] px-1.5 py-0.2 rounded bg-gray-800 hover:bg-gray-700 text-amber-300 border border-gray-700 font-mono transition">${b.linkLabel}</button>` : ''}
              <button type="button" onclick="adicionarItemCategoriaMacro('${b.id}')" title="Adicionar nova linha de ativo nesta categoria" class="text-[9.5px] px-1.5 py-0.2 rounded bg-emerald-500/15 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 font-mono font-bold transition">+ Linha</button>
            </div>
          </td>
          <td class="py-1.5 px-2 text-center">
            <input type="number" min="0" step="0.01" id="macro-saldo-input-${b.id}" value="${curVal.toFixed(2)}"
                   oninput="alterarSaldoClasseMacro('${b.id}', this.value)"
                   class="w-28 bg-gray-900 border border-gray-700 focus:border-amber-400 rounded px-2 py-0.5 text-right font-mono text-white text-xs outline-none">
          </td>
          <td class="py-1.5 px-2 text-right font-mono text-gray-200 font-bold"><span id="macro-curpct-${b.id}">0,00%</span><div class="text-[9px] text-gray-500 font-normal" id="macro-pctmeta-${b.id}"></div></td>
          <td class="py-1.5 px-2 text-center font-mono font-bold text-amber-300">
            <div class="flex items-center justify-center space-x-1">
              <input type="number" min="0" max="100" step="0.01" id="macro-meta-input-${b.id}" value="${b.metaPct.toFixed(2)}"
                     oninput="alterarMetaCategoriaMacro('${b.id}', this.value)"
                     title="Percentual desejado para ${b.nome} (Faixa sugerida: ${b.faixa || b.metaPct + '%'})"
                     class="w-14 bg-gray-900 border border-amber-500/40 focus:border-amber-400 rounded px-1.5 py-0.5 text-center font-mono text-amber-300 font-bold text-xs outline-none">
              <span class="text-[10px] text-amber-400/80">%</span>
            </div>
            <div class="text-[9px] text-gray-500 font-normal mt-0.5" id="macro-metaval-${b.id}"></div>
          </td>
          <td class="py-1.5 px-2 text-right font-mono font-bold"><span id="macro-diffpct-${b.id}">0,00 p.p.</span><div class="text-[9px] font-normal" id="macro-diffrotulo-${b.id}"></div></td>
          <td class="py-1.5 px-2 text-right font-mono font-bold whitespace-nowrap" id="macro-action-${b.id}">-</td>
          <td class="py-1.5 px-3 text-right font-mono text-gray-200 font-bold" id="macro-pospct-${b.id}">0,00%</td>
        `;
        tbody.appendChild(tr);

        // Sub-linhas editáveis logo abaixo da categoria: Investimento + Banco/Corretora + Valor (R$)
        const itensCat = (data.itens && data.itens[b.id] && data.itens[b.id].length > 0) ? data.itens[b.id] : [criarItemCategoriaVazio()];
        const detailTr = document.createElement('tr');
        detailTr.className = 'bg-gray-900/35';
        const rowsHtml = itensCat.map((it, iIdx) => `
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-gray-500 font-mono text-[10px] pl-2 w-7">${itensCat.length > 1 ? `#${iIdx + 1}` : '↳'}</span>
            <input type="text" id="macro-item-ativo-${b.id}-${iIdx}" value="${escAttr(it.ativo)}"
                   placeholder="Investimento (ex: Tesouro Selic, CDB, PGBL, ITUB4...)"
                   oninput="atualizarItemCategoriaMacro('${b.id}', ${iIdx}, 'ativo', this.value)"
                   class="flex-1 min-w-[180px] bg-gray-950/80 border border-gray-800 focus:border-amber-400/70 rounded px-2 py-0.5 text-[11px] text-gray-200 placeholder-gray-600 outline-none">
            <input type="text" list="polites-instituicoes-list" value="${escAttr(it.instituicao)}"
                   placeholder="Banco / Corretora"
                   oninput="atualizarItemCategoriaMacro('${b.id}', ${iIdx}, 'instituicao', this.value)"
                   class="w-44 bg-gray-950/80 border border-gray-800 focus:border-cyan-400/70 rounded px-2 py-0.5 text-[11px] text-cyan-200 placeholder-gray-600 outline-none">
            <input type="number" min="0" step="0.01" value="${it.valor === '' || it.valor == null ? '' : Number(it.valor).toFixed(2)}"
                   placeholder="Valor R$ (opc.)"
                   title="Opcional: se preenchido, soma automaticamente no Saldo Atual da categoria"
                   oninput="atualizarItemCategoriaMacro('${b.id}', ${iIdx}, 'valor', this.value)"
                   class="w-28 bg-gray-950/80 border border-gray-800 focus:border-emerald-400/70 rounded px-2 py-0.5 text-right font-mono text-[11px] text-emerald-300 placeholder-gray-600 outline-none">
            <button type="button" onclick="adicionarItemCategoriaMacro('${b.id}')" title="Adicionar nova linha nesta categoria" class="px-1.5 py-0.5 rounded text-[11px] font-bold text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30 transition">+</button>
            <button type="button" onclick="removerItemCategoriaMacro('${b.id}', ${iIdx})" title="Remover ou limpar linha" class="px-1.5 py-0.5 rounded text-[10px] text-gray-500 hover:text-crimson hover:bg-gray-800 transition">✕</button>
          </div>
        `).join('');
        detailTr.innerHTML = `<td colspan="7" class="py-1 px-3 space-y-1">${rowsHtml}</td>`;
        tbody.appendChild(detailTr);

      });

      propagarBalanceamentoParaTodasAbas(false);
    }

    // Alternador subcarteira separada (subcarteira separada) no Cockpit:
    // muda só a leitura do Cockpit; totais gerais intactos até usuário decidir.
    function alternarSubcarteiraCockpit(val) {
      try { localStorage.setItem('POLITES_SUBCARTEIRA_NO_COCKPIT', val === 'fora' ? 'fora' : 'dentro'); } catch (e) {}
      propagarBalanceamentoParaTodasAbas(true);
    }

    function propagarBalanceamentoParaTodasAbas(syncCockpitCapital) {
      const snap = calcularSnapshotPatrimonial();
      const fmtBRL = v => `R$ ${v.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
      const hasAporte = snap.novoAporte > 0;

      // 1. Tilt Summary (discreto no rodapé) & Faixa de Exposição Exterior (50% Cenário Crítico)
      const tiltEl = document.getElementById('painel-macro-tilt-summary');
      if (tiltEl) tiltEl.innerText = `• ${snap.resumoTilt}`;

      const offAtualVal = snap.rows.rv_multi_etf.curVal + snap.rows.cambial_ouro.curVal;
      const offAtualPct = snap.totalAtual > 0 ? (offAtualVal / snap.totalAtual) * 100 : 0;
      const offAporte = snap.rows.rv_multi_etf.aporteSugerido + snap.rows.cambial_ouro.aporteSugerido;
      const offBanner = document.getElementById('painel-offshore-banner');
      const offBadge = document.getElementById('painel-offshore-badge');
      const offDesc = document.getElementById('painel-offshore-desc');
      if (offBanner && offBadge && offDesc) {
        if (snap.isCenarioCritico) {
          offBanner.className = 'card-glass rounded-xl px-4 py-2.5 shadow border border-amber-500/50 bg-amber-950/20 flex flex-wrap items-center justify-between gap-2 text-xs';
          offBadge.className = 'px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/50 font-mono font-bold text-[10.5px]';
          offBadge.innerText = '🛡️ CENÁRIO CRÍTICO: 50,00% EXTERIOR';
          offDesc.innerText = 'Definição única atendida (regime + juros BR + fluxo + commodities adversos e fluxo 60p ≤ −R$ 10,00 bi) → 38,00% Internacional + 12,00% Cambial/Ouro = 50,00% exterior da carteira gerenciável. Previdência fora do cômputo.';
        } else {
          offBanner.className = 'card-glass rounded-xl px-4 py-2.5 shadow border border-gray-800 bg-gray-900/40 flex flex-wrap items-center justify-between gap-2 text-xs';
          offBadge.className = 'px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-mono font-bold text-[10.5px]';
          offBadge.innerText = `🌍 EXPOSIÇÃO EXTERIOR (${snap.metaOffshorePct.toFixed(2)}%)`;
          offDesc.innerText = 'Modo normal (ETFs Irlanda/UCITS + Cambial/Ouro). A regra de 50,00% Exterior ativa automaticamente em Cenário Crítico.';
        }
      }
      if (document.getElementById('painel-offshore-atual')) document.getElementById('painel-offshore-atual').innerText = `${offAtualPct.toFixed(2)}%`;
      if (document.getElementById('painel-offshore-meta')) document.getElementById('painel-offshore-meta').innerText = `${snap.metaOffshorePct.toFixed(2)}%`;
      if (document.getElementById('painel-offshore-aporte')) {
        document.getElementById('painel-offshore-aporte').innerText = hasAporte && offAporte >= 1
          ? `Remeter do Aporte: +${fmtBRL(offAporte)}`
          : '';
      }

      // 2. Update Top 4 KPIs
      if (document.getElementById('painel-kpi-patrimonio-total')) document.getElementById('painel-kpi-patrimonio-total').innerText = fmtBRL(snap.basePosAporte);
      if (document.getElementById('painel-kpi-atual-soma')) document.getElementById('painel-kpi-atual-soma').innerText = fmtBRL(snap.totalAtual);
      if (document.getElementById('painel-kpi-aporte-badge')) {
        document.getElementById('painel-kpi-aporte-badge').innerText = hasAporte
          ? `100,00% distribuído nas categorias abaixo da meta (sem vendas)`
          : `Digite um valor para calcular onde aportar`;
      }

      const liqCur = snap.rows.disp_poup_di.curVal;
      const liqMetaPct = snap.rows.disp_poup_di.metaMomentoPct;
      const liqTarget = snap.rows.disp_poup_di.targetVal;
      const liqPct = snap.totalAtual > 0 ? (liqCur / snap.totalAtual) * 100 : 0;
      const liqAporte = snap.rows.disp_poup_di.aporteSugerido;
      const liqPosPct = snap.rows.disp_poup_di.posAportePct;
      const liqDelta = liqTarget - liqCur;

      if (document.getElementById('painel-kpi-liq-meta-badge')) document.getElementById('painel-kpi-liq-meta-badge').innerText = `Meta Liq: ${liqMetaPct.toFixed(2)}%`;
      if (document.getElementById('painel-kpi-liq-atual')) document.getElementById('painel-kpi-liq-atual').innerText = fmtBRL(liqCur);
      if (document.getElementById('painel-kpi-liq-pct')) document.getElementById('painel-kpi-liq-pct').innerText = `${liqPct.toFixed(2)}%`;

      const riscoIds = ['rv_multi_etf', 'cambial_ouro', 'acoes'];
      const riscoCur = riscoIds.reduce((a, id) => a + (snap.rows[id]?.curVal || 0), 0);
      const riscoMetaPct = riscoIds.reduce((a, id) => a + (snap.rows[id]?.metaMomentoPct || 0), 0);
      const riscoPct = snap.totalAtual > 0 ? (riscoCur / snap.totalAtual) * 100 : 0;

      if (document.getElementById('painel-kpi-risco-meta-badge')) document.getElementById('painel-kpi-risco-meta-badge').innerText = `(Meta ${riscoMetaPct.toFixed(2)}%)`;
      if (document.getElementById('painel-kpi-risco-pct')) document.getElementById('painel-kpi-risco-pct').innerText = `${riscoPct.toFixed(2)}%`;
      if (document.getElementById('painel-kpi-acoes-meta')) {
        const estKpi = politesEstadoAcoes(snap);
        document.getElementById('painel-kpi-acoes-meta').innerText = `Ações ${fmtBRL(estKpi.atual)} → meta ${fmtBRL(estKpi.metaValor)} (${estKpi.pctMeta.toFixed(2)}%; falta ${fmtBRL(estKpi.falta)})`;
      }
      if (document.getElementById('painel-kpi-modo-badge')) document.getElementById('painel-kpi-modo-badge').innerText = snap.data.modo === 'fixo' ? 'Base Fixa' : 'Dinâmico';

      // Prioridade KPI
      const sortedPriority = Object.values(snap.rows).sort((a, b) => hasAporte ? (b.aporteSugerido - a.aporteSugerido) : (b.deltaRebal - a.deltaRebal));
      const topNeed = sortedPriority[0];
      if (topNeed && document.getElementById('painel-kpi-prioridade-titulo')) {
        if (snap.basePosAporte <= 0) {
          document.getElementById('painel-kpi-prioridade-titulo').innerText = 'Informe seus saldos';
          document.getElementById('painel-kpi-prioridade-sub').innerText = 'Preencha em R$ abaixo';
        } else if (hasAporte && topNeed.aporteSugerido >= 1) {
          document.getElementById('painel-kpi-prioridade-titulo').innerText = `1º Destino: ${topNeed.bucket.curto}`;
          document.getElementById('painel-kpi-prioridade-sub').innerText = `+${fmtBRL(topNeed.aporteSugerido)} (${topNeed.curPct.toFixed(2)}% → ${topNeed.posAportePct.toFixed(2)}%)`;
        } else if (Math.abs(topNeed.deltaRebal) < 10) {
          document.getElementById('painel-kpi-prioridade-titulo').innerText = 'Carteira Equilibrada ✓';
          document.getElementById('painel-kpi-prioridade-sub').innerText = 'Dentro das metas do momento';
        } else {
          document.getElementById('painel-kpi-prioridade-titulo').innerText = `Déficit: ${topNeed.bucket.curto}`;
          document.getElementById('painel-kpi-prioridade-sub').innerText = `+${fmtBRL(topNeed.deltaRebal)} (${topNeed.curPct.toFixed(2)}% → ${topNeed.metaMomentoPct.toFixed(2)}%)`;
        }
      }

      // 2.5 Plano de Distribuição do Aporte (Box visível quando Aporte > 0)
      const planoBox = document.getElementById('painel-aporte-plano-box');
      const planoChips = document.getElementById('painel-aporte-plano-chips');
      const planoTotal = document.getElementById('painel-aporte-plano-total');
      if (planoBox && planoChips) {
        if (hasAporte) {
          planoBox.classList.remove('hidden');
          if (planoTotal) planoTotal.innerText = fmtBRL(snap.novoAporte);
          const receivers = Object.values(snap.rows)
            .filter(r => r.aporteSugerido >= 1)
            .sort((a, b) => b.aporteSugerido - a.aporteSugerido);
          planoChips.innerHTML = receivers.map(r => {
            const sharePct = (r.aporteSugerido / snap.novoAporte) * 100;
            return `<div class="px-2.5 py-1.5 rounded-lg bg-gray-900/90 border border-emerald-500/40 flex items-center space-x-2">
              <span class="w-2 h-2 rounded-full" style="background:${r.bucket.cor};"></span>
              <span class="text-white font-sans font-bold">${r.bucket.curto}:</span>
              <span class="text-emerald-400 font-black">+${fmtBRL(r.aporteSugerido)}</span>
              <span class="text-[10px] text-gray-400">(${sharePct.toFixed(2)}%)</span>
            </div>`;
          }).join('');
        } else {
          planoBox.classList.add('hidden');
        }
      }

      // 3. Update Table Cells & Subtotal
      const thAporte = document.getElementById('macro-th-aporte');
      if (thAporte) thAporte.innerText = hasAporte ? 'Aporte / Migração (R$)' : 'Migração p/ Meta (R$)';
      const thPos = document.getElementById('macro-th-pos');
      if (thPos) thPos.innerText = hasAporte ? 'Pós-Aporte %' : 'Pós-Migração %';

      MACRO_ALLOC_BUCKETS.forEach(b => {
        const r = snap.rows[b.id];
        const elCurPct = document.getElementById(`macro-curpct-${b.id}`);
        if (elCurPct) elCurPct.innerText = `${r.curPct.toFixed(2)}%`;
        const elPctMeta = document.getElementById(`macro-pctmeta-${b.id}`);
        if (elPctMeta) elPctMeta.innerText = `${r.pctDaMeta.toFixed(2)}% da meta`;
        const elSaldoInp = document.getElementById(`macro-saldo-input-${b.id}`);
        if (elSaldoInp && document.activeElement !== elSaldoInp) elSaldoInp.value = r.curVal.toFixed(2);
        const elMetaVal = document.getElementById(`macro-metaval-${b.id}`);
        if (elMetaVal) elMetaVal.innerText = `meta ${fmtBRL(r.targetVal)} · base ${r.metaBasePct.toFixed(2)}%${Math.abs(r.tiltDelta) >= 0.05 ? ` · tilt ${r.tiltDelta >= 0 ? '+' : ''}${r.tiltDelta.toFixed(2)} p.p.` : ''}`;

        const elMetaInp = document.getElementById(`macro-meta-input-${b.id}`);
        if (elMetaInp && document.activeElement !== elMetaInp) {
          elMetaInp.value = r.metaMomentoPct.toFixed(2);
        }

        const elDiffPct = document.getElementById(`macro-diffpct-${b.id}`);
        if (elDiffPct) {
          elDiffPct.innerText = `${r.diffPct >= 0 ? '+' : ''}${r.diffPct.toFixed(2)} p.p.`;
          elDiffPct.className = `font-mono font-bold ${Math.abs(r.diffPct) < 0.5 ? 'text-emerald-400' : (r.diffPct > 0 ? 'text-amber-300' : 'text-blue-300')}`;
          const elRot = document.getElementById(`macro-diffrotulo-${b.id}`);
          if (elRot) {
            elRot.innerText = Math.abs(r.diffPct) < 0.5 ? 'na meta' : (r.diffPct > 0 ? 'acima da meta' : 'abaixo da meta');
            elRot.className = `text-[9px] font-normal ${Math.abs(r.diffPct) < 0.5 ? 'text-emerald-400' : (r.diffPct > 0 ? 'text-amber-300' : 'text-blue-300')}`;
          }
        }

        const elAct = document.getElementById(`macro-action-${b.id}`);
        if (elAct) {
          const mig = Math.abs(r.deltaRebal) < 1
            ? '<span class="text-emerald-400">migração: ✓ na meta</span>'
            : (r.deltaRebal > 0
              ? `<span class="text-emerald-400">migração: +${fmtBRL(r.deltaRebal)} (entrar)</span>`
              : `<span class="text-crimson">migração: -${fmtBRL(Math.abs(r.deltaRebal))} (sair)</span>`);
          elAct.innerHTML = hasAporte
            ? `<div>${r.aporteSugerido >= 1 ? `<span class="text-emerald-400">aporte: +${fmtBRL(r.aporteSugerido)}</span>` : '<span class="text-gray-500 font-normal">aporte: R$ 0,00</span>'}</div><div class="text-[10px] font-normal">${mig}</div>`
            : mig;
        }

        const elPosPct = document.getElementById(`macro-pospct-${b.id}`);
        if (elPosPct) elPosPct.innerText = `${r.posFinalPct.toFixed(2)}%`;
      });

      const liqDiffPct = liqPct - liqMetaPct;
      if (document.getElementById('macro-sub-liq-cur')) document.getElementById('macro-sub-liq-cur').innerText = fmtBRL(liqCur);
      if (document.getElementById('macro-sub-liq-pct')) document.getElementById('macro-sub-liq-pct').innerText = `${liqPct.toFixed(2)}%`;
      if (document.getElementById('macro-sub-liq-metamomento')) document.getElementById('macro-sub-liq-metamomento').innerText = `${liqMetaPct.toFixed(2)}%`;
      if (document.getElementById('macro-sub-liq-diffpct')) document.getElementById('macro-sub-liq-diffpct').innerText = `${liqDiffPct >= 0 ? '+' : ''}${liqDiffPct.toFixed(2)} p.p.`;
      if (document.getElementById('macro-sub-liq-action')) {
        document.getElementById('macro-sub-liq-action').innerText = hasAporte
          ? (liqAporte >= 1 ? `+${fmtBRL(liqAporte)}` : 'R$ 0,00')
          : (Math.abs(liqDelta) < 1 ? '✓ Na Meta' : (liqDelta > 0 ? `+${fmtBRL(liqDelta)}` : `-${fmtBRL(Math.abs(liqDelta))}`));
      }
      if (document.getElementById('macro-sub-liq-pospct')) document.getElementById('macro-sub-liq-pospct').innerText = `${liqPosPct.toFixed(2)}%`;

      // Legenda dinâmica dos percentuais desejados por categoria
      const legendaEl = document.getElementById('painel-metas-legenda');
      if (legendaEl) {
        const sumMeta = snap.totalMetaPct || MACRO_ALLOC_BUCKETS.reduce((a, b) => a + snap.rows[b.id].metaMomentoPct, 0);
        const sumOk = Math.abs(sumMeta - 100) < 0.15;
        const chips = MACRO_ALLOC_BUCKETS.map(b => {
          const m = snap.rows[b.id].metaMomentoPct;
          const extra = '';
          return `<span class="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-gray-950/90 border border-gray-800">
            <span class="w-2 h-2 rounded-full" style="background:${b.cor};"></span>
            <span class="text-gray-300">${b.curto}:</span>
            <strong class="text-amber-300">${m.toFixed(2)}%</strong>${extra}
          </span>`;
        }).join('');
        legendaEl.innerHTML = `<span class="text-gray-400 font-sans font-bold uppercase text-[10px] mr-1">Metas Desejadas:</span>${chips}<span class="ml-auto px-2 py-0.5 rounded font-bold border ${sumOk ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' : 'bg-red-500/20 text-red-300 border-red-500/40'}">Soma: ${sumMeta.toFixed(2)}%${sumOk ? ' ✓' : ' (ajustar p/ 100,00%)'}</span>`;
      }

      // Footer
      if (document.getElementById('macro-tfoot-current')) document.getElementById('macro-tfoot-current').innerText = fmtBRL(snap.totalAtual);
      if (document.getElementById('macro-tfoot-current-pct')) document.getElementById('macro-tfoot-current-pct').innerText = snap.totalAtual > 0 ? '100,00%' : '0,00%';
      const tfootMeta = document.getElementById('macro-tfoot-meta-pct');
      if (tfootMeta) {
        const sumMeta = snap.totalMetaPct || 100;
        const sumOk = Math.abs(sumMeta - 100) < 0.15;
        tfootMeta.innerText = `${sumMeta.toFixed(2)}%${sumOk ? '' : ' !'}`;
        tfootMeta.className = `py-2 px-2 text-center font-bold ${sumOk ? 'text-amber-400' : 'text-crimson'}`;
      }
      if (document.getElementById('macro-tfoot-diff-val')) {
        document.getElementById('macro-tfoot-diff-val').innerText = hasAporte ? `+${fmtBRL(snap.novoAporte)}` : 'Neutro';
      }
      if (document.getElementById('macro-tfoot-pos-pct')) document.getElementById('macro-tfoot-pos-pct').innerText = snap.basePosAporte > 0 ? '100,00%' : '0,00%';

      // 4. Update Compact Chart & Critical Allocation Audit
      renderizarGraficosPainelInicial(snap);
      renderizarAuditoriaCriticaAlocacao(snap);

      // 5. Propagate to Tab 2 (Cockpit Ações) — fonte única posição/meta.
      // Atual, meta, falta/excedente e % da meta vêm de politesEstadoAcoes(snap);
      // registrar aporte compensa os contadores na mesma propagação.
      const estAcoes = politesEstadoAcoes(snap);
      const metaCockpitPct = estAcoes.metaPct;
      const metaCockpitVal = estAcoes.metaValor;
      const atualCockpit = estAcoes.atual;
      const faltaCockpit = estAcoes.falta;
      const ckpSync = document.getElementById('cockpit-sync-details');
      if (ckpSync) {
        const historico = [...(estAcoes.aportes || [])].slice(-5).reverse();
        ckpSync.innerHTML = `
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-2 w-full">
            <div class="rounded-lg bg-gray-950/70 border border-emerald-500/30 px-3 py-2">
              <div class="text-[10px] uppercase tracking-wider text-emerald-300 font-bold">Posição atual</div>
              <div class="text-lg font-black text-white">${fmtBRL(atualCockpit)}</div>
              <div class="text-[10px] text-gray-400">geral ${fmtBRL(estAcoes.posicaoGeral)}${estAcoes.subcarteiraDentro ? '' : ` · sem subcarteira ${fmtBRL(estAcoes.posicaoSeparada)}`}</div>
            </div>
            <div class="rounded-lg bg-gray-950/70 border border-amber-500/30 px-3 py-2">
              <div class="text-[10px] uppercase tracking-wider text-amber-300 font-bold">Meta (${metaCockpitPct.toFixed(2)}%)</div>
              <div class="text-lg font-black text-amber-200">${fmtBRL(metaCockpitVal)}</div>
              <div class="text-[10px] text-gray-400">sobre gerenciável ${fmtBRL(estAcoes.baseGerenciavel)}</div>
            </div>
            <div class="rounded-lg bg-gray-950/70 border ${faltaCockpit > 0 ? 'border-blue-500/30' : 'border-emerald-500/40'} px-3 py-2">
              <div class="text-[10px] uppercase tracking-wider ${faltaCockpit > 0 ? 'text-blue-300' : 'text-emerald-300'} font-bold">${faltaCockpit > 0 ? 'Falta aportar' : 'Meta alcançada'}</div>
              <div class="text-lg font-black ${faltaCockpit > 0 ? 'text-blue-200' : 'text-emerald-300'}">${faltaCockpit > 0 ? fmtBRL(faltaCockpit) : (estAcoes.excedente > 0 ? '+' + fmtBRL(estAcoes.excedente) : fmtBRL(0))}</div>
              <div class="text-[10px] text-gray-400">${faltaCockpit > 0 ? 'atual + falta = meta' : 'excedente sobre a meta'}</div>
            </div>
            <div class="rounded-lg bg-gray-950/70 border border-gray-700 px-3 py-2">
              <div class="text-[10px] uppercase tracking-wider text-gray-300 font-bold">Percentual da meta</div>
              <div class="text-lg font-black text-white">${estAcoes.pctMeta.toFixed(2)}%</div>
              <div class="h-2 rounded bg-gray-800 overflow-hidden mt-1"><div class="h-full bg-emerald-400 transition-all" style="width:${estAcoes.pctMetaBarra.toFixed(1)}%"></div></div>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2 mt-2 text-[11px]">
            <span class="text-gray-400">Subcarteira separada <strong class="text-gray-200">${fmtBRL(estAcoes.posicaoSeparada)}</strong> — carteira do filho Subcarteira; decisão dentro/fora do cômputo geral pendente. O alternador muda só a posição computada acima, sem alterar totais gerais.</span>
            <select onchange="alternarSubcarteiraCockpit(this.value)" title="Subcarteira separada no cômputo do Cockpit" class="bg-gray-900 border border-amber-500/40 rounded px-1.5 py-0.5 text-amber-300 font-semibold text-[11px]">
              <option value="dentro"${estAcoes.subcarteiraDentro ? ' selected' : ''}>Subcarteira dentro</option>
              <option value="fora"${estAcoes.subcarteiraDentro ? '' : ' selected'}>Subcarteira fora</option>
            </select>
          </div>
          <div class="flex flex-wrap items-end gap-2 mt-2 text-[11px]">
            <label class="text-gray-300">Registrar aporte em ações R$
              <input type="number" min="0" step="50" id="cockpit-aporte-valor" placeholder="ex.: 400" class="block mt-0.5 w-32 bg-gray-950 border border-emerald-500/40 focus:border-emerald-300 rounded px-2 py-1 text-right text-white outline-none">
            </label>
            <label class="text-gray-300">Destino
              <select id="cockpit-aporte-destino" class="block mt-0.5 bg-gray-900 border border-gray-700 rounded px-2 py-1 text-gray-100">
                <option value="geral">Ações BR (geral)</option>
                <option value="subcarteira_separada">Subcarteira — subcarteira separada</option>
              </select>
            </label>
            <label class="text-gray-300">Origem
              <select id="cockpit-aporte-origem" class="block mt-0.5 bg-gray-900 border border-gray-700 rounded px-2 py-1 text-gray-100">
                <option value="externo">Dinheiro novo (externo)</option>
                <option value="caixa">Caixa disponível</option>
              </select>
            </label>
            <button type="button" onclick="registrarAporteAcoesCockpit()" class="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition">Registrar aporte</button>
            <span class="text-gray-500">Externo: total e posição sobem. Via caixa: Liquidez transfere para Ações. Painel, bloco Greenblatt abaixo e Custódia refletem na hora.</span>
          </div>
          ${historico.length ? `<div class="mt-2 text-[11px] text-gray-400">Aportes registrados no painel (total ${fmtBRL(estAcoes.aportesTotal)}): ${historico.map(x => `<span class="inline-flex items-center gap-1 mr-2 px-2 py-0.5 rounded bg-gray-950/80 border border-gray-800 font-mono">${x.data} · ${fmtBRL(parseFloat(x.valor) || 0)} · ${x.destino === 'subcarteira_separada' ? 'Subcarteira/subcarteira separada' : 'geral'} · ${x.origem === 'caixa' ? 'caixa' : 'externo'} <button type="button" onclick="removerAporteAcoes('${x.id}')" title="Remover este aporte" class="text-red-300 hover:text-red-200 font-bold">×</button></span>`).join('')}</div>` : '<div class="mt-2 text-[11px] text-gray-500">Nenhum aporte em ações registrado no painel ainda; posição atual vem de data/carteira.json.</div>'}
        `;
      }

      const cardPatEquiv = document.getElementById('card-patrimonio-equiv');
      if (cardPatEquiv && snap.basePosAporte > 0) {
        cardPatEquiv.innerText = `Global 100,00%: R$ ${snap.basePosAporte >= 1000000 ? (snap.basePosAporte / 1000000).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' mi' : (snap.basePosAporte / 1000).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' mil'}`;
      }

      // Capital de simulação do Cockpit/Greenblatt deriva da mesma fonte:
      // meta total ou só o que falta, conforme o modo escolhido no Painel.
      const autoSyncOn = document.getElementById('painel-auto-sync')?.checked;
      if (syncCockpitCapital && autoSyncOn && snap.basePosAporte > 0 && !window.__isPropagatingMacro) {
        const targetCockpitCap = snap.data.syncCockpitMode === 'apenas_aporte'
          ? Math.round(faltaCockpit)
          : Math.round(metaCockpitVal);
        const inpCap = document.getElementById('input-capital');
        if (inpCap && Math.abs((parseFloat(inpCap.value) || 0) - targetCockpitCap) >= 1) {
          window.__isPropagatingMacro = true;
          try {
            inpCap.value = Number(targetCockpitCap).toFixed(2);
            atualizarBotoesCapital(targetCockpitCap);
            state.capital = targetCockpitCap;
            executarOtimizacaoGeral();
          } finally {
            window.__isPropagatingMacro = false;
          }
        } else {
          state.capital = targetCockpitCap;
        }
      }

      // 6. Bloco Greenblatt dentro do Cockpit — mesma posição/meta/falta.
      // Recalcula a cada propagação: aporte, realocação ou alternador do
      // Subcarteira mudam falta, orçamento/papel, entradas e % pós-aporte.
      const gbSync = document.getElementById('gb-sync-details');
      if (gbSync) {
        const gbCount = state.gbTargetCount || 6;
        const budgetGb = snap.data.syncCockpitMode === 'apenas_aporte' ? faltaCockpit : metaCockpitVal;
        const perStock = gbCount > 0 ? budgetGb / gbCount : 0;
        gbSync.innerHTML = `Posição atual: <strong class="text-white">${fmtBRL(atualCockpit)}</strong> • Meta (${metaCockpitPct.toFixed(2)}%): <strong class="text-amber-300">${fmtBRL(metaCockpitVal)}</strong> • ${faltaCockpit > 0 ? `Falta: <strong class="text-blue-300">${fmtBRL(faltaCockpit)}</strong>` : `<strong class="text-emerald-300">Meta alcançada${estAcoes.excedente > 0 ? ' (+' + fmtBRL(estAcoes.excedente) + ')' : ''}</strong>`} • ${estAcoes.pctMeta.toFixed(2)}% da meta<br>`
          + `Orçamento ${snap.data.syncCockpitMode === 'apenas_aporte' ? 'do aporte que falta' : 'da meta'}: <strong class="text-emerald-300">${fmtBRL(budgetGb)}</strong> (${gbCount} papéis = <strong class="text-white">${fmtBRL(perStock)}/papel</strong>)`
          + ` • Subcarteira separada ${fmtBRL(estAcoes.posicaoSeparada)} (${estAcoes.subcarteiraDentro ? 'dentro' : 'fora'} do cômputo do Cockpit)`;
      }
      if (typeof renderizarCarteiraMulticriterioFinal === 'function') {
        renderizarCarteiraMulticriterioFinal(snap);
      }

      if (typeof politesRenderCarteira === 'function') politesRenderCarteira();

      // 7. Propagate to Tab 4 (Travas & Opções — fora da alocação patrimonial)
      const opSync = document.getElementById('opcoes-sync-details');
      if (opSync) {
        const risk1Pct = snap.basePosAporte * 0.01;
        opSync.innerHTML = `Operações Estruturadas fora da alocação patrimonial • Referência de Risco Máx. (1,00% do Patrimônio Global): <strong class="text-amber-300">${fmtBRL(risk1Pct)}/trava</strong>`;
      }

      // 8. Propagate to Tab 5 (Radar Global & ETFs Irlanda / Cambial & Ouro)
      const etf = snap.rows.rv_multi_etf;
      const camb = snap.rows.cambial_ouro;
      const wdoSync = document.getElementById('wdo-sync-details');
      if (wdoSync) {
        wdoSync.innerHTML = `MM/ETFs (${etf.metaMomentoPct.toFixed(2)}%): <strong class="text-emerald-300">${fmtBRL(etf.targetVal)}</strong>${hasAporte ? ` (+${fmtBRL(etf.aporteSugerido)} aporte)` : ''} &nbsp;|&nbsp; Cambial/Ouro (${camb.metaMomentoPct.toFixed(2)}%): <strong class="text-amber-300">${fmtBRL(camb.targetVal)}</strong>${hasAporte ? ` (+${fmtBRL(camb.aporteSugerido)} aporte)` : ''}`;
      }
      const etfRef = hasAporte && etf.aporteSugerido > 0 ? etf.aporteSugerido : etf.targetVal;
      const etfLbl = hasAporte && etf.aporteSugerido > 0 ? 'do aporte ETFs' : 'da meta ETFs';
      const cambRef = hasAporte && camb.aporteSugerido > 0 ? camb.aporteSugerido : camb.targetVal;
      const cambLbl = hasAporte && camb.aporteSugerido > 0 ? 'do aporte Ouro' : 'da meta Ouro';
      if (document.getElementById('etf-alloc-vwra')) document.getElementById('etf-alloc-vwra').innerHTML = `${fmtBRL(etfRef * 0.40)}<span class="text-[9px] text-gray-400 block">40,00% ${etfLbl}</span>`;
      if (document.getElementById('etf-alloc-cspx')) document.getElementById('etf-alloc-cspx').innerHTML = `${fmtBRL(etfRef * 0.30)}<span class="text-[9px] text-gray-400 block">30,00% ${etfLbl}</span>`;
      if (document.getElementById('etf-alloc-iwda')) document.getElementById('etf-alloc-iwda').innerHTML = `${fmtBRL(etfRef * 0.20)}<span class="text-[9px] text-gray-400 block">20,00% ${etfLbl}</span>`;
      if (document.getElementById('etf-alloc-eimi')) document.getElementById('etf-alloc-eimi').innerHTML = `${fmtBRL(etfRef * 0.10)}<span class="text-[9px] text-gray-400 block">10,00% ${etfLbl}</span>`;
      if (document.getElementById('etf-alloc-igln')) document.getElementById('etf-alloc-igln').innerHTML = `${fmtBRL(cambRef * 0.50)}<span class="text-[9px] text-gray-400 block">50,00% ${cambLbl}</span>`;

      // 8.5 Aba Prioridades — regras dinâmicas da mesma fonte de verdade:
      // estágio, buracos, próxima entrada/saída e régua recalculam a cada
      // propagação (realocação, aporte registrado, alternador da subcarteira).
      if (typeof renderizarAbaPrioridades === 'function') {
        renderizarAbaPrioridades(snap);
      }

      // 9. Sync Tab 8 Risk KPIs
      if (typeof atualizarResumoRiscoCockpit === 'function') {
        atualizarResumoRiscoCockpit(state.capital);
      }
    }

    function renderizarGraficosPainelInicial(snap) {
      if (typeof Chart === 'undefined') return;

      const canvasBar = document.getElementById('chart-macro-compare');
      if (canvasBar) {
        const labels = MACRO_ALLOC_BUCKETS.map(b => b.curto);
        const curPcts = MACRO_ALLOC_BUCKETS.map(b => parseFloat(snap.rows[b.id].curPct.toFixed(1)));
        const posPcts = MACRO_ALLOC_BUCKETS.map(b => parseFloat(snap.rows[b.id].posFinalPct.toFixed(1)));
        const metaPcts = MACRO_ALLOC_BUCKETS.map(b => parseFloat(snap.rows[b.id].metaMomentoPct.toFixed(1)));

        const datasets = snap.novoAporte > 0
          ? [
              { label: 'Atual (%)', data: curPcts, backgroundColor: '#3B82F6', borderRadius: 2 },
              { label: snap.novoAporte > 0 ? 'Pós-Aporte (%)' : 'Pós-Migração (%)', data: posPcts, backgroundColor: '#10B981', borderRadius: 2 },
              { label: 'Meta (%)', data: metaPcts, backgroundColor: '#F59E0B', borderRadius: 2 }
            ]
          : [
              { label: 'Atual (%)', data: curPcts, backgroundColor: '#3B82F6', borderRadius: 2 },
              { label: 'Meta (%)', data: metaPcts, backgroundColor: '#F59E0B', borderRadius: 2 }
            ];

        if (chartMacroCompare) {
          chartMacroCompare.data.labels = labels;
          chartMacroCompare.data.datasets = datasets;
          chartMacroCompare.update('none');
        } else {
          chartMacroCompare = new Chart(canvasBar.getContext('2d'), {
            type: 'bar',
            data: { labels, datasets },
            options: {
              indexAxis: 'y',
              responsive: true,
              maintainAspectRatio: false,
              scales: {
                x: { ticks: { color: '#9CA3AF', font: { size: 10 }, callback: v => Number(v).toFixed(2).replace('.', ',') + '%' }, grid: { color: 'rgba(255,255,255,0.05)' } },
                y: { ticks: { color: '#E5E7EB', font: { size: 10, weight: 'bold' } }, grid: { display: false } }
              },
              plugins: {
                legend: { position: 'top', labels: { color: '#D1D5DB', boxWidth: 10, font: { size: 10 } } }
              }
            }
          });
        }
      }
    }

    function renderizarAbaRacional() {
      atualizarResumoRiscoCockpit(state.capital);
      calcularPositionSizing();
      renderizarDiarioDecisoes();
      renderizarChecklistVieses();
      renderizarRaioX7Pilares();
    }


    function politesRenderStatusFontes() {
      const el = document.getElementById('polites-fontes-lista');
      if (!el) return;
      const m = window.POLITES_MANIFEST;
      if (!m || !m.fontes) {
        el.innerHTML = '<span class="text-amber-300">modo arquivo local (fallback .js) — idade do dado não verificável; sirva por HTTP para o manifesto honesto</span>';
        return;
      }
      const agoraMs = Date.now();
      const partes = Object.entries(m.fontes).map(([nome, f]) => {
        const idadeH = (agoraMs - new Date(f.coletado_em).getTime()) / 36e5;
        let cls = 'text-emerald-300', selo = 'ok';
        if (f.status === 'falha') { cls = 'text-red-300'; selo = 'FALHA — base anterior mantida'; }
        else if (f.status === 'referencia') { cls = 'text-amber-300'; selo = 'referência não verificada'; }
        else if (idadeH > 36 && nome !== 'fluxo') { cls = 'text-amber-300'; selo = `dado velho (${idadeH.toFixed(0)}h)`; }
        const quando = new Date(f.coletado_em).toLocaleString('pt-BR');
        return `<span class="${cls}">${nome}: ${selo}</span> <span class="text-gray-500">ref ${f.referencia || '--'} · coletado ${quando}</span>`;
      });
      el.innerHTML = partes.join(' <span class="text-gray-700">|</span> ');
    }

    // Enquadramento : sem campo separado de "carteira
    // registrada" antes da composição. Os saldos por categoria da carteira
    // gerenciável vivem na tabela de balanceamento (semeados de
    // data/carteira.json); aqui ficam só (1) a previdência complementar como
    // categoria própria fora do cômputo geral, com aporte específico e
    // evolução, e (2) o detalhe recolhível por posição, sem duplicar totais.
    const STORAGE_KEY_PREVIDENCIA = 'POLITES_PREVIDENCIA_SEPARADA_V1';
    function politesPrevidenciaEstado(c) {
      const per = (c && c.perimetro && c.perimetro.previdencia_separada) || {};
      let local = {};
      try { local = JSON.parse(localStorage.getItem(STORAGE_KEY_PREVIDENCIA) || '{}'); } catch (e) {}
      return {
        aporteMensal: local.aporteMensal != null ? local.aporteMensal : ((per.aporte_especifico || {}).valor_mensal ?? ''),
        evolucaoLocal: Array.isArray(local.evolucaoLocal) ? local.evolucaoLocal : [],
        evolucaoBase: Array.isArray(per.evolucao) ? per.evolucao : []
      };
    }
    function politesSalvarPrevidencia(estado) {
      try { localStorage.setItem(STORAGE_KEY_PREVIDENCIA, JSON.stringify(estado)); } catch (e) {}
    }
    function politesAlterarAportePrevidencia(valor) {
      const estado = politesPrevidenciaEstado(window.POLITES_CARTEIRA);
      estado.aporteMensal = valor === '' ? '' : Math.max(0, parseFloat(valor) || 0);
      politesSalvarPrevidencia(estado);
      politesRenderCarteira();
    }
    function politesRegistrarEvolucaoPrevidencia() {
      const inpSaldo = document.getElementById('prev-novo-saldo');
      const inpAporte = document.getElementById('prev-aporte-periodo');
      const saldo = parseFloat(inpSaldo && inpSaldo.value);
      if (!saldo || saldo <= 0) { if (inpSaldo) inpSaldo.focus(); return; }
      const estado = politesPrevidenciaEstado(window.POLITES_CARTEIRA);
      estado.evolucaoLocal.push({ data: new Date().toISOString().slice(0, 10), saldo, aporte_no_periodo: inpAporte && inpAporte.value !== '' ? Math.max(0, parseFloat(inpAporte.value) || 0) : null, observacao: 'Registro local no painel; consolidar em data/carteira.json (perimetro.previdencia_separada.evolucao) pelo Muse/GitHub.' });
      politesSalvarPrevidencia(estado);
      politesRenderCarteira();
    }

    function politesRenderCarteira() {
      const c = window.POLITES_CARTEIRA;
      const boxPrev = document.getElementById('polites-previdencia-box');
      const boxDetalhe = document.getElementById('polites-carteira-detalhe');
      if (!c || (!boxPrev && !boxDetalhe)) return;
      const fmt = v => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      const precos = {};
      (window.FUNDAMENTUS_DATABASE || []).forEach(s => { precos[s.ticker] = s.price; });
      let totalGerenciavelPos = 0, totalPrevidencia = 0;
      const linhasGerenciavel = [], linhasPrev = [];
      (c.posicoes || []).forEach(p => {
        const preco = precos[p.ticker];
        const valor = p.valor_atual != null ? p.valor_atual : (preco != null ? preco * p.quantidade : null);
        const custo = p.preco_medio != null ? p.preco_medio * p.quantidade : null;
        const pl = (valor != null && custo) ? ((valor / custo - 1) * 100) : null;
        const ehPrev = p.fora_do_computo_gerenciavel || p.categoria_polites === 'previdencia';
        if (valor != null) { if (ehPrev) totalPrevidencia += valor; else totalGerenciavelPos += valor; }
        const linha = `<tr class="border-t border-gray-800"><td class="py-1 pr-3 font-bold text-white">${p.nome || p.ticker}</td>
          <td class="py-1 pr-3">${p.corretora || '--'}</td><td class="py-1 pr-3">${p.quantidade}</td>
          <td class="py-1 pr-3">${p.preco_medio != null ? 'R$ ' + p.preco_medio.toFixed(2) : '--'}</td>
          <td class="py-1 pr-3">${valor != null ? fmt(valor) : '--'}</td>
          <td class="py-1 ${pl != null && pl >= 0 ? 'text-emerald-300' : 'text-red-300'}">${pl != null ? (pl >= 0 ? '+' : '') + pl.toFixed(2) + '%' : '--'}</td></tr>`;
        (ehPrev ? linhasPrev : linhasGerenciavel).push(linha);
      });
      const caixa = Number(c.caixa_disponivel) || 0;
      const snapDetalhe = (typeof calcularSnapshotPatrimonial === 'function') ? calcularSnapshotPatrimonial() : null;
      const estDetalhe = snapDetalhe ? politesEstadoAcoes(snapDetalhe) : null;
      const totalGerenciavel = snapDetalhe ? snapDetalhe.totalAtual : (totalGerenciavelPos + caixa);
      const totalFamilia = totalGerenciavel + totalPrevidencia;
      const estado = politesPrevidenciaEstado(c);
      const evolucao = [...estado.evolucaoBase, ...estado.evolucaoLocal].sort((a, b) => String(a.data).localeCompare(String(b.data)));
      const ultimoSaldo = evolucao.length ? Number(evolucao[evolucao.length - 1].saldo) : totalPrevidencia;
      const primeiroSaldo = evolucao.length ? Number(evolucao[0].saldo) : totalPrevidencia;
      const varEvolucao = primeiroSaldo > 0 ? ((ultimoSaldo / primeiroSaldo - 1) * 100) : 0;
      const aporteMensal = parseFloat(estado.aporteMensal) || 0;

      if (boxPrev) {
        boxPrev.innerHTML = `<div class="rounded-lg border border-purple-500/40 bg-purple-950/15 px-3 py-2.5 space-y-2">
          <div class="flex flex-wrap gap-x-4 gap-y-1 items-baseline text-[11px]">
            <strong class="text-purple-300 uppercase tracking-wider">Previdência complementar (separada) — categoria própria, fora do cômputo geral</strong>
            <span>Saldo: <strong class="text-white">${fmt(totalPrevidencia)}</strong></span>
            <span class="text-gray-400">${totalFamilia > 0 ? (totalPrevidencia / totalFamilia * 100).toFixed(2) : '0,0'}% do patrimônio da família (${fmt(totalFamilia)})</span>
            <span class="text-gray-400">Carteira gerenciável (tabela acima): <strong class="text-white">${fmt(totalGerenciavel)}</strong></span>
            ${c.exemplo ? '<span class="text-red-300 font-bold">EXEMPLO — sem dados reais</span>' : ''}
          </div>
          <div class="flex flex-wrap items-center gap-2 text-[11px] font-mono">
            <label class="text-purple-200">Aporte específico mensal R$:
              <input type="number" min="0" step="0.01" value="${Number(estado.aporteMensal || 0).toFixed(2)}" placeholder="manter nível atual"
                     onchange="politesAlterarAportePrevidencia(this.value)"
                     class="w-28 bg-gray-950 border border-purple-500/40 focus:border-purple-300 rounded px-2 py-0.5 text-right text-white outline-none">
            </label>
            <span class="text-gray-400">${aporteMensal > 0 ? `Projeção simples 12 meses só de aportes: +${fmt(aporteMensal * 12)} (sem rentabilidade)` : 'Valor a informar; fora da régua de aportes da carteira gerenciável'}</span>
          </div>
          <div class="flex flex-wrap items-center gap-2 text-[11px] font-mono">
            <span class="text-gray-300">Registrar evolução:</span>
            <input type="number" min="0" step="100" id="prev-novo-saldo" placeholder="Novo saldo R$" class="w-32 bg-gray-950 border border-gray-700 focus:border-purple-300 rounded px-2 py-0.5 text-right text-white outline-none">
            <input type="number" min="0" step="50" id="prev-aporte-periodo" placeholder="Aporte no período R$" class="w-40 bg-gray-950 border border-gray-700 focus:border-purple-300 rounded px-2 py-0.5 text-right text-white outline-none">
            <button type="button" onclick="politesRegistrarEvolucaoPrevidencia()" class="px-2 py-0.5 rounded bg-purple-600/80 hover:bg-purple-500 text-white font-bold transition">Registrar</button>
            <span class="text-gray-500">Registro local; consolidação no arquivo versionado pelo Muse/GitHub.</span>
          </div>
          <div class="text-[11px] text-gray-300">
            <span class="font-bold text-purple-200">Evolução:</span>
            ${evolucao.map(e => `<span class="inline-block mr-3 font-mono">${e.data}: <strong class="text-white">${fmt(Number(e.saldo) || 0)}</strong>${e.aporte_no_periodo != null ? ` <span class="text-gray-500">(aporte ${fmt(Number(e.aporte_no_periodo))})</span>` : ''}</span>`).join('')}
            ${evolucao.length > 1 ? `<span class="${varEvolucao >= 0 ? 'text-emerald-300' : 'text-red-300'} font-mono">${varEvolucao >= 0 ? '+' : ''}${varEvolucao.toFixed(2)}% desde ${evolucao[0].data}</span>` : ''}
          </div>
          <details>
            <summary class="cursor-pointer text-[10px] font-bold text-purple-200 uppercase tracking-wider">Certificados da previdência</summary>
            <table class="w-full text-left mt-1 text-[11px]"><thead><tr class="text-gray-500"><th class="pr-3">Ativo</th><th class="pr-3">Instituição</th><th class="pr-3">Qtd</th><th class="pr-3">Preço médio</th><th class="pr-3">Valor</th><th>Resultado</th></tr></thead>
            <tbody>${linhasPrev.join('')}</tbody></table>
          </details>
        </div>`;
      }
      if (boxDetalhe) {
        const prov = (c.proventos || []).reduce((a, p) => a + p.valor, 0);
        const reconciliacaoAcoes = estDetalhe ? Math.round(((estDetalhe.aportesTotal || 0) + (estDetalhe.custodiaDelta || 0) + (estDetalhe.ajusteManual || 0)) * 100) / 100 : 0;
        boxDetalhe.innerHTML = `<div class="text-[11px] text-gray-400 mb-1">Fonte: data/carteira.json (versionado) · atualizado ${c.atualizado_em || '--'} · caixa disponível ${fmt(caixa)} incluído na categoria Liquidez da tabela · proventos registrados ${fmt(prov)}.${estDetalhe ? ` Ações: atual ${fmt(estDetalhe.atual)} de meta ${fmt(estDetalhe.metaValor)} (${estDetalhe.pctMeta.toFixed(2)}%; falta ${fmt(estDetalhe.falta)}).` : ''} Edição pelo Muse ou no GitHub, lida igual em qualquer equipamento.</div>
          <table class="w-full text-left text-[11px]"><thead><tr class="text-gray-500"><th class="pr-3">Ativo</th><th class="pr-3">Instituição</th><th class="pr-3">Qtd</th><th class="pr-3">Preço médio</th><th class="pr-3">Valor</th><th>Resultado</th></tr></thead>
          <tbody>${linhasGerenciavel.join('')}${Math.abs(reconciliacaoAcoes) >= 0.01 ? `<tr class="border-t border-gray-800"><td class="py-1 pr-3 font-bold text-emerald-300">Aportes/ajustes em Ações (painel/custódia)</td><td class="py-1 pr-3">POLITES</td><td class="py-1 pr-3">—</td><td class="py-1 pr-3">—</td><td class="py-1 pr-3">${fmt(reconciliacaoAcoes)}</td><td class="py-1 text-gray-500">fonte única</td></tr>` : ''}</tbody></table>`;
      }
    }

    window.onload = async () => {
      await window.POLITES_BOOT;
      politesRenderStatusFontes();
      politesRenderCarteira();
      carregarTransacoesDoStorage();
      renderizarPainelInicial();
      const manualVigente = typeof politesRestaurarDriversManuais === 'function' ? politesRestaurarDriversManuais() : false;
      aplicarRetroalimentacaoIntermercados(!manualVigente && document.getElementById('painel-auto-feed')?.checked !== false);
      propagarBalanceamentoParaTodasAbas(true);
      executarOtimizacaoGeral();
      renderizarChecklistPrePregao();
      renderizarAbaRacional();
    };
