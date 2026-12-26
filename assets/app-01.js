// =========================================================================
    // 1. DATA MASTER WITH REAL PRICES, 16 MULTIPLES & VECTOR MACRO SENSITIVITY
    // =========================================================================
    // Sensitivity vectors (Derived from WDO Futures & Panorama Spreadsheets):
    // rateSens: +2 (benefits from high rates/DI), -2 (surges with rate cuts/expansion)
    // polSens:  +2 (hedges in crisis/statism/flight to safety), -2 (penalized under statism)
    // flowSens: +2 (boosted by foreign inflow into B3), -2 (boosted by foreign capital outflow/hedges)
    // commSens: +2 (supercycle/high commodities), -2 (penalized by falling commodities)
    const ASSETS_DB = {
      'GRND3': {
        ticker: 'GRND3', name: 'Grendene S.A.', price: 3.82, sector: 'Calçados & Consumo',
        pl: 5.6, pvp: 1.02, psr: 1.1, dy: 12.5, pativo: 0.8, pcapgiro: 1.4, pebit: 4.5, pativcircliq: 1.2,
        evebit: 3.8, evebitda: 3.5, mrgebit: 24.0, mrgliq: 28.5, liqcorr: 4.80, roic: 17.5, roe: 17.9, divbrutpl: 0.00, cresc5a: 4.5,
        isUSD: false, isEstatal: false, isGrandesFundos: false,
        fit: { c1: 80, c2: 88, c3: 40 },
        rateSens: 0.5, polSens: 0.0, flowSens: -0.3, commSens: 0.0,
        desc: 'Net-Net de Benjamin Graham. Dívida zero, caixa líquido e múltiplos ultra deprimidos.'
      },
      'SAPR4': {
        ticker: 'SAPR4', name: 'Sanepar (Pref)', price: 5.20, sector: 'Saneamento',
        pl: 5.8, pvp: 0.85, psr: 1.1, dy: 7.8, pativo: 0.6, pcapgiro: 2.1, pebit: 4.5, pativcircliq: 1.2,
        evebit: 4.5, evebitda: 3.9, mrgebit: 32.0, mrgliq: 21.0, liqcorr: 1.65, roic: 14.0, roe: 15.2, divbrutpl: 0.65, cresc5a: 8.0,
        isUSD: false, isEstatal: true, isGrandesFundos: false,
        fit: { c1: 70, c2: 88, c3: 15 },
        rateSens: -0.5, polSens: -1.5, flowSens: 0.2, commSens: 0.0,
        desc: 'Monopólio regulado de saneamento no Paraná com P/L abaixo de 6x e proventos consistentes.'
      },
      'ALUP4': {
        ticker: 'ALUP4', name: 'Alupar Investimento', price: 10.20, sector: 'Energia Transmissão',
        pl: 7.8, pvp: 1.15, psr: 2.1, dy: 8.5, pativo: 0.6, pcapgiro: 3.5, pebit: 6.5, pativcircliq: 1.3,
        evebit: 6.5, evebitda: 5.8, mrgebit: 62.0, mrgliq: 38.0, liqcorr: 1.85, roic: 15.5, roe: 14.5, divbrutpl: 1.20, cresc5a: 9.0,
        isUSD: false, isEstatal: false, isGrandesFundos: false,
        fit: { c1: 85, c2: 95, c3: 40 },
        rateSens: 0.8, polSens: 0.5, flowSens: 0.2, commSens: 0.0,
        desc: 'Transmissão e geração privada de energia. Contratos de 30 anos com repasse pelo IPCA e IGP-M.'
      },
      'GOLD11': {
        ticker: 'GOLD11', name: 'ETF Ouro Físico Global', price: 14.20, sector: 'Metais Preciosos',
        pl: 0.0, pvp: 0.0, psr: 0.0, dy: 0.0, pativo: 0.0, pcapgiro: 0.0, pebit: 0.0, pativcircliq: 0.0,
        evebit: 0.0, evebitda: 0.0, mrgebit: 0.0, mrgliq: 0.0, liqcorr: 99.0, roic: 0.0, roe: 0.0, divbrutpl: 0.0, cresc5a: 14.0,
        isUSD: true, isEstatal: false, isGrandesFundos: true,
        fit: { c1: 25, c2: 0, c3: 90 },
        rateSens: 1.5, polSens: 2.0, flowSens: -2.5, commSens: 0.8,
        desc: 'Ouro físico auditado no exterior. Reserva milenar contra confiscos, desvalorização e inflação.'
      },
      'CXSE3': {
        ticker: 'CXSE3', name: 'Caixa Seguridade', price: 14.80, sector: 'Seguros & Previdência',
        pl: 8.5, pvp: 2.80, psr: 3.5, dy: 9.2, pativo: 1.8, pcapgiro: 4.0, pebit: 7.2, pativcircliq: 2.1,
        evebit: 7.2, evebitda: 7.0, mrgebit: 75.0, mrgliq: 72.0, liqcorr: 2.10, roic: 42.0, roe: 45.0, divbrutpl: 0.00, cresc5a: 11.0,
        isUSD: false, isEstatal: false, isGrandesFundos: false,
        fit: { c1: 75, c2: 92, c3: 20 },
        rateSens: 1.2, polSens: -0.5, flowSens: 0.5, commSens: 0.0,
        desc: 'Modelo de negócio capital-light com float financeiro bonificado por taxas de juros elevadas.'
      },
      'ITSA4': {
        ticker: 'ITSA4', name: 'Itaúsa S.A.', price: 14.80, sector: 'Financeiro Privado',
        pl: 9.4, pvp: 1.8, psr: 1.5, dy: 8.2, pativo: 0.9, pcapgiro: 2.5, pebit: 8.1, pativcircliq: 1.4,
        evebit: 7.8, evebitda: 7.2, mrgebit: 35.0, mrgliq: 28.5, liqcorr: 2.00, roic: 19.8, roe: 18.9, divbrutpl: 0.32, cresc5a: 12.8,
        isUSD: false, isEstatal: false, isGrandesFundos: true,
        fit: { c1: 90, c2: 92, c3: 55 },
        rateSens: 1.8, polSens: 0.5, flowSens: 1.5, commSens: 0.2,
        desc: 'Holding privada (Itaú + CCR + Dexco). Spread alto, solvência máxima e proventos crescentes.'
      },
      'LAVV3': {
        ticker: 'LAVV3', name: 'Lavvi Empreendimentos', price: 15.79, sector: 'Construção & Incorporação',
        pl: 9.0, pvp: 2.1, psr: 1.8, dy: 10.8, pativo: 1.1, pcapgiro: 1.8, pebit: 6.8, pativcircliq: 2.4,
        evebit: 6.2, evebitda: 6.0, mrgebit: 34.5, mrgliq: 24.2, liqcorr: 4.12, roic: 22.5, roe: 24.0, divbrutpl: 0.05, cresc5a: 18.2,
        isUSD: false, isEstatal: false, isGrandesFundos: true,
        fit: { c1: 65, c2: 88, c3: 25 },
        rateSens: -2.0, polSens: -0.5, flowSens: 0.5, commSens: 0.0,
        desc: 'Caixa líquido positivo, liquidez corrente de 4,12x e dividendos de 10,80% a.a. em SP.'
      },
      'TIMS3': {
        ticker: 'TIMS3', name: 'TIM Brasil', price: 17.20, sector: 'Telecomunicações',
        pl: 12.0, pvp: 1.45, psr: 1.2, dy: 8.2, pativo: 0.7, pcapgiro: 2.2, pebit: 5.1, pativcircliq: 1.1,
        evebit: 5.1, evebitda: 3.8, mrgebit: 22.0, mrgliq: 12.0, liqcorr: 1.45, roic: 13.5, roe: 12.0, divbrutpl: 0.40, cresc5a: 7.5,
        isUSD: false, isEstatal: false, isGrandesFundos: false,
        fit: { c1: 75, c2: 90, c3: 30 },
        rateSens: 0.2, polSens: 0.0, flowSens: 0.8, commSens: 0.0,
        desc: 'Operadora de telecomunicações com fluxo de caixa livre robusto e proventos de 8,20% a.a.'
      },
      'KLBN11': {
        ticker: 'KLBN11', name: 'Klabin S.A.', price: 18.80, sector: 'Papel & Celulose',
        pl: 27.5, pvp: 2.3, psr: 1.2, dy: 6.8, pativo: 0.6, pcapgiro: 3.1, pebit: 8.5, pativcircliq: 1.8,
        evebit: 7.9, evebitda: 6.8, mrgebit: 24.5, mrgliq: 9.8, liqcorr: 2.00, roic: 12.5, roe: 14.5, divbrutpl: 1.45, cresc5a: 10.2,
        isUSD: true, isEstatal: false, isGrandesFundos: true,
        fit: { c1: 85, c2: 75, c3: 85 },
        rateSens: 0.8, polSens: 1.5, flowSens: 0.5, commSens: 1.2,
        desc: 'Dinastia Klabin-Lafer (>125 anos). Terras produtivas e exportação com receita em USD.'
      },
      'SLCE3': {
        ticker: 'SLCE3', name: 'SLC Agrícola', price: 18.90, sector: 'Agronegócio & Terras',
        pl: 9.5, pvp: 1.10, psr: 0.9, dy: 6.5, pativo: 0.7, pcapgiro: 2.8, pebit: 6.8, pativcircliq: 1.9,
        evebit: 6.8, evebitda: 5.5, mrgebit: 28.0, mrgliq: 13.8, liqcorr: 2.20, roic: 16.5, roe: 13.8, divbrutpl: 0.75, cresc5a: 14.0,
        isUSD: true, isEstatal: false, isGrandesFundos: false,
        fit: { c1: 85, c2: 70, c3: 85 },
        rateSens: 0.5, polSens: 1.0, flowSens: 0.5, commSens: 2.0,
        desc: 'Maior produtora agrícola de grãos do país. Terras próprias e receita dolarizada em grãos.'
      },
      'RADL3': {
        ticker: 'RADL3', name: 'RD Saúde (Raia Drogasil)', price: 20.34, sector: 'Varejo Farmacêutico',
        pl: 25.4, pvp: 4.9, psr: 0.8, dy: 2.5, pativo: 1.4, pcapgiro: 3.8, pebit: 14.2, pativcircliq: 2.1,
        evebit: 13.8, evebitda: 11.5, mrgebit: 6.8, mrgliq: 3.8, liqcorr: 1.41, roic: 18.2, roe: 20.0, divbrutpl: 0.55, cresc5a: 15.5,
        isUSD: false, isEstatal: false, isGrandesFundos: false,
        fit: { c1: 90, c2: 30, c3: 30 },
        rateSens: -1.8, polSens: 0.0, flowSens: 1.2, commSens: -0.5,
        desc: 'Abre 280 lojas ao ano. Consumo essencial de medicamentos e alívio forte no corte de juros.'
      },
      'BBAS3': {
        ticker: 'BBAS3', name: 'Banco do Brasil', price: 24.70, sector: 'Financeiro Estatal',
        pl: 11.5, pvp: 0.77, psr: 0.6, dy: 9.0, pativo: 0.1, pcapgiro: 1.0, pebit: 4.2, pativcircliq: 0.8,
        evebit: 4.0, evebitda: 3.8, mrgebit: 22.0, mrgliq: 14.5, liqcorr: 1.00, roic: 14.0, roe: 10.5, divbrutpl: 0.00, cresc5a: 8.5,
        isUSD: false, isEstatal: true, isGrandesFundos: false,
        fit: { c1: 50, c2: 75, c3: 15 },
        rateSens: 1.5, polSens: -2.5, flowSens: 1.5, commSens: 0.5,
        desc: 'Estatal pura. Risco político elevado em governos intervencionistas.'
      },
      'SBSP3': {
        ticker: 'SBSP3', name: 'Sabesp (Privatizada)', price: 27.06, sector: 'Saneamento',
        pl: 11.2, pvp: 1.6, psr: 1.5, dy: 4.8, pativo: 0.8, pcapgiro: 3.2, pebit: 7.5, pativcircliq: 1.5,
        evebit: 7.8, evebitda: 6.8, mrgebit: 34.0, mrgliq: 19.5, liqcorr: 1.65, roic: 15.2, roe: 14.8, divbrutpl: 0.85, cresc5a: 12.0,
        isUSD: false, isEstatal: false, isGrandesFundos: false,
        fit: { c1: 85, c2: 70, c3: 40 },
        rateSens: -0.8, polSens: 0.5, flowSens: 1.2, commSens: 0.0,
        desc: 'Monopólio natural de saneamento em SP após privatização bem-sucedida.'
      },
      'FLRY3': {
        ticker: 'FLRY3', name: 'Fleury Medicina Diagnóstica', price: 27.91, sector: 'Saúde & Diagnósticos',
        pl: 24.1, pvp: 3.0, psr: 1.8, dy: 5.5, pativo: 1.1, pcapgiro: 2.4, pebit: 11.2, pativcircliq: 1.8,
        evebit: 10.8, evebitda: 8.5, mrgebit: 18.5, mrgliq: 9.5, liqcorr: 1.86, roic: 14.5, roe: 12.6, divbrutpl: 1.10, cresc5a: 14.0,
        isUSD: false, isEstatal: false, isGrandesFundos: false,
        fit: { c1: 82, c2: 60, c3: 25 },
        rateSens: -0.5, polSens: 0.0, flowSens: 0.5, commSens: 0.0,
        desc: 'Medicina diagnóstica premium com expansão contínua e forte geração de caixa.'
      },
      'VIVT3': {
        ticker: 'VIVT3', name: 'Telefônica Brasil (Vivo)', price: 29.60, sector: 'Telecomunicações',
        pl: 13.5, pvp: 1.1, psr: 1.0, dy: 7.8, pativo: 0.6, pcapgiro: 2.8, pebit: 8.5, pativcircliq: 1.2,
        evebit: 5.2, evebitda: 3.8, mrgebit: 19.5, mrgliq: 10.2, liqcorr: 1.20, roic: 11.5, roe: 8.5, divbrutpl: 0.15, cresc5a: 6.5,
        isUSD: false, isEstatal: false, isGrandesFundos: false,
        fit: { c1: 70, c2: 92, c3: 35 },
        rateSens: 0.5, polSens: 0.2, flowSens: 0.8, commSens: 0.0,
        desc: 'Receita defensiva e previsível. Amplo fluxo de caixa distribuído em dividendos + JCP.'
      },
      'EGIE3': {
        ticker: 'EGIE3', name: 'Engie Brasil Energia', price: 29.80, sector: 'Energia Elétrica',
        pl: 8.9, pvp: 2.3, psr: 2.2, dy: 7.2, pativo: 0.8, pcapgiro: 4.8, pebit: 6.2, pativcircliq: 1.2,
        evebit: 7.1, evebitda: 6.5, mrgebit: 48.0, mrgliq: 26.5, liqcorr: 1.09, roic: 18.2, roe: 28.6, divbrutpl: 1.85, cresc5a: 8.5,
        isUSD: false, isEstatal: false, isGrandesFundos: false,
        fit: { c1: 90, c2: 95, c3: 50 },
        rateSens: 0.8, polSens: 0.8, flowSens: 0.5, commSens: 0.2,
        desc: 'Concessões de 30 anos com repasse inflacionário garantido por contrato.'
      },
      'TOTS3': {
        ticker: 'TOTS3', name: 'Totvs S.A.', price: 34.64, sector: 'Tecnologia / Software ERP',
        pl: 26.5, pvp: 4.2, psr: 3.5, dy: 2.1, pativo: 1.8, pcapgiro: 4.5, pebit: 18.5, pativcircliq: 2.8,
        evebit: 17.2, evebitda: 15.8, mrgebit: 21.0, mrgliq: 14.5, liqcorr: 1.85, roic: 21.5, roe: 18.2, divbrutpl: 0.45, cresc5a: 18.5,
        isUSD: false, isEstatal: false, isGrandesFundos: false,
        fit: { c1: 95, c2: 25, c3: 40 },
        rateSens: -1.5, polSens: 0.5, flowSens: 1.2, commSens: -0.2,
        desc: 'Monopólio de software ERP corporativo no Brasil com receita 85,00% recorrente (SaaS).'
      },
      'CYRE3': {
        ticker: 'CYRE3', name: 'Cyrela Brazil Realty', price: 35.40, sector: 'Construção & Incorporação',
        pl: 8.2, pvp: 1.4, psr: 1.2, dy: 8.5, pativo: 0.7, pcapgiro: 2.2, pebit: 5.8, pativcircliq: 1.9,
        evebit: 6.5, evebitda: 6.1, mrgebit: 26.5, mrgliq: 19.8, liqcorr: 3.37, roic: 18.5, roe: 20.6, divbrutpl: 0.42, cresc5a: 14.5,
        isUSD: false, isEstatal: false, isGrandesFundos: true,
        fit: { c1: 75, c2: 70, c3: 20 },
        rateSens: -2.2, polSens: -0.5, flowSens: 1.0, commSens: 0.0,
        desc: 'Líder histórica de alta renda. Elie Horn / Giving Pledge. Alavanca máxima para corte de Selic.'
      },
      'BBSE3': {
        ticker: 'BBSE3', name: 'BB Seguridade', price: 43.48, sector: 'Seguros',
        pl: 9.2, pvp: 7.7, psr: 4.2, dy: 10.5, pativo: 2.8, pcapgiro: 5.2, pebit: 8.5, pativcircliq: 3.1,
        evebit: 8.2, evebitda: 8.0, mrgebit: 82.0, mrgliq: 78.5, liqcorr: 1.15, roic: 75.0, roe: 85.9, divbrutpl: 0.00, cresc5a: 12.0,
        isUSD: false, isEstatal: true, isGrandesFundos: false,
        fit: { c1: 70, c2: 95, c3: 20 },
        rateSens: 1.2, polSens: -2.0, flowSens: 1.0, commSens: 0.2,
        desc: 'ROE de 85,90%, capital-light com dividendos elevados, vinculada ao BB.'
      },
      'WEGE3': {
        ticker: 'WEGE3', name: 'WEG S.A.', price: 44.50, sector: 'Indústria de Bens de Capital',
        pl: 28.8, pvp: 10.3, psr: 3.8, dy: 3.5, pativo: 4.1, pcapgiro: 12.5, pebit: 21.0, pativcircliq: 8.9,
        evebit: 19.8, evebitda: 18.2, mrgebit: 19.5, mrgliq: 15.8, liqcorr: 1.59, roic: 31.5, roe: 30.8, divbrutpl: 0.18, cresc5a: 16.5,
        isUSD: true, isEstatal: false, isGrandesFundos: false,
        fit: { c1: 98, c2: 40, c3: 85 },
        rateSens: 0.8, polSens: 1.5, flowSens: 1.5, commSens: 0.5,
        desc: 'Transformadores para Data Centers de IA. Mais de 55,00% de receita no exterior.'
      },
      'CPFE3': {
        ticker: 'CPFE3', name: 'CPFL Energia', price: 44.50, sector: 'Energia Elétrica',
        pl: 8.2, pvp: 2.4, psr: 1.2, dy: 9.2, pativo: 0.7, pcapgiro: 3.5, pebit: 5.8, pativcircliq: 1.5,
        evebit: 6.2, evebitda: 5.8, mrgebit: 26.0, mrgliq: 14.2, liqcorr: 1.45, roic: 19.5, roe: 29.5, divbrutpl: 1.70, cresc5a: 11.2,
        isUSD: false, isEstatal: false, isGrandesFundos: false,
        fit: { c1: 80, c2: 98, c3: 35 },
        rateSens: 0.5, polSens: 0.5, flowSens: 0.5, commSens: 0.0,
        desc: 'Geração e distribuição privada de energia com dividend yield acima de 9,00% a.a.'
      },
      'TAEE11': {
        ticker: 'TAEE11', name: 'Taesa (Units)', price: 44.91, sector: 'Energia Elétrica',
        pl: 41.2, pvp: 1.9, psr: 3.8, dy: 8.5, pativo: 0.7, pcapgiro: 3.2, pebit: 8.2, pativcircliq: 1.4,
        evebit: 8.5, evebitda: 7.8, mrgebit: 68.0, mrgliq: 42.0, liqcorr: 3.48, roic: 14.2, roe: 20.9, divbrutpl: 1.95, cresc5a: 9.5,
        isUSD: false, isEstatal: false, isGrandesFundos: false,
        fit: { c1: 60, c2: 100, c3: 40 },
        rateSens: 0.8, polSens: 0.5, flowSens: 0.5, commSens: 0.0,
        desc: 'Transmissão regulada por 30 anos reajustada pelo IPCA/IGP-M. Máxima renda.'
      },
      'PRIO3': {
        ticker: 'PRIO3', name: 'PRIO (PetroRio)', price: 61.60, sector: 'Petróleo & Gás',
        pl: 7.5, pvp: 2.1, psr: 1.8, dy: 0.0, pativo: 0.9, pcapgiro: 3.5, pebit: 4.5, pativcircliq: 1.8,
        evebit: 5.1, evebitda: 4.2, mrgebit: 58.0, mrgliq: 42.5, liqcorr: 1.75, roic: 28.5, roe: 32.5, divbrutpl: 0.65, cresc5a: 38.0,
        isUSD: true, isEstatal: false, isGrandesFundos: false,
        fit: { c1: 90, c2: 20, c3: 85 },
        rateSens: 0.5, polSens: 1.2, flowSens: 1.0, commSens: 2.5,
        desc: 'Receita 100,00% em Dólar. Lifting cost mais baixo do Brasil (~US$ 8,00/barril).'
      },
      'VALE3': {
        ticker: 'VALE3', name: 'Vale S.A.', price: 69.61, sector: 'Mineração',
        pl: 6.2, pvp: 1.2, psr: 1.1, dy: 8.5, pativo: 0.7, pcapgiro: 2.5, pebit: 4.8, pativcircliq: 1.4,
        evebit: 4.9, evebitda: 4.1, mrgebit: 38.0, mrgliq: 22.0, liqcorr: 1.55, roic: 18.5, roe: 21.5, divbrutpl: 0.45, cresc5a: 6.0,
        isUSD: true, isEstatal: false, isGrandesFundos: false,
        fit: { c1: 85, c2: 85, c3: 80 },
        rateSens: 0.5, polSens: 1.0, flowSens: 1.8, commSens: 3.0,
        desc: 'Exportadora global de minério de ferro em moeda forte com proventos elevados.'
      },
      'BERK34': {
        ticker: 'BERK34', name: 'Berkshire Hathaway (BDR)', price: 118.00, sector: 'Hedge Internacional',
        pl: 13.6, pvp: 1.5, psr: 2.1, dy: 0.0, pativo: 0.8, pcapgiro: 4.2, pebit: 11.2, pativcircliq: 3.5,
        evebit: 10.5, evebitda: 9.8, mrgebit: 18.5, mrgliq: 14.2, liqcorr: 2.89, roic: 14.5, roe: 12.1, divbrutpl: 0.25, cresc5a: 11.5,
        isUSD: true, isEstatal: false, isGrandesFundos: true,
        fit: { c1: 95, c2: 10, c3: 95 },
        rateSens: 1.2, polSens: 2.0, flowSens: -2.0, commSens: 0.0,
        desc: 'US$ 300,00 bilhões em caixa líquido. Proteção de Warren Buffett em moeda forte.'
      },
      'SUZB3': {
        ticker: 'SUZB3', name: 'Suzano Papel & Celulose', price: 55.00, sector: 'Papel & Celulose',
        pl: 8.5, pvp: 1.45, psr: 1.6, dy: 4.2, pativo: 0.7, pcapgiro: 3.2, pebit: 6.8, pativcircliq: 1.5,
        evebit: 6.5, evebitda: 5.5, mrgebit: 28.0, mrgliq: 18.5, liqcorr: 2.10, roic: 14.5, roe: 16.0, divbrutpl: 1.25, cresc5a: 12.0,
        isUSD: true, isEstatal: false, isGrandesFundos: false,
        fit: { c1: 88, c2: 60, c3: 90 },
        rateSens: 0.8, polSens: 1.5, flowSens: 1.2, commSens: 1.8,
        desc: 'Líder global absoluta de celulose de eucalipto com receita 90,00% em moeda forte.'
      },
      'PETR4': {
        ticker: 'PETR4', name: 'Petrobras (Pref)', price: 36.80, sector: 'Petróleo & Gás',
        pl: 4.2, pvp: 0.95, psr: 0.8, dy: 14.5, pativo: 0.6, pcapgiro: 2.0, pebit: 3.2, pativcircliq: 0.9,
        evebit: 3.0, evebitda: 2.8, mrgebit: 45.0, mrgliq: 28.5, liqcorr: 1.20, roic: 22.0, roe: 28.5, divbrutpl: 0.65, cresc5a: 15.0,
        isUSD: true, isEstatal: true, isGrandesFundos: false,
        fit: { c1: 60, c2: 95, c3: 40 },
        rateSens: 0.5, polSens: -3.0, flowSens: 2.0, commSens: 2.5,
        desc: 'Geração de caixa massiva no pré-sal e proventos excepcionais, sujeita a risco estatal.'
      },
      'RENT3': {
        ticker: 'RENT3', name: 'Localiza Rent a Car', price: 42.00, sector: 'Locação & Logística',
        pl: 16.5, pvp: 2.10, psr: 1.4, dy: 3.8, pativo: 0.8, pcapgiro: 2.8, pebit: 8.5, pativcircliq: 1.4,
        evebit: 8.2, evebitda: 6.8, mrgebit: 24.0, mrgliq: 12.5, liqcorr: 1.45, roic: 15.0, roe: 14.5, divbrutpl: 1.40, cresc5a: 16.5,
        isUSD: false, isEstatal: false, isGrandesFundos: false,
        fit: { c1: 92, c2: 40, c3: 30 },
        rateSens: -1.8, polSens: 0.5, flowSens: 1.5, commSens: 0.0,
        desc: 'Líder dominante em gestão de frotas e rent-a-car na América Latina. Alavanca forte em corte de juros.'
      },
      'TRPL4': {
        ticker: 'TRPL4', name: 'ISA Cteep (Transmissão)', price: 24.50, sector: 'Energia Transmissão',
        pl: 6.8, pvp: 1.05, psr: 2.4, dy: 9.5, pativo: 0.7, pcapgiro: 4.2, pebit: 5.5, pativcircliq: 1.6,
        evebit: 5.2, evebitda: 4.8, mrgebit: 70.0, mrgliq: 45.0, liqcorr: 2.80, roic: 18.0, roe: 19.5, divbrutpl: 1.10, cresc5a: 8.5,
        isUSD: false, isEstatal: false, isGrandesFundos: false,
        fit: { c1: 80, c2: 98, c3: 35 },
        rateSens: 0.8, polSens: 0.5, flowSens: 0.5, commSens: 0.0,
        desc: 'Monopólio de transmissão no Estado de SP com contratos reajustados pelo IPCA e DY de 9,50%.'
      },
      'EQTL3': {
        ticker: 'EQTL3', name: 'Equatorial Energia', price: 31.50, sector: 'Energia Distribuição',
        pl: 11.2, pvp: 1.85, psr: 1.2, dy: 4.5, pativo: 0.8, pcapgiro: 2.6, pebit: 7.2, pativcircliq: 1.3,
        evebit: 7.0, evebitda: 6.2, mrgebit: 28.0, mrgliq: 14.5, liqcorr: 1.65, roic: 16.5, roe: 18.2, divbrutpl: 1.65, cresc5a: 20.0,
        isUSD: false, isEstatal: false, isGrandesFundos: false,
        fit: { c1: 95, c2: 50, c3: 35 },
        rateSens: -0.8, polSens: 0.5, flowSens: 1.2, commSens: 0.0,
        desc: 'Melhor histórico de alocação de capital em turnaround e distribuição de energia do Brasil.'
      },
      'RAIL3': {
        ticker: 'RAIL3', name: 'Rumo Logística', price: 18.20, sector: 'Logística Ferroviária',
        pl: 18.5, pvp: 1.60, psr: 1.8, dy: 2.5, pativo: 0.6, pcapgiro: 3.1, pebit: 8.5, pativcircliq: 1.2,
        evebit: 8.0, evebitda: 6.8, mrgebit: 35.0, mrgliq: 14.0, liqcorr: 1.55, roic: 11.0, roe: 9.5, divbrutpl: 1.35, cresc5a: 14.0,
        isUSD: true, isEstatal: false, isGrandesFundos: false,
        fit: { c1: 82, c2: 30, c3: 70 },
        rateSens: -1.2, polSens: 0.8, flowSens: 1.0, commSens: 1.2,
        desc: 'Corredores ferroviários do agronegócio ligando Mato Grosso ao Porto de Santos. Receita atrelada ao agro exportador.'
      },
      'BEEF3': {
        ticker: 'BEEF3', name: 'Minerva Foods', price: 7.50, sector: 'Proteína Animal & Agro',
        pl: 6.2, pvp: 1.40, psr: 0.4, dy: 8.5, pativo: 0.5, pcapgiro: 1.8, pebit: 4.8, pativcircliq: 1.1,
        evebit: 4.5, evebitda: 4.1, mrgebit: 10.5, mrgliq: 5.5, liqcorr: 1.80, roic: 15.5, roe: 22.0, divbrutpl: 1.85, cresc5a: 12.0,
        isUSD: true, isEstatal: false, isGrandesFundos: false,
        fit: { c1: 70, c2: 85, c3: 80 },
        rateSens: 0.2, polSens: 0.8, flowSens: 0.8, commSens: 1.5,
        desc: 'Líder em exportação de carne bovina para a Ásia e Oriente Médio com receita em dólar e dividendos de 8,50%.'
      },
      'VBBR3': {
        ticker: 'VBBR3', name: 'Vibra Energia', price: 23.50, sector: 'Distribuição Combustíveis',
        pl: 10.5, pvp: 1.45, psr: 0.3, dy: 7.2, pativo: 0.6, pcapgiro: 2.1, pebit: 5.5, pativcircliq: 1.2,
        evebit: 5.2, evebitda: 4.5, mrgebit: 6.5, mrgliq: 4.2, liqcorr: 1.60, roic: 14.0, roe: 15.5, divbrutpl: 0.80, cresc5a: 10.0,
        isUSD: false, isEstatal: false, isGrandesFundos: false,
        fit: { c1: 80, c2: 85, c3: 35 },
        rateSens: 0.0, polSens: 0.5, flowSens: 1.0, commSens: 0.8,
        desc: 'Maior distribuidora de combustíveis do Brasil (Postos BR). Empresa 100,00% privada com alto fluxo de caixa.'
      },
      'SMTO3': {
        ticker: 'SMTO3', name: 'São Martinho', price: 28.50, sector: 'Agronegócio & Açúcar',
        pl: 8.9, pvp: 1.35, psr: 1.2, dy: 5.8, pativo: 0.7, pcapgiro: 2.4, pebit: 5.8, pativcircliq: 1.5,
        evebit: 5.5, evebitda: 4.2, mrgebit: 32.0, mrgliq: 18.0, liqcorr: 1.75, roic: 17.0, roe: 16.5, divbrutpl: 0.95, cresc5a: 12.5,
        isUSD: true, isEstatal: false, isGrandesFundos: false,
        fit: { c1: 85, c2: 75, c3: 80 },
        rateSens: 0.5, polSens: 0.8, flowSens: 0.8, commSens: 1.8,
        desc: 'Usinas de açúcar e etanol mais eficientes do mundo com terras próprias em SP e exportação de açúcar em USD.'
      },
      'CSAN3': {
        ticker: 'CSAN3', name: 'Cosan S.A.', price: 12.30, sector: 'Holding Infraestrutura',
        pl: 14.0, pvp: 1.25, psr: 0.4, dy: 4.2, pativo: 0.5, pcapgiro: 1.8, pebit: 6.2, pativcircliq: 1.1,
        evebit: 5.8, evebitda: 4.9, mrgebit: 18.0, mrgliq: 8.5, liqcorr: 1.50, roic: 10.5, roe: 8.0, divbrutpl: 1.90, cresc5a: 11.0,
        isUSD: false, isEstatal: false, isGrandesFundos: false,
        fit: { c1: 75, c2: 60, c3: 40 },
        rateSens: -1.5, polSens: 0.2, flowSens: 1.2, commSens: 0.5,
        desc: 'Conglomerado de infraestrutura (Raízen, Rumo, Compass, Moove, Vale). Múltiplos com desconto de holding profundo.'
      }
    };

    // =========================================================================
    // 2. STATE MANAGEMENT
    // =========================================================================
    let state = {
      capital: 40000,
      targetAssetsCount: 6,
      subCarteiraAtiva: 'carteira3',
      currentPortfolio: [],
      gbTargetCount: 6,
      gbSectorCap: 1,
      gbFinalPortfolio: [],
      transactions: [],
      custodia: {},
      coveredCallsOrigin: 'recomendada',
      pendingBuyCarteira: []
    };

    // LIQUID OPTIONS UNDERLYINGS ON B3 (Master list of liquid option series)
    const LIQUID_OPTIONS_B3 = [
      'PETR4', 'PETR3', 'VALE3', 'BBAS3', 'BBDC4', 'BBDC3', 'ITUB4', 'ITSA4',
      'WEGE3', 'RENT3', 'PRIO3', 'SUZB3', 'CSAN3', 'LREN3', 'JBSS3', 'BEEF3',
      'CYRE3', 'EQTL3', 'VBBR3', 'RADL3', 'RAIL3', 'CPFE3', 'EGIE3', 'TIMS3',
      'VIVT3', 'FLRY3', 'TOTS3', 'TRPL4', 'SBSP3', 'SAPR4', 'BBSE3', 'CXSE3',
      'SMTO3', 'SLCE3', 'KLBN11', 'GOAU4', 'USIM5', 'CSNA3', 'BOVA11', 'POMO4', 'LEVE3'
    ];

    function hasOptionsLiquidity(ticker) {
      if (!ticker) return false;
      return LIQUID_OPTIONS_B3.includes(ticker.toUpperCase().trim());
    }

    let chartAlloc = null;
    let chartCurr = null;

    // =========================================================================
    // 3. TAB CONTROLLER
    // =========================================================================
    function mudarAba(abaId) {
      // Scanner Greenblatt fundido no Cockpit (20/12/2026): link legado cai no Cockpit.
      if (abaId === 'greenblatt') abaId = 'alocacao';
      ['painel', 'prioridades', 'alocacao', 'opcoes', 'wdo', 'irpf', 'societario', 'racional'].forEach(id => {
        const content = document.getElementById(`tab-content-${id}`);
        const btn = document.getElementById(`tab-btn-${id}`);
        if (content) {
          if (id === abaId) {
            content.classList.remove('hidden');
          } else {
            content.classList.add('hidden');
          }
        }
        if (btn) {
          if (id === abaId) {
            btn.classList.add('active');
            btn.classList.remove('text-gray-400');
            btn.classList.add('text-white');
          } else {
            btn.classList.remove('active');
            btn.classList.remove('text-white');
            btn.classList.add('text-gray-400');
          }
        }
      });

      if (abaId === 'painel') renderizarPainelInicial();
      if (abaId === 'prioridades') propagarBalanceamentoParaTodasAbas(false);
      if (abaId === 'alocacao') {
        propagarBalanceamentoParaTodasAbas(false);
        executarOtimizacaoGeral();
        if (typeof renderizarAbaGreenblatt === 'function') renderizarAbaGreenblatt();
      }
      if (abaId === 'opcoes') propagarBalanceamentoParaTodasAbas(false);
      if (abaId === 'wdo') {
        renderizarChecklistPrePregao();
        propagarBalanceamentoParaTodasAbas(false);
      }
      if (abaId === 'irpf') renderizarAbaCustodia();
      if (abaId === 'societario') renderizarAbaSocietario();
      if (abaId === 'racional') renderizarAbaRacional();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // =========================================================================
    // 4. HEURISTIC OPTIMIZER (STRICT PRICE FILTER + VECTOR MACRO SENSITIVITY)
    // =========================================================================
    function executarOtimizacaoGeral() {
      const capitalInput = parseFloat(document.getElementById('input-capital').value);
      const capital = isNaN(capitalInput) ? 40000 : Math.max(0, capitalInput);
      atualizarBotoesCapital(capital);
      state.capital = capital;
      
      // Always sync directly from the DOM slider to guarantee 100% responsiveness
      const sliderElem = document.getElementById('input-max-assets');
      if (sliderElem) {
        state.targetAssetsCount = parseInt(sliderElem.value) || state.targetAssetsCount || 6;
      }
      const targetCount = state.targetAssetsCount;
      const sliderValElem = document.getElementById('slider-assets-val');
      if (sliderValElem) {
        sliderValElem.innerText = `${targetCount} papéis`;
      }
      const sub = state.subCarteiraAtiva;

      const regime = document.getElementById('macro-regime').value;
      const juros = document.getElementById('macro-juros').value;
      const jurosEua = document.getElementById('macro-juros-eua')?.value || 'alta';
      const fluxo = document.getElementById('macro-fluxo').value;
      const commodities = document.getElementById('macro-commodities').value;
      const priceFilter = document.getElementById('filter-price-limit').value;

      // Espelhar drivers macro no Painel Inicial (sem recursão)
      if (!window.__isPropagatingMacro) {
        const pr = document.getElementById('painel-macro-regime');
        const pj = document.getElementById('painel-macro-juros');
        const pje = document.getElementById('painel-macro-juros-eua');
        const pf = document.getElementById('painel-macro-fluxo');
        const pc = document.getElementById('painel-macro-commodities');
        if (pr) pr.value = regime;
        if (pj) pj.value = juros;
        if (pje) pje.value = jurosEua;
        if (pf) pf.value = fluxo;
        if (pc) pc.value = commodities;
        if (typeof propagarBalanceamentoParaTodasAbas === 'function') {
          propagarBalanceamentoParaTodasAbas(false);
        }
      }

      const onlyGrandesFundos = document.getElementById('filter-grandes-fundos').checked;
      const noEstatais = document.getElementById('filter-no-estatais').checked;
      const netCashOnly = document.getElementById('filter-net-cash').checked;
      const sectorCapActive = document.getElementById('filter-sector-cap').checked;

      // 1. FILTER CANDIDATES WITH STRICT COTAÇÃO PRICE AUDITING
      let candidates = Object.values(ASSETS_DB).filter(asset => {
        // STRICT PRICE FILTER: Compare asset.price DIRECTLY without any bypass!
        if (priceFilter === 'under20' && asset.price >= 20.0) return false;
        if (priceFilter === 'under35' && asset.price >= 35.0) return false;
        if (priceFilter === 'above35' && asset.price < 35.0) return false;

        // State-owned exclusion
        if (noEstatais && asset.isEstatal) return false;

        // Solvency requirement
        if (netCashOnly && asset.liqcorr < 1.35 && asset.ticker !== 'ITSA4' && asset.ticker !== 'EGIE3' && asset.ticker !== 'CPFE3' && asset.ticker !== 'ALUP4') return false;

        // Piso duro da tese da subcarteira (app-08): C1 ROIC/ROE mínimos
        // sem ouro, C2 DY mínimo, C3 USD/exportadora.
        if (typeof politesPisoTese === 'function' && !politesPisoTese(asset, sub)) return false;

        return true;
      });

      // Update Audit Label with exact candidate availability
      const auditLabel = document.getElementById('label-price-audit');
      if (auditLabel) {
        if (candidates.length < targetCount) {
          auditLabel.innerHTML = `<span class="text-amber-400 font-bold">${candidates.length} elegíveis (Limite no Filtro)</span>`;
        } else {
          auditLabel.innerHTML = `<span class="text-emerald-400 font-bold">${candidates.length} ativos elegíveis (${priceFilter.toUpperCase()})</span>`;
        }
      }

      // 2. 4-FACTOR VECTOR MACRO SENSITIVITY CALCULATION (WDO & PANORAMA DRIVERS)
      const rateMultiplier = juros === 'alta' ? 1.0 : -1.0;
      const usRateMultiplier = jurosEua === 'alta' ? 1.0 : -1.0;
      const polMultiplier = regime === 'socialista' ? 1.0 : -0.8;
      const flowMultiplier = fluxo === 'entrada' ? 1.0 : -1.0;
      const commMultiplier = commodities === 'alta' ? 1.0 : -1.0;

      candidates.forEach(asset => {
        let baseScore = 0;

        // Base objective from Sub-Portfolio
        if (sub === 'carteira1') {
          // CARTEIRA 1: VALOR, MOATS & BUFFETT
          baseScore = asset.fit.c1 * 0.7;
          if (asset.roic > 18) baseScore += 15;
          if (asset.roe > 18) baseScore += 12;
          if (asset.mrgebit > 20) baseScore += 10;
          if (asset.cresc5a > 12) baseScore += 10;
        } else if (sub === 'carteira2') {
          // CARTEIRA 2: RENDA & DIVIDENDOS PREVIDENCIÁRIOS (BAZIN)
          baseScore = (asset.fit.c2 * 0.6) + (asset.dy * 4.0);
          if (asset.pl > 0 && asset.pl < 12) baseScore += 15;
          if (asset.liqcorr >= 1.5) baseScore += 10;
        } else {
          // CARTEIRA 3: BUNKER MACRO & MOEDA FORTE (SOROS / BURRY)
          baseScore = asset.fit.c3 * 0.65;
          if (asset.isUSD) baseScore += 25; // Balanced bonus (does not lock down candidates)
        }

        // VECTOR SENSITIVITY SHIFT ACROSS ALL 4 DRIVERS
        let macroShift = 0;
        
        // 1. Rate Shift BR (Selic/DI):
        macroShift += (asset.rateSens * rateMultiplier * 18.0);

        // 1b. Rate Shift EUA (US 10Y): driver separado; ativo em USD ou
        // exportador ganha com juro americano alto, doméstico perde.
        const usRateSens = asset.usRateSens != null ? asset.usRateSens : (asset.isUSD ? 0.5 : -0.25);
        macroShift += (usRateSens * usRateMultiplier * 10.0);

        // 2. Political Shift (Fiscal / Interventionism):
        macroShift += (asset.polSens * polMultiplier * 18.0);

        // 3. Foreign Capital Flow Shift (B3 DOL Futures / Foreign Inflow):
        macroShift += ((asset.flowSens || 0) * flowMultiplier * 15.0);

        // 4. Global Commodity Cycle Shift (ICB / Ore / Oil):
        macroShift += ((asset.commSens || 0) * commMultiplier * 16.0);

        // Teto ao deslocamento macro: drivers ordenam dentro da tese,
        // não apagam a tese da subcarteira.
        macroShift = Math.max(-35.0, Math.min(35.0, macroShift));

        if (regime === 'socialista' && asset.isEstatal) {
          macroShift -= 40.0; // Political risk penalty
        }

        // Qualitative GrandesFundos Governance bonus
        if (onlyGrandesFundos && asset.isGrandesFundos) {
          baseScore += 15.0;
        }

        asset.finalScore = baseScore + macroShift;
      });

      // 3. SORT CANDIDATES BY FINAL SCORE DESCENDING
      candidates.sort((a, b) => b.finalScore - a.finalScore);

      // Ranking completo do Cockpit (filtro isolado: drivers + governança
      // + perfil) para o cruzamento com a Greenblatt isolada.
      state.cockpitRanking = candidates.map((asset, i) => ({
        ticker: asset.ticker, rank: i + 1, score: parseFloat(asset.finalScore.toFixed(1)),
        sector: asset.sector
      }));

      // 4. CARTEIRA RECOMENDADA: priorizar quem obedece aos drivers
      // selecionados (ranking Cockpit acima) E mais se aproxima dos dois
      // filtros (cruzamento Cockpit × Greenblatt isolada, app-08).
      if ((!state.gbRanking || !state.gbRanking.length) && typeof renderizarCarteiraMulticriterioFinal === 'function') {
        try { renderizarCarteiraMulticriterioFinal(); } catch (e) {}
      }
      const priorizados = (typeof priorizarCandidatosRecomendada === 'function')
        ? priorizarCandidatosRecomendada(candidates, state.gbRanking || [])
        : candidates;

      // SELECT TOP N WITH SECTOR CAP (MÁX. 1 PAPEL POR SETOR)
      let selected = [];
      let sectorCount = {};

      for (let asset of priorizados) {
        const sec = asset.sector;
        const currentCount = sectorCount[sec] || 0;

        // If sector cap is active, allow max 1 asset per sector
        if (sectorCapActive && currentCount >= 1 && sec !== 'Hedge Internacional') {
          continue; // Skip to ensure broad dispersion
        }

        selected.push(asset);
        sectorCount[sec] = currentCount + 1;

        if (selected.length >= targetCount) break;
      }

      // Fallback if sector cap was too restrictive
      if (selected.length < targetCount) {
        for (let asset of priorizados) {
          if (!selected.includes(asset)) {
            selected.push(asset);
            if (selected.length >= targetCount) break;
          }
        }
      }

      // 5. WEIGHT CALCULATION (RISK-WEIGHTED)
      const sumScore = selected.reduce((s, it) => s + Math.max(10, it.finalScore), 0);
      let portfolio = selected.map((it, idx) => {
        // Bônus de prioridade: quem está mais perto dos dois filtros pesa mais.
        const bonusPrioridade = 1 + (selected.length - idx) * 0.03;
        let rawWeight = Math.max(8.0, Math.min(30.0, (Math.max(10, it.finalScore) * bonusPrioridade / sumScore) * 100));
        return { ticker: it.ticker, asset: it, weight: rawWeight, cruzamento: it._cruzamento || null };
      });

      // Normalize strictly to 100%
      const currentSum = portfolio.reduce((s, it) => s + it.weight, 0);
      portfolio.forEach(it => {
        it.weight = parseFloat(((it.weight / currentSum) * 100).toFixed(1));
      });
      const adjSum = portfolio.reduce((s, it) => s + it.weight, 0);
      if (adjSum !== 100.0 && portfolio.length > 0) {
        portfolio[0].weight = parseFloat((portfolio[0].weight + (100.0 - adjSum)).toFixed(1));
      }

      state.currentPortfolio = portfolio;

      renderizarTabelaAlocacao();
      renderizarSecaoVendaCoberta();
      atualizarInsightsTextuais(sub, regime, juros, fluxo, commodities, jurosEua);
      renderizarAbaGreenblatt();
    }

    // =========================================================================
    // 5. RENDER PORTFOLIO TABLE & GRAPHS
    // =========================================================================
    // =========================================================================
    // GESTAO DE LOTES MANUAIS & RECALCULO DINAMICO DE PROVENTOS E MONTANTE
    // =========================================================================
    function carregarLotesCustomizados() {
      try {
        const raw = localStorage.getItem('POLITES_CUSTOM_SHARES_V1');
        return raw ? JSON.parse(raw) : {};
      } catch (e) {
        return {};
      }
    }

    function salvarLotesCustomizados() {
      try {
        localStorage.setItem('POLITES_CUSTOM_SHARES_V1', JSON.stringify(state.customShares || {}));
      } catch (e) {
        console.warn('Erro ao salvar lotes customizados:', e);
      }
    }

    function alterarLoteAtivo(ticker, val) {
      if (!state.customShares) state.customShares = carregarLotesCustomizados();
      if (val === '' || val === null || isNaN(val)) {
        delete state.customShares[ticker];
      } else {
        state.customShares[ticker] = Math.max(0, parseInt(val));
      }
      salvarLotesCustomizados();
      renderizarTabelaAlocacao();
    }

    function resetarLoteAtivo(ticker) {
      if (!state.customShares) state.customShares = carregarLotesCustomizados();
      delete state.customShares[ticker];
      salvarLotesCustomizados();
      renderizarTabelaAlocacao();
    }

    function redefinirTodosLotesManuais() {
      state.customShares = {};
      salvarLotesCustomizados();
      renderizarTabelaAlocacao();
    }

    function renderizarTabelaAlocacao() {
      const capitalBase = state.capital;
      const tbody = document.getElementById('allocation-tbody');
      if (!tbody) return;
      tbody.innerHTML = '';

      if (!state.customShares) state.customShares = carregarLotesCustomizados();

      let totalAllocatedEffective = 0;
      let totalDividendsAnnualRecalculated = 0;
      let totalUsdHedgeVal = 0;
      let totalSuggestedShares = 0;
      let totalEffectiveShares = 0;
      let boletaLines = [];

      const hasCustom = Object.keys(state.customShares || {}).some(k => state.customShares[k] !== undefined && state.customShares[k] !== null);

      (state.currentPortfolio || []).forEach(item => {
        const asset = item.asset;
        const theoreticalAllocated = capitalBase * (item.weight / 100);

        // Lote sugerido pelo algoritmo
        const suggestedShares = Math.floor(theoreticalAllocated / asset.price);
        const lotesSug = Math.floor(suggestedShares / 100);
        const fracSug = suggestedShares % 100;

        // Verifica se ha ajuste manual feito pelo usuario
        const isCustom = state.customShares && state.customShares[asset.ticker] !== undefined && state.customShares[asset.ticker] !== null;
        const effectiveShares = isCustom ? Math.max(0, parseInt(state.customShares[asset.ticker]) || 0) : suggestedShares;

        // Montante efetivo com base no lote
        const effectiveAmount = effectiveShares * asset.price;
        totalAllocatedEffective += effectiveAmount;

        // Proventos recalculados automaticamente
        const dividendAnnualRecalculated = effectiveAmount * (asset.dy / 100);
        const dividendMonthlyRecalculated = dividendAnnualRecalculated / 12;
        totalDividendsAnnualRecalculated += dividendAnnualRecalculated;

        totalSuggestedShares += suggestedShares;
        totalEffectiveShares += effectiveShares;

        if (asset.isUSD) totalUsdHedgeVal += effectiveAmount;

        // Formatacao do Lote Sugerido
        let suggestedText = '';
        if (asset.ticker === 'BERK34' || asset.ticker === 'GOLD11') {
          suggestedText = `<span class="font-bold text-gray-300 font-mono">${suggestedShares} cotas</span>`;
        } else if (lotesSug > 0 && fracSug > 0) {
          suggestedText = `<span class="font-bold text-gray-200 font-mono">${suggestedShares}</span> <span class="text-[10px] text-gray-500">(${lotesSug}L + ${fracSug}F)</span>`;
        } else if (lotesSug > 0) {
          suggestedText = `<span class="font-bold text-gray-200 font-mono">${suggestedShares}</span> <span class="text-[10px] text-gray-500">(${lotesSug} lotes)</span>`;
        } else {
          suggestedText = `<span class="font-bold text-amber-300 font-mono">${suggestedShares}F</span> <span class="text-[10px] text-gray-500">(fracionário)</span>`;
        }

        // Boleta Lines para Home Broker com base no lote efetivo
        if (effectiveShares > 0) {
          if (asset.ticker === 'BERK34' || asset.ticker === 'GOLD11') {
            boletaLines.push(`COMPRA: ${effectiveShares} ${asset.ticker} a mercado (~R$ ${effectiveAmount.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})})`);
          } else {
            const lotesEfet = Math.floor(effectiveShares / 100);
            const fracEfet = effectiveShares % 100;
            if (lotesEfet > 0) boletaLines.push(`COMPRA: ${lotesEfet * 100} ${asset.ticker} (Lote Padrão de 100)`);
            if (fracEfet > 0) boletaLines.push(`COMPRA: ${fracEfet} ${asset.ticker}F (Mercado Fracionário)`);
          }
        }

        const tr = document.createElement('tr');
        tr.className = `hover:bg-gray-800/40 transition ${isCustom ? 'bg-amber-500/[0.03]' : ''}`;
        tr.innerHTML = `
          <!-- 1. Ativo & Setor -->
          <td class="py-2 px-3">
            <div class="flex items-center space-x-1.5">
              <span class="font-black text-white text-xs">${asset.ticker}</span>
              <span class="text-[9px] px-1.5 py-0.2 rounded font-bold ${asset.isUSD ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' : 'bg-gray-800 text-gray-300'}">${asset.sector}${asset.isUSD ? ((asset.ticker === 'GOLD11' || asset.ticker === 'BERK34') ? ' · USD verdadeiro' : ' · exportadora USD') : ''}</span>
              ${asset.isGrandesFundos ? '<span title="Governança Fiduciária de Tradição" class="text-[11px] text-amber-400">✡</span>' : ''}
              ${asset.isEstatal ? '<span class="text-[9px] px-1 py-0.2 rounded bg-crimson/20 text-crimson font-bold">ESTATAL</span>' : ''}
            </div>
            <div class="text-[10px] text-gray-400 truncate max-w-[150px]">${asset.desc || ''}</div>
            ${item.cruzamento ? `<div class="text-[9px] mt-0.5"><span class="px-1.5 py-0.5 rounded font-bold ${item.cruzamento.seloOrdem === 0 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : item.cruzamento.seloOrdem === 1 ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30' : 'bg-gray-700/40 text-gray-400 border border-gray-600/40'}">${item.cruzamento.selo}</span> <span class="text-gray-500 font-mono">Cockpit #${item.cruzamento.rankCockpit}/${item.cruzamento.totalCockpit} · Greenblatt ${item.cruzamento.rankGreenblatt ? '#' + item.cruzamento.rankGreenblatt + '/' + item.cruzamento.totalGreenblatt : 'fora do universo'}</span></div>` : ''}
          </td>

          <!-- 2. Cotacao -->
          <td class="py-2 px-2 text-gray-300 font-mono font-bold text-xs">R$ ${asset.price.toFixed(2)}</td>

          <!-- 3. Peso % -->
          <td class="py-2 px-1.5 font-bold text-amber-400 font-mono text-xs">${item.weight.toFixed(2)}%</td>

          <!-- 4. Lote Sugerido -->
          <td class="py-2 px-2 text-xs text-gray-300 font-mono">${suggestedText}</td>
          
          <!-- 5. Ajustar Lote (Acoes) -->
          <td class="py-2 px-2 text-center">
            <div class="flex items-center justify-center space-x-1">
              <input type="number" min="0" step="10"
                     value="${effectiveShares}"
                     onchange="alterarLoteAtivo('${asset.ticker}', this.value)"
                     class="w-16 px-1.5 py-0.5 bg-gray-900 border ${isCustom ? 'border-amber-500 text-amber-300 font-bold bg-amber-500/10' : 'border-gray-700 text-gray-200'} rounded text-xs text-center focus:ring-1 focus:ring-amber-500 focus:outline-none transition"
                     title="Ajuste manual da quantidade de ações para a ordem">
              ${isCustom ? `<button onclick="resetarLoteAtivo('${asset.ticker}')" title="Restaurar lote sugerido (${suggestedShares} ações)" class="text-xs text-gray-400 hover:text-amber-400 px-1 py-0.5 rounded hover:bg-gray-800 transition">↺</button>` : ''}
            </div>
          </td>

          <!-- 6. Montante Efetivo -->
          <td class="py-2 px-2 font-mono">
            <div class="font-bold ${isCustom ? 'text-amber-300' : 'text-white'} text-xs">
              R$ ${effectiveAmount.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
            </div>
            ${isCustom ? `<div class="text-[9px] text-amber-400 font-sans">Lote Personalizado</div>` : `<div class="text-[9px] text-gray-500 font-sans">Alocação Padrão</div>`}
          </td>

          <!-- 7. Proventos ($ & %) Recalculados -->
          <td class="py-2 px-3 text-right">
            <div class="font-bold text-emerald-400 font-mono text-xs">
              R$ ${dividendAnnualRecalculated.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})} a.a.
            </div>
            <div class="text-xs text-emerald-300 font-mono font-bold mt-0.5">
              ${asset.dy.toFixed(2)}% a.a.
            </div>
            <div class="text-[10px] text-gray-400">
              ~R$ ${dividendMonthlyRecalculated.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}/mês
            </div>
          </td>
        `;
        tbody.appendChild(tr);
      });

      // Update Montante Total / Capital KPIs
      const cardCapDisplay = document.getElementById('card-capital-display');
      if (cardCapDisplay) {
        if (hasCustom) {
          cardCapDisplay.innerHTML = `R$ ${totalAllocatedEffective.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})} <span class="text-[10px] text-amber-400 font-bold font-sans ml-1">(Lotes Ajustados)</span>`;
        } else {
          cardCapDisplay.innerText = `R$ ${capitalBase.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
        }
      }

      const cardAllocDisplay = document.getElementById('card-allocated-display');
      if (cardAllocDisplay) {
        cardAllocDisplay.innerText = `R$ ${totalAllocatedEffective.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
      }

      const cardPatEquiv = document.getElementById('card-patrimonio-equiv');
      if (cardPatEquiv) {
        const snapGlobal = typeof calcularSnapshotPatrimonial === 'function' ? calcularSnapshotPatrimonial() : null;
        const equivTotal = (snapGlobal && snapGlobal.basePosAporte > 0) ? snapGlobal.basePosAporte : (capitalBase * 10);
        cardPatEquiv.innerText = `Global 100,00%: R$ ${equivTotal >= 1000000 ? (equivTotal / 1000000).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' mi' : (equivTotal / 1000).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' mil'}`;
      }

      const cardDivDisplay = document.getElementById('card-dividends-display');
      if (cardDivDisplay) {
        cardDivDisplay.innerText = `R$ ${totalDividendsAnnualRecalculated.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
      }

      const cardMonthlyDiv = document.getElementById('card-monthly-div');
      if (cardMonthlyDiv) {
        cardMonthlyDiv.innerText = `R$ ${(totalDividendsAnnualRecalculated / 12).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
      }

      const yieldPond = totalAllocatedEffective > 0 ? (totalDividendsAnnualRecalculated / totalAllocatedEffective) * 100 : 0;

      const cardYieldPct = document.getElementById('card-yield-pct');
      if (cardYieldPct) {
        cardYieldPct.innerText = `${yieldPond.toFixed(2)}% a.a.`;
      }

      const cardYieldSub = document.getElementById('card-yield-sub');
      if (cardYieldSub) {
        cardYieldSub.innerText = `${yieldPond.toFixed(2)}% a.a.`;
      }

      const badgeYield = document.getElementById('badge-portfolio-yield');
      if (badgeYield) {
        badgeYield.innerText = `Yield: ${yieldPond.toFixed(2)}% a.a.`;
      }

      const cardActiveCount = document.getElementById('card-active-count');
      if (cardActiveCount) {
        cardActiveCount.innerText = `${(state.currentPortfolio || []).length} papéis`;
      }

      const sliderAssetsVal = document.getElementById('slider-assets-val');
      if (sliderAssetsVal) {
        sliderAssetsVal.innerText = `${state.targetAssetsCount} papéis`;
      }

      // Update TFoot elements
      const tfWeight = document.getElementById('tfoot-weight');
      if (tfWeight) {
        const totalWeightSum = (state.currentPortfolio || []).reduce((acc, it) => acc + it.weight, 0);
        tfWeight.innerText = `${totalWeightSum.toFixed(2)}%`;
      }

      const tfVal = document.getElementById('tfoot-value');
      if (tfVal) tfVal.innerText = `R$ ${totalAllocatedEffective.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;

      const tfDiv = document.getElementById('tfoot-dividends');
      if (tfDiv) tfDiv.innerText = `R$ ${totalDividendsAnnualRecalculated.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})} a.a.`;

      const tfDivPct = document.getElementById('tfoot-dividends-pct');
      if (tfDivPct) tfDivPct.innerText = `(${yieldPond.toFixed(2)}% a.a.)`;

      const tfSug = document.getElementById('tfoot-suggested-shares');
      if (tfSug) tfSug.innerText = `${totalSuggestedShares} ações`;

      const tfEfet = document.getElementById('tfoot-effective-shares');
      if (tfEfet) tfEfet.innerText = `${totalEffectiveShares} ações`;

      // Update Currency Hedge Card
      const usdHedgePct = totalAllocatedEffective > 0 ? (totalUsdHedgeVal / totalAllocatedEffective) * 100 : 0;
      const cardHedgeVal = document.getElementById('card-hedge-val');
      if (cardHedgeVal) cardHedgeVal.innerText = `R$ ${totalUsdHedgeVal.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;

      const cardHedgeStatus = document.getElementById('card-hedge-status');
      if (cardHedgeStatus) {
        cardHedgeStatus.innerText = `${usdHedgePct.toFixed(2)}%`;
        cardHedgeStatus.className = `text-xs px-1.5 py-0.5 rounded font-bold ${usdHedgePct >= 30 ? 'bg-blue-500/20 text-blue-300' : 'bg-gray-800 text-gray-400'}`;
      }

      // Sync Boleta Text
      window.currentBoletaText = `=== BOLETA DE EXECUÇÃO POLITES-IA (${new Date().toLocaleDateString('pt-BR')}) ===\n` +
                                 `Capital Efetivo: R$ ${totalAllocatedEffective.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}\n` +
                                 `Sub-Carteira: ${(state.subCarteiraAtiva || '').toUpperCase()} (${(state.currentPortfolio || []).length} papéis)\n` +
                                 `------------------------------------------------------------\n` +
                                 boletaLines.join('\n') +
                                 `\n------------------------------------------------------------\n` +
                                 `Renda Passiva Anual Estimada: R$ ${totalDividendsAnnualRecalculated.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}/ano\n` +
                                 `Blindagem Moeda Forte: ${usdHedgePct.toFixed(2)}%\n`;

      // Update Charts
      atualizarGraficos(usdHedgePct, 100 - usdHedgePct);

      // Update Risk Management Strip & Tab 7 Sync
      if (typeof atualizarResumoRiscoCockpit === 'function') {
        atualizarResumoRiscoCockpit(totalAllocatedEffective);
      }
    }


    function atualizarInsightsTextuais(sub, regime, juros, fluxo, commodities, jurosEua) {
      const insight = document.getElementById('optimizer-rationale-text');
      const title = document.getElementById('card-portfolio-title');
      const badge = document.getElementById('badge-portfolio-type');
      const headerRegime = document.getElementById('header-regime-status');
      const impactSummary = document.getElementById('macro-impact-summary');

      // Dynamic 4-driver summary
      let summaryParts = [];
      if (regime === 'socialista') summaryParts.push(`<span class="text-crimson font-bold">Risco Fiscal / Penalização de Estatais</span>`);
      else summaryParts.push(`<span class="text-emerald-400 font-bold">Pró-Mercado & Reformas</span>`);

      if (juros === 'alta') summaryParts.push(`<span class="text-amber-300">Selic/DI Alto (Float & Caixa)</span>`);
      else summaryParts.push(`<span class="text-blue-300">Corte de Selic (Alavancagem Ativa)</span>`);

      if (jurosEua === 'alta') summaryParts.push(`<span class="text-orange-300">US 10Y Alto (pressão externa)</span>`);
      else summaryParts.push(`<span class="text-sky-300">US 10Y Baixo (alívio externo)</span>`);

      if (fluxo === 'saida') summaryParts.push(`<span class="text-red-400">Fuga de Capital DOL (&gt;10k contratos)</span>`);
      else summaryParts.push(`<span class="text-emerald-300">Entrada Externa Forte B3</span>`);

      if (commodities === 'alta') summaryParts.push(`<span class="text-yellow-400">Superciclo de Commodities (Minério/Petróleo/Agro)</span>`);
      else summaryParts.push(`<span class="text-gray-400">Desaceleração de Commodities</span>`);

      impactSummary.innerHTML = `<strong>Vetor Macroeconômico:</strong> ` + summaryParts.join(' • ');

      if (sub === 'carteira1') {
        title.innerText = 'Valor & Buffett';
        badge.innerText = `Carteira 1: Valor & Moats (${state.currentPortfolio.length} Papéis)`;
        headerRegime.innerText = 'Carteira 1: Valor & Qualidade';
        insight.innerHTML = `<strong>Tese Carteira 1 (Buffett & Valor):</strong> Foco em vantagens competitivas duráveis (Moats), ROIC e ROE elevados (>15,00%) e governança de alta solvência. Sensibilidade ativa ao regime <strong>${regime.toUpperCase()}</strong>, juros <strong>${juros.toUpperCase()}</strong>, fluxo de capital <strong>${fluxo.toUpperCase()}</strong> e commodities <strong>${commodities.toUpperCase()}</strong>.`;
      } else if (sub === 'carteira2') {
        title.innerText = 'Renda & JCP';
        badge.innerText = `Carteira 2: Renda Previdenciária (${state.currentPortfolio.length} Papéis)`;
        headerRegime.innerText = 'Carteira 2: Renda & Dividendos';
        insight.innerHTML = `<strong>Tese Carteira 2 (Previdenciária Décio Bazin):</strong> Maximiza proventos passivos em monopólios regulados (energia, telecom, saneamento, seguros) e caixas líquidos deprimidos, calibrada pelo ciclo macroeconômico atual.`;
      } else {
        title.innerText = 'Bunker Macro';
        badge.innerText = `Carteira 3: Bunker Macro & USD (${state.currentPortfolio.length} Papéis)`;
        headerRegime.innerText = 'Carteira 3: Bunker Macro & Ouro';
        insight.innerHTML = `<strong>Tese Carteira 3 (Soros / Reflexividade & Burry):</strong> Blindagem cambial e antifrágil contra choque fiscal e inflação. Seleciona dinamicamente entre Ouro Físico (GOLD11), Dólar líquido (BERK34), exportadoras de commodities (VALE3, PRIO3, SLCE3, KLBN11) e tecnologia global (WEGE3).`;
      }
      insight.innerHTML += ` <strong>Priorização:</strong> piso duro da tese + drivers selecionados (Cockpit), ordenado por quem mais se aproxima dos dois filtros (selo e posições Cockpit × Greenblatt em cada papel).`;
    }
