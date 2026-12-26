"""
===============================================================================
POLITES-IA: AGENTE DE RADAR GLOBAL, ROTINA PRE-PREGAO & ANALISE INTERMERCADOS
===============================================================================
Base de coleta intermercados (Yahoo Finance v8 API, serie diaria de 1 ano).

Filosofia (definida por usuário em 20/12/2026): longo prazo, geracao de riqueza
e protecao futuras. A TENDENCIA DE FUNDO (medias e variacoes de 3-6 meses,
nivel versus historico de 1 ano) e o motor dos cenarios de alocacao.
Variacao diaria/mensal, score de abertura, gap e correlacoes de 30 pregoes
sao apenas MOMENTO DE ENTRADA (timing): informacao separada, que nunca
alimenta metas de alocacao nem o cenario critico offshore.

Este modulo so coleta e calcula estatisticas; quem decide drivers e
coletores/coletar_radar.py.
===============================================================================
"""

import os
import sys
import json
import math
import ssl
import time
import urllib.request
import urllib.parse
from datetime import datetime, timezone

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# 22 ativos intermercados alinhados ao Racional & Drivers de Mercado
SYMBOLS = {
    # Asia
    "nikkei": {"ticker": "^N225", "nome": "Nikkei 225 (Japao)", "grupo": "asia", "corr_b3": 1},
    "hangseng": {"ticker": "^HSI", "nome": "Hang Seng (Hong Kong)", "grupo": "asia", "corr_b3": 1},
    # Europa & EUA
    "dax": {"ticker": "^GDAXI", "nome": "DAX (Alemanha)", "grupo": "europa_eua", "corr_b3": 1},
    "ftse": {"ticker": "^FTSE", "nome": "FTSE 100 (Londres)", "grupo": "europa_eua", "corr_b3": 1},
    "sp500_fut": {"ticker": "ES=F", "nome": "S&P 500 Futuros", "grupo": "europa_eua", "corr_b3": 1},
    "dow": {"ticker": "^DJI", "nome": "Dow Jones (NYSE)", "grupo": "europa_eua", "corr_b3": 1},
    "vix": {"ticker": "^VIX", "nome": "VIX (Volatilidade)", "grupo": "europa_eua", "corr_b3": -1},
    # Cambio & Juros
    "usdbrl": {"ticker": "BRL=X", "nome": "USD/BRL", "grupo": "cambio", "corr_b3": -1},
    "eurusd": {"ticker": "EURUSD=X", "nome": "EUR/USD", "grupo": "cambio", "corr_b3": 1},
    "dxy": {"ticker": "DX-Y.NYB", "nome": "DXY (Indice Dolar)", "grupo": "cambio", "corr_b3": -1},
    "us10y": {"ticker": "^TNX", "nome": "US 10Y Treasury", "grupo": "juros", "corr_b3": -1},
    # Commodities (50% peso B3)
    "wti": {"ticker": "CL=F", "nome": "Petroleo WTI", "grupo": "commodities", "corr_b3": -1},
    "ouro": {"ticker": "GC=F", "nome": "Ouro (Spot/Fut)", "grupo": "commodities", "corr_b3": 0},
    "boi": {"ticker": "LE=F", "nome": "Boi Gordo (Live Cattle)", "grupo": "commodities", "corr_b3": 1},
    "trigo": {"ticker": "ZW=F", "nome": "Trigo (Wheat)", "grupo": "commodities", "corr_b3": -1},
    "brent": {"ticker": "BZ=F", "nome": "Petroleo Brent", "grupo": "commodities", "corr_b3": 1},
    "minerio": {"ticker": "TIO=F", "nome": "Minerio de Ferro 62,00% Fe (CME TIO)", "grupo": "commodities", "corr_b3": 1},
    # Brasil & Correlacoes IBOV
    "ibov": {"ticker": "^BVSP", "nome": "Ibovespa", "grupo": "brasil", "corr_b3": 1},
    "ewz": {"ticker": "EWZ", "nome": "EWZ (Brasil ADR/ETF NY)", "grupo": "brasil", "corr_b3": 1},
    "indonesia": {"ticker": "^JKSE", "nome": "Indonesia IDX (+)", "grupo": "correlacoes", "corr_b3": 1},
    "hungria": {"ticker": "^BUX", "nome": "Hungria BUX (+)", "grupo": "correlacoes", "corr_b3": 1},
    "mexico": {"ticker": "^MXX", "nome": "Mexico IPC (-)", "grupo": "correlacoes", "corr_b3": -1},
}


def _media(valores):
    return sum(valores) / len(valores) if valores else None


