# Rotinas de coleta

O Polites separa coleta (dado datado e validado) de leitura (painel).
Duas rotinas em dias úteis bastam:

## Pré-pregão (manhã)

1. Coletar radar intermercados (`coletores/coletar_radar.py`): séries
   de 1 ano, médias de 63/126 pregões, drivers de tendência e camada
   de timing.
2. Coletar fluxo B3 + PTAX (`coletores/coletar_fluxo.py`): saldo
   estrangeiro D+2, tendência de 20/60 pregões e absorção por tipo de
   investidor.
3. Validar antes de sobrescrever: base nova inválida ou vazia mantém
   a última base boa e o manifesto registra a falha.
4. Atualizar `data/manifest.json` e o histórico append-only.

## Pós-fechamento (fim do dia)

1. Coletar fundamentos (`coletores/coletar_fundamentus.py`) e gerar o
   ranking de qualidade × preço.
2. Coletar fluxo atualizado, se houver pregão novo.
3. Marcar a carteira a mercado pela base de fundamentos, exibindo a
   idade do dado.

## Princípios

- **Tendência de fundo alimenta alocação; variação diária é timing.**
  Nenhuma rotina muda meta por causa de um dia.
- **Sem dado, sem número**: fonte que falha sai como "sem dado" ou
  com selo de dado velho, nunca com valor inventado.
- Aportes, proventos e operações só entram quando o usuário informa
  ou confirma. Decisão e ordem são sempre do usuário, na corretora
  dele; o painel é leitura organizada, não robô de ordens.
