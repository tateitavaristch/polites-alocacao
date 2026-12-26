// Painel: metas/desvio/migracao/pos + clique em todos os botoes (26/12/2026)
import fs from 'fs'; import vm from 'vm';
const els={};
const mkEl=id=>els[id]??={id,value:'',checked:true,innerText:'',innerHTML:'',className:'',options:[],style:{},
 classList:{add(){},remove(){},toggle(){},contains:()=>false},querySelector:()=>null,closest:()=>null,
 after(){},appendChild(c){(this.children??=[]).push(c)},setAttribute(){},focus(){},getContext:()=>({})};
const store={};
const ctx={console,setTimeout,Date,JSON,Math,Number,parseFloat,parseInt,isNaN,
 localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=String(v),removeItem:k=>delete store[k]},
 document:{getElementById:id=>els[id]??null,createElement:()=>mkEl('tmp'+Math.random()),addEventListener(){},head:{appendChild(){}}},
 alert(){},Chart:function(){this.data={};this.update=()=>{}}};
ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
for(const f of ['assets/app-00-drivers.js','assets/app-01.js','assets/app-02.js','assets/app-03.js','assets/app-04.js','assets/app-05.js','assets/app-06.js','assets/app-07.js'])
  vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
let pass=0,fail=0;const ok=(n,c,e='')=>{c?pass++:fail++;console.log(c?'PASS':'FAIL',n,e)};
const setD=(r,j,je,f,c)=>{for(const [id,v] of [['painel-macro-regime',r],['painel-macro-juros',j],['painel-macro-juros-eua',je],['painel-macro-fluxo',f],['painel-macro-commodities',c],['macro-regime',r],['macro-juros',j],['macro-juros-eua',je],['macro-fluxo',f],['macro-commodities',c]])mkEl(id).value=v;};
ctx.POLITES_RADAR_INTERMERCADOS={drivers_detectados:{fluxo_60_milhoes:-17178.2},cenario_brasil:null};
mkEl('macro-balance-tbody');mkEl('painel-metas-legenda');mkEl('painel-botoes-status');
for(const b of ['disp_poup_di','fundos_rf','rv_multi_etf','cambial_ouro','acoes','fii_debentures','alternativo_btc'])
  for(const pre of ['macro-curpct-','macro-pctmeta-','macro-saldo-input-','macro-meta-input-','macro-metaval-','macro-diffpct-','macro-diffrotulo-','macro-action-','macro-pospct-']) mkEl(pre+b);
setD('socialista','alta','alta','saida','baixa'); // cenario do print (nao critico)
ctx.renderizarPainelInicial();
let snap=ctx.calcularSnapshotPatrimonial();
const liq=Object.values(snap.rows).find(r=>r.diffPct>0.5), intl=Object.values(snap.rows).find(r=>r.diffPct<-0.5);
ok('desvio sinal: acima positivo', liq.diffPct>0 && Math.abs(liq.diffPct-(liq.curPct-liq.metaMomentoPct))<1e-9, liq.diffPct.toFixed(1));
ok('desvio sinal: abaixo negativo', intl.diffPct<0, intl.diffPct.toFixed(1));
ok('pct da meta coerente', Math.abs(liq.pctDaMeta-(liq.curVal/liq.targetVal*100))<1e-9, liq.pctDaMeta.toFixed(1));
ok('migracao: acima sai (negativo)', liq.deltaRebal<0, String(Math.round(liq.deltaRebal)));
ok('migracao: abaixo entra (positivo)', intl.deltaRebal>0, String(Math.round(intl.deltaRebal)));
ok('pos-migracao = meta (sem aporte)', snap.novoAporte===0 && Math.abs(liq.posFinalPct-liq.metaMomentoPct)<1e-9 && Math.abs(intl.posFinalPct-intl.metaMomentoPct)<1e-9);
ok('legenda 2 casas = tabela', els['painel-metas-legenda'].innerHTML.includes(liq.metaMomentoPct.toFixed(2)+'%'));
ok('celula % da meta preenchida', (els['macro-pctmeta-'+liq.bucket.id]?.innerText||'').includes('% da meta'), els['macro-pctmeta-'+liq.bucket.id]?.innerText);
ok('celula meta R$ preenchida', (els['macro-metaval-'+liq.bucket.id]?.innerText||'').startsWith('meta R$'));
ok('rotulo acima/abaixo', els['macro-diffrotulo-'+liq.bucket.id].innerText==='acima da meta' && els['macro-diffrotulo-'+intl.bucket.id].innerText==='abaixo da meta');
// aporte: pos-aporte entre atual e meta, aporte+migracao visiveis
ctx.alterarNovoAportePainel(20000); snap=ctx.calcularSnapshotPatrimonial();
ok('aporte distribuido soma', Math.abs(Object.values(snap.rows).reduce((a,r)=>a+r.aporteSugerido,0)-20000)<0.01);
ok('pos-aporte = posFinal', Math.abs(snap.rows.rv_multi_etf.posFinalPct-snap.rows.rv_multi_etf.posAportePct)<1e-9);
ok('acao mostra aporte e migracao', els['macro-action-rv_multi_etf'].innerHTML.includes('aporte:') && els['macro-action-rv_multi_etf'].innerHTML.includes('migração:'));
ctx.alterarNovoAportePainel(0);
// clique em todos os botoes do painel
const clicks=[['Metas Padrao',()=>ctx.resetarMetasCustomMacro()],
 ['Exemplo 400k',()=>ctx.carregarCarteiraExemploDesbalanceada()],
 ['Na Meta',()=>ctx.preencherSaldosNaMeta()],
 ['Zerar',()=>ctx.zerarSaldosMacro()],
 ['Exemplo de novo',()=>ctx.carregarCarteiraExemploDesbalanceada()],
 ['+Linha',()=>ctx.adicionarItemCategoriaMacro('disp_poup_di')],
 ['remover linha',()=>ctx.removerItemCategoriaMacro('disp_poup_di',0)],
 ['modo fixo',()=>ctx.definirModoBalanceamento('fixo')],
 ['modo dinamico',()=>ctx.definirModoBalanceamento('dinamico')],
 ['aporte rapido',()=>ctx.setNovoAporteRapido(5000)],
 ['efetivar aporte',()=>ctx.efetivarAporteNosSaldos()],
 ['alvo renormalizado',()=>ctx.aplicarAlocacaoOtimizadaCritica()],
 ['metas padrao pos-renorm',()=>ctx.resetarMetasCustomMacro()]];
for(const [nome,fn] of clicks){ try{fn();ok('clique '+nome,true)}catch(e){ok('clique '+nome,false,e.message)} }
snap=ctx.calcularSnapshotPatrimonial();
ok('status feedback visivel', els['painel-botoes-status'].innerText.length>0, els['painel-botoes-status'].innerText);
ok('saldos input sincronizado', Math.abs(parseFloat(els['macro-saldo-input-disp_poup_di'].value)-snap.rows.disp_poup_di.curVal)<0.01);
console.log(`\n${pass} PASS / ${fail} FAIL`); process.exit(fail?1:0);
