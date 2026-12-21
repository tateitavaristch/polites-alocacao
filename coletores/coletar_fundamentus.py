"""Coletor Fundamentus com validação, manifesto e histórico.

Validação antes de sobrescrever: >=500 papéis raspados, >=50 elegíveis e
todos os preços > 0. Se falhar, mantém a base anterior e marca falha no
manifesto. Nomes de empresas são sanitizados (<>& removidos) porque o painel
usa innerHTML.
"""
import json
import os
import re
import sys
import unicodedata

import requests
from bs4 import BeautifulSoup

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comum import agora, atualizar_manifest, gravar_base, registrar_historico


def coletar():
    URL = 'https://www.fundamentus.com.br/resultado.php'
    HEADERS = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0'
    }

    try:
        print(f"Conectando a {URL}...")
        resp = requests.get(URL, headers=HEADERS, timeout=30)
        resp.encoding = 'iso-8859-1'
        print(f"Resposta recebida com sucesso! Status HTTP: {resp.status_code}")
    except Exception as e:
        print(f"ERRO DE CONEXÃO com o Fundamentus: {e}")
        raise RuntimeError('coleta fundamentus falhou')

    soup = BeautifulSoup(resp.text, 'html.parser')
    table = soup.find('table', {'id': 'resultado'})

    if not table:
        print("ERRO: Tabela de resultados não encontrada na página.")
        raise RuntimeError('coleta fundamentus falhou')

    raw_headers = [th.text.strip() for th in table.find('thead').find_all('th')]

    def normalize_key(k):
        nfkd = unicodedata.normalize('NFKD', k)
        ascii_str = ''.join([c for c in nfkd if not unicodedata.combining(c)])
        return re.sub(r'[^a-zA-Z0-9]', '', ascii_str).lower()

    norm_headers = [normalize_key(h) for h in raw_headers]

    def parse_num(v):
        if not v: return 0.0
        s = str(v).replace('%', '').replace('.', '').replace(',', '.').strip()
        try: return float(s)
        except: return 0.0

    SECTOR_MAP = {
        'PLPL3': 'Construção Civil', 'POMO3': 'Autopeças & Transporte', 'RSUL4': 'Financeiro & Seguros',
        'POMO4': 'Autopeças & Transporte', 'VULC3': 'Calçados & Consumo', 'WIZC3': 'Seguros & Corretagem',
        'TEND3': 'Construção Civil', 'CURY3': 'Construção Civil', 'CAMB3': 'Têxtil & Vestuário',
        'TECN3': 'Construção Civil', 'MDNE3': 'Construção Civil', 'JHSF3': 'Construção & Shoppings',
        'VTRU3': 'Educação', 'DIRR3': 'Construção Civil', 'OFSA3': 'Saúde & Diagnósticos',
        'LEVE3': 'Autopeças & Motores', 'ALLD3': 'Tecnologia & Distribuição', 'CEAB3': 'Varejo & Moda',
        'RIAA3': 'Bens de Capital', 'VLID3': 'Tecnologia & Segurança', 'PETR4': 'Petróleo & Gás',
        'EQPA3': 'Energia Elétrica', 'PSSA3': 'Seguros & Previdência', 'LREN3': 'Varejo & Vestuário',
        'BEEF3': 'Frigoríficos & Proteína', 'SEER3': 'Educação', 'LAVV3': 'Construção Civil',
        'CSED3': 'Educação', 'PETR3': 'Petróleo & Gás', 'VIVA3': 'Varejo & Joias',
        'VALE3': 'Mineração & Metais', 'WEGE3': 'Bens de Capital & Motores', 'ITSA4': 'Bancos & Seguros',
        'BBAS3': 'Bancos & Agronegócio', 'EGIE3': 'Energia Elétrica', 'ALUP4': 'Energia Elétrica',
        'SAPR4': 'Saneamento', 'GRND3': 'Calçados & Consumo', 'TAEE11': 'Energia Elétrica',
        'CPFE3': 'Energia Elétrica', 'TRPL4': 'Energia Elétrica', 'EQTL3': 'Energia Elétrica',
        'SLCE3': 'Agronegócio & Grãos', 'SMTO3': 'Agronegócio & Açúcar', 'KLBN11': 'Papel & Celulose',
        'SUZB3': 'Papel & Celulose', 'PRIO3': 'Petróleo & Gás', 'VBBR3': 'Distribuição de Combustíveis',
        'CSAN3': 'Holding Infraestrutura', 'TIMS3': 'Telecomunicações', 'VIVT3': 'Telecomunicações',
        'RADL3': 'Farmácias & Varejo', 'FLRY3': 'Saúde & Diagnósticos', 'TOTS3': 'Software & Tecnologia',
        'SBSP3': 'Saneamento', 'BBSE3': 'Seguros & Previdência', 'CXSE3': 'Seguros & Caixa Seguridade',
        'RENT3': 'Locação de Veículos', 'RAIL3': 'Logística Ferroviária'
    }

    stocks = []
    for tr in table.find('tbody').find_all('tr'):
        cells = [td.text.strip() for td in tr.find_all('td')]
        if cells and len(cells) == len(norm_headers):
            d = dict(zip(norm_headers, cells))
            ticker = d.get('papel', '').strip()
            if not re.match(r'^[A-Z]{4}(3|4|5|6|11)$', ticker):
                continue
        
            span = tr.find('span', {'class': 'tips'})
            company_name = span.get('title', '').strip() if span else ticker

            stocks.append({
                'ticker': ticker,
                'name': company_name,
                'sector': SECTOR_MAP.get(ticker, 'Indústria & Serviços B3'),
                'price': parse_num(d.get('cotacao', '0')),
                'pl': parse_num(d.get('pl', '0')),
                'pvp': parse_num(d.get('pvp', '0')),
                'psr': parse_num(d.get('psr', '0')),
                'dy': parse_num(d.get('divyield', '0')),
                'pativo': parse_num(d.get('pativo', '0')),
                'pcapgiro': parse_num(d.get('pcapgiro', '0')),
                'pebit': parse_num(d.get('pebit', '0')),
                'pativcircliq': parse_num(d.get('pativcircliq', '0')),
                'evebit': parse_num(d.get('evebit', '0')),
                'evebitda': parse_num(d.get('evebitda', '0')),
                'mrgbruta': parse_num(d.get('mrgbruta', '0')),
                'mrgebit': parse_num(d.get('mrgebit', '0')),
                'mrgliq': parse_num(d.get('mrgliq', '0')),
                'liqcorr': parse_num(d.get('liqcorr', '0')),
                'roic': parse_num(d.get('roic', '0')),
                'roe': parse_num(d.get('roe', '0')),
                'liq2m': parse_num(d.get('liq2meses', '0')),
                'patrim': parse_num(d.get('patrimliq', '0')),
                'divliqpatr': parse_num(d.get('divliqpatrim', '0')),
                'cresc5a': parse_num(d.get('crescrec5a', '0'))
            })

    print(f"Total de ações válidas B3 raspadas: {len(stocks)}")

    # CRITÉRIOS DE ELEGIBILIDADE GREENBLATT OTIMIZADA:
    approved = [
        s for s in stocks
        if s['liq2m'] >= 100000
        and s['patrim'] > 0
        and 0 < s['pl'] <= 50
        and 0 < s['evebit'] <= 35
        and s['roic'] > 0
        and s['roe'] > 0
        and s['mrgebit'] > 0
        and s['mrgliq'] > 0
        and s['liqcorr'] >= 0.70
    ]

    print(f"Ações que cumprem 100% dos critérios de elegibilidade: {len(approved)}")

    # 5 PILARES MULTICRITÉRIO:
    approved.sort(key=lambda x: x['evebit'])
    for i, s in enumerate(approved): s['rk_evebit'] = i + 1

    approved.sort(key=lambda x: x['roic'], reverse=True)
    for i, s in enumerate(approved): s['rk_roic'] = i + 1

    for s in approved: s['rk_gb1'] = s['rk_evebit'] + s['rk_roic']

    approved.sort(key=lambda x: x['pl'])
    for i, s in enumerate(approved): s['rk_pl'] = i + 1

    approved.sort(key=lambda x: x['roe'], reverse=True)
    for i, s in enumerate(approved): s['rk_roe'] = i + 1

    for s in approved: s['rk_gb2'] = s['rk_pl'] + s['rk_roe']

    approved.sort(key=lambda x: x['dy'], reverse=True)
    for i, s in enumerate(approved): s['rk_dy'] = i + 1

    approved.sort(key=lambda x: x['liqcorr'], reverse=True)
    for i, s in enumerate(approved): s['rk_liqcorr'] = i + 1

    for s in approved:
        s['score_sintese'] = round(s['rk_gb1'] + s['rk_gb2'] + (0.5 * s['rk_dy']) + (0.5 * s['rk_liqcorr']), 1)

    approved.sort(key=lambda x: x['score_sintese'])

    for s in approved:
        if s['score_sintese'] <= 220:
            s['classificacao'] = '1º NÍVEL: APROVADA'
            s['badgeClass'] = 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
        elif s['score_sintese'] <= 350:
            s['classificacao'] = '2º NÍVEL: QUARTIL OK'
            s['badgeClass'] = 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
        else:
            s['classificacao'] = '3º NÍVEL: ACOMPANHAR'
            s['badgeClass'] = 'bg-amber-500/20 text-amber-300 border border-amber-500/30'

    # ---- validação (nunca sobrescrever base boa com coleta ruim) ----
    precos_ok = all(s["price"] > 0 for s in approved)
    if len(stocks) < 500 or len(approved) < 50 or not precos_ok:
        atualizar_manifest("fundamentus", "falha",
                           detalhe=f"validação: {len(stocks)} raspados, {len(approved)} elegíveis, preços_ok={precos_ok}; base anterior mantida",
                           registros=len(stocks))
        print("[FUNDAMENTUS] FALHA de validação; base anterior mantida.")
        return 1
    for s in approved:
        s["name"] = re.sub(r"[<>&\"']", "", s["name"])[:60]
    now = agora()
    # Payload enxuto: campos internos de elegibilidade/ranking que o painel
    # não consome ficam fora do arquivo (score_sintese e rk_gb1 são mantidos,
    # pois o painel ordena por eles). Floats arredondados a 4 casas e JSON
    # compacto: a base cabe num único push (<90KB) e carrega mais rápido.
    CAMPOS_INTERNOS = {"mrgbruta", "liq2m", "patrim", "rk_evebit", "rk_roic",
                       "rk_pl", "rk_roe", "rk_gb2", "rk_dy", "rk_liqcorr"}
    papeis = [
        {k: (round(v, 4) if isinstance(v, float) else v)
         for k, v in s.items() if k not in CAMPOS_INTERNOS}
        for s in approved
    ]
    payload = {
        "meta": {
            "coletado_em": now.isoformat(timespec="seconds"),
            "fonte": "fundamentus.com.br/resultado.php (scraping não oficial)",
            "papeis_raspados": len(stocks), "papeis_elegiveis": len(approved),
            "metodologia": "Greenblatt otimizada (filtros e 5 pilares da versão original)",
        },
        "papeis": papeis,
    }
    # O painel consome a lista; o .js de fallback também é a lista pura.
    gravar_base("fundamentus", payload, compacto=True)
    # fallback file:// no formato antigo (lista)
    from comum import DATA, _atomic_write
    _atomic_write(os.path.join(DATA, "fundamentus_data.js"),
                  "var FUNDAMENTUS_DATABASE = " + json.dumps(papeis, ensure_ascii=False, separators=(",", ":")) + ";\n")
    atualizar_manifest("fundamentus", "ok", referencia=now.strftime("%Y-%m-%d"),
                       detalhe=f"{len(stocks)} raspados, {len(approved)} elegíveis",
                       registros=len(approved))
    registrar_historico("fundamentus", now.strftime("%Y-%m-%d"), {
        "papeis_raspados": len(stocks), "papeis_elegiveis": len(approved),
        "top10": [{"ticker": s["ticker"], "price": s["price"], "score": s["score_sintese"]} for s in approved[:10]],
    })
    print(f"[FUNDAMENTUS] OK {len(stocks)} raspados, {len(approved)} elegíveis. Top: " +
          ", ".join(s["ticker"] for s in approved[:5]))
    return 0


if __name__ == "__main__":
    try:
        sys.exit(coletar())
    except Exception as e:
        atualizar_manifest("fundamentus", "falha", detalhe=str(e)[:200])
        print(f"[FUNDAMENTUS] ERRO: {e}")
        sys.exit(1)
