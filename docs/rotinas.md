# Rotinas diárias do POLITES Vivo (desenho — crons a criar pelo agente principal)

## Filosofia: longo prazo, tendência de fundo manda

Definido por usuário em 20/12/2026: o POLITES pensa o mercado a **longo prazo,
para geração de riqueza e proteção futuras**. Duas camadas separadas,
nunca misturadas:

1. **Tendência de fundo → alocação.** Os drivers de cenário (regime fiscal,
   juros, fluxo, commodities) usam médias e variações de **3–6 meses**
   (63/126 pregões) e nível versus histórico de 1 ano. É essa camada que
   alimenta metas de alocação, tilts por categoria e o cenário crítico
   offshore. Um dia ruim — ou um mês ruim — não muda o cenário.
2. **Momento de entrada → só timing.** Score de abertura, gap estimado,
   passos pré-pregão, correlações de 30 pregões e variações diária/mensal
   servem apenas para escolher o dia de um aporte já decidido pela
   tendência. **Nunca** alimentam metas, tilts ou o cenário crítico.

### Regras dos drivers de tendência (heurísticas declaradas)

| Driver | Regra | Janela |
|---|---|---|
| Regime fiscal (proxy cambial) | `pressao_fiscal` se média USD/BRL ≥ 5,40, preço acima da média longa e alta ≥ 5% na janela longa; senão `neutro` | médias 63/126 pregões, variação 126 pregões, percentil 1 ano |
| Juros BR (Selic/DI) | `alta` se Selic meta ≥ 10% a.a. ou mediana Focus de Selic do ano seguinte ≥ 10%; senão `queda` | BCB SGS 432 + Focus (Cenário Brasil) |
| Juros EUA (US 10Y) | `alta` se média do US 10Y ≥ 4,5%; senão `queda` — driver separado, nunca rotulado como Selic | média 63 pregões (126 como evidência) |
| Commodities | `alta` (superciclo) só se ≥ 4 de ouro/WTI/Brent/minério/boi/trigo acima da própria média longa; senão `baixa` | média 126 pregões |
| Fluxo estrangeiro B3 | `saida`/`entrada` pelo saldo acumulado confirmado pela janela curta; mês corrente e dia são só leitura | 60 pregões confirmados por 20 (D+2) |

Sem série suficiente, o driver sai como `sem_dado` e o painel mantém a
seleção manual — nada é chutado.

### Cenário crítico offshore (50% exterior)

Só condições **estruturais persistentes**, definição única no coletor e no
painel: regime em pressão fiscal + juros BR em alta + fluxo em saída +
commodities em alta **e** fluxo estrangeiro de 60 pregões ≤ −R$ 10 bilhões.
Juros EUA afetam tilt/Cockpit/Greenblatt, mas não são portão do crítico;
score de abertura e gap (timing) também não entram. No crítico, os pesos
finais são exatamente 38% Internacional + 12% Cambial/Ouro = 50,0% exterior
(sem renormalização posterior em nenhuma aba).

### Cenário Brasil vivo (plano de fundo dos cenários)

`coletores/cenario_brasil.py`, chamado pelo coletor do radar a cada rodada
(pré-pregão e pós-fechamento): Selic meta/CDI/IPCA/IPCA-15 (BCB SGS), Focus
(Selic/IPCA/câmbio do ano seguinte), curva do Tesouro Prefixado como proxy
declarada da curva DI e taxa real da NTN-B (Tesouro Transparente), EMBI+
Brasil (Ipeadata, com defasagem declarada quando houver). CDS 5 anos sem
fonte gratuita confiável sai como sem dado, nunca estimado. O bloco entra
nos motores: driver juros BR nos tilts, Cockpit, Greenblatt e Prioridades;
ajuste manual de driver persiste no navegador e desliga o auto-feed até
usuário religá-lo.

Dias úteis (seg–sex), America/Sao_Paulo. Feriado de bolsa: coletores rodam
igual; o resumo declara que não houve pregão quando a referência não avançar.

## Pré-pregão — ~8h40

1. Rodar `coletores/coletar_fluxo.py` e `coletores/coletar_radar.py` (o radar inclui o Cenário Brasil).
2. Validar: manifesto com status por fonte; radar ≥16/22 ativos; fluxo com
   referência D+2 esperada. Falha não sobrescreve base boa.
