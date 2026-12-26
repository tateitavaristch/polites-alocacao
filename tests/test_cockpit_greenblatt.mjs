// Cockpit (drivers) + Greenblatt ISOLADA (sem drivers) — .
import fs from 'fs'; import vm from 'vm';
const els={};
const mkEl=id=>els[id]??={id,value:'',checked:true,innerText:'',innerHTML:'',className:'',
 options:[],style:{},dataset:{},children:[],
 classList:{add(){},remove(){},toggle(){},contains:()=>false},
 querySelector:()=>null,querySelectorAll:()=>[],closest:()=>null,after(){},
 appendChild(c){this.children.push(c)},setAttribute(){},getContext:()=>({})};
const store={};
const ctx={console,setTimeout,Date,JSON,Math,Number,parseFloat,parseInt,isNaN,alert(){},
 localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=String(v),removeItem:k=>delete store[k]},
 document:{getElementById:mkEl,createElement:()=>mkEl('t'+Math.random()),addEventListener(){},
  head:{appendChild(){}},querySelectorAll:()=>[],querySelector:()=>null},
 Chart:function(){return{data:{labels:[],datasets:[{data:[]},{data:[]}]},options:{},update(){},destroy(){}}}, };
ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
ctx.FUNDAMENTUS_DATABASE=JSON.parse(fs.readFileSync('data/fundamentus.json','utf8')).papeis;
ctx.POLITES_RADAR_INTERMERCADOS=JSON.parse(fs.readFileSync('data/radar.json','utf8'));
for(const f of ['app-00-drivers','app-01','app-02','app-03','app-08-cruzamento','app-04','app-05','app-06','app-07'])
 vm.runInContext(fs.readFileSync(`assets/${f}.js`,'utf8'),ctx,{filename:f});
let pass=0,fail=0;const ok=(n,c,x='')=>{c?pass++:fail++;console.log(c?'PASS':'FAIL',n,x)};
const set=(regime,br,eua,fluxo,comm)=>{
 for(const [p,v] of [['regime',regime],['juros',br],['juros-eua',eua],['fluxo',fluxo],['commodities',comm]]){
  mkEl('macro-'+p).value=v; mkEl('painel-macro-'+p).value=v; }};
mkEl('input-capital').value='40000'; mkEl('input-max-assets').value='6';
mkEl('filter-price-limit').value='all';
for(const id of ['filter-grandes-fundos','filter-no-estatais','filter-net-cash','filter-sector-cap']) mkEl(id).checked=false;

// Greenblatt: fluxo muda multiplicadores/seleção
set('promercado','queda','queda','entrada','baixa');
ctx.renderizarCarteiraMulticriterioFinal();
const gbEntrada=JSON.stringify(vm.runInContext('state',ctx).gbFinalPortfolio.map(x=>[x.stock.ticker,x.macroMult]));
set('promercado','queda','queda','saida','baixa');
ctx.renderizarCarteiraMulticriterioFinal();
const gbSaida=JSON.stringify(vm.runInContext('state',ctx).gbFinalPortfolio.map(x=>[x.stock.ticker,x.macroMult]));
ok('greenblatt isolada: fluxo NAO altera ranking', gbEntrada===gbSaida);
ok('greenblatt status declara isolamento', els['macro-status-greenblatt'].innerHTML.includes('isolada'));
// Greenblatt: juros EUA muda
set('promercado','queda','alta','saida','baixa');
ctx.renderizarCarteiraMulticriterioFinal();
const gbEua=JSON.stringify(vm.runInContext('state',ctx).gbFinalPortfolio.map(x=>[x.stock.ticker,x.macroMult]));
ok('greenblatt isolada: juros EUA NAO altera ranking', gbEua===gbSaida);

// Cockpit: juros EUA muda scores; subcarteira não sobrescreve drivers
set('socialista','alta','alta','saida','baixa');
ctx.executarOtimizacaoGeral();
const ck1=JSON.stringify(vm.runInContext('state',ctx).currentPortfolio.map(x=>[x.ticker,x.weight]));
set('socialista','alta','queda','saida','baixa');
ctx.executarOtimizacaoGeral();
const ck2=JSON.stringify(vm.runInContext('state',ctx).currentPortfolio.map(x=>[x.ticker,x.weight]));
ok('cockpit juros EUA altera carteira', ck1!==ck2, ck1+' vs '+ck2);
ok('cockpit vetor mostra US 10Y', els['macro-impact-summary'].innerHTML.includes('US 10Y'));
set('socialista','alta','alta','saida','baixa');
ctx.selecionarSubCarteira('carteira1');
ok('subcarteira nao sobrescreve drivers', els['macro-regime'].value==='socialista' && els['macro-juros'].value==='alta');
console.log(`\n${pass} PASS / ${fail} FAIL`); process.exit(fail?1:0);
