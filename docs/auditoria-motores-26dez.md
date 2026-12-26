# Auditoria profunda dos motores — 26/12/2026

Implementado a pedido do usuário ("Implemente os ajustes necessários. Audite
profundamente todos os motores."). Decisão e ordem sempre do usuário; nada aqui
executa compra/venda.

## O que estava errado e foi corrigido

1. **Juros BR × EUA separados.** O driver "juros" era detectado pelo US 10Y
   e rotulado/interpretado como Selic/DI. Agora são cinco drivers: regime,
   juros BR (Selic meta/Focus, BCB), juros EUA (US 10Y), fluxo e
   commodities. Seletores próprios no Painel e no Cockpit; tilt próprio do
   US 10Y; Cockpit e Greenblatt com sensibilidade separada.
2. **Bloco Cenário Brasil vivo** (`coletores/cenario_brasil.py`, chamado a
   cada rodada do radar): Selic meta 13,75%, CDI anualizado, curva do
   Tesouro Prefixado (proxy declarada da curva DI), juro real NTN-B,
   Focus Selic/IPCA/câmbio do ano seguinte, IPCA/IPCA-15, EMBI+ Brasil
   (Ipeadata; série defasada desde 30/07/2024, declarado na tela) e CDS
   5 anos como sem dado (sem fonte gratuita confiável, nunca estimado).
   Coleta de 26/12/2026: Selic 13,75%, Focus Selic 2027 12,75%, curva
   13,48%–13,79%, NTN-B 7,39% (15/08/2032), IPCA 12m 4,82%.
3. **Commodities com minério e Brent** (BZ=F, TIO=F): cesta de 6, "alta"
   com ≥4 acima da média de 126 pregões. Guarda de sanidade nova: preço
   do Yahoo divergindo >25% do último fechamento usa o fechamento
   (TIO=F vinha 161,91 contra fechamento 88,81).
4. **Fluxo entra no Greenblatt** (antes só exibido) e efeitos simétricos
   de commodities/regime foram mantidos declarados; juros EUA também.
5. **Prioridades ouve o tilt**: metas vêm do snapshot (dinâmicas, fixas ou
   personalizadas), mesma fonte do Painel.
6. **Ajuste manual persiste** (`POLITES_DRIVERS_MANUAIS_V1`): trocar driver
   desliga o auto-feed e sobrevive a recarregar; religar o auto-feed limpa
   o manual. Trocar de subcarteira não sobrescreve mais regime/juros.
7. **Cenário crítico 50,0% real**: removida a renormalização do snapshot
   que forçava Ações a 10% e derrubava o exterior para ≈48,6%. Pesos do
   tilt/crítico são os finais em todas as abas; meta de Ações segue o
   cenário (7,5% no crítico) via fonte única `politesEstadoAcoes`.
8. **Notas de tilt batem**: todos os tilts somam zero, sem clamp nem
   renormalização; nota do corte de Selic corrigida (−4% Liquidez, −2% RF).
9. **Definição única de crítico** (coletor = painel, `politesCenarioCriticoAtivo`):
   regime pressão fiscal + juros BR alta + fluxo saída + commodities alta
   + fluxo 60p ≤ −R$ 10 bi. Sem magnitude de fluxo, não é crítico — e o
   motivo aparece no resumo do tilt.

## Mapa dos motores (quem ouve os drivers)

| Motor | Ouve drivers? |
|---|---|
| Metas/tilt de alocação (dinâmico) | Sim — 5 drivers |
| Cenário crítico 50% exterior | Sim — definição única acima |
| Cockpit (otimizador) | Sim — 5 vetores + penalidade estatal |
| Greenblatt multicritério | Sim — juros BR/EUA, fluxo, commodities, regime |
| Prioridades (buracos/régua) | Sim — metas do snapshot com tilt |
| Aporte sugerido/banner offshore | Sim — via snapshot |
| Modo fixo / metas personalizadas | Não por desenho (escolha do usuário); crítico só rotula se definição única + ≥49,5% exterior |
| Timing (score/gap/correlações) | Separado por filosofia; nunca alimenta alocação |
| Position sizing / risco 1-2-6-10% | Não — limites de risco, não cenário |
| Venda coberta (strike/prêmio) | Indireto — herda carteira do Cockpit |
| 7 pilares, societário, custódia/IRPF | Não — leitura estrutural/registro |
| Previdência separada | Não — fora do cômputo, aporte mantido |

## Testes

- `node tests/test_motores.mjs` — 17/17 PASS (crítico 50,0%, definição
  única, tilt soma zero/notas, BR×EUA, Prioridades, persistência manual,
  render do Cenário Brasil).
- `node tests/test_cockpit_greenblatt.mjs` — 6/6 PASS (fluxo e juros EUA
  alteram Greenblatt e Cockpit; subcarteira não sobrescreve drivers).
- Coletor real rodado em 26/12/2026: radar 21/22 ativos (Hungria sem
  série), Cenário Brasil sem falhas de fonte, crítico inativo
  (commodities em baixa: 1/6 acima da média).
- Servido localmente: página e assets 200. **Não publicado**: escrita no
  GitHub/Cloudflare segue dependendo de aprovação específica;
  validação clicada na versão publicada fica para depois da publicação.

## Ressalvas honestas

- EMBI+ do Ipeadata está defasado (último 30/07/2024); exibido com data e
  selo "defasado", não entra como número vivo. CDS sem fonte gratuita.
- Curva exibida é Tesouro Prefixado (proxy da DI), declarada como proxy.
- Tilts extremos (todos os drivers favoráveis) levam Ações a 19% e
  Cambial/Ouro a 1,2%: é a aritmética declarada dos tilts, agora visível
  sem renormalização escondida. Recalibrar magnitudes é decisão do usuário.
- US 10Y do Yahoo em 5,03% na coleta: é o que a fonte entrega; média de
  63 pregões 5,04% mantém o driver EUA em alta.
