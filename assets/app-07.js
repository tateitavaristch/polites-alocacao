    // =====================================================================
    // ABA PRIORIDADES — REGRAS DINÂMICAS DE APORTES E MIGRAÇÕES
    // (plano de transição aprovado por usuário em 20/12/2026)
    //
    // Nada aqui é texto fixo de "prioridade do momento": estágio, buracos,
    // excessos, próxima entrada, próxima saída, régua de aporte e portões
    // são recalculados da carteira real a cada propagação — a mesma fonte
    // de verdade do Painel Inicial e do Cockpit (calcularSnapshotPatrimonial
    // + politesEstadoAcoes). Realocar saldos, registrar aporte (Painel ou
    // Cockpit), efetivar aporte geral ou alternar a carteira da subcarteira
    // dentro/fora muda as regras exibidas na hora.
    //
    // Regras do plano:
    //  Entradas: 1) Internacional até o portão de 10%; 2) Ações BR até a
    //  meta; 3) Cambial/Ouro (o ETF global já dá exposição cambial);
    //  4) BTC por último, até o teto. Zero aporte novo em categoria acima
    //  do alvo enquanto houver buraco prioritário.
    //  Saídas: caixa da aplicação automática -> poupança (migração após o
    //  aniversário) -> proventos de FIIs redirecionados -> fundos RF pós
    //  só por diluição -> FIIs feeder por último. Não saem: previdência da
    //  previdência separada (fora do cômputo, aporte mantido) e BTC.
    //  Régua por estágio (por R$ 10 mil): A (intl <10%) 8/2; B (intl
    //  10-18%) 5/3/2; C (intl >18%) 4/2/3/1 com BTC até o teto.
    //  Metas usadas: as do snapshot (tilt/crítico/fixas/personalizadas);
    //  o tilt muda buracos e ritmo, a ordem de entrada segue a do plano.
    // =====================================================================
    const POLITES_PRIORIDADES_ORDEM_ENTRADA = ['rv_multi_etf', 'acoes', 'cambial_ouro', 'alternativo_btc'];
    const POLITES_PRIORIDADES_PORTAO_INTL_A = 10;
    const POLITES_PRIORIDADES_PORTAO_INTL_B = 18;

    function politesPrioridadesMetas(snap) {
      // Prioridades ouve o tilt (auditoria 26/12/2026): metas são as do
      // snapshot — dinâmicas com tilt/crítico, fixas ou personalizadas —
      // a mesma fonte do Painel. Mudar driver muda buracos e régua.
      const metas = {};
      MACRO_ALLOC_BUCKETS.forEach(b => {
        metas[b.id] = snap && snap.rows[b.id] ? snap.rows[b.id].metaMomentoPct : b.metaPct;
      });
      return metas;
    }

    function politesPrioridadesEstagio(intlPct, acoesPct, metaAcoesPct) {
      if (intlPct < POLITES_PRIORIDADES_PORTAO_INTL_A) {
        return { id: 'A', nome: 'A — fechar o zero', condicao: `Internacional ${intlPct.toFixed(2)}% < portão de 10,00%`,
          pesos: { rv_multi_etf: 0.8, acoes: 0.2 },
          descricao: 'Concentrar no estrangeiro antes de fechar a meta de ações: é o maior buraco e a única proteção em zero.' };
      }
      if (intlPct <= POLITES_PRIORIDADES_PORTAO_INTL_B) {
        return { id: 'B', nome: 'B — equilibrar', condicao: `Internacional ${intlPct.toFixed(2)}% entre 10,00% e 18,00%${acoesPct < metaAcoesPct ? `; ações ${acoesPct.toFixed(2)}% abaixo da meta de ${metaAcoesPct.toFixed(2)}%` : '; ações já na meta'}`,
          pesos: { rv_multi_etf: 0.5, acoes: 0.3, cambial_ouro: 0.2 },
          descricao: 'Exterior continua primeiro, ações ganham ritmo e cambial/ouro entra como complemento.' };
      }
      return { id: 'C', nome: 'C — completar', condicao: `Internacional ${intlPct.toFixed(2)}% > 18,00%`,
        pesos: { rv_multi_etf: 0.4, acoes: 0.2, cambial_ouro: 0.3, alternativo_btc: 0.1 },
        descricao: 'Completar cambial/ouro e BTC até o teto, mantendo o internacional rumo à meta.' };
    }

    // Distribui um aporte novo em tranches, recalculando estágio e buracos
    // a cada tranche: cruzar um portão muda a régua no meio da distribuição.
    // Categoria na/acima da meta não recebe; a fatia dela flui para a
    // próxima prioridade com buraco (depois, liquidez/RF/FIIs se abaixo).
    function politesPrioridadesDistribuirAporte(valor, saldosIniciais, totalInicial, metas) {
      const distribuicao = {};
      MACRO_ALLOC_BUCKETS.forEach(b => { distribuicao[b.id] = 0; });
      const montante = Math.max(0, Number(valor) || 0);
      if (montante <= 0 || totalInicial <= 0) {
        return { distribuicao, saldosFinais: { ...saldosIniciais }, totalFinal: totalInicial, estagiosPercorridos: [] };
      }
      const saldos = { ...saldosIniciais };
      const totalFinal = totalInicial + montante;
      const alvoFinal = id => totalFinal * ((metas[id] || 0) / 100);
      const tranche = Math.max(10, montante / 1000);
      const estagios = [];
      let restante = montante;
      let guard = 0;
      while (restante > 0.005 && guard++ < 5000) {
        const passo = Math.min(tranche, restante);
        const totalAgora = MACRO_ALLOC_BUCKETS.reduce((a, b) => a + (saldos[b.id] || 0), 0);
        const intlPct = totalAgora > 0 ? (saldos.rv_multi_etf / totalAgora) * 100 : 0;
        const acoesPct = totalAgora > 0 ? (saldos.acoes / totalAgora) * 100 : 0;
        const estagio = politesPrioridadesEstagio(intlPct, acoesPct, metas.acoes || 10);
        if (!estagios.length || estagios[estagios.length - 1] !== estagio.id) estagios.push(estagio.id);
        const comBuraco = id => (saldos[id] || 0) < alvoFinal(id) - 0.01;
        let pesos = Object.entries(estagio.pesos).filter(([id]) => comBuraco(id));
        if (!pesos.length) {
          const proxima = [...POLITES_PRIORIDADES_ORDEM_ENTRADA, 'disp_poup_di', 'fundos_rf', 'fii_debentures'].find(comBuraco);
          pesos = proxima ? [[proxima, 1]] : [['disp_poup_di', 1]];
        }
        const somaPesos = pesos.reduce((a, [, p]) => a + p, 0) || 1;
        pesos.forEach(([id, p]) => {
          const v = passo * (p / somaPesos);
          saldos[id] = (saldos[id] || 0) + v;
          distribuicao[id] += v;
        });
        restante -= passo;
      }
      MACRO_ALLOC_BUCKETS.forEach(b => { distribuicao[b.id] = politesRound2(distribuicao[b.id]); });
      return { distribuicao, saldosFinais: saldos, totalFinal, estagiosPercorridos: estagios };
    }

    function politesPrioridadesEstado(snap, opts) {
      opts = opts || {};
      const est = opts.est || politesEstadoAcoes(snap);
      const metas = politesPrioridadesMetas(snap);
      const total = snap.totalAtual;
      const saldos = {};
      MACRO_ALLOC_BUCKETS.forEach(b => { saldos[b.id] = parseFloat(snap.rows[b.id].curVal) || 0; });
      // Ações pela posição COMPUTADA (alternador da subcarteira): dentro, os
      // R$ 400/mês em subcarteira separada abatem o buraco; fora, correm em paralelo e o
      // buraco de ações é o da meta inteira. Totais gerais não mudam.
      saldos.acoes = est.atual;
      const linhas = {};
      MACRO_ALLOC_BUCKETS.forEach(b => {
        const atual = saldos[b.id];
        const pct = total > 0 ? (atual / total) * 100 : 0;
        const alvo = total * ((metas[b.id] || 0) / 100);
        linhas[b.id] = {
          bucket: b, atual: politesRound2(atual), pct, metaPct: metas[b.id] || 0,
          alvo: politesRound2(alvo), buraco: politesRound2(Math.max(0, alvo - atual)),
          excesso: politesRound2(Math.max(0, atual - alvo))
        };
      });
      const estagio = politesPrioridadesEstagio(linhas.rv_multi_etf.pct, linhas.acoes.pct, metas.acoes || 10);
      const entradas = POLITES_PRIORIDADES_ORDEM_ENTRADA.map((id, i) => ({
        ordem: i + 1, id, ...linhas[id],
        status: linhas[id].buraco > 0.01 ? 'aberta' : 'meta atingida'
      }));
      const proximaEntrada = entradas.find(e => e.buraco > 0.01) || null;

      // Componentes das saídas, da carteira registrada + fonte única.
      const c = window.POLITES_CARTEIRA || {};
      const posicao = ticker => {
        const p = (c.posicoes || []).find(x => x.ticker === ticker);
        return p ? (Number(p.valor_atual) || 0) : 0;
      };
      const caixaRegistrado = opts.caixaRegistrado != null ? opts.caixaRegistrado : (Number(c.caixa_disponivel) || 0);
      // Caixa consumido numa realocação (liquidez cai para o nível da
      // poupança) deixa de aparecer como saída ativa: o disponível é o
      // menor entre o registrado menos aportes via caixa e o que a
      // liquidez atual tem acima da poupança.
      const poupancaRegistrada = posicao('POUPANCA-ITAU');
      const caixaDisponivel = Math.max(0, Math.min(
        caixaRegistrado - (est.deducaoCaixa || 0),
        linhas.disp_poup_di.atual - poupancaRegistrada));
      const poupanca = opts.poupanca != null ? opts.poupanca
        : Math.min(Math.max(0, linhas.disp_poup_di.atual - caixaDisponivel), posicao('POUPANCA-ITAU') || Math.max(0, linhas.disp_poup_di.atual - caixaDisponivel));
      const proventos = (c.proventos || []).reduce((a, p) => a + (Number(p.valor) || 0), 0);
      const fiisPosicoes = (c.posicoes || []).filter(p => p.categoria_polites === 'fii_debentures');
      const maiorFii = fiisPosicoes.length
        ? fiisPosicoes.reduce((a, p) => ((Number(p.valor_atual) || 0) > (Number(a.valor_atual) || 0) ? p : a))
        : null;
      const previdencia = (c.posicoes || [])
        .filter(p => p.fora_do_computo_gerenciavel || p.categoria_polites === 'previdencia')
        .reduce((a, p) => a + (Number(p.valor_atual) || 0), 0);

      // Migração do caixa (total constante): internacional até o portão de
      // 10%, depois ações até a meta, cambial/ouro, BTC; sobra fica liquidez.
      const migracaoCaixa = { rv_multi_etf: 0, acoes: 0, cambial_ouro: 0, alternativo_btc: 0, sobraLiquidez: 0 };
      let caixaRestante = caixaDisponivel;
      const tetoIntlPortao = Math.max(0, total * (POLITES_PRIORIDADES_PORTAO_INTL_A / 100) - linhas.rv_multi_etf.atual);
      [['rv_multi_etf', tetoIntlPortao], ['acoes', linhas.acoes.buraco],
       ['cambial_ouro', linhas.cambial_ouro.buraco], ['alternativo_btc', linhas.alternativo_btc.buraco]
      ].forEach(([id, teto]) => {
        const v = Math.min(caixaRestante, Math.max(0, teto));
        migracaoCaixa[id] = politesRound2(v);
        caixaRestante -= v;
      });
      migracaoCaixa.sobraLiquidez = politesRound2(Math.max(0, caixaRestante));

      const saidas = [
        { ordem: 1, id: 'caixa', titulo: 'Caixa em aplicação automática (XP)',
          valor: politesRound2(caixaDisponivel),
          status: caixaDisponivel > 0.01 ? 'ativa — sai primeiro' : 'concluída/indisponível',
          detalhe: 'Fricção zero; custo de oportunidade enquanto parado. Financia o portão internacional e depois ações.' },
        { ordem: 2, id: 'poupanca', titulo: 'Poupança → liquidez DI/Tesouro Selic',
          valor: politesRound2(poupanca),
          status: poupanca > 0.01 ? 'migração após o aniversário' : 'concluída/indisponível',
          detalhe: 'Sem IR na saída após o aniversário mensal. É migração de função (reserva remunerada), não fonte para os buracos além do excesso de liquidez.' },
        { ordem: 3, id: 'proventos_fii', titulo: 'Proventos dos FIIs redirecionados',
          valor: politesRound2(proventos),
          status: 'regra permanente',
          detalhe: 'Não reinvestir na origem: cada provento segue a régua do estágio vigente para os buracos.' },
        { ordem: 4, id: 'fundos_rf', titulo: 'Fundos RF pós-fixados — só por diluição',
          valor: linhas.fundos_rf.excesso,
          status: linhas.fundos_rf.excesso > 0.01 ? 'excesso em diluição' : 'na faixa',
          detalhe: 'Resgate tem come-cotas/IR; nunca resgatar para acelerar a transição. Novos aportes de RF preferem título direto/LCA.' },
        { ordem: 5, id: 'fiis', titulo: 'FIIs feeder — últimos a vender, se vender',
          valor: linhas.fii_debentures.excesso,
          status: linhas.fii_debentures.excesso > 0.01 ? 'excesso em diluição' : 'na faixa',
          detalhe: `Rendimentos isentos; ajuste por diluição e proventos. Se a banda anual mandar aparar, começar pela maior concentração${maiorFii ? ` (${maiorFii.nome})` : ''}.` }
      ];
      const proximaSaida = saidas.find(s => s.valor > 0.01 && (s.id === 'caixa' || s.id === 'poupanca')) || null;

      const faltaPortaoA = politesRound2(Math.max(0, total * (POLITES_PRIORIDADES_PORTAO_INTL_A / 100) - linhas.rv_multi_etf.atual));
      const faltaPortaoB = politesRound2(Math.max(0, total * (POLITES_PRIORIDADES_PORTAO_INTL_B / 100) - linhas.rv_multi_etf.atual));
      return {
        total: politesRound2(total), metas, saldos, linhas, estagio, entradas, proximaEntrada,
        saidas, proximaSaida, caixaDisponivel: politesRound2(caixaDisponivel),
        poupanca: politesRound2(poupanca), migracaoCaixa, previdencia: politesRound2(previdencia),
        faltaPortaoA, faltaPortaoB, estAcoes: est,
        buracosTotal: politesRound2(entradas.reduce((a, e) => a + e.buraco, 0)),
        excessosTotal: politesRound2(MACRO_ALLOC_BUCKETS.reduce((a, b) => a + linhas[b.id].excesso, 0))
      };
    }

    function politesPrioridadesAlterarAporte(val) {
      try { localStorage.setItem('POLITES_PRIORIDADES_APORTE', String(Math.max(0, parseFloat(val) || 0))); } catch (e) {}
      renderizarAbaPrioridades();
    }

    function renderizarAbaPrioridades(snapOpt) {
      const box = document.getElementById('prioridades-dinamico');
      if (!box) return;
      const snap = snapOpt || calcularSnapshotPatrimonial();
      const pr = politesPrioridadesEstado(snap);
      const fmt = v => `R$ ${(Number(v) || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      const pct1 = v => `${(Number(v) || 0).toFixed(2).replace('.', ',')}%`;
      const nome = id => (MACRO_ALLOC_BUCKETS.find(b => b.id === id) || {}).curto || id;
      const cor = id => (MACRO_ALLOC_BUCKETS.find(b => b.id === id) || {}).cor || '#9CA3AF';

      let aporteInformado = 10000;
      try {
        const salvo = localStorage.getItem('POLITES_PRIORIDADES_APORTE');
        if (salvo !== null && salvo !== '') aporteInformado = Math.max(0, parseFloat(salvo) || 0);
        else if (snap.novoAporte > 0) aporteInformado = snap.novoAporte;
      } catch (e) {}
      const inp = document.getElementById('prioridades-aporte-valor');
      if (inp && document.activeElement !== inp) inp.value = aporteInformado ? Number(aporteInformado).toFixed(2) : '';

      const regua10k = politesPrioridadesDistribuirAporte(10000, pr.saldos, pr.total, pr.metas);
      const distInformado = politesPrioridadesDistribuirAporte(aporteInformado, pr.saldos, pr.total, pr.metas);
      const intlPctDepois = distInformado.totalFinal > 0
        ? (distInformado.saldosFinais.rv_multi_etf / distInformado.totalFinal) * 100 : 0;
      const acoesPctDepois = distInformado.totalFinal > 0
        ? (distInformado.saldosFinais.acoes / distInformado.totalFinal) * 100 : 0;
      const estagioDepois = politesPrioridadesEstagio(intlPctDepois, acoesPctDepois, pr.metas.acoes || 10);
      const chipsDist = dist => Object.entries(dist)
        .filter(([, v]) => v >= 0.01)
        .sort((a, b) => b[1] - a[1])
        .map(([id, v]) => `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-900/90 border border-emerald-500/40"><span class="w-2 h-2 rounded-full" style="background:${cor(id)}"></span><strong class="text-white">${nome(id)}</strong><span class="text-emerald-400 font-black">+${fmt(v)}</span></span>`)
        .join(' ') || '<span class="text-gray-500">Informe um valor acima de zero.</span>';

      const linhasTabela = MACRO_ALLOC_BUCKETS.map(b => {
        const l = pr.linhas[b.id];
        const desvio = l.buraco > 0.01
          ? `<span class="text-blue-300 font-bold">buraco ${fmt(l.buraco)}</span>`
          : (l.excesso > 0.01 ? `<span class="text-amber-300 font-bold">excesso ${fmt(l.excesso)}</span>` : '<span class="text-emerald-300 font-bold">na meta</span>');
        const barra = l.metaPct > 0 ? Math.min(100, (l.pct / l.metaPct) * 100) : 0;
        return `<tr class="border-t border-gray-800">
          <td class="py-1.5 pr-3"><span class="inline-block w-2 h-2 rounded-full mr-1.5" style="background:${b.cor}"></span><strong class="text-white">${b.nome}</strong></td>
          <td class="py-1.5 pr-3 text-right font-mono">${fmt(l.atual)}</td>
          <td class="py-1.5 pr-3 text-right font-mono">${pct1(l.pct)}</td>
          <td class="py-1.5 pr-3 text-right font-mono text-amber-300">${pct1(l.metaPct)} (${fmt(l.alvo)})</td>
          <td class="py-1.5 pr-3"><div class="h-1.5 w-24 rounded bg-gray-800 overflow-hidden"><div class="h-full" style="width:${barra.toFixed(1)}%;background:${b.cor}"></div></div></td>
          <td class="py-1.5 text-right">${desvio}</td></tr>`;
      }).join('');

      const entradasHtml = pr.entradas.map(e => `<div class="flex flex-wrap gap-x-3 gap-y-0.5 items-baseline px-3 py-2 rounded-lg border ${pr.proximaEntrada && e.id === pr.proximaEntrada.id ? 'border-emerald-500/50 bg-emerald-950/20' : 'border-gray-800 bg-gray-900/50'}">
          <strong class="text-white">${e.ordem}º ${nome(e.id)}</strong>
          <span class="font-mono text-gray-300">${pct1(e.pct)} → meta ${pct1(e.metaPct)}</span>
          <span class="${e.buraco > 0.01 ? 'text-blue-300' : 'text-emerald-300'} font-bold">${e.buraco > 0.01 ? `faltam ${fmt(e.buraco)}` : 'meta atingida'}</span>
          ${pr.proximaEntrada && e.id === pr.proximaEntrada.id ? '<span class="text-[10px] font-black text-emerald-300 uppercase">próxima prioridade</span>' : ''}
        </div>`).join('');

      const saidasHtml = pr.saidas.map(s => `<div class="flex flex-wrap gap-x-3 gap-y-0.5 items-baseline px-3 py-2 rounded-lg border ${pr.proximaSaida && s.id === pr.proximaSaida.id ? 'border-amber-500/50 bg-amber-950/20' : 'border-gray-800 bg-gray-900/50'}">
          <strong class="text-white">${s.ordem}º ${s.titulo}</strong>
          <span class="font-mono text-gray-300">${fmt(s.valor)}</span>
          <span class="text-amber-300 font-bold">${s.status}</span>
          <span class="text-gray-400 w-full">${s.detalhe}</span>
        </div>`).join('');

      const mig = pr.migracaoCaixa;
      const migChips = [['rv_multi_etf', mig.rv_multi_etf], ['acoes', mig.acoes], ['cambial_ouro', mig.cambial_ouro], ['alternativo_btc', mig.alternativo_btc]]
        .filter(([, v]) => v >= 0.01)
        .map(([id, v]) => `<strong class="text-white">${nome(id)}</strong> <span class="text-emerald-400 font-bold">${fmt(v)}</span>`)
        .join(' · ') || 'sem caixa disponível para migrar';

      const portoesHtml = pr.estagio.id === 'A'
        ? `Ao atingir <strong class="text-white">10,00% internacional</strong> (faltam ${fmt(pr.faltaPortaoA)} na base atual), o estágio vira <strong class="text-white">B</strong>: a régua muda de 8/2 para 5/3/2 e cambial/ouro entra. Depois, aos <strong class="text-white">18,00%</strong> (faltam ${fmt(pr.faltaPortaoB)}), vira <strong class="text-white">C</strong>: 4/2/3/1 com BTC até o teto de ${pct1(pr.metas.alternativo_btc)}.`
        : (pr.estagio.id === 'B'
          ? `Ao atingir <strong class="text-white">18,00% internacional</strong> (faltam ${fmt(pr.faltaPortaoB)} na base atual), o estágio vira <strong class="text-white">C</strong>: a régua muda de 5/3/2 para 4/2/3/1 e o BTC entra até o teto de ${pct1(pr.metas.alternativo_btc)}. Se o internacional cair abaixo de 10,00%, volta ao estágio A (8/2) automaticamente.`
          : `Estágio final da transição: ao fechar os buracos, a régua vira manutenção por bandas (revisão anual ou desvio &gt; ~5,00 p.p.). Se o internacional cair para 18,00% ou menos, volta ao estágio B; abaixo de 10,00%, ao A — automaticamente.`);

      box.innerHTML = `
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-2">
          <div class="rounded-lg bg-gray-950/70 border border-amber-500/40 px-3 py-2.5">
            <div class="text-[10px] uppercase tracking-wider text-amber-300 font-bold">Estágio atual</div>
            <div class="text-lg font-black text-white">${pr.estagio.nome}</div>
            <div class="text-[11px] text-gray-400">${pr.estagio.condicao}. ${pr.estagio.descricao}</div>
          </div>
          <div class="rounded-lg bg-gray-950/70 border border-emerald-500/40 px-3 py-2.5">
            <div class="text-[10px] uppercase tracking-wider text-emerald-300 font-bold">Próxima prioridade de entrada</div>
            <div class="text-lg font-black text-white">${pr.proximaEntrada ? nome(pr.proximaEntrada.id) : 'Nenhuma — buracos fechados'}</div>
            <div class="text-[11px] text-gray-400">${pr.proximaEntrada ? `Faltam ${fmt(pr.proximaEntrada.buraco)} (${pct1(pr.proximaEntrada.pct)} → ${pct1(pr.proximaEntrada.metaPct)}). Buracos totais: ${fmt(pr.buracosTotal)}.` : 'Manutenção por bandas e aportes na meta.'}</div>
          </div>
          <div class="rounded-lg bg-gray-950/70 border border-amber-500/40 px-3 py-2.5">
            <div class="text-[10px] uppercase tracking-wider text-amber-300 font-bold">Próxima saída / migração</div>
            <div class="text-lg font-black text-white">${pr.proximaSaida ? pr.proximaSaida.titulo : 'Nenhuma imediata'}</div>
            <div class="text-[11px] text-gray-400">${pr.proximaSaida ? `${fmt(pr.proximaSaida.valor)} · ${pr.proximaSaida.status}.` : 'Excessos se corrigem por diluição e proventos redirecionados.'}</div>
          </div>
        </div>

        <div class="overflow-x-auto rounded-lg border border-gray-800">
          <table class="w-full text-left">
            <thead><tr class="text-gray-500 uppercase text-[10px]">
              <th class="py-1.5 px-3">Categoria (gerenciável ${fmt(pr.total)})</th>
              <th class="py-1.5 pr-3 text-right">Atual</th><th class="py-1.5 pr-3 text-right">Atual %</th>
              <th class="py-1.5 pr-3 text-right">Meta</th><th class="py-1.5 pr-3">Progresso</th>
              <th class="py-1.5 pr-3 text-right">Buraco / excesso</th></tr></thead>
            <tbody>${linhasTabela}</tbody>
          </table>
        </div>
        <div class="text-[11px] text-gray-500">Ações pela posição computada do Cockpit: Subcarteira separada ${pr.estAcoes.subcarteiraDentro ? '<strong class="text-amber-300">dentro</strong> — aportes de R$ 400,00/mês abatem o buraco de ações' : '<strong class="text-amber-300">fora</strong> — correm em paralelo e o buraco de ações é o da meta inteira'} (alternador no Cockpit; totais gerais intactos). Previdência separada (${fmt(pr.previdencia)}) fora do cômputo, aporte mantido, não é excesso nem fonte.</div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div class="space-y-2">
            <h3 class="text-[11px] font-bold text-emerald-300 uppercase tracking-wider">Entradas — ordem dinâmica</h3>
            ${entradasHtml}
          </div>
          <div class="space-y-2">
            <h3 class="text-[11px] font-bold text-amber-300 uppercase tracking-wider">Saídas / migrações — ordem dinâmica</h3>
            ${saidasHtml}
            <div class="text-[11px] text-gray-500 px-1">Não saem: previdência separada e BTC. Zero aporte novo em categoria acima do alvo enquanto houver buraco prioritário.</div>
          </div>
        </div>

        <div class="rounded-lg border border-gray-800 bg-gray-900/50 px-3 py-2.5 space-y-2">
          <h3 class="text-[11px] font-bold text-white uppercase tracking-wider">Régua do momento</h3>
          <div class="flex flex-wrap items-center gap-2"><span class="text-gray-400">Por R$ 10.000,00 de aporte novo:</span> ${chipsDist(regua10k.distribuicao)}</div>
          <div class="flex flex-wrap items-center gap-2"><span class="text-gray-400">Para o valor informado (${fmt(aporteInformado)}):</span> ${chipsDist(distInformado.distribuicao)}</div>
          <div class="text-[11px] text-gray-400">Projeção pós-aporte: internacional ${pct1(intlPctDepois)}, ações ${pct1(acoesPctDepois)}, estágio <strong class="text-white">${estagioDepois.nome}</strong>${distInformado.estagiosPercorridos.length > 1 ? ` — o aporte cruza portão no caminho (${distInformado.estagiosPercorridos.join(' → ')}) e a régua muda nas tranches seguintes` : ''}. Aporte novo aumenta a base, por isso os percentuais sobem menos que numa migração.</div>
          <div class="text-[11px] text-gray-400">Migração do caixa disponível (${fmt(pr.caixaDisponivel)}, total constante): ${migChips}${mig.sobraLiquidez >= 0.01 ? ` · sobra em liquidez <strong class="text-white">${fmt(mig.sobraLiquidez)}</strong>` : ''}.</div>
        </div>

        <div class="rounded-lg border border-purple-500/30 bg-purple-950/10 px-3 py-2.5 text-[11px] text-gray-300">
          <strong class="text-purple-300 uppercase tracking-wider">O que muda no próximo portão:</strong> ${portoesHtml}
          <span class="text-gray-500">As regras se reescrevem sozinhas conforme a carteira é realocada: saldos do Painel, aportes registrados, proventos e o alternador da subcarteira alimentam este cálculo pela mesma fonte de verdade. Análise informativa em categorias/veículos genéricos (internacional em grandes gestoras globais, filtro Vanguard/BlackRock), sem ordem de compra/venda.</span>
        </div>`;
    }

    if (typeof window !== 'undefined') {
      window.politesPrioridadesEstado = politesPrioridadesEstado;
      window.politesPrioridadesDistribuirAporte = politesPrioridadesDistribuirAporte;
      window.politesPrioridadesEstagio = politesPrioridadesEstagio;
      window.renderizarAbaPrioridades = renderizarAbaPrioridades;
      window.politesPrioridadesAlterarAporte = politesPrioridadesAlterarAporte;
    }
    if (typeof module !== 'undefined' && module.exports) {
      module.exports = { politesPrioridadesEstado, politesPrioridadesDistribuirAporte, politesPrioridadesEstagio };
    }
