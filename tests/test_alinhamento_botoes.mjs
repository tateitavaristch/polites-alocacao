// Alinhamento de botoes/selos em cabecalhos (26/12/2026, print de usuario)
import fs from 'fs';
let pass=0,fail=0;const ok=(n,c,e='')=>{c?pass++:fail++;console.log(c?'PASS':'FAIL',n,e)};
const css=fs.readFileSync('assets/polites.css','utf8');
const aloc=fs.readFileSync('assets/sections/tab-alocacao.js','utf8').replaceAll('\\"','"').replaceAll('\\n','\n');
// Cabecalho Carteira Recomendada: estrutura nova
const i=aloc.indexOf('Carteira Recomendada Otimizada');
const head=aloc.slice(Math.max(0,i-400),i+2200);
ok('cabecalho usa polites-card-header (wrap)',head.includes('polites-card-header px-5'));
ok('titulo sozinho, sem selos na mesma linha',/<h3[^>]*whitespace-nowrap">Carteira Recomendada Otimizada<\/h3>/.test(head));
ok('selos em linha propria polites-title-badges',head.includes('polites-title-badges')&&head.includes('badge-portfolio-type')&&head.includes('badge-portfolio-yield'));
ok('acoes em polites-actions',head.includes('class="polites-actions"'));
for(const b of ['Resetar Lotes','Registrar Compra na Custódia','Copiar Boleta'])
  ok('botao presente: '+b,head.includes(b));
ok('sem flex sem-wrap antigo no cabecalho',!head.includes('flex justify-between items-center'));
// CSS: regras que impedem quebra dentro do botao/selo
ok('polites-actions quebra como bloco',/\.polites-actions \{[^}]*flex-wrap: wrap/.test(css));
ok('polites-actions alinhado a direita',/\.polites-actions \{[^}]*justify-content: flex-end/.test(css));
ok('botao sem quebra de rotulo + altura uniforme',/\.polites-actions > button[^{]*\{[^}]*min-height: 2rem; white-space: nowrap/.test(css));
ok('selos sem quebra',/\.polites-title-badges > \* \{[^}]*white-space: nowrap/.test(css));
// Auditoria semelhantes: regra global p/ grupos de 2+ botoes e titulos com selo
ok('regra global grupos de botoes',css.includes('div.flex:not(.flex-col):not(.overflow-x-auto):has(> button ~ button)'));
ok('regra global botoes nao encolhem',/has\(> button ~ button\) > button,[\s\S]*?flex: 0 0 auto; white-space: nowrap/.test(css));
ok('abas com rolagem fora da regra',css.includes(':not(.overflow-x-auto)'));
ok('titulos com selo quebram inteiro',/h2\.flex, h3\.flex \{ flex-wrap: wrap/.test(css)&&css.includes('span[class*="rounded-full"]'));
// Nenhum cabecalho de card restante com titulo+selos+botoes sem wrap
const secoes=fs.readdirSync('assets/sections').filter(f=>f.endsWith('.js'));
let suspeitos=[];
for(const f of secoes){
  const u=fs.readFileSync('assets/sections/'+f,'utf8').replaceAll('\\"','"').replaceAll('\\n','\n');
  for(const m of u.matchAll(/<div class="([^"]*px-5[^"]*border-b[^"]*flex[^"]*)">/g)){
    const sn=u.slice(m.index,m.index+2200);
    if(!m[1].includes('flex-wrap')&&!m[1].includes('polites-card-header')&&(sn.match(/<button/g)||[]).length>=2)
      suspeitos.push(f+': '+m[1].slice(0,60));
  }
}
ok('sem cabecalho px-5 sem wrap com 2+ botoes',suspeitos.length===0,suspeitos.join('; '));
console.log(`\n${pass} PASS / ${fail} FAIL`);process.exit(fail?1:0);
