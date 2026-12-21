// =========================================================================
    // 1. UNIVERSO DE EXEMPLO (empresas fictícias, múltiplos sintéticos) + sensibilidade macro
    // =========================================================================
    // Sensitivity vectors (Derived from WDO Futures & Panorama Spreadsheets):
    // rateSens: +2 (benefits from high rates/DI), -2 (surges with rate cuts/expansion)
    // polSens:  +2 (hedges in crisis/statism/flight to safety), -2 (penalized under statism)
    // flowSens: +2 (boosted by foreign inflow into B3), -2 (boosted by foreign capital outflow/hedges)
    // commSens: +2 (supercycle/high commodities), -2 (penalized by falling commodities)
    const ASSETS_DB = {
      'ALFA3': {
        ticker: 'ALFA3', name: 'Alfa Exemplo S.A.', price: 10.00, sector: 'Energia',
        pl: 4.4, pvp: 1.26, psr: 1.0, dy: 7.6, pativo: 1.1, pcapgiro: 3.7, pebit: 3.8, pativcircliq: 1.5,
        evebit: 3.3, evebitda: 4.1, mrgebit: 26.7, mrgliq: 5.8, liqcorr: 1.42, roic: 21.6, roe: 20.2, divbrutpl: 0.4, cresc5a: 12.6,
        isUSD: true, isEstatal: true,
        fit: { c1: 91, c2: 95, c3: 20 },
        rateSens: 1.0, polSens: -1.4, flowSens: -0.2, commSens: -0.2,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'BETA4': {
        ticker: 'BETA4', name: 'Beta Exemplo S.A.', price: 20.00, sector: 'Saneamento',
        pl: 14.7, pvp: 0.85, psr: 1.4, dy: 4.2, pativo: 0.7, pcapgiro: 1.8, pebit: 3.4, pativcircliq: 1.6,
        evebit: 4.1, evebitda: 9.4, mrgebit: 10.9, mrgliq: 13.8, liqcorr: 2.53, roic: 27.3, roe: 15.4, divbrutpl: 0.35, cresc5a: 3.3,
        isUSD: false, isEstatal: false,
        fit: { c1: 82, c2: 54, c3: 57 },
        rateSens: 1.9, polSens: 1.4, flowSens: 1.1, commSens: 0.1,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'GAMA3': {
        ticker: 'GAMA3', name: 'Gama Exemplo S.A.', price: 12.50, sector: 'Financeiro',
        pl: 15.7, pvp: 0.99, psr: 1.3, dy: 7.0, pativo: 1.1, pcapgiro: 3.1, pebit: 3.6, pativcircliq: 1.9,
        evebit: 7.8, evebitda: 4.3, mrgebit: 25.1, mrgliq: 13.1, liqcorr: 3.31, roic: 22.5, roe: 11.7, divbrutpl: 0.58, cresc5a: 15.8,
        isUSD: false, isEstatal: false,
        fit: { c1: 43, c2: 54, c3: 24 },
        rateSens: 1.2, polSens: -0.4, flowSens: -1.3, commSens: 1.7,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'DELT11': {
        ticker: 'DELT11', name: 'Delta Exemplo S.A.', price: 35.76, sector: 'Telecom',
        pl: 14.1, pvp: 1.11, psr: 1.7, dy: 9.0, pativo: 1.1, pcapgiro: 1.4, pebit: 4.3, pativcircliq: 2.1,
        evebit: 7.9, evebitda: 8.1, mrgebit: 23.9, mrgliq: 22.5, liqcorr: 1.84, roic: 29.9, roe: 9.6, divbrutpl: 0.89, cresc5a: 15.6,
        isUSD: false, isEstatal: false,
        fit: { c1: 95, c2: 47, c3: 39 },
        rateSens: 0.5, polSens: 1.2, flowSens: -0.2, commSens: -0.8,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'EPSI3': {
        ticker: 'EPSI3', name: 'Épsilon Exemplo S.A.', price: 25.37, sector: 'Saúde',
        pl: 17.9, pvp: 1.87, psr: 2.9, dy: 8.7, pativo: 0.3, pcapgiro: 3.2, pebit: 9.1, pativcircliq: 1.7,
        evebit: 5.4, evebitda: 7.3, mrgebit: 12.1, mrgliq: 18.0, liqcorr: 2.08, roic: 28.9, roe: 28.8, divbrutpl: 0.47, cresc5a: 11.0,
        isUSD: false, isEstatal: false,
        fit: { c1: 51, c2: 72, c3: 33 },
        rateSens: 1.5, polSens: -0.8, flowSens: 0.4, commSens: 0.8,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'ZETA4': {
        ticker: 'ZETA4', name: 'Zeta Exemplo S.A.', price: 12.56, sector: 'Consumo',
        pl: 14.7, pvp: 1.89, psr: 2.4, dy: 5.8, pativo: 0.3, pcapgiro: 2.0, pebit: 3.2, pativcircliq: 2.4,
        evebit: 10.9, evebitda: 8.7, mrgebit: 19.4, mrgliq: 6.7, liqcorr: 3.18, roic: 28.7, roe: 8.2, divbrutpl: 0.87, cresc5a: 3.2,
        isUSD: true, isEstatal: false,
        fit: { c1: 88, c2: 74, c3: 36 },
        rateSens: -1.5, polSens: -0.1, flowSens: 0.1, commSens: -0.2,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'ETA3': {
        ticker: 'ETA3', name: 'Eta Exemplo S.A.', price: 52.86, sector: 'Indústria',
        pl: 9.9, pvp: 1.11, psr: 1.8, dy: 7.6, pativo: 0.5, pcapgiro: 1.9, pebit: 12.0, pativcircliq: 1.9,
        evebit: 6.9, evebitda: 6.4, mrgebit: 12.5, mrgliq: 11.7, liqcorr: 1.78, roic: 20.1, roe: 12.0, divbrutpl: 0.4, cresc5a: 3.3,
        isUSD: false, isEstatal: false,
        fit: { c1: 80, c2: 43, c3: 49 },
        rateSens: -1.7, polSens: -1.9, flowSens: -0.5, commSens: 0.5,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'TETA11': {
        ticker: 'TETA11', name: 'Teta Exemplo S.A.', price: 19.59, sector: 'Agro',
        pl: 10.8, pvp: 1.89, psr: 2.3, dy: 8.9, pativo: 1.0, pcapgiro: 1.7, pebit: 7.3, pativcircliq: 1.5,
        evebit: 3.8, evebitda: 7.4, mrgebit: 21.1, mrgliq: 17.3, liqcorr: 3.15, roic: 7.3, roe: 23.0, divbrutpl: 1.16, cresc5a: 3.1,
        isUSD: false, isEstatal: false,
        fit: { c1: 86, c2: 61, c3: 33 },
        rateSens: -1.0, polSens: -1.2, flowSens: -0.2, commSens: 0.3,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'IOTA3': {
        ticker: 'IOTA3', name: 'Iota Exemplo S.A.', price: 19.60, sector: 'Tecnologia',
        pl: 7.5, pvp: 2.82, psr: 1.6, dy: 8.8, pativo: 1.0, pcapgiro: 1.2, pebit: 12.0, pativcircliq: 2.2,
        evebit: 11.7, evebitda: 9.4, mrgebit: 39.4, mrgliq: 10.0, liqcorr: 2.16, roic: 11.1, roe: 16.4, divbrutpl: 0.11, cresc5a: 8.8,
        isUSD: false, isEstatal: false,
        fit: { c1: 64, c2: 56, c3: 78 },
        rateSens: -0.9, polSens: 0.8, flowSens: 0.7, commSens: 1.4,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'CAPA4': {
        ticker: 'CAPA4', name: 'Capa Exemplo S.A.', price: 41.06, sector: 'Infraestrutura',
        pl: 10.8, pvp: 1.06, psr: 1.0, dy: 1.5, pativo: 1.2, pcapgiro: 1.2, pebit: 5.8, pativcircliq: 0.9,
        evebit: 7.3, evebitda: 9.4, mrgebit: 27.7, mrgliq: 6.7, liqcorr: 2.22, roic: 26.4, roe: 7.8, divbrutpl: 0.12, cresc5a: 17.5,
        isUSD: false, isEstatal: true,
        fit: { c1: 65, c2: 47, c3: 92 },
        rateSens: -1.0, polSens: 0.4, flowSens: 0.4, commSens: 0.3,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'LAMB3': {
        ticker: 'LAMB3', name: 'Lambda Exemplo S.A.', price: 36.69, sector: 'Varejo',
        pl: 11.3, pvp: 2.84, psr: 0.9, dy: 7.4, pativo: 0.6, pcapgiro: 2.2, pebit: 9.0, pativcircliq: 1.3,
        evebit: 5.8, evebitda: 8.1, mrgebit: 10.7, mrgliq: 18.7, liqcorr: 3.5, roic: 29.9, roe: 7.9, divbrutpl: 0.38, cresc5a: 6.8,
        isUSD: true, isEstatal: false,
        fit: { c1: 62, c2: 44, c3: 51 },
        rateSens: -0.5, polSens: -1.4, flowSens: 1.0, commSens: 1.1,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'MI11': {
        ticker: 'MI11', name: 'Mi Exemplo S.A.', price: 38.25, sector: 'Materiais',
        pl: 17.8, pvp: 2.17, psr: 0.4, dy: 8.4, pativo: 0.7, pcapgiro: 3.0, pebit: 11.5, pativcircliq: 1.0,
        evebit: 4.0, evebitda: 3.3, mrgebit: 28.5, mrgliq: 13.2, liqcorr: 2.47, roic: 23.2, roe: 11.3, divbrutpl: 1.14, cresc5a: 6.8,
        isUSD: false, isEstatal: false,
        fit: { c1: 71, c2: 56, c3: 26 },
        rateSens: -1.6, polSens: -0.3, flowSens: -0.7, commSens: -1.0,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'NI3': {
        ticker: 'NI3', name: 'Ni Exemplo S.A.', price: 47.18, sector: 'Energia',
        pl: 12.9, pvp: 1.23, psr: 2.3, dy: 6.0, pativo: 0.8, pcapgiro: 1.0, pebit: 3.7, pativcircliq: 2.3,
        evebit: 11.1, evebitda: 6.6, mrgebit: 38.9, mrgliq: 22.5, liqcorr: 1.29, roic: 9.1, roe: 14.0, divbrutpl: 1.62, cresc5a: 16.3,
        isUSD: false, isEstatal: false,
        fit: { c1: 95, c2: 42, c3: 65 },
        rateSens: -1.2, polSens: -1.0, flowSens: -1.2, commSens: 1.3,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'CSI4': {
        ticker: 'CSI4', name: 'Csi Exemplo S.A.', price: 53.51, sector: 'Saneamento',
        pl: 9.7, pvp: 2.09, psr: 0.8, dy: 9.4, pativo: 1.3, pcapgiro: 3.9, pebit: 10.3, pativcircliq: 2.3,
        evebit: 3.2, evebitda: 8.0, mrgebit: 20.3, mrgliq: 32.9, liqcorr: 2.99, roic: 26.7, roe: 27.1, divbrutpl: 0.48, cresc5a: 16.2,
        isUSD: false, isEstatal: false,
        fit: { c1: 46, c2: 64, c3: 24 },
        rateSens: 1.4, polSens: -1.1, flowSens: 0.9, commSens: 0.4,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'OMIC3': {
        ticker: 'OMIC3', name: 'Ômicron Exemplo S.A.', price: 21.09, sector: 'Financeiro',
        pl: 15.1, pvp: 1.15, psr: 0.5, dy: 2.7, pativo: 0.7, pcapgiro: 3.6, pebit: 11.7, pativcircliq: 1.3,
        evebit: 8.8, evebitda: 5.5, mrgebit: 44.3, mrgliq: 21.1, liqcorr: 3.34, roic: 8.8, roe: 31.2, divbrutpl: 0.32, cresc5a: 19.3,
        isUSD: false, isEstatal: false,
        fit: { c1: 56, c2: 42, c3: 33 },
        rateSens: 0.4, polSens: -0.6, flowSens: 0.9, commSens: 0.3,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'PI11': {
        ticker: 'PI11', name: 'Pi Exemplo S.A.', price: 59.12, sector: 'Telecom',
        pl: 5.6, pvp: 2.76, psr: 0.9, dy: 1.4, pativo: 0.8, pcapgiro: 2.6, pebit: 10.3, pativcircliq: 2.0,
        evebit: 11.5, evebitda: 8.0, mrgebit: 15.3, mrgliq: 17.9, liqcorr: 3.37, roic: 28.1, roe: 22.2, divbrutpl: 1.19, cresc5a: 4.2,
        isUSD: true, isEstatal: false,
        fit: { c1: 59, c2: 72, c3: 59 },
        rateSens: 0.7, polSens: -0.7, flowSens: 0.6, commSens: 0.7,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'RO3': {
        ticker: 'RO3', name: 'Rô Exemplo S.A.', price: 14.74, sector: 'Saúde',
        pl: 13.3, pvp: 1.51, psr: 2.3, dy: 2.6, pativo: 1.0, pcapgiro: 2.2, pebit: 10.5, pativcircliq: 1.3,
        evebit: 4.9, evebitda: 8.4, mrgebit: 30.4, mrgliq: 14.7, liqcorr: 2.05, roic: 22.2, roe: 19.3, divbrutpl: 1.43, cresc5a: 19.3,
        isUSD: false, isEstatal: false,
        fit: { c1: 87, c2: 50, c3: 30 },
        rateSens: -0.9, polSens: 0.7, flowSens: 0.4, commSens: -0.7,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'SIGM4': {
        ticker: 'SIGM4', name: 'Sigma Exemplo S.A.', price: 57.31, sector: 'Consumo',
        pl: 7.3, pvp: 1.35, psr: 2.5, dy: 2.3, pativo: 0.4, pcapgiro: 4.0, pebit: 8.5, pativcircliq: 2.1,
        evebit: 7.1, evebitda: 9.1, mrgebit: 29.3, mrgliq: 26.6, liqcorr: 1.9, roic: 15.6, roe: 9.8, divbrutpl: 1.24, cresc5a: 18.1,
        isUSD: false, isEstatal: false,
        fit: { c1: 95, c2: 89, c3: 33 },
        rateSens: 1.1, polSens: -1.1, flowSens: 0.9, commSens: 1.1,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'TAU3': {
        ticker: 'TAU3', name: 'Tau Exemplo S.A.', price: 30.01, sector: 'Indústria',
        pl: 11.8, pvp: 2.8, psr: 0.7, dy: 2.2, pativo: 0.9, pcapgiro: 2.6, pebit: 8.0, pativcircliq: 1.3,
        evebit: 9.8, evebitda: 5.8, mrgebit: 38.2, mrgliq: 31.8, liqcorr: 2.01, roic: 27.8, roe: 17.6, divbrutpl: 0.29, cresc5a: 17.5,
        isUSD: false, isEstatal: true,
        fit: { c1: 68, c2: 56, c3: 51 },
        rateSens: 1.4, polSens: -0.9, flowSens: 0.8, commSens: 0.5,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'IPSI11': {
        ticker: 'IPSI11', name: 'Ípsilon Exemplo S.A.', price: 17.40, sector: 'Agro',
        pl: 10.2, pvp: 2.31, psr: 1.0, dy: 4.0, pativo: 1.4, pcapgiro: 1.2, pebit: 4.4, pativcircliq: 1.5,
        evebit: 4.4, evebitda: 4.1, mrgebit: 23.4, mrgliq: 14.9, liqcorr: 2.11, roic: 7.5, roe: 27.7, divbrutpl: 0.7, cresc5a: 15.9,
        isUSD: false, isEstatal: false,
        fit: { c1: 84, c2: 41, c3: 93 },
        rateSens: -0.5, polSens: -2.0, flowSens: -0.4, commSens: 1.3,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'FI3': {
        ticker: 'FI3', name: 'Fi Exemplo S.A.', price: 51.79, sector: 'Tecnologia',
        pl: 17.3, pvp: 1.61, psr: 2.3, dy: 5.9, pativo: 1.0, pcapgiro: 1.7, pebit: 5.0, pativcircliq: 1.5,
        evebit: 3.3, evebitda: 5.0, mrgebit: 33.1, mrgliq: 17.1, liqcorr: 1.33, roic: 17.2, roe: 9.3, divbrutpl: 1.12, cresc5a: 2.5,
        isUSD: true, isEstatal: false,
        fit: { c1: 65, c2: 77, c3: 92 },
        rateSens: 0.7, polSens: -1.7, flowSens: -0.2, commSens: 1.6,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'QUI4': {
        ticker: 'QUI4', name: 'Qui Exemplo S.A.', price: 14.18, sector: 'Infraestrutura',
        pl: 7.6, pvp: 1.39, psr: 1.6, dy: 4.0, pativo: 1.4, pcapgiro: 1.8, pebit: 11.6, pativcircliq: 1.5,
        evebit: 10.5, evebitda: 6.0, mrgebit: 35.7, mrgliq: 6.6, liqcorr: 3.37, roic: 11.4, roe: 7.8, divbrutpl: 1.72, cresc5a: 2.7,
        isUSD: false, isEstatal: false,
        fit: { c1: 41, c2: 55, c3: 45 },
        rateSens: 1.4, polSens: 0.5, flowSens: -0.8, commSens: 0.4,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'PSI3': {
        ticker: 'PSI3', name: 'Psi Exemplo S.A.', price: 10.41, sector: 'Varejo',
        pl: 17.3, pvp: 1.72, psr: 1.1, dy: 4.3, pativo: 1.0, pcapgiro: 3.9, pebit: 9.5, pativcircliq: 2.1,
        evebit: 4.5, evebitda: 4.8, mrgebit: 29.4, mrgliq: 32.9, liqcorr: 2.4, roic: 27.8, roe: 15.8, divbrutpl: 1.69, cresc5a: 5.6,
        isUSD: false, isEstatal: false,
        fit: { c1: 77, c2: 84, c3: 51 },
        rateSens: -1.6, polSens: 1.1, flowSens: 1.1, commSens: 0.8,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'OMEG11': {
        ticker: 'OMEG11', name: 'Ômega Exemplo S.A.', price: 10.78, sector: 'Materiais',
        pl: 17.8, pvp: 2.48, psr: 1.3, dy: 4.9, pativo: 0.7, pcapgiro: 2.5, pebit: 6.1, pativcircliq: 2.2,
        evebit: 10.4, evebitda: 3.3, mrgebit: 43.5, mrgliq: 24.1, liqcorr: 3.05, roic: 23.0, roe: 17.3, divbrutpl: 1.32, cresc5a: 19.4,
        isUSD: false, isEstatal: false,
        fit: { c1: 57, c2: 79, c3: 88 },
        rateSens: 1.1, polSens: -0.1, flowSens: 1.0, commSens: 0.8,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'ATOM3': {
        ticker: 'ATOM3', name: 'Átomo Exemplo S.A.', price: 22.05, sector: 'Energia',
        pl: 7.4, pvp: 2.84, psr: 1.1, dy: 5.1, pativo: 1.2, pcapgiro: 2.7, pebit: 9.0, pativcircliq: 1.4,
        evebit: 7.4, evebitda: 4.9, mrgebit: 26.0, mrgliq: 15.6, liqcorr: 1.57, roic: 12.7, roe: 21.5, divbrutpl: 1.58, cresc5a: 12.0,
        isUSD: false, isEstatal: false,
        fit: { c1: 73, c2: 52, c3: 30 },
        rateSens: -1.0, polSens: -0.4, flowSens: 0.2, commSens: -0.3,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'VETO4': {
        ticker: 'VETO4', name: 'Vetor Exemplo S.A.', price: 30.66, sector: 'Saneamento',
        pl: 14.0, pvp: 1.68, psr: 0.4, dy: 3.6, pativo: 0.8, pcapgiro: 1.7, pebit: 9.0, pativcircliq: 1.4,
        evebit: 8.0, evebitda: 5.1, mrgebit: 44.9, mrgliq: 21.5, liqcorr: 1.81, roic: 16.9, roe: 14.0, divbrutpl: 0.41, cresc5a: 15.0,
        isUSD: true, isEstatal: false,
        fit: { c1: 60, c2: 47, c3: 88 },
        rateSens: 1.8, polSens: 0.8, flowSens: -0.9, commSens: 1.2,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'PRIS3': {
        ticker: 'PRIS3', name: 'Prisma Exemplo S.A.', price: 19.48, sector: 'Financeiro',
        pl: 12.3, pvp: 2.42, psr: 2.0, dy: 9.8, pativo: 1.3, pcapgiro: 1.9, pebit: 6.2, pativcircliq: 1.3,
        evebit: 9.4, evebitda: 3.4, mrgebit: 9.7, mrgliq: 6.6, liqcorr: 1.66, roic: 28.7, roe: 22.6, divbrutpl: 1.36, cresc5a: 3.8,
        isUSD: false, isEstatal: false,
        fit: { c1: 40, c2: 76, c3: 56 },
        rateSens: -0.1, polSens: -0.2, flowSens: -0.9, commSens: -0.8,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'ORBI11': {
        ticker: 'ORBI11', name: 'Órbita Exemplo S.A.', price: 56.70, sector: 'Telecom',
        pl: 10.7, pvp: 2.57, psr: 1.4, dy: 1.7, pativo: 1.1, pcapgiro: 1.2, pebit: 4.3, pativcircliq: 1.8,
        evebit: 5.7, evebitda: 10.0, mrgebit: 12.4, mrgliq: 27.9, liqcorr: 2.48, roic: 25.0, roe: 11.9, divbrutpl: 0.94, cresc5a: 10.1,
        isUSD: false, isEstatal: true,
        fit: { c1: 68, c2: 59, c3: 95 },
        rateSens: 2.0, polSens: -0.8, flowSens: 0.4, commSens: 0.8,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'NUCL3': {
        ticker: 'NUCL3', name: 'Núcleo Exemplo S.A.', price: 45.45, sector: 'Saúde',
        pl: 17.3, pvp: 1.1, psr: 0.9, dy: 6.9, pativo: 0.5, pcapgiro: 1.5, pebit: 3.7, pativcircliq: 0.8,
        evebit: 7.1, evebitda: 7.0, mrgebit: 18.8, mrgliq: 11.9, liqcorr: 2.74, roic: 22.9, roe: 17.8, divbrutpl: 1.24, cresc5a: 18.6,
        isUSD: false, isEstatal: false,
        fit: { c1: 90, c2: 90, c3: 95 },
        rateSens: 0.6, polSens: 1.7, flowSens: -0.2, commSens: 0.6,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'EIXO4': {
        ticker: 'EIXO4', name: 'Eixo Exemplo S.A.', price: 40.27, sector: 'Consumo',
        pl: 16.7, pvp: 2.58, psr: 0.6, dy: 2.5, pativo: 0.7, pcapgiro: 3.2, pebit: 8.1, pativcircliq: 1.3,
        evebit: 4.1, evebitda: 7.7, mrgebit: 33.9, mrgliq: 33.3, liqcorr: 2.2, roic: 17.9, roe: 8.1, divbrutpl: 0.07, cresc5a: 9.8,
        isUSD: false, isEstatal: false,
        fit: { c1: 60, c2: 78, c3: 52 },
        rateSens: -1.9, polSens: -1.1, flowSens: 0.5, commSens: 1.6,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'PONT3': {
        ticker: 'PONT3', name: 'Ponte Exemplo S.A.', price: 36.88, sector: 'Indústria',
        pl: 4.3, pvp: 2.44, psr: 2.5, dy: 6.2, pativo: 1.2, pcapgiro: 1.5, pebit: 7.7, pativcircliq: 1.6,
        evebit: 5.5, evebitda: 10.0, mrgebit: 24.1, mrgliq: 29.4, liqcorr: 3.42, roic: 17.3, roe: 16.6, divbrutpl: 0.58, cresc5a: 3.9,
        isUSD: true, isEstatal: false,
        fit: { c1: 50, c2: 61, c3: 72 },
        rateSens: 0.8, polSens: -0.8, flowSens: 1.3, commSens: 1.4,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'FARO11': {
        ticker: 'FARO11', name: 'Farol Exemplo S.A.', price: 34.81, sector: 'Agro',
        pl: 10.4, pvp: 1.35, psr: 1.2, dy: 9.7, pativo: 0.8, pcapgiro: 2.5, pebit: 11.9, pativcircliq: 1.9,
        evebit: 7.9, evebitda: 5.6, mrgebit: 14.9, mrgliq: 15.9, liqcorr: 2.87, roic: 21.0, roe: 25.8, divbrutpl: 0.37, cresc5a: 11.9,
        isUSD: false, isEstatal: false,
        fit: { c1: 58, c2: 68, c3: 82 },
        rateSens: -1.5, polSens: 1.9, flowSens: 0.3, commSens: -0.3,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'TRIL3': {
        ticker: 'TRIL3', name: 'Trilha Exemplo S.A.', price: 12.87, sector: 'Tecnologia',
        pl: 11.7, pvp: 1.93, psr: 0.6, dy: 9.9, pativo: 1.4, pcapgiro: 2.4, pebit: 4.1, pativcircliq: 2.2,
        evebit: 7.5, evebitda: 7.9, mrgebit: 26.8, mrgliq: 13.2, liqcorr: 3.07, roic: 29.5, roe: 12.3, divbrutpl: 0.99, cresc5a: 8.9,
        isUSD: false, isEstatal: false,
        fit: { c1: 78, c2: 72, c3: 37 },
        rateSens: 1.5, polSens: -0.9, flowSens: 0.9, commSens: 0.2,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'VELA4': {
        ticker: 'VELA4', name: 'Vela Exemplo S.A.', price: 56.32, sector: 'Infraestrutura',
        pl: 11.1, pvp: 2.57, psr: 1.1, dy: 3.7, pativo: 1.0, pcapgiro: 4.0, pebit: 7.4, pativcircliq: 1.1,
        evebit: 7.8, evebitda: 5.1, mrgebit: 28.4, mrgliq: 21.3, liqcorr: 2.08, roic: 13.7, roe: 10.9, divbrutpl: 1.26, cresc5a: 12.3,
        isUSD: false, isEstatal: false,
        fit: { c1: 54, c2: 94, c3: 72 },
        rateSens: -1.8, polSens: 1.0, flowSens: 0.6, commSens: 1.4,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'ARCO3': {
        ticker: 'ARCO3', name: 'Arco Exemplo S.A.', price: 25.62, sector: 'Varejo',
        pl: 13.3, pvp: 2.57, psr: 3.0, dy: 5.5, pativo: 0.3, pcapgiro: 2.5, pebit: 8.3, pativcircliq: 2.3,
        evebit: 10.9, evebitda: 5.8, mrgebit: 27.5, mrgliq: 18.7, liqcorr: 2.78, roic: 15.8, roe: 23.0, divbrutpl: 0.28, cresc5a: 10.5,
        isUSD: false, isEstatal: false,
        fit: { c1: 56, c2: 61, c3: 70 },
        rateSens: 0.6, polSens: 1.4, flowSens: 1.1, commSens: 1.6,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
      },
      'BASE11': {
        ticker: 'BASE11', name: 'Base Exemplo S.A.', price: 25.28, sector: 'Materiais',
        pl: 8.4, pvp: 2.32, psr: 2.4, dy: 8.9, pativo: 0.3, pcapgiro: 1.2, pebit: 8.7, pativcircliq: 2.4,
        evebit: 12.0, evebitda: 8.1, mrgebit: 24.1, mrgliq: 8.0, liqcorr: 2.55, roic: 26.9, roe: 17.5, divbrutpl: 1.25, cresc5a: 18.3,
        isUSD: true, isEstatal: false,
        fit: { c1: 42, c2: 60, c3: 27 },
        rateSens: -0.8, polSens: -0.5, flowSens: -1.1, commSens: 0.6,
        desc: 'Empresa fictícia do universo de exemplo; múltiplos sintéticos, sem relação com empresa real.'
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
    const LIQUID_OPTIONS_B3 = ["ALFA3", "BETA4", "GAMA3", "DELT11", "EPSI3", "ZETA4", "ETA3", "TETA11", "IOTA3", "CAPA4", "LAMB3", "MI11", "NI3", "CSI4", "OMIC3", "PI11", "RO3", "SIGM4", "TAU3", "IPSI11", "FI3", "QUI4", "PSI3", "OMEG11"];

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
      // Scanner Greenblatt fundido no Cockpit: link legado cai no Cockpit.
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
      const fluxo = document.getElementById('macro-fluxo').value;
      const commodities = document.getElementById('macro-commodities').value;
      const priceFilter = document.getElementById('filter-price-limit').value;

      // Espelhar drivers macro no Painel Inicial (sem recursão)
      if (!window.__isPropagatingMacro) {
        const pr = document.getElementById('painel-macro-regime');
        const pj = document.getElementById('painel-macro-juros');
        const pf = document.getElementById('painel-macro-fluxo');
        const pc = document.getElementById('painel-macro-commodities');
        if (pr) pr.value = regime;
        if (pj) pj.value = juros;
        if (pf) pf.value = fluxo;
        if (pc) pc.value = commodities;
        if (typeof propagarBalanceamentoParaTodasAbas === 'function') {
          propagarBalanceamentoParaTodasAbas(false);
        }
      }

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
        if (netCashOnly && asset.liqcorr < 1.35) return false;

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
        
        // 1. Rate Shift (Selic/DI):
        macroShift += (asset.rateSens * rateMultiplier * 18.0);

        // 2. Political Shift (Fiscal / Interventionism):
        macroShift += (asset.polSens * polMultiplier * 18.0);

        // 3. Foreign Capital Flow Shift (B3 DOL Futures / Foreign Inflow):
        macroShift += ((asset.flowSens || 0) * flowMultiplier * 15.0);

        // 4. Global Commodity Cycle Shift (ICB / Ore / Oil):
        macroShift += ((asset.commSens || 0) * commMultiplier * 16.0);

        if (regime === 'socialista' && asset.isEstatal) {
          macroShift -= 40.0; // Political risk penalty
        }

        asset.finalScore = baseScore + macroShift;
      });

      // 3. SORT CANDIDATES BY FINAL SCORE DESCENDING
      candidates.sort((a, b) => b.finalScore - a.finalScore);

      // 4. SELECT TOP N WITH SECTOR CAP (MÁX. 1 PAPEL POR SETOR)
      let selected = [];
      let sectorCount = {};

      for (let asset of candidates) {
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
        for (let asset of candidates) {
          if (!selected.includes(asset)) {
            selected.push(asset);
            if (selected.length >= targetCount) break;
          }
        }
      }

      // 5. WEIGHT CALCULATION (RISK-WEIGHTED)
      const sumScore = selected.reduce((s, it) => s + Math.max(10, it.finalScore), 0);
      let portfolio = selected.map(it => {
        let rawWeight = Math.max(8.0, Math.min(30.0, (Math.max(10, it.finalScore) / sumScore) * 100));
        return { ticker: it.ticker, asset: it, weight: rawWeight };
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
      atualizarInsightsTextuais(sub, regime, juros, fluxo, commodities);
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
        if (asset.isUSD) {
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
          if (asset.isUSD) {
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
              <span class="text-[9px] px-1.5 py-0.2 rounded font-bold ${asset.isUSD ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' : 'bg-gray-800 text-gray-300'}">${asset.sector}</span>
              
              ${asset.isEstatal ? '<span class="text-[9px] px-1 py-0.2 rounded bg-crimson/20 text-crimson font-bold">ESTATAL</span>' : ''}
            </div>
            <div class="text-[10px] text-gray-400 truncate max-w-[150px]">${asset.desc || ''}</div>
          </td>

          <!-- 2. Cotacao -->
          <td class="py-2 px-2 text-gray-300 font-mono font-bold text-xs">R$ ${asset.price.toFixed(2)}</td>

          <!-- 3. Peso % -->
          <td class="py-2 px-1.5 font-bold text-amber-400 font-mono text-xs">${item.weight.toFixed(1)}%</td>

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
        cardPatEquiv.innerText = `Global 100%: R$ ${equivTotal >= 1000000 ? (equivTotal / 1000000).toFixed(2) + 'M' : (equivTotal / 1000).toFixed(0) + 'k'}`;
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
        tfWeight.innerText = `${totalWeightSum.toFixed(1)}%`;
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
        cardHedgeStatus.innerText = `${usdHedgePct.toFixed(1)}%`;
        cardHedgeStatus.className = `text-xs px-1.5 py-0.5 rounded font-bold ${usdHedgePct >= 30 ? 'bg-blue-500/20 text-blue-300' : 'bg-gray-800 text-gray-400'}`;
      }

      // Sync Boleta Text
      window.currentBoletaText = `=== BOLETA DE EXECUÇÃO Polites (${new Date().toLocaleDateString('pt-BR')}) ===\n` +
                                 `Capital Efetivo: R$ ${totalAllocatedEffective.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}\n` +
                                 `Sub-Carteira: ${(state.subCarteiraAtiva || '').toUpperCase()} (${(state.currentPortfolio || []).length} papéis)\n` +
                                 `------------------------------------------------------------\n` +
                                 boletaLines.join('\n') +
                                 `\n------------------------------------------------------------\n` +
                                 `Renda Passiva Anual Estimada: R$ ${totalDividendsAnnualRecalculated.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}/ano\n` +
                                 `Blindagem Moeda Forte: ${usdHedgePct.toFixed(1)}%\n`;

      // Update Charts
      atualizarGraficos(usdHedgePct, 100 - usdHedgePct);

      // Update Risk Management Strip & Tab 7 Sync
      if (typeof atualizarResumoRiscoCockpit === 'function') {
        atualizarResumoRiscoCockpit(totalAllocatedEffective);
      }
    }


    function atualizarInsightsTextuais(sub, regime, juros, fluxo, commodities) {
      const insight = document.getElementById('optimizer-rationale-text');
      const title = document.getElementById('card-portfolio-title');
      const badge = document.getElementById('badge-portfolio-type');
      const headerRegime = document.getElementById('header-regime-status');
      const impactSummary = document.getElementById('macro-impact-summary');

      // Dynamic 4-driver summary
      let summaryParts = [];
      if (regime === 'socialista') summaryParts.push(`<span class="text-crimson font-bold">Risco Fiscal / Penalização de Estatais</span>`);
      else summaryParts.push(`<span class="text-emerald-400 font-bold">Pró-Mercado & Reformas</span>`);

      if (juros === 'alta') summaryParts.push(`<span class="text-amber-300">DI Alto (Float & Caixa)</span>`);
      else summaryParts.push(`<span class="text-blue-300">Corte de Selic (Alavancagem Ativa)</span>`);

      if (fluxo === 'saida') summaryParts.push(`<span class="text-red-400">Fuga de Capital DOL (&gt;10k contratos)</span>`);
      else summaryParts.push(`<span class="text-emerald-300">Entrada Externa Forte B3</span>`);

      if (commodities === 'alta') summaryParts.push(`<span class="text-yellow-400">Superciclo de Commodities (Minério/Petróleo/Agro)</span>`);
      else summaryParts.push(`<span class="text-gray-400">Desaceleração de Commodities</span>`);

      impactSummary.innerHTML = `<strong>Vetor Macroeconômico:</strong> ` + summaryParts.join(' • ');

      if (sub === 'carteira1') {
        title.innerText = 'Valor & Buffett';
        badge.innerText = `Carteira 1: Valor & Moats (${state.currentPortfolio.length} Papéis)`;
        headerRegime.innerText = 'Carteira 1: Valor & Qualidade';
        insight.innerHTML = `<strong>Tese Carteira 1 (Buffett & Valor):</strong> Foco em vantagens competitivas duráveis (Moats), ROIC e ROE elevados (>15%) e governança de alta solvência. Sensibilidade ativa ao regime <strong>${regime.toUpperCase()}</strong>, juros <strong>${juros.toUpperCase()}</strong>, fluxo de capital <strong>${fluxo.toUpperCase()}</strong> e commodities <strong>${commodities.toUpperCase()}</strong>.`;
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
    }
