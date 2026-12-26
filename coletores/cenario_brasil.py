"""Cenário Brasil vivo do POLITES: juros BR, Focus/IPCA, risco-país, curva.

Fontes públicas e gratuitas, sem chave:
- BCB SGS: Selic meta (432), Selic diária (11), CDI diário (12),
  IPCA mensal (433), IPCA-15 mensal (7478).
- BCB Olinda/Expectativas (Focus): medianas anuais de Selic, IPCA e câmbio.
- Tesouro Transparente (CKAN): taxas dos títulos ofertados — curva do
  Tesouro Prefixado como proxy declarada da curva DI e taxa real do
  Tesouro IPCA+ (NTN-B). Leitura da cauda do CSV (Range), sem baixar
  o arquivo inteiro quando o servidor aceita.
- Ipeadata (JPM366_EMBI366): EMBI+ Brasil diário como risco-país.
  CDS soberano 5 anos não tem fonte gratuita confiável: sai como
  None declarado, nunca estimado.

Driver juros BR (heurística declarada): "alta" quando a Selic meta está
>= 10% a.a. OU a mediana Focus de Selic do ano seguinte está >= 10%;
senão "queda". Sem Selic e sem Focus, "sem_dado" e o painel mantém a
seleção manual. Falha de uma fonte não derruba as demais: cada falha é
declarada em "falhas".
"""
import csv
import io
import json
import urllib.parse
import urllib.request
from datetime import date, timedelta

UA = {"User-Agent": "Mozilla/5.0 (POLITES Vivo; coleta diaria)"}
TESOURO_CSV = ("https://www.tesourotransparente.gov.br/ckan/dataset/"
               "df56aa42-484a-4a59-8184-7676580c81e3/resource/"
               "796d2059-14e9-44e3-80c9-2d9e30b405c1/download/"
               "precotaxatesourodireto.csv")


def _get(url, timeout=20, headers=None):
    req = urllib.request.Request(url, headers={**UA, **(headers or {})})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.status, r.headers, r.read()


def _sgs(codigo, dias=400):
    fim = date.today()
    ini = fim - timedelta(days=dias)
    url = (f"https://api.bcb.gov.br/dados/serie/bcdata.sgs.{codigo}/dados"
           f"?formato=json&dataInicial={ini:%d/%m/%Y}&dataFinal={fim:%d/%m/%Y}")
    _, _, body = _get(url)
    dados = json.loads(body.decode("utf-8"))
    serie = []
    for d in dados:
        try:
            dd, mm, aa = d["data"].split("/")
            serie.append((date(int(aa), int(mm), int(dd)), float(d["valor"])))
        except Exception:
            continue
    serie = [(d, v) for d, v in serie if d <= fim]
    serie.sort()
    return serie


def _anualizar_diaria(pct_dia):
    return round(((1 + pct_dia / 100.0) ** 252 - 1) * 100, 2)


def _focus(indicador, ano_ref):
    filtro = (f"Indicador eq '{indicador}' and DataReferencia eq '{ano_ref}' "
              f"and baseCalculo eq 0")
    url = ("https://olinda.bcb.gov.br/olinda/servico/Expectativas/versao/v1/odata/"
           "ExpectativasMercadoAnuais?$filter=" + urllib.parse.quote(filtro) +
           "&$orderby=Data%20desc&$top=1&$format=json")
    _, _, body = _get(url)
    valores = json.loads(body.decode("utf-8")).get("value", [])
    return valores[0] if valores else None


