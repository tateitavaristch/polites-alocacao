# Schema de `data/carteira.json` (versão 1)

Arquivo versionado no repositório privado; é a fonte da verdade da carteira.
O painel lê; quem escreve é o Muse a pedido do usuário (ou usuário direto no
GitHub), sempre com commit descritivo. Nenhum lançamento sem confirmação dele.

| Campo | Tipo | Descrição |
|---|---|---|
| `schema_versao` | int | Versão do schema (1) |
| `exemplo` | bool | `true` enquanto for carteira fictícia de validação |
| `aviso` | string | Texto exibido quando `exemplo=true` |
| `atualizado_em` | data ISO | Última atualização do arquivo |
| `moeda` | string | `BRL` |
| `caixa_disponivel` | número | Saldo livre para aportes (R$) |
| `posicoes[]` | lista | `{ticker, quantidade, preco_medio, classe, corretora}` — classe: `acoes`, `fii`, `etf`, `renda_fixa`, `exterior`, `cripto`, `outros` |
| `aportes[]` | lista | `{data, valor, descricao}` — entradas de capital novo |
| `proventos[]` | lista | `{data, ticker, tipo, valor}` — tipo: `dividendo`, `jcp`, `rendimento_fii`, `amortizacao` |
| `operacoes[]` | lista | `{data, tipo, ticker, quantidade, preco, taxas}` — tipo: `compra` ou `venda`; base para recalcular preço médio e IRPF |
| `perimetro` | objeto | Base gerenciável, previdência separada fora do cômputo, patrimônio da família e alvo renormalizado |
| `posicoes[].fora_do_computo_gerenciavel` | bool | `true` na previdência separada: acompanhar separada, aporte mantido, sem entrar no balanceamento |

Regras:
- Preço médio e quantidades derivam das operações; divergência entre
  `posicoes` e `operacoes` é erro a corrigir antes de commitar.
- Marcação a mercado usa a base Fundamentus da última coleta (fechamento),
  com a idade do dado exibida no painel.
- Sem CPF, número de conta ou credencial neste arquivo.

- Perímetro : previdência complementar separada (previdência complementar)
  fora da carteira gerenciável; metas renormalizadas sem ela. O total da
  família é gerenciável + previdência separada.

- Enquadramento : os saldos por categoria da carteira
  gerenciável vivem dentro do campo "Composição Atual & Balanceamento por
  Categoria", semeados deste arquivo (posições + `caixa_disponivel` na
  Liquidez); não há campo separado de carteira registrada duplicando totais.
  O detalhe por posição é seção recolhível sob a tabela.
- Previdência complementar: categoria própria fora do cômputo geral, com
  mecânica própria — `perimetro.previdencia_separada.aporte_especifico`
  (valor mensal, a informar) e `perimetro.previdencia_separada.evolucao[]`
  (`{data, saldo, aporte_no_periodo, observacao}`). Registros feitos no
  painel ficam no navegador até serem consolidados neste arquivo.

- Posição/meta de Ações : fonte única derivada deste
  arquivo (posições `categoria_polites: "acoes"`, com `carteira_separada: true`
  marcando a Subcarteira separada) somada aos aportes registrados no painel e ao
  delta de custódia sincronizado. Cockpit exibe atual x meta lado a lado,
  com falta/excedente e percentual da meta; Painel Inicial, Greenblatt e
  Custódia refletem os mesmos números. Ao consolidar um aporte do painel
  neste arquivo (posição/`aportes[]`), remover o lançamento local
  correspondente no painel para não contar em dobro.
