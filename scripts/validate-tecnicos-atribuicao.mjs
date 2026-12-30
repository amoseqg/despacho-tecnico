import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const src=fs.readFileSync('app.part3','utf8');
const campos=new Map();
const el=id=>{if(!campos.has(id))campos.set(id,{value:'',innerHTML:'',dataset:{},classList:{toggle(){}}});return campos.get(id);};
el('c-re').value='interior';el('c-sk').value='dados';el('os-servico-regiao').value='interior';
const rows=[
 {id:'1',nome:'Técnico Capital',usuario:'capital',ativo:true,tipo:'tecnico',regiao:'capital',skills:['dados'],areas:['leste']},
 {id:'2',nome:'Técnico Interior',usuario:'interior',ativo:true,tipo:'tecnico',regiao:'interior',skills:['dados'],areas:['interior']},
 {id:'3',nome:'Inativo',usuario:'inativo',ativo:false,tipo:'tecnico',regiao:'interior',skills:['dados'],areas:['interior']},
 {id:'4',nome:'Admin técnico',usuario:'duplo',ativo:true,tipo:'admin',tambem_tecnico:true,regiao:'interior',skills:['voz'],areas:['interior']},
 {id:'5',nome:'Admin sem função técnica',usuario:'admin',ativo:true,tipo:'admin',regiao:'interior',skills:['dados'],areas:['interior']}
];
let resolver,consultas=0,agora=1000;
const sb={from(t){assert.equal(t,'perfis');consultas++;return {select(){return this},eq(k,v){assert.deepEqual([k,v],['ativo',true]);return this},or(f){assert.equal(f,'tipo.eq.tecnico,tambem_tecnico.eq.true');return this},order(){return new Promise(resolve=>resolver=resolve)}}}};
const ctx=vm.createContext({el,SB:sb,SB_PROFILE:{id:'a',tipo:'admin'},S:{t:'adm'},D:{tc:[]},Date:{now:()=>agora},console:{warn(){}},esc:String,nomesTecnicosPlanilha:()=>[],tecnicoIndicado:()=>false,tecnicoCompativel:(t,c)=>t.r===c.re&&t.sk.includes(c.skill),skillsTec:t=>t.sk,areasTec:t=>t.ar,nomeSkill:String,nomeArea:String});
vm.runInContext(src.match(/^let TEC_ATRIBUICAO=.*;$/m)[0],ctx);
for(const nome of ['mensagemTecnicosAtribuicao','atualizarListasTecnicosAtribuicao','sbCarregarTecnicosAtribuicao','atualizarTecnicosChamado','atualizarTecnicosOsServico']){
  const fn=src.match(new RegExp('^function '+nome+'\\([^\\n]*\\)\\s*\\{[\\s\\S]*?^\\}','m'))?.[0];assert.ok(fn,nome);vm.runInContext(fn,ctx);
}
const p=ctx.sbCarregarTecnicosAtribuicao();const p2=ctx.sbCarregarTecnicosAtribuicao();
assert.equal(p,p2,'consultas simultâneas devem compartilhar a promessa');
assert.match(el('c-tecnico').innerHTML,/Carregando técnicos ativos/);
await Promise.resolve();assert.equal(consultas,1);resolver({data:rows});await p;
assert.equal(ctx.D.tc.length,3);assert.match(el('c-tecnico').innerHTML,/Técnico Interior/);assert.ok(el('c-tecnico').innerHTML.indexOf('Técnico Interior')<el('c-tecnico').innerHTML.indexOf('Técnico Capital'));assert.match(el('os-servico-tecnico').innerHTML,/Técnico Interior/);assert.doesNotMatch(el('c-tecnico').innerHTML,/Inativo|Admin sem função técnica/);
el('c-tecnico').value='interior';await ctx.sbCarregarTecnicosAtribuicao();assert.equal(consultas,1);
agora+=31000;const erro=ctx.sbCarregarTecnicosAtribuicao();await Promise.resolve();resolver({error:new Error('rede')});await erro;
assert.equal(ctx.D.tc.length,3);assert.equal(el('c-tecnico').value,'interior');
const nova=ctx.sbCarregarTecnicosAtribuicao();await Promise.resolve();resolver({data:rows});await nova;assert.equal(el('c-tecnico').value,'interior');
// Falha inicial deve informar erro de carregamento, não ausência de cadastro.
ctx.S={t:'adm'};ctx.D.tc=[];const falha=ctx.sbCarregarTecnicosAtribuicao();await Promise.resolve();resolver({error:new Error('rede')});await falha;
assert.match(el('c-tecnico').innerHTML,/Não foi possível carregar/);
const retry=ctx.sbCarregarTecnicosAtribuicao();await Promise.resolve();resolver({data:rows});await retry;assert.equal(ctx.D.tc.length,3);
// Resultado de uma sessão antiga não pode preencher a lista em outra conta.
agora+=31000;const anterior=ctx.sbCarregarTecnicosAtribuicao();await Promise.resolve();ctx.S={t:'tec'};ctx.SB_PROFILE={id:'b',tipo:'tecnico'};ctx.D.tc=[];resolver({data:rows});await anterior;
assert.equal(ctx.D.tc.length,0);const total=consultas;await ctx.sbCarregarTecnicosAtribuicao();assert.equal(consultas,total);
console.log('PASS: consulta independente, atualização dos dois formulários, técnicos ativos, prioridade de compatibilidade, seleção preservada, falha e recuperação, isolamento de sessão.');
