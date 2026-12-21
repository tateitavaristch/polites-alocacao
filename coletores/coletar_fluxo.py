"""Coletor de fluxo por tipo de investidor (B3, defasagem D+2) + PTAX/BCB.

Substitui o coletor fictício da versão de testes (números escritos à mão).

Fontes reais e públicas:
- Fluxo diário por tipo de investidor: tabela pública do Dados de Mercado,
  que republica a participação de investidores divulgada pela B3 (a B3
  publica o arquivo "Dados de Mercado" diariamente, com participação e
  movimentação de estrangeiros em D+2). Se a página mudar de formato, a
  coleta falha de forma explícita e a base anterior é mantida com selo de
  idade — nunca um número velho disfarçado de novo.
- USD/BRL PTAX venda: API pública do BCB/SGS, série 1.

A composição societária NÃO é coletada aqui: fica em
data/societario_referencia.json, rotulada como referência não verificada,
para revisão mensal assistida na CVM (FRE/posição acionária).
"""
import json
import os
import re
import sys
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comum import DATA, agora, atualizar_manifest, gravar_base, registrar_historico

URL_FLUXO = "https://www.dadosdemercado.com.br/fluxo"
URL_PTAX = "https://api.bcb.gov.br/dados/serie/bcdata.sgs.1/dados/ultimos/5?formato=json"
HEADERS = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36"}


def _get(url):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as resp:
        return resp.read().decode("utf-8", "ignore")


def _num(s):
    return float(s.replace(".", "").replace(",", "."))


def coletar_fluxo_b3():
    html = _get(URL_FLUXO)
    texto = re.sub(r"<[^>]+>", " ", html)
    texto = re.sub(r"\s+", " ", texto)
    # Linhas: DD/MM/AAAA  estrangeiro mi  institucional mi  pessoa física mi  inst. financeira mi  outros mi
    padrao = re.compile(
        r"(\d{2}/\d{2}/\d{4})\s+(-?[\d.]+,\d+)\s*mi\s+(-?[\d.]+,\d+)\s*mi\s+"
        r"(-?[\d.]+,\d+)\s*mi\s+(-?[\d.]+,\d+)\s*mi\s+(-?[\d.]+,\d+)\s*mi"
    )
    serie = []
    vistos = set()
    for m in padrao.finditer(texto):
        data = m.group(1)
        if data in vistos:
            continue
        vistos.add(data)
        serie.append({
            "data": data,
            "estrangeiro_mi": _num(m.group(2)),
            "institucional_mi": _num(m.group(3)),
            "pessoa_fisica_mi": _num(m.group(4)),
            "inst_financeira_mi": _num(m.group(5)),
            "outros_mi": _num(m.group(6)),
        })
        if len(serie) >= 60:
            break
    if len(serie) < 5:
        raise RuntimeError(f"tabela de fluxo não reconhecida ({len(serie)} linhas)")
    return serie  # mais recente primeiro


def coletar_ptax():
    dados = json.loads(_get(URL_PTAX))
    return [{"data": d["data"], "ptax_venda": float(d["valor"])} for d in dados]


