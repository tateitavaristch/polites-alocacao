# Polites — alocação de longo prazo guiada por tendência (versão pública)

Painel pessoal de inteligência de mercado e balanceamento de carteira,
pensado para **longo prazo, geração de riqueza e proteção**. Esta é a
versão pública e demonstrável do sistema: **todos os dados são fictícios**
— carteira de exemplo com valores redondos, empresas inventadas
(ALFA3, BETA4, GAMA3…) e snapshots sintéticos de radar, fluxo e
fundamentos. Nenhuma posição, conta ou número real.

> **English summary:** A personal long-horizon allocation dashboard.
> Background trend (3–6 month moving averages, levels vs. history) drives
> allocation targets; daily variation is only an entry-timing signal and
> never moves targets. Dynamic contribution/migration priorities
> recompute after every contribution, an explainable Greenblatt-style
> scanner answers "what enters first with the amount still missing", and
> every data source carries a freshness manifest — stale or missing data
> is labeled, never invented. Ships with a 100% synthetic example
> portfolio and fictional companies. Heuristics are declared as
> heuristics; this is not investment advice. MIT license.

Cada seção tem um botão **"?"** que abre, por clique ou toque, a lógica
de funcionamento, o uso, o próximo passo e os limites daquela ferramenta
(`assets/app-09-manual.js`; auditoria em `docs/auditoria-secoes-manual.md`).

## O método, antes do código

A maioria dos painéis de carteira mistura duas perguntas diferentes:
*para onde a alocação deve ir* e *se hoje é um bom dia para comprar*.
O Polites separa as duas, porque elas operam em escalas de tempo
diferentes:

1. **Tendência de fundo manda na alocação.** Quatro drivers de regime —
   pressão fiscal (câmbio em média longa), juros longos, fluxo
   estrangeiro acumulado e commodities acima/abaixo da própria média de
   126 pregões — são calculados sobre médias de 63/126 pregões e nível
   versus histórico, não sobre a variação do dia. Eles inclinam as
   metas por categoria dentro de faixas declaradas. O cenário crítico
   (meta offshore reforçada) só liga com os quatro drivers adversos
   **e** fluxo de 60 pregões fortemente negativo: um dia ruim não muda
   a estratégia.
2. **Variação diária é só momento de entrada.** Score de abertura, gap
   estimado e checklist pré-pregão vivem numa camada de *timing*,
   rotulada como tal, que não alimenta meta nenhuma.
3. **Prioridades dinâmicas, não plano estático.** A aba de Prioridades
   recalcula a cada aporte, realocação ou alternância: estágio atual
   (portões por fatia internacional), próxima entrada, próxima saída,
   régua de distribuição por valor de aporte e projeção pós-aporte.
   Posição atual e meta de Ações têm **fonte única** — Cockpit, Painel,
   scanner e custódia leem os mesmos números e se compensam a cada
   lançamento.
4. **Scanner explicável dentro do Cockpit.** O ranking tipo Greenblatt
   (qualidade × preço) não é uma carteira mecânica: ele responde, com
   o valor que falta para a meta, quais papéis entrariam primeiro, em
   que quantidade, e o que já existe na carteira.
5. **Dado velho se declara.** Cada fonte (radar intermercados, fluxo
   B3 D+2 + PTAX, fundamentos) tem manifesto com data de coleta,
   referência e status; a barra de fontes do painel mostra a idade de
   cada base. Coletor que falha mantém a última base boa e diz isso —
   fallback nunca aparece disfarçado de dado atual.

Conceitos que o painel operacionaliza: perímetro da carteira
gerenciável separado de linhas de acompanhamento próprio (ex.:
previdência complementar fora do balanceamento, com mecânica própria);
subcarteira separada com alternador dentro/fora do cômputo; ajuste por
diluição (categorias acima do alvo não recebem aporte novo em vez de
forçar venda); e registro de aportes com compensação automática entre
caixa e categoria destino.

## O que tem dentro

- **Painel estático** (`index.html` + `assets/`): 8 abas — Painel
  Inicial (composição e balanceamento), Prioridades dinâmicas,
  Cockpit Ações (subcarteiras + Greenblatt), Travas & Opções, Radar
  Global/WDO, Custódia & IRPF, Fluxo B3 & Societário, Risco & Mindset.
  Sem build: HTML, CSS e JS puros (Tailwind e Chart.js via CDN).
- **Dados versionados** (`data/*.json`): carteira, radar, fluxo,
  fundamentos e manifesto de fontes. O painel lê por `fetch`; os
  arquivos `data/*_data.js` são o fallback para abrir do disco.
- **Coletores** (`coletores/*.py`): radar intermercados (Yahoo Finance,
  séries de 1 ano para as médias longas), fluxo estrangeiro B3 (D+2) +
  PTAX/BCB e fundamentos (Fundamentus), com validação antes de
  sobrescrever, backup das bases anteriores e histórico append-only.
- **Servidor local** (`server.py`): só `127.0.0.1`, para uso pessoal.

## Como rodar a demonstração

```bash
python3 server.py
# abra http://127.0.0.1:8089
```

O painel abre com a carteira fictícia de `data/carteira.json`
(`"exemplo": true`, aviso visível). Para usar com dados próprios,
substitua os arquivos de `data/` seguindo `docs/schema-carteira.md` e
rode os coletores — e **mantenha esse repositório privado**: carteira
real não vai para repositório público, nem em histórico de commits.

Testes da base de exemplo:

```bash
python3 -m unittest discover -s tests -v
```

## Glossário rápido

- **Driver de tendência**: indicador de regime calculado em média longa
  (63/126 pregões); inclina metas, não dispara ordem.
- **Timing**: camada diária (score, gap, checklist); sugere momento de
  entrada, nunca muda alocação.
- **Carteira gerenciável**: perímetro que entra no balanceamento;
  linhas separadas (previdência, subcarteira) acompanham à parte.
- **Buraco / excesso**: distância de cada categoria até a meta, em
  reais; é o que ordena entradas e saídas.
- **Ajuste por diluição**: corrigir excesso parando de aportar na
  categoria, em vez de vender.
- **Manifesto de fontes**: registro datado de coleta e status de cada
  base; é o selo de frescor exibido no painel.

## Limites honestos

- Drivers, tilts e scores são **heurísticas declaradas**, calibradas
  para um perfil de longo prazo — não são modelo validado, não são
  recomendação de investimento e não prometem retorno.
- Os coletores dependem de fontes públicas sem contrato (Yahoo,
  Fundamentus, B3, BCB): podem quebrar, atrasar ou mudar formato; o
  desenho assume isso e rotula a idade do dado.
- A versão pública roda só com dados sintéticos. Qualquer número que
  você vir ao abrir a demonstração é fictício por construção.
- Decisão e ordem de compra/venda são sempre do usuário, na corretora
  dele. O painel organiza a leitura; não opera.

## Licença

MIT — ver `LICENSE`.