3. Gravar `data/*.json`, histórico append-only e, quando o repositório
   privado existir, commitar (`dados: pré-pregão AAAA-MM-DD`).
4. Resumo para usuário no WhatsApp (formato abaixo).

## Pós-fechamento — ~18h40

1. Rodar `coletores/coletar_fundamentus.py`, `coletores/coletar_radar.py`
   (atualiza Cenário Brasil/drivers) e fluxo, se a referência D+2 tiver avançado.
2. Validar: ≥500 papéis raspados, ≥50 elegíveis, preços > 0; comparar com a
   base anterior (entradas/saídas do top 10 Greenblatt, variação de preço das
   posições da carteira).
3. Gravar, histórico e commit (`dados: pós-fechamento AAAA-MM-DD`).
4. Resumo para usuário no WhatsApp.

## Acompanhamento da carteira e grandes players

- Perímetro: balanceamento e metas sobre a carteira gerenciável, sem a
  previdência complementar separada (previdência complementar), que é linha separada de
  acompanhamento com aporte mantido. Resumos mostram gerenciável,
  previdência separada e total da família quando citarem patrimônio.
- Marcação diária das posições de `data/carteira.json` pelo preço da base
  Fundamentus (fechamento), com variação do dia e resultado acumulado;
  proventos e operações só entram quando usuário informar (ou confirmar) —
  nada é lançado sem ele.
- Leitura de grandes players = fluxo por tipo de investidor da B3 (D+2):
  estrangeiro, institucional, pessoa física, instituição financeira e
  outros; sequência de pregões no mesmo sinal, saldo da semana/mês e quem
  absorveu o fluxo. É leitura de posicionamento agregado, com defasagem —
  não identifica operações individuais nem antecipa o pregão seguinte.
- Sugestões, quando houver, são análise informativa com premissas e limites
  declarados; nunca ordem de compra/venda nem promessa de retorno. Decisão
  e execução são do usuário, na corretora dele.

## Formato do resumo (WhatsApp)

Pré-pregão:
```
POLITES DD/MM — tendência de fundo (alocação): regime pressão fiscal, juros alta, fluxo saída, commodities baixa. Cenário crítico estrutural: inativo.
Momento de entrada (timing, sem efeito na alocação): score de abertura +36, gap estimado +0,59%.
Grandes players (B3, ref. DD/MM, D+2): estrangeiro -R$ 629 mi no dia, -R$ 17,3 bi no mês, 13 pregões seguidos de saída; absorção institucional +R$ X bi na semana.
Carteira gerenciável: R$ X (marcação do último fechamento), variação +Y% no dia. Previdência separada: R$ P. Família: R$ X+P.
Fontes: radar ok 19/20 · fluxo ok · fundamentus de ontem 18h40.
```

Pós-fechamento:
```
POLITES pós-fechamento DD/MM — IBOV X pts (+Y%)
Carteira gerenciável: R$ X (+Y% no dia; resultado acumulado Z%). Previdência separada: R$ P. Família: R$ X+P. Destaques: TICKER +a%, TICKER -b%.
Greenblatt: top 5 …; mudanças no top 10: entrou …, saiu ….
Fluxo B3 atualizado até DD/MM (D+2): estrangeiro ….
Fontes: fundamentus ok (963 raspados, 164 elegíveis) · demais ok/falha declarada.
```

Se uma fonte falhar dois dias seguidos, o resumo destaca a falha e a idade
da base em uso.

### Cruzamento Cockpit × Greenblatt (semanal)

Decisão do usuário (26/12/2026): dois filtros isolados e terceira lista
cruzada. Greenblatt é só fundamentalista, sem multiplicador dos drivers
(eles atuam no Cockpit); cruzamento por faixas — Cockpit top 12 ×
Greenblatt top 30 — com selos "passa nos dois (forte)", "passa em um,
perto no outro" e "só um filtro", posição em cada ranking, ordenado por
selo e percentil combinado (`assets/app-08-cruzamento.js`).

Uma vez por semana (segunda, no pós-fechamento), rodar
`node coletores/registrar_cruzamento.mjs`: congela as três listas e os
preços de registro em `data/historico/cruzamento-semanal.jsonl`
(append-only, uma linha por semana ISO) para medir assertividade em
3/6/12 meses contra Ibovespa/IDIV. Sem backtest, nenhum percentual de
assertividade é afirmado antes dessa medição.