def estatisticas_tendencia(closes, price):
    """Tendencia de fundo: medias de 63/126 pregoes (~3/6 meses), variacao
    em 63/126 pregoes, distancia da media de 126 e percentil do preco na
    serie de ate 1 ano. Heuristica descritiva, sem calibracao estatistica.
    Retorna None quando a serie e curta demais (<63 fechamentos)."""
    if not closes or len(closes) < 63 or not price:
        return None
    ma63 = _media(closes[-63:])
    ma126 = _media(closes[-126:]) if len(closes) >= 126 else None
    def var(n):
        base = closes[-n] if len(closes) >= n else None
        return round((price - base) / base * 100.0, 2) if base else None
    janela = closes[-252:]
    percentil = round(100.0 * sum(1 for c in janela if c <= price) / len(janela), 1)
    return {
        "n_pregoes": len(closes),
        "ma_63": round(ma63, 4) if ma63 else None,
        "ma_126": round(ma126, 4) if ma126 else None,
        "variacao_63d_pct": var(63),
        "variacao_126d_pct": var(126),
        "vs_ma_126_pct": round((price - ma126) / ma126 * 100.0, 2) if ma126 else None,
        "percentil_1a": percentil,
    }


def fetch_yahoo_quote(ticker):
    url = f"https://query1.finance.yahoo.com/v8/finance/chart/{urllib.parse.quote(ticker)}?interval=1d&range=1y"
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            "Accept": "application/json",
        },
    )
    ctx = ssl.create_default_context()
    try:
        with urllib.request.urlopen(req, timeout=12, context=ctx) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        res = data.get("chart", {}).get("result", [])
        if not res:
            return None
        meta = res[0].get("meta", {})
        timestamps = res[0].get("timestamp", []) or []
        closes = res[0].get("indicators", {}).get("quote", [{}])[0].get("close", []) or []

        series = {}
        valid_closes = []
        for ts, c in zip(timestamps, closes):
            if c is None:
                continue
            val = float(c)
            if ticker == "^TNX" and val > 20:
                val = val / 10.0
            d_str = datetime.fromtimestamp(ts, tz=timezone.utc).strftime("%Y-%m-%d")
            series[d_str] = val
            valid_closes.append(val)

        price = meta.get("regularMarketPrice")
        if ticker == "^TNX" and price is not None and price > 20:
            price = price / 10.0
        if price is None and valid_closes:
            price = valid_closes[-1]
        # Guarda de sanidade: regularMarketPrice de alguns futuros (ex.:
        # TIO=F minério) vem de contrato/unidade divergente do fechamento
        # da série; desvio >25% do último fechamento usa o fechamento.
        if price is not None and valid_closes and valid_closes[-1]:
            if abs(price / valid_closes[-1] - 1) > 0.25:
                price = valid_closes[-1]

        prev = valid_closes[-2] if len(valid_closes) >= 2 else (meta.get("chartPreviousClose") or meta.get("previousClose"))
        if ticker == "^TNX" and prev is not None and prev > 20:
            prev = prev / 10.0

        if price is None:
            return None
        chg_pct = ((price - prev) / prev * 100.0) if (prev and prev != 0) else 0.0
        chg_30d = 0.0
        if len(valid_closes) >= 22 and valid_closes[-22] != 0:
            chg_30d = (price - valid_closes[-22]) / valid_closes[-22] * 100.0
        return {
            "price": round(float(price), 4),
            "prev_close": round(float(prev), 4) if prev else None,
            "change_pct": round(float(chg_pct), 2),
            "change_30d_pct": round(float(chg_30d), 2),
            "tendencia": estatisticas_tendencia(valid_closes, float(price)),
            "series": series,
            "ok": True,
        }
    except Exception as e:
        return {"price": None, "prev_close": None, "change_pct": 0.0, "change_30d_pct": 0.0, "series": {}, "ok": False, "error": str(e)}


def calcular_correlacao_pearson(series_a, series_b, max_points=30):
    common_dates = sorted(set(series_a.keys()) & set(series_b.keys()))
    if len(common_dates) < 6:
        return None, 0
    common_dates = common_dates[-(max_points + 1):]
    ret_a, ret_b = [], []
    for i in range(1, len(common_dates)):
        d0, d1 = common_dates[i - 1], common_dates[i]
        a0, a1 = series_a[d0], series_a[d1]
        b0, b1 = series_b[d0], series_b[d1]
        if a0 and b0:
            ret_a.append((a1 - a0) / a0)
            ret_b.append((b1 - b0) / b0)
    n = len(ret_a)
    if n < 5:
        return None, n
    mean_a = sum(ret_a) / n
    mean_b = sum(ret_b) / n
    num = sum((x - mean_a) * (y - mean_b) for x, y in zip(ret_a, ret_b))
    den_a = math.sqrt(sum((x - mean_a) ** 2 for x in ret_a))
    den_b = math.sqrt(sum((y - mean_b) ** 2 for y in ret_b))
    if den_a == 0 or den_b == 0:
        return 0.0, n
    return round(num / (den_a * den_b), 2), n


def classificar_sinal(score):
    if score >= 0.25:
        return "PRO-B3"
    if score <= -0.25:
        return "CONTRA-B3"
    return "NEUTRO"


def fmt_pct(v):
    if v is None:
        return "N/D"
    sinal = "+" if v >= 0 else ""
    return f"{sinal}{v:.2f}%"