def coletar():
    serie = coletar_fluxo_b3()
    try:
        ptax = coletar_ptax()
    except Exception:
        ptax = []

    ultimo = serie[0]
    mes_ref = ultimo["data"][3:]  # MM/AAAA
    saldo_mes = round(sum(x["estrangeiro_mi"] for x in serie if x["data"][3:] == mes_ref), 2)
    saldo_semana = round(sum(x["estrangeiro_mi"] for x in serie[:5]), 2)
    # Tendência de fundo (alocação): janelas de 20/60 pregões. Dia/semana/mês
    # são leitura de momento, não driver de cenário (filosofia de longo prazo).
    saldo_20 = round(sum(x["estrangeiro_mi"] for x in serie[:20]), 2) if len(serie) >= 20 else None
    saldo_60 = round(sum(x["estrangeiro_mi"] for x in serie[:60]), 2) if len(serie) >= 40 else None
    # leitura de grandes players: quem absorveu o fluxo estrangeiro nos últimos 5 pregões
    absorcao = {
        "institucional_mi": round(sum(x["institucional_mi"] for x in serie[:5]), 2),
        "pessoa_fisica_mi": round(sum(x["pessoa_fisica_mi"] for x in serie[:5]), 2),
        "inst_financeira_mi": round(sum(x["inst_financeira_mi"] for x in serie[:5]), 2),
        "outros_mi": round(sum(x["outros_mi"] for x in serie[:5]), 2),
    }
    sequencia = 0
    sinal = 1 if ultimo["estrangeiro_mi"] >= 0 else -1
    for x in serie:
        if (x["estrangeiro_mi"] >= 0) == (sinal > 0):
            sequencia += 1
        else:
            break

    societario = {"societario_empresas": [], "status": "sem_referencia"}
    ref_path = os.path.join(DATA, "societario_referencia.json")
    if os.path.exists(ref_path):
        with open(ref_path, encoding="utf-8") as f:
            societario = json.load(f)

    now = agora()
    payload = {
        "meta": {
            "coletado_em": now.isoformat(timespec="seconds"),
            "fonte_fluxo": "B3 participação de investidores (D+2), via tabela pública Dados de Mercado",
            "fonte_cambio": "BCB/SGS série 1 (PTAX venda)",
            "defasagem": "fluxo refere-se ao pregão indicado, divulgado em D+2",
        },
        "fluxo_macro": {
            "saldo_dia_d2": {"data_pregao": ultimo["data"], "valor_milhoes": ultimo["estrangeiro_mi"]},
            "saldo_semana_milhoes": saldo_semana,
            "tendencia": {"saldo_20_pregoes_milhoes": saldo_20,
                          "saldo_60_pregoes_milhoes": saldo_60,
                          "pregoes_disponiveis": len(serie),
                          "natureza": "tendência de fundo para alocação; dia/semana/mês são momento"},
            "saldo_mes_milhoes": saldo_mes,
            "mes_referencia": mes_ref,
            "sequencia_mesmo_sinal_pregoes": sequencia,
            "absorcao_ultimos_5_pregoes_mi": absorcao,
            "serie_diaria_recente": [
                {"data": x["data"], "saldo_mi": x["estrangeiro_mi"],
                 "institucional_mi": x["institucional_mi"],
                 "pessoa_fisica_mi": x["pessoa_fisica_mi"]}
                for x in serie[:15]
            ],
            "serie_completa": serie,
            "ptax_recente": ptax,
        },
        "kpis_fluxo": {"saldo_ultimo_dia_mi": ultimo["estrangeiro_mi"],
                       "saldo_mes_atual_mi": saldo_mes},
        "societario_empresas": societario.get("societario_empresas", []),
        "societario_status": {k: societario.get(k) for k in ("status", "data_referencia", "aviso")},
        "fatos_relevantes": [],
    }
    gravar_base("fluxo", payload, js_global="FLUXO_SOCIETARIO_DATABASE")
    atualizar_manifest("fluxo", "ok", referencia=ultimo["data"],
                       detalhe=f"estrangeiro {ultimo['estrangeiro_mi']:+,.0f} mi em {ultimo['data']}; mês {saldo_mes:+,.0f} mi",
                       registros=len(serie))
    atualizar_manifest("societario", "referencia",
                       referencia=societario.get("data_referencia"),
                       detalhe="referência não verificada; revisar na CVM mensalmente",
                       registros=len(payload["societario_empresas"]))
    registrar_historico("fluxo", ultimo["data"], {
        "estrangeiro_mi": ultimo["estrangeiro_mi"],
        "institucional_mi": ultimo["institucional_mi"],
        "pessoa_fisica_mi": ultimo["pessoa_fisica_mi"],
        "saldo_mes_mi": saldo_mes,
    })
    print(f"[FLUXO] OK ref {ultimo['data']}: estrangeiro {ultimo['estrangeiro_mi']:+,.1f} mi | "
          f"semana {saldo_semana:+,.1f} | mês {saldo_mes:+,.1f} | sequência {sequencia} pregões")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(coletar())
    except Exception as e:
        atualizar_manifest("fluxo", "falha", detalhe=str(e)[:200])
        print(f"[FLUXO] ERRO: {e} (base anterior mantida)")
        sys.exit(1)
