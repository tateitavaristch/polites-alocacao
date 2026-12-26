"""Coletor radar intermercados (Yahoo Finance v8) com validação e manifesto.

Filosofia : longo prazo, geração de riqueza e proteção
futuras. Duas camadas separadas, nunca misturadas:

1. TENDÊNCIA DE FUNDO -> alimenta os cenários de alocação. Drivers por
   médias/variações de 3-6 meses e nível versus histórico de 1 ano
   (regras e limiares em docs/rotinas.md; heurísticas declaradas).
2. MOMENTO DE ENTRADA (timing) -> score de abertura, gap estimado, passos
   pré-pregão e correlações de 30 pregões. É informação de timing para
   aportes já decididos; NÃO alimenta metas de alocação nem o cenário
   crítico offshore.

- Validação: exige >=16/22 ativos; senão mantém a base anterior e marca
  falha no manifesto (nunca sobrescreve base boa com coleta ruim).
- Cenário crítico (50% exterior): só condições estruturais persistentes
  nos quatro drivers de tendência ao mesmo tempo — nunca um dia ruim.
- Fluxo usado no driver vem de data/fluxo.json (coleta real B3 D+2,
  janela de 60 pregões), nunca de número escrito à mão. Sem fluxo real,
  o driver fica "sem_dado" e o painel mantém a seleção manual.
- Saída em data/radar.json + histórico diário append-only.
"""
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comum import DATA, agora, atualizar_manifest, gravar_base, registrar_historico
from cenario_brasil import coletar_cenario_brasil
from radar_base import SYMBOLS, calcular_correlacao_pearson, classificar_sinal, fetch_yahoo_quote, fmt_pct

MIN_ATIVOS_OK = 16


def ler_fluxo_real():
    path = os.path.join(DATA, "fluxo.json")
    if not os.path.exists(path):
        return None
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return None


