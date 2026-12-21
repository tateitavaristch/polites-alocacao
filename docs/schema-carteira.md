# Schema de `data/carteira.json` (versão 1)

Arquivo versionado; é a fonte da verdade da carteira que o painel lê.
Na versão pública ele traz uma carteira **100% fictícia**
(`"exemplo": true`). Se você adaptar para uso próprio, mantenha o
repositório privado e nunca commite carteira real em repositório
público — histórico de commits também é publicação.

| Campo | Tipo | Descrição |
|---|---|---|
| `schema_versao` | int | Versão do schema (1) |
| `exemplo` | bool | `true` enquanto for carteira fictícia de demonstração |
| `aviso` | string | Texto exibido quando `exemplo=true` |
| `atualizado_em` | data ISO | Última atualização do arquivo |
| `moeda` | string | `BRL` |
| `caixa_disponivel` | número | Saldo livre para aportes (R$) |
| `posicoes[]` | lista | `{ticker, nome, quantidade, preco_medio, valor_atual, classe, corretora, titular, categoria_polites, observacao}` — classe: `acoes`, `fii`, `etf`, `renda_fixa`, `exterior`, `cripto`, `outros` |
| `aportes[]` | lista | `{data, valor, descricao}` — entradas de capital novo |
| `proventos[]` | lista | `{data, ticker, tipo, valor}` — tipo: `dividendo`, `jcp`, `rendimento_fii`, `amortizacao` |
| `operacoes[]` | lista | `{data, tipo, ticker, quantidade, preco, taxas}` — tipo: `compra` ou `venda` |
| `perimetro` | objeto | Base gerenciável, linha separada fora do cômputo, total e alvo por categoria |
| `posicoes[].fora_do_computo_gerenciavel` | bool | `true` em linha separada (ex.: previdência complementar): acompanhar à parte, sem entrar no balanceamento |
| `posicoes[].carteira_separada` | bool | `true` marca a subcarteira separada, com alternador dentro/fora do cômputo do Cockpit |

Regras:

- Preço médio e quantidades derivam das operações; divergência entre
  `posicoes` e `operacoes` é erro a corrigir antes de commitar.
- A marcação a mercado usa a base de fundamentos da última coleta,
  com a idade do dado exibida no painel.
- Sem CPF, número de conta ou credencial neste arquivo.
- Posição/meta de Ações têm fonte única derivada deste arquivo,
  somada aos aportes registrados no painel e ao delta de custódia
  sincronizado. Ao consolidar um aporte do painel neste arquivo,
  remova o lançamento local correspondente para não contar em dobro.
