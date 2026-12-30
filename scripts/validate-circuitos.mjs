import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const src=fs.readFileSync('app.part3','utf8');
const campos=new Map();
const el=id=>{
  if(!campos.has(id)){
    const classes=new Set(['hidden']);
    campos.set(id,{id,value:'',dataset:{},style:{},textContent:'',innerHTML:'',
      classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),contains:c=>classes.has(c),toggle(c,on){if(on)classes.add(c);else classes.delete(c);}}});
  }
  return campos.get(id);
};
const siteNZM=['NZM 5010351','Outro cliente','Outro município','Outro endereço'];
const siteIRC=['IRC 5010351','Cliente correto','Iguaracy','Endereço correto'];
const sites=[siteNZM];
const indice=new Map(),numeros=new Map();
const ctx=vm.createContext({
  el,SITES_PEII:sites,SITE_INDEX:indice,SITE_NUMBER_INDEX:numeros,SITE_FIELDS:['c-si','c-cd','c-en','c-co','c-ho','c-ve','c-pt','c-pv','c-regiao-planilha','c-tecnicos-planilha'],
  MODO_MANUAL_CHAMADO:false, document:{querySelectorAll:()=>[]}, esc:String,
  definirRegiaoPlanilha(){}, atualizarRotulosSlaRegiao(){}, atualizarTecnicosChamado(){}, atualizarCampoRamalChamado(){},
  atualizarTecnicosOsServico(){}, SB:null
});
for(const nome of ['normalizarCircuito','numeroCircuito','definirModoManualChamado','limparSite','preencherSite','buscarCircuito',
  'normalizarRotuloDescricao','extrairTextoRotulado','extrairCampoDaDescricao','preencherDadosDaDescricao','extrairCamposOperacionaisDaDescricao','aplicarCapturaCampoDescricao','buscarCircuitoNaDescricao',
  'limparDadosSiteOsServico','registrarSiteOsServico','siteOsServicoDoBanco','circuitoOsServicoInvalido','preencherSiteOsServico','buscarCircuitoOsServico','selecionarCircuitoDaDescricao']){
  const re=new RegExp('^(?:async )?function '+nome+'\\([^\\n]*\\)\\s*\\{[^\\n]*(?:\\n[\\s\\S]*?^\\}|$)','m');
  // As funções de uma linha não precisam de capturar linhas seguintes.
  const linha=src.split('\n').find(l=>l.startsWith('function '+nome+'(')||l.startsWith('async function '+nome+'('));
  const fn=linha?.endsWith('}')?linha:src.match(re)?.[0];
  assert.ok(fn,nome);vm.runInContext(fn,ctx);
}
ctx.registrarSiteOsServico(siteNZM);
const descricao='Cliente: CLIENTE DE IGUARACY\nEndereço: ENDEREÇO DE IGUARACY\nCidade: Iguaracy\nSDM: 123456\nCircuito: IRC 5010351';
el('c-descricao-colada').value=descricao;
assert.equal(ctx.buscarCircuitoNaDescricao(),null);
assert.equal(el('c-ci').value,'IRC 5010351');
assert.equal(el('c-ci-manual').value,'IRC 5010351');
assert.equal(el('c-si').value,'CLIENTE DE IGUARACY');
ctx.definirModoManualChamado(true);
assert.equal(ctx.buscarCircuito()[0],'IRC 5010351');
assert.equal(el('c-ci-manual').value,'IRC 5010351');
assert.equal(el('c-si').value,'CLIENTE DE IGUARACY');
// Um novo processamento da descrição não substitui uma edição explícita.
el('c-ci-manual').value='ABC 5010351';el('c-ci-manual').dataset.preenchimento='manual';
el('c-descricao-colada').value='Circuito: NZM 5010351';
ctx.buscarCircuitoNaDescricao();
assert.equal(el('c-ci-manual').value,'ABC 5010351');
assert.equal(el('c-ci').value,'ABC 5010351');
assert.equal(ctx.buscarCircuito()[0],'ABC 5010351');
// Seleção de circuito conhecido por designação e número isolado continua funcionando.
ctx.definirModoManualChamado(false);
el('c-ci').value='5010351';assert.equal(ctx.buscarCircuito(),siteNZM);
ctx.registrarSiteOsServico(siteIRC);sites.push(siteIRC);
el('c-ci').value='IRC 5010351';assert.equal(ctx.buscarCircuito(),siteIRC);
el('c-ci').value='5010351';assert.equal(ctx.buscarCircuito(),null);assert.ok(!el('c-opcoes').classList.contains('hidden'));
el('c-descricao-colada').value=descricao;assert.equal(ctx.buscarCircuitoNaDescricao(),siteIRC);
assert.equal(el('c-ci').value,'IRC 5010351');
el('c-descricao-colada').value='Circuito: ABC 5010351\nReferência: NZM 5010351';
assert.equal(ctx.buscarCircuitoNaDescricao(),null);assert.equal(el('c-ci').value,'ABC 5010351');
// A busca dos serviços também não deve consultar nem aceitar outro prefixo.
let consulta;
ctx.SB={from(){return {select(){return this},eq(){return this},ilike(_coluna,valor){consulta=valor;return this},limit:async()=>({data:[{circuito:'NZM 5010351',site:'Outro cliente'}],error:null})}}};
el('os-servico-circuito').value='ABC 5010351';el('os-servico-site').value='Cliente informado';
assert.equal(await ctx.buscarCircuitoOsServico(),null);
assert.equal(consulta,'ABC 5010351');
assert.equal(el('os-servico-circuito').value,'ABC 5010351');
assert.equal(el('os-servico-site').value,'Cliente informado');
console.log('PASS: circuito completo, prioridade do campo manual, preservação do cliente, busca numérica isolada, ambiguidades e OS de Serviços.');