def _tesouro_curva_e_ntnb():
    """CSV completo do Tesouro Transparente em streaming (ordenado por
    título, não por data): guarda só as linhas da maior Data Base."""
    req = urllib.request.Request(TESOURO_CSV, headers=UA)
    melhor_base = None
    atuais = []
    with urllib.request.urlopen(req, timeout=60) as r:
        for raw in r:
            linha = raw.decode("utf-8", errors="ignore").strip()
            if ";" not in linha:
                continue
            partes = next(csv.reader(io.StringIO(linha), delimiter=";"), [])
            if len(partes) < 5:
                continue
            tipo, venc, base = partes[0].strip(), partes[1].strip(), partes[2].strip()
            try:
                dd, mm, aa = base.split("/")
                base_data = date(int(aa), int(mm), int(dd))
                taxa = float(partes[3].replace(",", "."))
            except Exception:
                continue
            if taxa <= 1:  # fração -> %
                taxa *= 100
            reg = {"tipo": tipo, "vencimento": venc, "data_base": base,
                   "taxa_pct": round(taxa, 2)}
            if melhor_base is None or base_data > melhor_base:
                melhor_base, atuais = base_data, [reg]
            elif base_data == melhor_base:
                atuais.append(reg)
    if not atuais:
        raise ValueError("CSV do Tesouro sem registros legíveis")
    ultima_base = atuais[0]["data_base"]
    prefixados = sorted(
        [r for r in atuais if r["tipo"].lower().startswith("tesouro prefixado")
         and "juros" not in r["tipo"].lower()],
        key=lambda r: r["vencimento"][6:] + r["vencimento"][3:5])
    ipca = [r for r in atuais if "ipca" in r["tipo"].lower()
            and "juros" not in r["tipo"].lower()]
    alvo = date.today() + timedelta(days=5 * 365)
    ntnb = None
    for r in ipca:
        try:
            dd, mm, aa = r["vencimento"].split("/")
            dist = abs((date(int(aa), int(mm), int(dd)) - alvo).days)
        except Exception:
            continue
        if ntnb is None or dist < ntnb[0]:
            ntnb = (dist, r)
    curva = [{"vencimento": r["vencimento"], "taxa_pct": r["taxa_pct"]}
             for r in prefixados]
    return {
        "data_base": ultima_base,
        "curva_tesouro_prefixado": curva,
        "ntnb_taxa_real_pct": ntnb[1]["taxa_pct"] if ntnb else None,
        "ntnb_vencimento": ntnb[1]["vencimento"] if ntnb else None,
    }


def _embi():
    url = ("http://ipeadata.gov.br/api/odata4/"
           "ValoresSerie(SERCODIGO='JPM366_EMBI366')")
    _, _, body = _get(url, timeout=30)
    valores = json.loads(body.decode("utf-8")).get("value", [])
    serie = [(v["VALDATA"][:10], float(v["VALVALOR"]))
             for v in valores if v.get("VALVALOR") is not None]
    serie.sort()
    if not serie:
        raise ValueError("EMBI sem valores")
    ultimo = serie[-1]
    defasado = (date.today() - date.fromisoformat(ultimo[0])).days > 45
    media63 = (round(sum(v for _, v in serie[-63:]) / len(serie[-63:]), 0)
               if len(serie) >= 20 else None)
    return {"embi_bps": ultimo[1], "embi_data": ultimo[0],
            "embi_media_63obs_bps": media63, "embi_defasado": defasado}


