// Teste dos motores de cenário (auditoria 26/12/2026) com DOM mínimo.
// Rodar: node tests/test_motores.mjs
import fs from 'fs'; import vm from 'vm';
const els = {};
const mkEl = id => els[id] ??= { id, value:'', checked:true, innerText:'', innerHTML:'',
  className:'', options:[], style:{}, classList:{add(){},remove(){},toggle(){},contains:()=>false},
  querySelector:()=>null, closest:()=>null, after(){}, appendChild(){}, setAttribute(){} };
const store = {};
const ctx = {
  console, setTimeout, Date, JSON, Math, Number, parseFloat, parseInt, isNaN,
  localStorage:{ getItem:k=>store[k]??null, setItem:(k,v)=>store[k]=String(v), removeItem:k=>delete store[k] },
  document:{ getElementById:id=>els[id]??null, createElement:()=>mkEl('tmp'+Math.random()),
             addEventListener(){}, head:{appendChild(){}} },
  alert(){}, Chart:function(){},
};
ctx.window = ctx; ctx.globalThis = ctx;
vm.createContext(ctx);
for (const f of ['assets/app-00-drivers.js','assets/app-05.js','assets/app-06.js','assets/app-07.js'])
  vm.runInContext(fs.readFileSync(f,'utf8'), ctx, {filename:f});

let pass=0, fail=0;
const ok=(nome,cond,extra='')=>{ cond?pass++:fail++; console.log((cond?'PASS':'FAIL'),nome,extra); };
const setDrivers=(regime,br,eua,fluxo,comm)=>{
  mkEl('painel-macro-regime').value=regime; mkEl('painel-macro-juros').value=br;
  mkEl('painel-macro-juros-eua').value=eua; mkEl('painel-macro-fluxo').value=fluxo;
  mkEl('painel-macro-commodities').value=comm;
  mkEl('macro-regime').value=regime; mkEl('macro-juros').value=br;
  mkEl('macro-juros-eua').value=eua; mkEl('macro-fluxo').value=fluxo;
  mkEl('macro-commodities').value=comm;
};
ctx.POLITES_RADAR_INTERMERCADOS={drivers_detectados:{fluxo_60_milhoes:-17178.2},
  cenario_brasil:{sintese:'Selic 13,75%',selic_meta_pct:13.75,cdi_anualizado_pct:13.65,
   curva_tesouro_prefixado:[{vencimento:'01/01/2028',taxa_pct:13.54}],ntnb_taxa_real_pct:7.39,
   ntnb_vencimento:'15/08/2032',focus:{ano_ref:'2027',selic_pct:12.75,ipca_pct:5.38,cambio:5.55},
   ipca_mes_pct:0.36,ipca_12m_pct:4.82,ipca15_mes_pct:0.67,embi_bps:228,embi_data:'2024-07-30',
   cds_bps:null,driver_juros_br:'alta',falhas:[]}};

// 1. Crítico: definição única + 50,0% exterior + soma 100
setDrivers('socialista','alta','alta','saida','alta');
let m=ctx.calcularMetasMomento('dinamico',null);
ok('critico ativo com fluxo60<=-10bi', m.isCenarioCritico===true);
ok('critico 50,0% exterior', m.metaOffshorePct===50, String(m.metaOffshorePct));
ok('critico soma 100', Math.abs(Object.values(m.weights).reduce((a,b)=>a+b,0)-100)<0.01);
ok('critico acoes 7,5', m.weights.acoes===7.5);
// snapshot não renormaliza
let snap=ctx.calcularSnapshotPatrimonial();
ok('snapshot critico mantem 50,0', snap.isCenarioCritico && snap.metaOffshorePct===50, String(snap.metaOffshorePct));
ok('snapshot acoes meta 7,5', snap.rows.acoes.metaMomentoPct===7.5);
// fluxo magnitude insuficiente -> não crítico (definição única)
ctx.POLITES_RADAR_INTERMERCADOS.drivers_detectados.fluxo_60_milhoes=-5000;
m=ctx.calcularMetasMomento('dinamico',null);
ok('sem magnitude de fluxo nao e critico', m.isCenarioCritico===false);
ok('motivo declarado', /fluxo 60p/.test(m.resumo));
ctx.POLITES_RADAR_INTERMERCADOS.drivers_detectados.fluxo_60_milhoes=-17178.2;

// 2. Tilt soma zero, notas batem, juros BR x EUA separados
setDrivers('promercado','queda','queda','entrada','baixa');
const m1=ctx.calcularMetasMomento('dinamico',null);
ok('tilt soma 100', Math.abs(Object.values(m1.weights).reduce((a,b)=>a+b,0)-100)<0.01, JSON.stringify(m1.weights));
ok('nota corte selic correta', m1.resumo.includes('-4,00% Liquidez, -2,00% RF'));
setDrivers('promercado','queda','alta','entrada','baixa');
const m2=ctx.calcularMetasMomento('dinamico',null);
ok('juros EUA move cambial +2 vs queda', Math.abs((m2.weights.cambial_ouro-m1.weights.cambial_ouro)-2)<0.01);
ok('juros EUA nao muda nota Selic', m2.resumo.includes('Corte Selic') && m2.resumo.includes('US 10Y Alto'));

// 3. Prioridades ouve tilt
setDrivers('socialista','alta','alta','saida','baixa');
snap=ctx.calcularSnapshotPatrimonial();
const metasP=ctx.politesPrioridadesMetas(snap);
ok('prioridades = metas do snapshot', metasP.rv_multi_etf===snap.rows.rv_multi_etf.metaMomentoPct && metasP.rv_multi_etf!==22.5,
   `intl ${metasP.rv_multi_etf}`);

// 4. Manual persiste e restaura
setDrivers('promercado','queda','queda','entrada','alta');
ctx.politesPersistirDriversManuais();
ok('manual salvo', JSON.parse(store['POLITES_DRIVERS_MANUAIS_V1']).jurosBr==='queda');
setDrivers('socialista','alta','alta','saida','baixa');
ok('restaurar manual vence tela', ctx.politesRestaurarDriversManuais()===true &&
   els['painel-macro-juros'].value==='queda' && els['painel-macro-regime'].value==='promercado');
ctx.politesLimparDriversManuais();
ok('limpar manual', ctx.politesDriversManuaisSalvos()===null);

// 5. Cenário Brasil renderiza
mkEl('cenario-brasil-resumo');
ctx.politesRenderCenarioBrasil();
ok('cenario brasil render', els['cenario-brasil-resumo'].innerHTML.includes('Selic meta 13,75%') &&
   els['cenario-brasil-resumo'].innerHTML.includes('sem fonte gratuita'));

console.log(`\n${pass} PASS / ${fail} FAIL`);
process.exit(fail?1:0);
