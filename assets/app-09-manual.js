// MANUAL DO PAINEL: "?" em cada secao/ferramenta;
// clicar ou tocar abre janela com a logica completa de funcionamento,
// orientacao de uso, proximo passo e limites. Funciona em computador e
// celular (clique/toque, nao depende de passar o mouse).
// As explicacoes descrevem o motor como ele e: heuristica declarada,
// nunca ordem de compra/venda; decisao e execucao sao do usuario.
(function () {
  'use strict';
  // [chave, trecho do titulo na tela, titulo, logica, uso, proximo passo, limite]
  var MANUAL = [
  ['fontes','fontes','Barra de fontes',
   'Mostra o estado real de cada base que alimenta o painel (radar/intermercados, fluxo B3, Fundamentus, Cenário Brasil): ok, falha com base anterior mantida ou referência não verificada, com data da coleta e da referência. Dado com mais de 36h é marcado como velho.',
   'Antes de ler qualquer número, confira aqui se a base é de hoje. Se uma fonte falhou, o painel mantém a última base boa em vez de chutar — os números daquela frente estão defasados, não errados.',
   'Se algo estiver velho ou em falha, trate as leituras dependentes como provisórias e aguarde a próxima rotina (pré-pregão/pós-fechamento).',
   'Yahoo e Fundamentus são fontes não oficiais e podem quebrar sem aviso; fluxo B3 tem defasagem D+2.'],
  ['macro-strip','usd brl','Faixa macro (topo)',
   'Resumo de uma linha dos preços que resumem o ambiente: USD/BRL, EUR/USD, DXY, US 10Y, ouro, WTI e fluxo B3 D+2, mais a correlação histórica do dólar com cada subcarteira. É leitura de contexto, não motor: quem decide alocação são os drivers de tendência de fundo (médias de 3–6 meses).',
   'Use como termômetro rápido ao abrir o painel. Variação do dia aqui é timing (momento de entrada), nunca muda meta sozinha.',
   'Para decidir, desça para Tendência de fundo e Cenário Brasil; para o dia do aporte, veja Momento de entrada.',
   'Preço intradiário pode divergir do fechamento usado nas bases; o fluxo é D+2.'],
  ['kpi-gerenciavel','carteira gerenciavel','Carteira Gerenciável',
   'Soma da carteira que o balanceamento comanda, sem a previdência complementar separada (linha própria, fora do cômputo gerenciável). O selo mostra o modo vigente (Dinâmico = metas com tilt dos drivers; Fixa = metas-base). Pós-Aporte soma o valor informado em Disponível para Aporte.',
   'É a base de todos os percentuais do Painel. Se o total parecer errado, o problema está nas linhas de Composição ou em aporte registrado e ainda não consolidado.',
   'Confira a Composição por categoria; ajuste linhas lá, não aqui.',
   'Aportes registrados no painel vivem no navegador até serem consolidados em data/carteira.json.'],
  ['kpi-aporte','disponivel para aporte agora','Disponível para Aporte Agora',
   'Valor novo que você pretende aportar sem vender nada. Ao informar, o painel distribui esse valor pelas categorias abaixo da meta (Sugestão de Distribuição), recalcula pós-aporte e a falta para a meta de Ações em todas as abas.',
   'Digite o valor ou use os atalhos. Zero significa: leitura é só de migração entre categorias, sem dinheiro novo.',
   'Veja a Sugestão de Distribuição e depois Prioridades, que ordena o que entra primeiro.',
   'É simulação: nada é executado nem registrado até você efetivar na corretora e registrar a operação.'],
  ['kpi-liquidez','liquidez vs risco','Liquidez vs. Risco',
   'Compara quanto da carteira está em liquidez (DI/Tesouro Selic e caixa) versus renda variável/hedge, contra as metas vigentes. Liquidez é a munição para aportar em queda e a reserva que não pode faltar; risco é a parte que busca retorno e oscila.',
   'Se liquidez está muito acima da meta, há dinheiro parado rendendo CDI; muito abaixo, falta colchão e munição.',
   'O ajuste fino está em Composição: desvio com sinal e migração por categoria.',
   'Percentuais seguem o modo vigente; no cenário crítico a meta de liquidez muda junto com o tilt.'],
  ['kpi-prioridade','prioridade de balanceamento','Prioridade de Balanceamento',
   'Aponta a categoria mais distante da meta no momento — o primeiro destino natural do próximo aporte ou migração — e a meta de Ações em R$ como referência.',
   'É o atalho de leitura: comece por aqui para saber onde o dinheiro novo rende mais em direção à meta.',
   'Abra Prioridades para a ordem completa de entradas e saídas.',
   'Prioridade é distância da meta, não recomendação de ativo; o papel específico sai do Cockpit/cruzamento.'],
  ['modo-drivers-painel','tendencia de fundo alimenta a alocacao','Tendência de fundo — alimenta a alocação',
   'Os drivers de cenário (regime fiscal, juros BR, juros EUA, fluxo estrangeiro, commodities) lidos em médias e variações de 63/126 pregões (3–6 meses) e nível versus 1 ano. É esta camada que desloca as metas por categoria (tilt) e pode disparar o cenário crítico offshore de 50,00% exterior. Um dia ruim não muda o cenário.',
   'Leia o resumo: cada driver com sua evidência. No modo Dinâmico, as metas já vêm deslocadas; no modo Fixa, valem as metas-base e os drivers só afetam Cockpit/Greenblatt.',
   'Se discordar de um driver, ajuste manualmente nos seletores — o ajuste persiste e desliga o auto-feed até você religá-lo.',
   'Drivers são binários e heurísticos: USD/BRL a 5,41 ou 6,50 geram o mesmo estado; a intensidade aparece na evidência, não no tilt.'],
  ['momento-entrada','momento de entrada so timing','Momento de entrada — só timing',
   'Score de abertura, gap estimado e correlações de 30 pregões. Serve apenas para escolher o dia de um aporte já decidido pela tendência de fundo. Nunca alimenta metas, tilts ou cenário crítico — separação deliberada da sua filosofia.',
   'Use no dia em que for aportar: score favorável sugere executar; desfavorável sugere esperar dias, não mudar a alocação.',
   'Detalhe completo no Radar Global: checklist pré-pregão de 11 passos.',
   'Timing erra com frequência; ele otimiza o dia, não a decisão.'],
  ['cenario-brasil','cenario brasil plano de fundo vivo','Cenário Brasil — plano de fundo vivo',
   'Juros e expectativas do Brasil atualizados a cada rotina: Selic meta, CDI, IPCA/IPCA-15 (BCB), Focus do ano seguinte (Selic/IPCA/câmbio), curva do Tesouro Prefixado como proxy declarada da curva DI, juro real da NTN-B e EMBI+ com defasagem declarada. Alimenta o driver juros BR (Selic/DI), separado do juros EUA (US 10Y) — US 10Y nunca é rotulado como Selic. CDS 5 anos sem fonte gratuita confiável sai como sem dado, nunca estimado.',
   'Leia direção, não só nível: Focus caindo com Selic alta hoje indica ciclo de corte precificado, o que muda bolsa × renda fixa antes do fato.',
   'Cruze com os drivers: juros BR em alta pressiona FIIs e ações; juro real alto paga para esperar em NTN-B.',
   'Curva prefixada é proxy da DI, não a DI futura da B3; EMBI+ pode estar defasado (a tela declara).'],
  ['sugestao-distribuicao','sugestao de distribuicao do aporte','Sugestão de Distribuição do Aporte',
   'Distribui o valor de Disponível para Aporte pelas categorias abaixo da meta, proporcionalmente à falta de cada uma, sem vender nada. Mostra quanto vai para cada categoria e o percentual pós-aporte resultante.',
   'Informe o aporte no KPI e leia a distribuição. Se uma categoria já está acima da meta, ela recebe zero — aporte não piora desvio.',
   'Para a ordem de execução e o que migrar quando não há dinheiro novo, abra Prioridades.',
   'Distribui por categoria, não por ativo; dentro de Ações, quem entra sai do Cockpit/cruzamento.'],
  ['composicao','composicao atual balanceamento por categoria','Composição Atual & Balanceamento por Categoria',
   'A tabela-mãe do painel: por categoria, posição atual em R$, atual % com % da meta, meta desejada % com meta em R$ (base + tilt declarados), desvio atual−meta com sinal e rótulo (acima/abaixo/na meta), migração para a meta (+ entrar / − sair; com aporte, aporte sugerido + migração) e pós-migração/aporte %. Todas as metas somam 100,00% e os percentuais batem com a legenda.',
   'Edite saldos e linhas (+ Linha, +, ✕) quando a custódia mudar; edite a meta desejada para personalizar (persiste até reset). Botões: Metas Padrão restaura, Exemplo 400k simula, Na Meta zera desvios na simulação, Zerar limpa.',
   'Com os desvios claros, vá a Prioridades para ordenar aportes/migrações e ao Cockpit para os papéis de Ações.',
   'Meta personalizada desliga o cenário dinâmico na alocação até você resetar; a tela avisa o modo vigente.'],
  ['auditoria-critica','auditoria critica de eficiencia','Auditoria Crítica de Eficiência (Agente Crítico)',
   'Leitura crítica automática da carteira: concentrações, desvios grandes, liquidez ociosa e incoerências entre posição e cenário vigente. É um segundo par de olhos sobre os mesmos números, não um motor novo.',
   'Leia como lista de perguntas, não de ordens: cada alerta deve ser confirmado na Composição antes de virar ação.',
   'Se um alerta fizer sentido, trate na categoria correspondente e registre a decisão no Mindset.',
   'Heurística sobre os dados do painel; se a custódia estiver desatualizada, o alerta nasce torto.'],
  ['prioridades','prioridades aportes migracoes','Prioridades — Aportes & Migrações',
   'Ordena, com as metas já deslocadas pelos drivers (tilt), o que entra primeiro com dinheiro novo e o que sai/migra quando não há aporte. A régua do momento resume o cenário vigente e o ritmo sugerido. Mudar driver muda a ordem — Prioridades ouve o tilt.',
   'Com aporte definido, execute de cima para baixo até o valor acabar. Sem aporte, a lista de saídas mostra de onde tirar sem quebrar a tese.',
   'Dentro de Ações, os papéis vêm da Carteira Recomendada priorizada pelo cruzamento.',
   'Ordem é por distância da meta e cenário; não considera imposto nem liquidez de cada ativo — confira Custódia/IRPF antes de vender.'],
  ['prioridades-entradas','entradas ordem dinamica','Entradas — ordem dinâmica',
   'Fila de destinos do aporte, da maior falta relativa para a menor, já com o tilt dos drivers aplicado às metas.',
   'Aporte de cima para baixo; se o valor não cobre tudo, o que ficou para trás é a fila do próximo mês.',
   'Registre a execução em Custódia para a posição e a falta se compensarem em todas as abas.',
   'Falta grande não é urgência se o timing estiver ruim — o dia é do Momento de entrada.'],
  ['prioridades-saidas','saidas migracoes ordem dinamica','Saídas / migrações — ordem dinâmica',
   'Fila de origens para rebalancear sem dinheiro novo: categorias acima da meta, da maior sobra para a menor, com o valor de migração sugerido.',
   'Migre da maior sobra para a maior falta. Antes de vender, confira IRPF (isenção, prejuízo acumulado, come-cotas) e liquidez.',
   'Depois de migrar, registre em Custódia e confira o desvio na Composição.',
   'Migração tem custo tributário e de spread; desvio pequeno pode não valer a operação.'],
  ['prioridades-regua','regua do momento','Régua do momento',
   'Síntese do cenário vigente (drivers, crítico ativo ou não e motivo) e do ritmo de aporte que ele sugere: acelerar, manter ou segurar caixa.',
   'Use para calibrar o tamanho do aporte do mês, não para ligar/desligar a estratégia.',
   'Se o crítico estiver ativo, confira se a exposição exterior está mesmo em 50,00%.',
   'Régua é leitura do cenário binário; intensidade real está nas evidências dos drivers.'],
  ['cockpit-posicao','cockpit acoes posicao atual x meta','Cockpit Ações — posição atual x meta (fonte única)',
   'Posição de Ações e falta para a meta lidas da mesma fonte em todas as abas: custódia de data/carteira.json + aportes registrados no painel + delta de custódia sincronizado + ajuste manual explícito. Registrar aporte compensa na hora: posição sobe, falta cai, % da meta avança.',
   'É o orçamento de entrada em ações. O alternador da carteira separada muda só a posição computada do Cockpit, sem mexer nos totais gerais.',
   'Com a falta clara, veja Quais entram primeiro e a Carteira Recomendada.',
   'Aporte registrado no navegador precisa ser consolidado em carteira.json; ao consolidar, remova o lançamento local para não duplicar.'],
  ['subcarteiras','sub carteiras moneymaker','Sub-Carteiras MoneyMaker (Objetivos Distintos)',
   'Três teses de seleção de ações: 1 Valor/Qualidade/Moats (ROIC/ROE altos, compounders), 2 Renda/Dividendos (DY alto, concessões e fluxo recorrente), 3 Bunker Macro/Moeda Forte (dólar, ouro, exportadoras, hedge fiscal). Cada uma tem piso duro da tese: C1 exige ROIC ≥ 18,00% e ROE ≥ 15,00% e exclui ouro; C2 exige DY ≥ 7,50%; C3 só USD/exportadora, distinguindo USD verdadeiro de exportadora. O deslocamento macro tem teto: drivers ordenam dentro da tese, não apagam a tese.',
   'Escolha a tese pelo objetivo do dinheiro, não pelo humor do dia. Trocar de subcarteira não sobrescreve os drivers selecionados.',
   'Veja a Carteira Recomendada da tese escolhida e o cruzamento com a Greenblatt.',
   'Universo curado de 35 papéis com fundamentos de referência; a Greenblatt varre a B3 inteira e pode achar o que o Cockpit não vê.'],
  ['parametrizacao','parametrizacao filtros de selecao','Parametrização & Filtros de Seleção',
   'Capital de simulação, número de papéis, limite de preço e demais parâmetros que alimentam a seleção do Cockpit com auto-recálculo: mudou, a Carteira Recomendada, pesos e lotes recalculam na hora.',
   'Ajuste o capital para o valor real que pretende alocar em ações; o restante é filtro de universo, não de tese.',
   'Depois de parametrizar, confira Drivers e Filtros de Governança logo abaixo.',
   'Capital aqui é simulação do Cockpit; a falta oficial para a meta vem da fonte única do topo da aba.'],
  ['drivers-cenario','drivers de cenario correlacao','Drivers de Cenário & Correlação',
   'Os cinco drivers que deslocam a seleção: regime político-fiscal, juros BR (Selic/DI), juros EUA (US 10Y, separado e nunca rotulado como Selic), fluxo estrangeiro B3 e commodities globais (cesta de 6: ouro, WTI, Brent, minério, boi, trigo; alta com ≥ 4 acima da média longa). Cada papel tem sensibilidade vetorial a cada driver; o Vetor Macroeconômico resume o efeito líquido. Auto-feed aplica os drivers detectados pelas rotinas; ajuste manual persiste e desliga o auto-feed até religar.',
   'Confira se os seletores batem com a Tendência de fundo do Painel. Ajuste manual é para testar cenário, não para forçar papel favorito.',
   'Com drivers definidos, a Carteira Recomendada já está recalculada e priorizada pelo cruzamento.',
   'Sensibilidades são heurísticas declaradas por papel; driver binário não mede intensidade.'],
  ['filtros-governanca','filtros de governanca solvencia','Filtros de Governança & Solvência',
   'Travas duras da seleção: bonificar grandes fundos/dinastias fiduciárias (filtro declarado), excluir estatais em risco político, exigir balanço hígido (liquidez corrente > 1,35 ou caixa líquido) e trava anti-concentração de no máximo 1 papel por setor.',
   'Deixe ligados no uso normal. Desligar um filtro mostra o que ele estava barrando — útil para auditar, perigoso para decidir no impulso.',
   'Se um papel some da lista, é aqui ou no piso da tese que ele caiu.',
   'Bonificação é preferência declarada, não garantia; solvência usa o último balanço da base.'],
  ['carteira-recomendada','carteira recomendada otimizada','Carteira Recomendada Otimizada',
   'Seleção final do Cockpit já priorizada pelo desenho em tres listas: primeiro quem obedece aos drivers selecionados e mais se aproxima dos dois filtros (selo do cruzamento Cockpit × Greenblatt: passa nos dois → perto no outro → só um filtro), depois o percentil combinado. Cada papel mostra selo e posições (Cockpit #x · Greenblatt #y ou fora do universo) e peso com bônus de prioridade. Lotes cheios e fracionários para execução no home broker.',
   'Leia de cima para baixo: é a ordem de entrada sugerida dentro da tese e do capital parametrizado. Yield do cabeçalho é o DY ponderado da seleção.',
   'Registrar Compra na Custódia depois de executar; Copiar Boleta leva as ordens formatadas.',
   'É sugestão de análise, não ordem: decisão, preço e execução são seus, na sua corretora.'],
  ['composicao-papel','composicao por papel','Composição por Papel',
   'Detalhe da Carteira Recomendada papel a papel: peso, valor, quantidade, DY, múltiplos e o papel de cada um na tese.',
   'Confira se algum peso passa do seu limite por ativo (10,00%) e se o lote fracionário faz sentido no seu capital.',
   'Ajuste capital/número de papéis na Parametrização se a composição ficar concentrada demais.',
   'Preços são do último fechamento da base; confira o preço real antes de ordenar.'],
  ['exposicao-cambial','exposicao cambial moeda forte','Exposição Cambial & Moeda Forte',
   'Quanto da seleção está de fato em dólar/ouro (USD verdadeiro: BDR/ETF cambial e ouro) versus exportadora que só se beneficia do câmbio. A distinção evita superestimar a blindagem: exportadora é ação brasileira com receita em dólar, não dólar.',
   'Na tese Bunker, confira o USD verdadeiro; se estiver baixo, a proteção cambial é menor do que o rótulo sugere.',
   'Para hedge de verdade fora das ações, veja Internacional/Cambial-Ouro na Composição do Painel.',
   'Correlação com o dólar muda com o regime; exposição de hoje não é garantia de proteção amanhã.'],
  ['venda-call','venda de call otm coberta','Venda de CALL OTM Coberta (Financiamento)',
   'Sugestão de venda coberta de call fora do dinheiro sobre papéis da carteira: strike, prêmio estimado e retorno se exercido, para gerar renda extra sistemática sem vender a ação. Herda a seleção do Cockpit.',
   'Use só sobre papel que você aceita vender pelo strike. Confira liquidez da série e o calendário de proventos antes.',
   'Registre a venda coberta para acompanhar prêmio, vencimento e exercício.',
   'Prêmio é estimativa do modelo, não cotação firme; exercício antecipado e eventos corporativos podem surpreender.'],
  ['greenblatt-racional','racional greenblatt scanner de 16 multiplos','Racional Greenblatt — Scanner de 16 Múltiplos',
   'O segundo filtro, isolado de verdade: ranking só fundamentalista sobre a B3 (base Fundamentus), sem multiplicador macro — drivers não entram aqui, para a convergência com o Cockpit ser confirmação independente, não dupla contagem. Score-síntese combina EV/EBIT+ROIC, P/L+ROE, DY e liquidez corrente; seleção sem duas classes da mesma empresa. É o plus: qualidade barata segundo os múltiplos.',
   'Leia o top como lista de candidatas a estudo, não como carteira pronta: small cap ilíquida e barganha-armadilha aparecem aqui.',
   'O cruzamento logo abaixo mostra quem também passa no Cockpit; a Matriz Completa abre todos os elegíveis.',
   'Múltiplo barato pode ser armadilha de valor; sem backtest próprio, nenhum percentual de assertividade é afirmado.'],
  ['quais-entram','quais entram primeiro com o que falta para a meta','Quais entram primeiro com o que falta para a meta',
   'Traduz a falta para a meta de Ações em entrada prática: quais papéis do ranking entram primeiro, valor e quantidade aproximada por papel e percentual pós-aporte, recalculando a cada aporte/realocação.',
   'É a ponte entre meta (Painel) e papel (Cockpit/Greenblatt): aporte definido, esta lista diz a ordem e o tamanho.',
   'Execute na corretora e registre em Custódia; a falta cai e a lista se refaz.',
   'Quantidade usa preço do último fechamento; ajuste pelo preço real da ordem.'],
  ['matriz-multiplos','matriz completa de multiplos reais','Matriz Completa de Múltiplos Reais',
   'Todos os papéis elegíveis da base Fundamentus com os 16 múltiplos, recolhível para não poluir a aba. É a matéria-prima auditável do ranking Greenblatt: dá para conferir por que um papel está onde está.',
   'Use para auditar um papel específico ou caçar o que o top não mostrou, filtrando/ordenando pelas colunas.',
   'Papel interessante aqui deve passar ainda pelos filtros de governança/solvência e pelo cruzamento antes de virar compra.',
   'Base é raspagem do Fundamentus do último fechamento; múltiplo pode estar defasado após balanço novo.'],
  ['cruzamento','cruzamento cockpit greenblatt','Cruzamento Cockpit × Greenblatt — terceira lista',
   'Seu desenho em três listas: Cockpit isolado (drivers + governança + tese), Greenblatt isolada (só fundamentos) e esta terceira lista cruzada por faixas — Cockpit top 12 × Greenblatt top 30 — com selos passa nos dois (forte), passa em um/perto no outro e só um filtro, posição em cada ranking ou fora do universo (sem demérito), ordenada por selo e percentil combinado. Registro semanal congela as três listas para medir assertividade em 3/6/12 meses contra Ibovespa/IDIV.',
   'Comece pelos fortes; se não houver nenhum, os perto no outro são os mais próximos dos dois filtros — hoje isso é informação, não defeito.',
   'A Carteira Recomendada já vem priorizada por esta ordem; registre a semana para o histórico.',
   'Interseção enviesa para large cap líquida de qualidade e pode excluir o deep value da Greenblatt; assertividade só com o registro acumulado.'],
  ['opcoes-matriz','matriz estrategica de travas derivativos','Matriz Estratégica de Travas & Derivativos',
   'Estruturas com opções para proteger ou alavancar com risco definido: venda coberta (financiamento), trava de alta (bull call spread) e collar de proteção custo zero, com payoff, breakeven e cenários calculados (Black-Scholes/BAW).',
   'Escolha pela intenção: gerar renda (coberta), apostar em alta com perda limitada (trava) ou proteger posição (collar). Confira liquidez das séries antes de qualquer ordem.',
   'Detalhe de cada estrutura logo abaixo; execução sempre na sua corretora.',
   'Modelo usa volatilidade e premissas declaradas; prêmio real, spread e liquidez mandam no resultado. Opção pode virar pó.'],
  ['opcoes-coberta','1 venda coberta financiamento','1. Venda Coberta (Financiamento)',
   'Vende call OTM sobre ação em carteira: recebe prêmio, limita a alta acima do strike. Funciona como desconto no preço de entrada ou renda sobre posição parada.',
   'Só sobre papel que você venderia pelo strike sem arrependimento. Evite vender call na véspera de provento relevante sem conferir.',
   'Registre a operação para acompanhar vencimento e possível exercício.',
   'Se a ação disparar, você entrega pelo strike; se cair, o prêmio só amortece parte da queda.'],
  ['opcoes-trava','2 bull call spread trava de alta','2. Bull Call Spread (Trava de Alta)',
   'Compra call em um strike e vende outra acima: custo menor que a call seca, lucro limitado ao teto da trava, perda limitada ao prêmio pago.',
   'Use quando espera alta moderada até o vencimento e quer risco definido. Confira o breakeven contra o preço atual.',
   'Compare com comprar a ação: se o teto da trava corta seu cenário, a ação pode ser melhor.',
   'Tempo corrói: trava certa na direção e errada no prazo perde igual.'],
  ['opcoes-collar','3 collar de protecao custo zero','3. Collar de Proteção (Custo Zero)',
   'Compra put de proteção financiada pela venda de call OTM: piso de perda e teto de ganho, custo próximo de zero. É seguro de carteira concentrada.',
   'Use para atravessar evento/janela de risco sem vender a posição. Defina piso que você realmente precisa.',
   'Ao vencer, decida renovar ou desmontar conforme o cenário de tendência, não o medo do dia.',
   'Custo zero é em prêmio; o custo real é abrir mão da alta acima do strike vendido.'],
  ['radar-global','radar global forex paridade','Radar Global, Forex & Mini Dólar WDO',
   'Intermercados que alimentam drivers e timing: índices globais, VIX, câmbio, juros, commodities (incl. minério e Brent), EWZ e pares emergentes, com médias de 63/126 pregões, variação e percentil de 1 ano. Tendência de fundo sai daqui; variação diária é só timing.',
   'Leia o conjunto: risco global (VIX/índices), dólar (DXY/USD-BRL) e commodities contam a história que os drivers resumem.',
   'Para o dia do aporte, desça ao checklist pré-pregão; para alocação, volte aos drivers.',
   'Yahoo é fonte não oficial; preço divergente é barrado por guarda de sanidade e o ativo sai sem dado.'],
  ['correlacoes','correlacoes com o ibov','Correlações com o IBOV (30 pregões)',
   'Correlação recente de cada mercado com o Ibovespa e composição setorial do índice: mostra quem está andando junto com a bolsa brasileira agora. É leitura de momento de entrada, não de alocação.',
   'Correlação alta com S&P/EWZ sugere que o dia lá fora manda aqui; baixa sugere história doméstica (fiscal, juros BR).',
   'Use junto do score de abertura para escolher o dia do aporte já decidido.',
   '30 pregões é janela curta e instável; correlação passada não é relação estrutural.'],
  ['timing-checklist','momento de entrada timing checklist pre pregao','Momento de Entrada (Timing) — Checklist Pré-Pregão',
   'Onze passos de leitura antes do pregão (futuros, câmbio, commodities, fluxo, agenda) que resumem o score de abertura e o gap estimado. Serve só para o dia da execução.',
   'Rode mentalmente antes de aportar: maioria favorável, execute; maioria contra, espere dias sem mudar a estratégia.',
   'Decidido o dia, a ordem e os papéis vêm de Prioridades e da Carteira Recomendada.',
   'Checklist não prevê o pregão; ele organiza o que já se sabe às 8h40.'],
  ['multi-timeframe','leitura multi timeframe','Leitura Multi-Timeframe — tendência primeiro',
   'O mesmo ativo em janelas diferentes (curta, média, longa) para separar ruído de tendência: a janela longa (3–6 meses) manda na alocação; as curtas só ajustam o momento.',
   'Se a longa está a favor e a curta contra, é oportunidade de entrada na tendência, não mudança de cenário.',
   'Confirme nos drivers: eles já são a leitura longa resumida.',
   'Timeframe curto em excesso vira overtrading disfarçado de análise.'],
  ['offshore','alocacao offshore etfs em jurisdicoes seguras','Alocação Offshore — ETFs em Jurisdições Seguras',
   'Veículos para a parcela internacional/cambial: ETFs UCITS domiciliados na Irlanda e alternativas, com o racional de jurisdição, imposto sobre dividendos e risco de custódia. É o destino da meta Internacional e do cenário crítico (50,00% exterior).',
   'Compare custo total, domicílio e tratamento de dividendos antes de escolher o veículo; a meta de quanto vai para fora vem do Painel.',
   'Abertura de conta e execução são suas; registre a posição em Custódia depois.',
   'Regra tributária e de sucessão muda; confirme o enquadramento atual antes de aportar fora.'],
  ['fontes-noticias','fontes primarias de noticias dados bancos centrais','Fontes Primárias de Notícias, Dados & Bancos Centrais',
   'Links para as fontes primárias (BCB, Tesouro, B3, CVM, bancos centrais) em vez de manchete de segunda mão. É a trilha de auditoria das leituras do painel.',
   'Quando um número importar para uma decisão, confira na fonte primária antes de agir.',
   'Divergência entre painel e fonte primária: vale a fonte, e o coletor deve ser corrigido.',
   'Link externo pode mudar; fonte primária continua sendo o órgão emissor, não o endereço.'],
  ['custodia-patrimonio','patrimonio custodiado real livro de ordens','Patrimônio Custodiado Real & Livro de Ordens',
   'Posições reais por corretora e o livro de ordens com persistência local: é daqui que a fonte única de Ações lê posição, e onde aportes registrados compensam a falta para a meta em todas as abas.',
   'Mantenha a custódia igual à da corretora; divergência aqui contamina Painel, Prioridades e Cockpit ao mesmo tempo.',
   'Operou na corretora, registre aqui no mesmo dia; consolidação periódica vai para data/carteira.json.',
   'Persistência local é do navegador; limpar dados do site apaga lançamentos não consolidados.'],
  ['custodia-posicao','posicao atual em custodia','Posição Atual em Custódia',
   'Ações efetivamente em carteira: quantidade, preço médio, valor atual pelo último fechamento e resultado. Alimenta a posição de Ações da fonte única.',
   'Confira papel a papel contra o extrato da corretora, incluindo proventos e desdobramentos.',
   'Posição acima de 10,00% do gerenciável pede revisão na Auditoria de Concentração.',
   'Preço é do fechamento da base; resultado intradiário é outro número.'],
  ['livro-ordens','livro de ordens historico cronologico','Livro de Ordens & Histórico Cronológico',
   'Registro cronológico de compras, vendas e proventos lançados: a memória auditável do que foi feito, quando e por quê. Alimenta IRPF e a revisão fria do Mindset.',
   'Lance toda operação com a tese em uma linha; sem registro, não há como auditar a própria decisão depois.',
   'Use o histórico na revisão mensal para separar erro de processo de azar.',
   'Livro local não substitui a nota de corretagem oficial para fins fiscais.'],
  ['irpf','controle tributario irpf darf','Controle Tributário IRPF & DARF 6015',
   'Apuração de ganho de capital em ações/opções, isenção mensal, prejuízo acumulado a compensar e DARF 6015 quando há imposto devido, a partir do livro de ordens.',
   'Confira antes de vender: isenção do mês, prejuízo a compensar e alíquota mudam o líquido da migração.',
   'Imposto devido se paga até o fim do mês seguinte; guarde notas e DARFs para a declaração anual.',
   'É controle gerencial, não apuração oficial; regra fiscal vigente e seu contador têm a palavra final.'],
  ['fluxo-societario','fluxo estrangeiro b3 d 2 governanca societaria','Fluxo Estrangeiro B3 & Governança Societária',
   'Duas leituras de posicionamento: fluxo por tipo de investidor da B3 (estrangeiro, institucional, pessoa física, instituição financeira, outros) em D+2, que alimenta o driver fluxo (60 pregões confirmados por 20); e governança/composição societária das empresas (CVM FRE).',
   'Fluxo diz quem está comprando/vendendo no agregado; societário diz quem manda na empresa. Juntos, mostram alinhamento ou saída de quem conhece o papel.',
   'Driver fluxo em saída persistente com estrangeiro vendendo pede cautela no ritmo, não pânico.',
   'Fluxo é agregado com defasagem: não identifica operação individual nem antecipa o próximo pregão.'],
  ['barometro-fluxo','barometro de fluxo estrangeiro','Barômetro de Fluxo Estrangeiro B3 (D+2)',
   'Saldo estrangeiro no dia, semana, mês e janelas de 20/60 pregões, sequência de pregões no mesmo sinal e quem absorveu o fluxo. A janela de 60 confirmada pela de 20 define o driver; dia e mês são só leitura.',
   'Leia sequência e absorção: estrangeiro vendendo com institucional absorvendo é história diferente de venda sem comprador.',
   'Cruze com o driver fluxo dos seletores: devem contar a mesma história.',
   'D+2: o barômetro sempre olha para trás; virada de fluxo aparece com dois dias de atraso.'],
  ['matriz-smartmoney','matriz de cruzamento estrategico','Matriz de Cruzamento Estratégico (Smart Money × Greenblatt)',
   'Cruza posicionamento/fluxo com qualidade barata da Greenblatt: papel barato onde o dinheiro informado está entrando é candidato forte; barato com saída informada pede investigação antes.',
   'Use como filtro de confirmação adicional sobre a terceira lista do cruzamento.',
   'Divergência forte entre fluxo e múltiplo é pergunta para a fonte primária (fato relevante, resultado).',
   'Fluxo é por mercado/setor agregado em boa parte; atribuição por papel é aproximação.'],
  ['scanner-societario','scanner de composicao societaria','Scanner de Composição Societária & Acionistas ≥ 5,00%',
   'Acionistas relevantes (≥ 5,00%), free float e estrutura de controle a partir do formulário de referência da CVM: quem tem poder de voto, quem pode vender bloco, onde há alinhamento.',
   'Antes de posição relevante, confira controle, free float e se grandes fundos estão presentes (filtro declarado).',
   'Mudança de participação relevante aparece no Feed CVM logo abaixo.',
   'Composição é referência datada do FRE; entre formulários, a foto pode estar velha.'],
  ['feed-cvm','feed de notificacoes cvm','Feed de Notificações CVM (Art. 12)',
   'Comunicações de alteração de participação relevante (Art. 12 da Instrução CVM): quem cruzou 5,00% para cima ou para baixo em cada companhia.',
   'Entrada de fundo relevante em papel da carteira é confirmação; saída relevante é alerta para reler a tese.',
   'Cruze com o scanner societário para ver a foto completa depois do movimento.',
   'Comunicação tem prazo regulamentar; o fato pode ser anterior à publicação.'],
  ['risco-regras','gerenciamento de risco balanceamento de carteira','Gerenciamento de Risco & Balanceamento (Regras Rígidas)',
   'As travas que protegem o processo: risco por operação de 1,00%/2,00%/6,00% conforme convicção, relação risco-retorno mínima de 3:1 e máximo de 10,00% por ativo. Regra rígida é para obedecer antes da emoção, não negociar depois.',
   'Antes de qualquer ordem, confira se ela cabe nas três travas; se não cabe, o tamanho está errado, não a regra.',
   'A calculadora de sizing logo abaixo transforma a regra em quantidade de ações.',
   'Regra protege de ruína, não garante retorno; exceção repetida vira ausência de regra.'],
  ['sizing','calculadora de position sizing','Calculadora de Position Sizing & Auditor de Assimetria',
   'Dado capital, risco aceito e distância até o stop, calcula quantidade e valor da posição para a perda máxima caber no risco definido, e audita se o alvo paga pelo menos 3:1.',
   'Preencha com stop técnico honesto, não com o stop que faz a conta caber. Se a assimetria reprovar, não opere ou reduza.',
   'Com tamanho definido, volte à Carteira Recomendada para conferir peso final ≤ 10,00%.',
   'Gap pode furar stop: perda real pode passar da planejada, sobretudo em small cap e evento.'],
  ['auditoria-concentracao','auditoria de concentracao do cockpit','Auditoria de Concentração do Cockpit (≤ 10,00%)',
   'Verifica se algum papel da seleção ou da custódia passa de 10,00% do gerenciável e quanto os maiores pesos somam. Concentração é o risco que não aparece no DY.',
   'Peso acima do teto pede redução ou justificativa escrita no Mindset, não silêncio.',
   'Ajuste capital/número de papéis ou migre o excesso para a maior falta do Painel.',
   'Teto por ativo não mede correlação: cinco papéis do mesmo setor são uma aposta só.'],
  ['mindset','mindset diario de resolucoes','Mindset & Diário de Resoluções',
   'Protocolo pré-decisão e revisão fria com persistência local: registrar tese, risco e critério de saída antes de operar, e reler depois sem a emoção do momento. É o antídoto contra reescrever a história.',
   'Escreva antes da ordem, em poucas linhas. Na revisão, compare o que aconteceu com o que foi escrito, não com o que você lembra.',
   'Decisão sem registro não entra no livro como decisão — entra como impulso a auditar.',
   'Persistência é local no navegador; exporte/consolide o que importa.'],
  ['vieses','mapa auto auditoria dos 20 vieses','Mapa & Auto-Auditoria dos 20 Vieses Comportamentais',
   'Checklist dos vieses que mais custam caro (ancoragem, confirmação, aversão à perda, manada, excesso de confiança etc.) para auditar a decisão antes da ordem.',
   'Passe os olhos procurando o viés que combina com o que você está sentindo agora; é esse que está operando.',
   'Identificado o viés, volte à regra rígida e ao sizing: processo corrige o que a força de vontade não corrige.',
   'Conhecer o viés não imuniza; a trava precisa ser mecânica (regra, tamanho, registro).'],
  ['pilares','raio x nos 7 pilares','Raio-X nos 7 Pilares da Análise Fundamentalista',
   'Avaliação estruturada da empresa em sete pilares (negócio, governança, rentabilidade, endividamento, geração de caixa, valuation e riscos) para não decidir por um múltiplo só.',
   'Use em papel que passou nos filtros e virou candidato a posição relevante: pilar reprovado precisa de explicação.',
   'Cruze com scanner societário e matriz de múltiplos antes de aumentar posição.',
   'Pilar é juízo estruturado sobre dados da base; balanço novo pode mudar o raio-x.'],
  ['analises-gerenciais','7 analises gerenciais integradas','7 Análises Gerenciais Integradas',
   'Leituras de gestão da carteira como um todo: alocação, risco, renda, câmbio, liquidez, custo tributário e aderência ao plano, integrando as abas anteriores.',
   'Use na revisão mensal: é o retrato de se a carteira está fazendo o trabalho que foi desenhada para fazer.',
   'Desvio de plano vira ajuste em Prioridades, não operação impulsiva.',
   'Análise gerencial resume os motores; divergência com a aba de origem se resolve na origem.'],
  ['modal-boleta','boleta de ordens formatada','Boleta de Ordens Formatada (Home Broker)',
   'Ordens da Carteira Recomendada formatadas para copiar e lançar no home broker: papel, quantidade (lote cheio e fracionário) e valores de referência.',
   'Confira preço, quantidade e tipo de ordem na corretora antes de confirmar; a boleta não envia nada sozinha.',
   'Executou, registre a compra na custódia para fechar o ciclo da fonte única.',
   'Preço de referência é do fechamento; ordem a mercado em papel ilíquido pode executar longe dele.'],
  ['modal-fundamentus','atualizador ao vivo fundamentus','Atualizador ao Vivo Fundamentus (B3)',
   'Atualiza múltiplos/preços da base a partir do Fundamentus para a leitura do momento, sem esperar a rotina pós-fechamento.',
   'Use quando um balanço ou movimento forte tornar a base de ontem velha demais para a decisão de hoje.',
   'Depois de atualizar, Greenblatt e cruzamento recalculam; confira se o top mudou e por quê.',
   'Raspagem não oficial pode falhar ou vir parcial; base boa anterior é mantida em caso de falha.'],
  ['modal-compra','efetivar aquisicao da carteira na custodia','Efetivar Aquisição da Carteira na Custódia',
   'Registra a compra executada da Carteira Recomendada na custódia: lotes ajustáveis, total, proventos estimados e revisão fria obrigatória antes de confirmar. Ao confirmar, posição sobe e falta para a meta cai em todas as abas.',
   'Ajuste lotes ao que foi realmente executado, faça a revisão fria e confirme.',
   'Confira em Custódia e no Painel se posição, falta e desvio compensaram.',
   'Registro local até consolidação em carteira.json; não lance duas vezes a mesma compra.'],
  ['modal-venda-coberta','registrar venda coberta de call otm','Registrar Venda Coberta de CALL OTM',
   'Registra a venda coberta executada: papel, strike, prêmio, vencimento e quantidade, para acompanhar exercício e resultado da estrutura.',
   'Lance no dia da execução com os valores da nota; prêmio estimado não é prêmio recebido.',
   'Perto do vencimento, decida rolar, encerrar ou deixar exercer conforme a tese do papel.',
   'Exercício antecipado em call americana sobre ação com provento é risco real.'],
  ['modal-transacao','registrar transacao manual no livro de ordens','Registrar Transação Manual no Livro de Ordens',
   'Lançamento manual de compra, venda ou provento fora do fluxo da Carteira Recomendada, direto no livro de ordens e na custódia.',
   'Use para operação avulsa, provento recebido ou correção de posição, sempre com a tese/motivo.',
   'Confira IRPF depois de venda com lucro e a posição em Custódia.',
   'Lançamento errado contamina fonte única e IRPF; corrija com lançamento de estorno, não apagando a história.'],
  ['modal-comparativo','comparativo de retornos multiplos','Comparativo Cockpit vs. Greenblatt',
   'Compara as duas seleções lado a lado: papéis em ambas, convergência e médias de DY, P/L, ROIC e ROE. É a foto da concordância entre os filtros isolados.',
   'Convergência alta sugere que qualidade, preço e cenário apontam juntos; baixa pede ler o cruzamento por faixas.',
   'A decisão de ordem de entrada está na terceira lista e na Carteira Recomendada priorizada.',
   'Média de múltiplo esconde dispersão; papel a papel manda mais que a média.']
  ];

  function norm(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }
  var porChave = {};
  MANUAL.forEach(function (e) { porChave[e[0]] = e; });

  function fecharManual() {
    var ov = document.getElementById('polites-manual-overlay');
    if (ov) ov.remove();
    document.body.style.overflow = '';
    if (fecharManual._foco && fecharManual._foco.focus) fecharManual._foco.focus();
  }
  function abrirManual(chave, origem) {
    var e = porChave[chave];
    if (!e) return;
    fecharManual();
    fecharManual._foco = origem || null;
    var ov = document.createElement('div');
    ov.id = 'polites-manual-overlay';
    ov.className = 'polites-manual-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'Manual: ' + e[2]);
    function bloco(rotulo, texto) {
      var d = document.createElement('div'); d.className = 'polites-manual-bloco';
      var h = document.createElement('h4'); h.textContent = rotulo;
      var p = document.createElement('p'); p.textContent = texto;
      d.appendChild(h); d.appendChild(p); return d;
    }
    var caixa = document.createElement('div'); caixa.className = 'polites-manual-caixa';
    var cab = document.createElement('div'); cab.className = 'polites-manual-cab';
    var tit = document.createElement('h3'); tit.textContent = e[2];
    var fechar = document.createElement('button');
    fechar.type = 'button'; fechar.className = 'polites-manual-fechar';
    fechar.textContent = '×'; fechar.setAttribute('aria-label', 'Fechar manual');
    fechar.addEventListener('click', fecharManual);
    cab.appendChild(tit); cab.appendChild(fechar); caixa.appendChild(cab);
    caixa.appendChild(bloco('Lógica de funcionamento', e[3]));
    caixa.appendChild(bloco('Como usar', e[4]));
    caixa.appendChild(bloco('Próximo passo', e[5]));
    caixa.appendChild(bloco('Limites e cuidados', e[6]));
    var rodape = document.createElement('p'); rodape.className = 'polites-manual-rodape';
    rodape.textContent = 'Heurística declarada de análise — não é ordem de compra/venda. Decisão e execução são suas.';
    caixa.appendChild(rodape);
    ov.appendChild(caixa);
    ov.addEventListener('click', function (ev) { if (ev.target === ov) fecharManual(); });
    document.body.appendChild(ov);
    document.body.style.overflow = 'hidden';
    fechar.focus();
  }
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') fecharManual();
  });

  function botaoAjuda(chave, titulo) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'polites-help-btn';
    b.textContent = '?';
    b.dataset.manual = chave;
    b.title = 'Manual: ' + titulo;
    b.setAttribute('aria-label', 'Manual: ' + titulo);
    b.addEventListener('click', function (ev) {
      ev.preventDefault(); ev.stopPropagation();
      abrirManual(chave, b);
    });
    return b;
  }

  // Varre titulos/rotulos e injeta o "?" ao lado de cada secao conhecida.
  // Idempotente e repetida via MutationObserver para conteudo dinamico
  // (Cenario Brasil, cruzamento, prioridades) renderizado depois.
  function injetarManual() {
    var candidatos = document.querySelectorAll(
      'h2, h3, h4, label, div, span, strong');
    var achados = [];
    candidatos.forEach(function (el) {
      if (el.closest('#polites-manual-overlay')) return;
      // Nunca dentro de botao/link: aninhar quebraria o controle e o layout.
      if (el.closest('button, a')) return;
      if (el.querySelector && el.querySelector('.polites-help-btn')) return;
      var texto = norm(el.textContent);
      if (!texto || texto.length > 150) return;
      for (var i = 0; i < MANUAL.length; i++) {
        var e = MANUAL[i];
        if (texto.indexOf(e[1]) === 0) { achados.push({ el: el, e: e, len: texto.length }); break; }
      }
    });
    // Menor texto primeiro; em empate, titulo/rotulo e elemento mais
    // profundo vencem o card (div) que os contem.
    var pesoTag = { H2: 0, H3: 0, H4: 0, LABEL: 1, STRONG: 2, SPAN: 3, DIV: 4 };
    function profundidade(el) {
      var d = 0; while (el.parentNode) { d++; el = el.parentNode; } return d;
    }
    achados.sort(function (a, b) {
      return (a.len - b.len) ||
        (((a.el.tagName in pesoTag) ? pesoTag[a.el.tagName] : 9) - ((b.el.tagName in pesoTag) ? pesoTag[b.el.tagName] : 9)) ||
        (profundidade(b.el) - profundidade(a.el));
    });
    var usados = [];
    achados.forEach(function (a) {
      // Um "?" por secao: ignora ancestral/descendente ja atendido da
      // mesma chave (ex.: div do card e o rotulo dentro dele).
      var dup = usados.some(function (u) {
        return u.e[0] === a.e[0] &&
          (u.el === a.el || u.el.contains(a.el) || a.el.contains(u.el));
      });
      if (dup) return;
      // Dentro do proprio titulo/rotulo, inline: nao vira item flex novo
      // no cabecalho, nao desloca selos/botoes ja alinhados.
      a.el.appendChild(botaoAjuda(a.e[0], a.e[2]));
      usados.push(a);
    });
    return usados.length;
  }

  var agendado = null;
  function agendar() {
    if (agendado) return;
    agendado = setTimeout(function () { agendado = null; injetarManual(); }, 250);
  }
  function iniciar() {
    injetarManual();
    if (window.MutationObserver && document.body) {
      new MutationObserver(agendar).observe(document.body,
        { childList: true, subtree: true });
    }
  }
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();

  window.POLITES_MANUAL = MANUAL;
  window.abrirManualPolites = abrirManual;
  window.injetarManualPolites = injetarManual;
})();