def coletar_cenario_brasil():
    hoje = date.today()
    falhas = []
    out = {
        "coletado_em": hoje.isoformat(),
        "fontes": "BCB SGS/Focus, Tesouro Transparente, Ipeadata (EMBI+)",
        "selic_meta_pct": None, "cdi_anualizado_pct": None,
        "ipca_mes_pct": None, "ipca_12m_pct": None, "ipca15_mes_pct": None,
        "focus": {"ano_ref": str(hoje.year + 1), "selic_pct": None,
                  "ipca_pct": None, "cambio": None, "data": None},
        "curva_tesouro_prefixado": [], "ntnb_taxa_real_pct": None,
        "ntnb_vencimento": None, "tesouro_data_base": None,
        "embi_bps": None, "embi_data": None, "embi_media_63obs_bps": None, "embi_defasado": None,
        "cds_bps": None,
        "cds_nota": "sem fonte gratuita confiável; não estimado (EMBI+ é o proxy de risco-país)",
        "driver_juros_br": "sem_dado",
        "falhas": falhas,
    }
    try:
        serie = _sgs(432, dias=60)
        if serie:
            out["selic_meta_pct"] = serie[-1][1]
            out["selic_meta_data"] = serie[-1][0].isoformat()
    except Exception as e:
        falhas.append(f"Selic meta (SGS 432): {e}")
    try:
        serie = _sgs(12, dias=30)
        if serie:
            out["cdi_anualizado_pct"] = _anualizar_diaria(serie[-1][1])
    except Exception as e:
        falhas.append(f"CDI (SGS 12): {e}")
    try:
        serie = _sgs(433, dias=450)
        if serie:
            out["ipca_mes_pct"] = serie[-1][1]
            ultimos12 = [v for _, v in serie[-12:]]
            if len(ultimos12) == 12:
                acum = 1.0
                for v in ultimos12:
                    acum *= 1 + v / 100.0
                out["ipca_12m_pct"] = round((acum - 1) * 100, 2)
    except Exception as e:
        falhas.append(f"IPCA (SGS 433): {e}")
    try:
        serie = _sgs(7478, dias=120)
        if serie:
            out["ipca15_mes_pct"] = serie[-1][1]
    except Exception as e:
        falhas.append(f"IPCA-15 (SGS 7478): {e}")
    ano_ref = str(hoje.year + 1)
    for indicador, chave in [("Selic", "selic_pct"), ("IPCA", "ipca_pct"),
                             ("Câmbio", "cambio")]:
        try:
            reg = _focus(indicador, ano_ref)
            if reg:
                out["focus"][chave] = reg.get("Mediana")
                out["focus"]["data"] = reg.get("Data")
        except Exception as e:
            falhas.append(f"Focus {indicador}: {e}")
    try:
        tes = _tesouro_curva_e_ntnb()
        out["curva_tesouro_prefixado"] = tes["curva_tesouro_prefixado"]
        out["ntnb_taxa_real_pct"] = tes["ntnb_taxa_real_pct"]
        out["ntnb_vencimento"] = tes["ntnb_vencimento"]
        out["tesouro_data_base"] = tes["data_base"]
    except Exception as e:
        falhas.append(f"Tesouro Transparente: {e}")
    try:
        out.update(_embi())
    except Exception as e:
        falhas.append(f"EMBI (Ipeadata): {e}")

    selic = out["selic_meta_pct"]
    focus_selic = out["focus"]["selic_pct"]
    if selic is not None or focus_selic is not None:
        out["driver_juros_br"] = "alta" if (
            (selic is not None and selic >= 10.0) or
            (focus_selic is not None and focus_selic >= 10.0)
        ) else "queda"
    partes = []
    if selic is not None:
        partes.append(f"Selic {selic:.2f}%".replace(".", ","))
    if focus_selic is not None:
        partes.append(f"Focus Selic {ano_ref} {focus_selic:.2f}%".replace(".", ","))
    if out["embi_bps"] is not None:
        partes.append(f"EMBI+ {out['embi_bps']:.2f} bps".replace(".", ",") + (" (defasado)" if out.get("embi_defasado") else ""))
    leitura = ("juros BR em alta: bolsa compete com renda fixa" if out["driver_juros_br"] == "alta"
               else "juros BR em queda: vento a favor de bolsa/FIIs" if out["driver_juros_br"] == "queda"
               else "juros BR sem dado nesta coleta")
    out["sintese"] = ("; ".join(partes) + " — " + leitura) if partes else leitura
    out["regra_driver_juros_br"] = (
        "alta se Selic meta >= 10,00% a.a. ou mediana Focus de Selic do ano "
        "seguinte >= 10,00%; senão queda; sem as duas fontes, sem_dado")
    return out


if __name__ == "__main__":
    print(json.dumps(coletar_cenario_brasil(), ensure_ascii=False, indent=2))