def coletar():
    ativos, series_map, ok_count = {}, {}, 0
    for key, cfg in SYMBOLS.items():
        q = fetch_yahoo_quote(cfg["ticker"])
        if q and q.get("ok") and q.get("price"):
            ok_count += 1
            series_map[key] = q.get("series", {})
            ativos[key] = {
                "ticker": cfg["ticker"], "nome": cfg["nome"], "grupo": cfg["grupo"],
                "corr_b3": cfg["corr_b3"], "price": q["price"],
                "change_pct": q["change_pct"], "change_30d_pct": q.get("change_30d_pct", 0.0),
                "tendencia": q.get("tendencia"),
                "impact_b3": round(q["change_pct"] * cfg["corr_b3"], 2), "ok": True,
            }
        else:
            series_map[key] = {}
            ativos[key] = {
                "ticker": cfg["ticker"], "nome": cfg["nome"], "grupo": cfg["grupo"],
                "corr_b3": cfg["corr_b3"], "price": None, "change_pct": 0.0,
                "change_30d_pct": 0.0, "tendencia": None, "impact_b3": 0.0, "ok": False,
                "erro": (q or {}).get("error", "sem resposta"),
            }
        time.sleep(0.08)

    if ok_count < MIN_ATIVOS_OK:
        atualizar_manifest("radar", "falha",
                           detalhe=f"apenas {ok_count}/{len(SYMBOLS)} ativos; base anterior mantida",
                           registros=ok_count)
        print(f"[RADAR] FALHA de validação: {ok_count}/{len(SYMBOLS)} ativos. Base anterior mantida.")
        return 1

    def chg(k):
        return ativos[k]["change_pct"] if ativos[k]["ok"] else 0.0

    def prc(k, dec=2):
        p = ativos[k]["price"]
        return f"{p:,.{dec}f}" if p is not None else "N/D"

    asia_avg = (chg("nikkei") + chg("hangseng")) / 2.0
    eur_usa_avg = (chg("dax") + chg("ftse") + chg("sp500_fut")) / 3.0
    comm_signal = (chg("boi") - chg("wti") - chg("trigo")) / 3.0
    corr_em_signal = (chg("indonesia") + chg("hungria") - chg("mexico")) / 3.0
    gap_est = round(0.45 * chg("ewz") + 0.25 * chg("sp500_fut")
                    + 0.15 * (-chg("dxy")) + 0.15 * chg("eurusd"), 2)

    fluxo = ler_fluxo_real()
    fluxo_mes = None
    fluxo_20 = fluxo_60 = None
    fluxo_n = 0
    if fluxo and fluxo.get("fluxo_macro"):
        fluxo_mes = fluxo["fluxo_macro"].get("saldo_mes_milhoes")
        serie_fluxo = fluxo["fluxo_macro"].get("serie_completa") or []
        fluxo_n = len(serie_fluxo)
        if fluxo_n >= 20:
            fluxo_20 = round(sum(x["estrangeiro_mi"] for x in serie_fluxo[:20]), 2)
        if fluxo_n >= 40:
            fluxo_60 = round(sum(x["estrangeiro_mi"] for x in serie_fluxo[:60]), 2)
    if fluxo_mes is None:
        fluxo_str = "Fluxo B3: sem coleta real disponível"
    else:
        ref = fluxo["fluxo_macro"]["saldo_dia_d2"]["data_pregao"]
        fluxo_str = f"Fluxo estrangeiro B3 (mês, ref. {ref}): R$ {fluxo_mes:+,.2f} mi"

    passos = [
        {"id": "pm1", "phase": "Noite Anterior", "sinal": classificar_sinal(asia_avg),
         "leitura": f"Asia media {fmt_pct(asia_avg)} | VIX {prc('vix')} ({fmt_pct(chg('vix'))})", "auto_checked": ok_count > 0},
        {"id": "pm2", "phase": "Asia", "sinal": classificar_sinal(chg("nikkei")),
         "leitura": f"Nikkei 225 {prc('nikkei', 2)} ({fmt_pct(chg('nikkei'))}) | Hang Seng {fmt_pct(chg('hangseng'))}", "auto_checked": ativos["nikkei"]["ok"]},
        {"id": "pm3", "phase": "Cambio", "sinal": classificar_sinal(-chg("dxy")),
         "leitura": f"DXY {prc('dxy')} ({fmt_pct(chg('dxy'))}) | USD/BRL {prc('usdbrl', 2)} ({fmt_pct(chg('usdbrl'))})", "auto_checked": ativos["dxy"]["ok"] or ativos["usdbrl"]["ok"]},
        {"id": "pm4", "phase": "Forex", "sinal": classificar_sinal(chg("eurusd")),
         "leitura": f"EUR/USD {prc('eurusd', 2)} ({fmt_pct(chg('eurusd'))})", "auto_checked": ativos["eurusd"]["ok"]},
        {"id": "pm5", "phase": "Pre-B3", "sinal": classificar_sinal(eur_usa_avg),
         "leitura": f"DAX {fmt_pct(chg('dax'))} | FTSE {fmt_pct(chg('ftse'))} | S&P500 Fut {fmt_pct(chg('sp500_fut'))}", "auto_checked": ativos["sp500_fut"]["ok"]},
        {"id": "pm6", "phase": "Agenda", "sinal": "NEUTRO" if (ativos["us10y"]["price"] or 0) < 4.5 else "CONTRA-B3",
         "leitura": f"US 10Y {prc('us10y')}% ({fmt_pct(chg('us10y'))}) | {fluxo_str}", "auto_checked": ativos["us10y"]["ok"]},
        {"id": "pm7", "phase": "ADRs", "sinal": classificar_sinal(chg("ewz")),
         "leitura": f"EWZ ${prc('ewz')} ({fmt_pct(chg('ewz'))}) | IBOV {prc('ibov', 2)}", "auto_checked": ativos["ewz"]["ok"]},
        {"id": "pm8", "phase": "Commodities", "sinal": classificar_sinal(comm_signal),
         "leitura": f"WTI ${prc('wti')} ({fmt_pct(chg('wti'))}) | Ouro ${prc('ouro', 2)} ({fmt_pct(chg('ouro'))}) | Boi {fmt_pct(chg('boi'))} | Trigo {fmt_pct(chg('trigo'))}", "auto_checked": ativos["wti"]["ok"] or ativos["ouro"]["ok"]},
        {"id": "pm9", "phase": "Setores", "sinal": classificar_sinal(corr_em_signal),
         "leitura": f"Correlacoes IBOV: Indon. {fmt_pct(chg('indonesia'))} | Hungria {fmt_pct(chg('hungria'))} | Mexico {fmt_pct(chg('mexico'))}", "auto_checked": ativos["indonesia"]["ok"] or ativos["mexico"]["ok"]},
        {"id": "pm10", "phase": "Projecao", "sinal": classificar_sinal(gap_est),
         "leitura": f"Gap estimado abertura B3: {fmt_pct(gap_est)} (heurística EWZ+S&P+DXY+EUR/USD)", "auto_checked": ok_count >= 5},
        {"id": "pm11", "phase": "NYSE 1a Hora", "sinal": classificar_sinal(chg("dow")),
         "leitura": f"Dow Jones {prc('dow', 2)} ({fmt_pct(chg('dow'))}) | VIX {prc('vix')}", "auto_checked": ativos["dow"]["ok"]},
    ]
    pro = sum(1 for p in passos if p["sinal"] == "PRO-B3")
    contra = sum(1 for p in passos if p["sinal"] == "CONTRA-B3")
    score = int(round(((pro - contra) / len(passos)) * 100))
    vies = "ALTA / RISK-ON B3" if score >= 25 else ("DEFENSIVO / RISK-OFF B3" if score <= -25 else "NEUTRO / SELETIVO")

    # ------------------------------------------------------------------
    # TENDÊNCIA DE FUNDO (alocação): regras por janela longa, heurísticas
    # declaradas. Nenhuma usa variação do dia. Ver docs/rotinas.md.
    # ------------------------------------------------------------------
    def tend(k):
        return ativos[k].get("tendencia") if ativos[k]["ok"] else None

    evidencias = {}

    # Regime fiscal (proxy cambial): pressão estrutural quando a média de
    # 63 pregões do USD/BRL está >= 5,40 E o preço está acima da média de
    # 126 pregões com alta de >= 5% em 126 pregões (nível + direção).
    t_brl = tend("usdbrl")
    if t_brl and t_brl.get("ma_63") and t_brl.get("ma_126"):
        driver_regime = "pressao_fiscal" if (
            t_brl["ma_63"] >= 5.40 and ativos["usdbrl"]["price"] > t_brl["ma_126"]
            and (t_brl.get("variacao_126d_pct") or 0) >= 5.0
        ) else "neutro"
        evidencias["regime"] = (
            f"USD/BRL {ativos['usdbrl']['price']:.2f}; média 63p {t_brl['ma_63']:.2f}, "
            f"média 126p {t_brl['ma_126']:.2f}, variação 126p {t_brl['variacao_126d_pct']:+.2f}%, "
            f"percentil 1a {t_brl['percentil_1a']:.2f}")
    else:
        driver_regime = "sem_dado"
        evidencias["regime"] = "série USD/BRL insuficiente para tendência"

    # Juros EUA: nível estrutural do US 10Y — média de 63 pregões >= 4,5%.
    # Driver SEPARADO dos juros BR (Selic/DI): nunca rotular como Selic.
    t_10y = tend("us10y")
    if t_10y and t_10y.get("ma_63"):
        driver_juros_eua = "alta" if t_10y["ma_63"] >= 4.5 else "queda"
        evidencias["juros_eua"] = (
            f"US 10Y {ativos['us10y']['price']:.2f}%; média 63p {t_10y['ma_63']:.2f}%, "
            f"média 126p {t_10y['ma_126']:.2f}%" if t_10y.get("ma_126") else
            f"US 10Y {ativos['us10y']['price']:.2f}%; média 63p {t_10y['ma_63']:.2f}%")
    else:
        driver_juros_eua = "sem_dado"
        evidencias["juros_eua"] = "série US 10Y insuficiente para tendência"

    # Juros BR + Cenário Brasil vivo (BCB/Focus/Tesouro/Ipeadata).
    try:
        cenario_brasil = coletar_cenario_brasil()
    except Exception as e:
        cenario_brasil = {"driver_juros_br": "sem_dado", "falhas": [str(e)],
                          "sintese": "Cenário Brasil sem coleta nesta rodada"}
    driver_juros_br = cenario_brasil.get("driver_juros_br", "sem_dado")
    evidencias["juros_br"] = cenario_brasil.get("sintese", "")

    # Commodities: cesta ouro/WTI/Brent/minério/boi/trigo (minério e Brent
    # são os pesos de Vale/Petrobras no Ibovespa). "Alta" (superciclo) só
    # quando pelo menos 4 das 6 estão acima da própria média de 126 pregões;
    # caso contrário "baixa" (sem vento de cauda estrutural p/ exportadoras).
    cesta = ["ouro", "wti", "brent", "minerio", "boi", "trigo"]
    acima, detalhes_comm = 0, []
    for k in cesta:
        t = tend(k)
        if t and t.get("vs_ma_126_pct") is not None:
            acima += t["vs_ma_126_pct"] > 0
            detalhes_comm.append(f"{k} {t['vs_ma_126_pct']:+.2f}% vs média 126p")
    if detalhes_comm:
        driver_commodities = "alta" if acima >= 4 else "baixa"
        evidencias["commodities"] = f"{acima}/{len(detalhes_comm)} acima da média de 126 pregões (" + "; ".join(detalhes_comm) + ")"
    else:
        driver_commodities = "sem_dado"
        evidencias["commodities"] = "séries de commodities insuficientes para tendência"

    # Fluxo estrangeiro: tendência de 60 pregões (~3 meses) confirmada
    # pelos últimos 20; mês corrente e dia são só leitura, não driver.
    if fluxo_60 is not None and fluxo_20 is not None:
        if fluxo_60 < 0 and fluxo_20 < 0:
            driver_fluxo = "saida"
        elif fluxo_60 > 0 and fluxo_20 > 0:
            driver_fluxo = "entrada"
        else:
            driver_fluxo = "saida" if fluxo_60 < 0 else "entrada"
        evidencias["fluxo"] = (
            f"estrangeiro B3: 60 pregões R$ {fluxo_60:+,.2f} mi; 20 pregões R$ {fluxo_20:+,.2f} mi (D+2)")
    else:
        driver_fluxo = "sem_dado"
        evidencias["fluxo"] = "fluxo B3 sem janela de 40+ pregões"

    # Cenário crítico offshore: os quatro drivers de tendência adversos ao
    # mesmo tempo, com persistência reforçada no fluxo (60p <= -R$ 10 bi).
    # Score de abertura/gap (timing) NÃO entra nesta regra.
    # Definição única (coletor = painel): regime + juros BR + fluxo +
    # commodities adversos E fluxo 60p <= -R$ 10 bi. Juros EUA afetam
    # tilt/Cockpit/Greenblatt, mas não são portão do crítico.
    cenario_critico = bool(
        driver_regime == "pressao_fiscal" and driver_juros_br == "alta"
        and driver_fluxo == "saida" and driver_commodities == "alta"
        and fluxo_60 is not None and fluxo_60 <= -10000
    )

    CORR_TARGETS = [
        ("indonesia", "Indonésia IDX", "Par emergente exportador", 1),
        ("hungria", "Hungria BUX", "Fluxo emergentes", 1),
        ("mexico", "México IPC", "Rotação LatAm competitiva", -1),
        ("boi", "Boi Gordo", "Complexo agro exportador", 1),
        ("ewz", "ADRs / EWZ NY", "Ações brasileiras em NY", 1),
        ("wti", "Petróleo WTI", "Choque energético / inflação", -1),
        ("trigo", "Trigo (Wheat)", "Inflação global de alimentos", -1),
        ("eurusd", "EUR/USD", "Apreciação EUR favorece B3", 1),
        ("dxy", "Dólar / DXY", "Relação inversa com moedas/B3", -1),
    ]
    ibov_series = series_map.get("ibov", {})
    correlacoes, pro_ibov, contra_ibov = [], 0, 0
    for key, label, desc, teor in CORR_TARGETS:
        a = ativos[key]
        r_real, n_pts = calcular_correlacao_pearson(series_map.get(key, {}), ibov_series, 30)
        regime = "SEM SÉRIE" if r_real is None else (
            "FRACA" if abs(r_real) < 0.15 else ("CONFIRMADA" if r_real * teor > 0 else "INVERTIDA"))
        eff = (1 if r_real > 0 else -1) if (r_real is not None and abs(r_real) >= 0.20) else teor
        imp = a["change_pct"] * eff
        sinal = "NEUTRO" if (not a["ok"] or abs(imp) < 0.15) else ("PRO-IBOV" if imp > 0 else "CONTRA-IBOV")
        pro_ibov += sinal == "PRO-IBOV"
        contra_ibov += sinal == "CONTRA-IBOV"
        correlacoes.append({
            "key": key, "nome": label, "ticker": a["ticker"], "desc": desc, "ok": a["ok"],
            "price": a["price"], "change_pct": a["change_pct"],
            "change_30d_pct": a["change_30d_pct"], "corr_teorica": teor,
            "corr_real_30d": r_real, "n_pregoes": n_pts, "regime_corr": regime, "sinal_ibov": sinal,
        })
    vies_corr = "PRÓ-IBOV" if pro_ibov > contra_ibov else ("CONTRA-IBOV" if contra_ibov > pro_ibov else "NEUTRO")

    now = agora()
    payload = {
        "timestamp": now.isoformat(timespec="seconds"),
        "timestamp_legivel": now.strftime("%d/%m/%Y %H:%M:%S"),
        "agente": "POLITES Radar Intermercados (vivo)",
        "fonte": "Yahoo Finance v8 (não oficial; pode falhar — ver manifesto)",
        "ativos_ok": ok_count, "ativos_total": len(SYMBOLS),
        "score_abertura_b3": score, "vies_pregao": vies, "gap_estimado_pct": gap_est,
        "pro_count": pro, "contra_count": contra, "neutro_count": len(passos) - pro - contra,
        "drivers_detectados": {
            "base": "tendencia_de_fundo",
            "regime": driver_regime, "juros_br": driver_juros_br,
            "juros_eua": driver_juros_eua, "juros": driver_juros_br,
            "fluxo": driver_fluxo, "fluxo_60_milhoes": fluxo_60,
            "commodities": driver_commodities,
            "cenario_critico_50_offshore": cenario_critico,
            "meta_offshore_pct": 50 if cenario_critico else 15,
            "evidencias": evidencias,
            "natureza": "tendência de fundo (3-6 meses) para alocação; heurística declarada, sem calibração estatística; não é recomendação",
            "regras": {
                "regime": "pressao_fiscal se média 63p USD/BRL >= 5,40, preço acima da média 126p e alta >= 5,00% em 126p",
                "juros_br": cenario_brasil.get("regra_driver_juros_br", "Selic/Focus >= 10%"),
                "juros_eua": "alta se média 63p do US 10Y >= 4,50% (driver separado; nunca é Selic)",
                "commodities": "alta se >= 4 de ouro/WTI/Brent/minério/boi/trigo acima da própria média de 126 pregões",
                "fluxo": "saida/entrada pelo saldo estrangeiro de 60 pregões confirmado pelos últimos 20 (D+2)",
                "cenario_critico": "regime pressão fiscal + juros BR alta + fluxo saída + commodities alta + fluxo 60p <= -R$ 10,00 bi (definição única coletor=painel); timing e juros EUA não são portão",
            },
        },
        "momento_entrada": {
            "base": "timing",
            "score_abertura_b3": score, "vies_pregao": vies, "gap_estimado_pct": gap_est,
            "natureza": "momento de entrada: variação diária/mensal e correlações de 30 pregões; não alimenta alocação nem cenário crítico",
        },
        "correlacoes_ibov_resumo": {
            "pro_ibov": pro_ibov, "contra_ibov": contra_ibov,
            "neutro": len(correlacoes) - pro_ibov - contra_ibov, "vies": vies_corr,
            "ibov_price": ativos["ibov"]["price"], "ibov_change_pct": ativos["ibov"]["change_pct"],
        },
        "correlacoes_ibov": correlacoes, "ativos": ativos, "passos_pre_pregao": passos,
        "cenario_brasil": cenario_brasil,
    }
    gravar_base("radar", payload, js_global="window.POLITES_RADAR_INTERMERCADOS")
    atualizar_manifest("radar", "ok", referencia=now.strftime("%Y-%m-%d"),
                       detalhe=f"{ok_count}/{len(SYMBOLS)} ativos; tendência {driver_regime}/BR:{driver_juros_br}/EUA:{driver_juros_eua}/{driver_fluxo}/{driver_commodities}; cenário crítico {'ATIVO' if cenario_critico else 'inativo'}; timing score {score:+d}",
                       registros=ok_count)
    registrar_historico("radar", now.strftime("%Y-%m-%d"), {
        "score_abertura_b3": score, "vies": vies, "gap_estimado_pct": gap_est,
        "ibov": ativos["ibov"]["price"], "usdbrl": ativos["usdbrl"]["price"], "us10y": ativos["us10y"]["price"],
        "vix": ativos["vix"]["price"], "cenario_critico": cenario_critico,
        "drivers_tendencia": {"regime": driver_regime, "juros_br": driver_juros_br,
                              "juros_eua": driver_juros_eua,
                              "fluxo": driver_fluxo, "commodities": driver_commodities},
    })
    print(f"[RADAR] OK {ok_count}/{len(SYMBOLS)} | tendência: regime={driver_regime} jurosBR={driver_juros_br} jurosEUA={driver_juros_eua} "
          f"fluxo={driver_fluxo} commodities={driver_commodities} | crítico={cenario_critico} | "
          f"timing: score {score:+d} ({vies}), gap {fmt_pct(gap_est)}")
    return 0


if __name__ == "__main__":
    sys.exit(coletar())
