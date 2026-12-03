(function(){
'use strict';
const MENU_ID='nf-gerencial-open';
const MODAL_ID='nf-gerencial-modal';
const brl=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const monthKey=d=>{if(!d)return '';const raw=String(d);if(/^\\d{4}-\\d{2}-\\d{2}$/.test(raw))return raw.slice(0,7);const x=new Date(raw);return Number.isNaN(x.getTime())?'':x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0');};
const monthLabel=k=>{const [y,m]=k.split('-');return new Date(Number(y),Number(m)-1,1).toLocaleDateString('pt-BR',{month:'long',year:'numeric'});};
function styles(){if(document.getElementById('nf-gerencial-style'))return;const s=document.createElement('style');s.id='nf-gerencial-style';s.textContent='.nf-gerencial-btn{white-space:nowrap}.nf-gm-backdrop{position:fixed;z-index:99999;inset:0;background:#edf3f3;overflow:auto;color:#17353a;font:15px/1.5 system-ui,-apple-system,Segoe UI,sans-serif}.nf-gm-wrap{max-width:1280px;margin:auto;padding:26px 30px 40px}.nf-gm-top{display:flex;align-items:flex-start;justify-content:space-between;gap:20px;margin-bottom:22px}.nf-gm-kicker{color:#2d7a69;font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase}.nf-gm-title{font-size:30px;line-height:1.15;margin:4px 0 6px;color:#102e33}.nf-gm-sub{color:#5f7478;margin:0}.nf-gm-actions,.nf-gm-filters{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.nf-gm-actions button,.nf-gm-filters button{border:0;border-radius:8px;padding:10px 14px;font:600 14px system-ui;cursor:pointer}.nf-gm-primary{background:#176c59;color:#fff}.nf-gm-quiet{background:#fff;color:#26474b;border:1px solid #cedbd9!important}.nf-gm-filters{background:#fff;border:1px solid #dce6e4;border-radius:12px;padding:14px 16px;margin-bottom:16px}.nf-gm-filters label{font-weight:600;color:#38575b}.nf-gm-filters input{font:500 15px system-ui;padding:8px 10px;border:1px solid #cbd8d6;border-radius:7px;color:#17353a}.nf-gm-note{color:#587075;font-size:13px;margin:8px 0 16px}.nf-gm-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin:16px 0}.nf-gm-card{background:#fff;border:1px solid #e0e8e7;border-radius:12px;padding:17px 18px;box-shadow:0 2px 8px #102e3309}.nf-gm-card .label{color:#647a7e;font-size:13px;font-weight:600}.nf-gm-card .value{font-size:29px;font-weight:750;letter-spacing:-.03em;margin:3px 0;color:#17353a}.nf-gm-card .hint{font-size:12px;color:#718589}.nf-gm-section{background:#fff;border:1px solid #e0e8e7;border-radius:12px;padding:18px;margin:14px 0}.nf-gm-section h2{font-size:17px;margin:0 0 14px;color:#1c3d42}.nf-gm-cols{display:grid;grid-template-columns:1fr 1fr;gap:14px}.nf-gm-barrow{display:grid;grid-template-columns:minmax(110px,1.2fr) 3fr minmax(48px,.3fr);align-items:center;gap:10px;margin:10px 0}.nf-gm-barrow.nf-gm-clickable{width:100%;padding:0;border:0;background:transparent;color:inherit;text-align:left;cursor:pointer;border-radius:6px}.nf-gm-clickable:hover .nf-gm-barlabel{text-decoration:underline}.nf-gm-clickable:focus-visible{outline:3px solid #176c59;outline-offset:3px}.nf-gm-barlabel{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px}.nf-gm-track{height:10px;border-radius:99px;background:#edf2f1;overflow:hidden}.nf-gm-fill{height:100%;border-radius:99px;background:#2c8a70}.nf-gm-fill.blue{background:#4889a2}.nf-gm-fill.amber{background:#cb9234}.nf-gm-count{text-align:right;font-weight:700;font-variant-numeric:tabular-nums}.nf-gm-protocol-backdrop{position:fixed;z-index:100001;inset:0;background:#102e3370;display:grid;place-items:center;padding:16px}.nf-gm-protocol-dialog{width:min(900px,100%);max-height:min(82vh,760px);overflow:auto;background:#fff;border:1px solid #dce6e4;border-radius:14px;padding:20px;box-shadow:0 18px 60px #102e3340}.nf-gm-protocol-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:12px}.nf-gm-protocol-head h2{margin:0;color:#1c3d42;font-size:20px}.nf-gm-protocol-head p{margin:4px 0 0;color:#647a7e;font-size:13px}.nf-gm-protocol-scroll{overflow:auto;max-height:60vh}.nf-gm-table{width:100%;border-collapse:collapse;font-size:14px}.nf-gm-table th,.nf-gm-table td{padding:10px 9px;border-bottom:1px solid #edf1f0;text-align:left}.nf-gm-table th{color:#647a7e;font-size:12px;text-transform:uppercase;letter-spacing:.04em}.nf-gm-table td:last-child,.nf-gm-table th:last-child{text-align:right}.nf-gm-empty,.nf-gm-loading{padding:24px;text-align:center;color:#627a7d}.nf-gm-foot{font-size:12px;color:#607579;margin:14px 2px}.nf-gm-error{color:#9f2d2d;background:#fff2f1;border:1px solid #efc5c1;padding:14px;border-radius:9px}@media(max-width:850px){.nf-gm-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.nf-gm-cols{grid-template-columns:1fr}.nf-gm-wrap{padding:18px 14px}.nf-gm-top{display:block}.nf-gm-actions{margin-top:15px}}@media(max-width:520px){.nf-gm-grid{grid-template-columns:1fr 1fr;gap:8px}.nf-gm-card{padding:12px}.nf-gm-card .value{font-size:23px}.nf-gm-barrow{grid-template-columns:minmax(90px,1fr) 1fr 35px;gap:6px}.nf-gm-title{font-size:25px}}@media print{body>*:not(#nf-gerencial-modal){display:none!important}.nf-gm-backdrop{position:static;overflow:visible;background:#fff}.nf-gm-wrap{max-width:none;padding:0}.nf-gm-actions,.nf-gm-filters,.nf-gm-note.no-print{display:none!important}.nf-gm-card,.nf-gm-section{box-shadow:none;break-inside:avoid}.nf-gm-grid{grid-template-columns:repeat(4,1fr)}}';document.head.appendChild(s);}
async function rows(table,select,order){let all=[],from=0,step=500;for(;;){let q=window.SB.from(table).select(select);if(order)q=q.order(order,{ascending:true,nullsFirst:false});const {data,error}=await q.range(from,from+step-1);if(error)throw error;const batch=data||[];all=all.concat(batch);if(batch.length<step)break;from+=step;}return all;}
function completedDate(c){return c.concluido_em||c.data_execucao||'';}
function providerFor(c){const normalize=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');const value=normalize(c.operadora)||normalize(c.abertura_origem);if(value.includes('vectra'))return 'Vectra';if(value.includes('umtelecom')||value==='um')return 'UM Telecom';if(value.includes('metodo'))return 'Método';return 'Outros / não informado';}
function keyForRepeat(c){const op=String(c.operadora||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');const skill=String(c.skill||'').toLowerCase();const ramal=String(c.numero_ramal||'').replace(/\D/g,'');if(skill==='voz'&&['vectra','metodo'].includes(op)&&ramal)return 'ramal:'+ramal;const circuit=String(c.circuito||'').replace(/\D/g,'')||String(c.circuito||'').trim().toLowerCase();return circuit?'circuito:'+circuit:'';}
function causeFromText(s){const m=String(s||'').match(/^CAUSA RA[IÍ]Z\s*:\s*([^\r\n]+)/im);if(!m)return '';const x=m[1].trim();if(!x||/^SOLU[CÇ][AÃ]O\s+T[EÉ]CNICA\s*:/i.test(x))return '';return x;}
function bars(items,color,interactive){if(!items.length)return '<div class="nf-gm-empty">Sem registros para este mês.</div>';const max=Math.max(1,...items.map(x=>x[1]));return items.map(x=>{const tag=interactive?'button':'div',attrs=interactive?' type="button" class="nf-gm-barrow nf-gm-clickable" data-nf-gm-operator="'+esc(x[0])+'" aria-label="Ver '+x[1]+' protocolos da operadora '+esc(x[0])+'"':' class="nf-gm-barrow"';return '<'+tag+attrs+'><div class="nf-gm-barlabel" title="'+esc(x[0])+'">'+esc(x[0])+'</div><div class="nf-gm-track"><div class="nf-gm-fill '+(color||'')+'" style="width:'+Math.max(3,Math.round(x[1]/max*100))+'%"></div></div><div class="nf-gm-count">'+x[1]+'</div></'+tag+'>';}).join('');}
function openProtocolModal(root,operator){
 const old=root.querySelector('.nf-gm-protocol-backdrop');if(old)old.remove();
 const calls=(root._reportData?.current||[]).filter(c=>providerFor(c)===operator);
 const modal=document.createElement('div');modal.className='nf-gm-protocol-backdrop';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label','Protocolos da operadora '+operator);
 const rowsHtml=calls.map(c=>{const value=completedDate(c),parsed=value?new Date(value):null,date=parsed&&!Number.isNaN(parsed.getTime())?parsed.toLocaleDateString('pt-BR'):'—';return '<tr><td>'+esc(c.protocolo||c.id||'—')+'</td><td>'+esc(c.site_nome||'—')+'</td><td>'+esc(c.circuito||'—')+'</td><td>'+esc(date)+'</td></tr>';}).join('');
 modal.innerHTML='<div class="nf-gm-protocol-dialog"><div class="nf-gm-protocol-head"><div><h2>Protocolos · '+esc(operator)+'</h2><p>'+calls.length+' chamados concluídos no mês selecionado</p></div><button type="button" class="nf-gm-quiet" aria-label="Fechar janela de protocolos">Fechar</button></div>'+(rowsHtml?'<div class="nf-gm-protocol-scroll"><table class="nf-gm-table"><thead><tr><th>Protocolo</th><th>Órgão / local</th><th>Circuito</th><th>Conclusão</th></tr></thead><tbody>'+rowsHtml+'</tbody></table></div>':'<div class="nf-gm-empty">Não há protocolos para esta operadora no mês selecionado.</div>')+'</div>';
 modal.querySelector('button').onclick=()=>modal.remove();modal.addEventListener('click',e=>{if(e.target===modal)modal.remove();});modal.addEventListener('keydown',e=>{if(e.key==='Escape')modal.remove();});root.appendChild(modal);modal.querySelector('button').focus();
}
function top(map,n=5){return Array.from(map.entries()).sort((a,b)=>b[1]-a[1]).slice(0,n);}
function openModal(){
 if(!window.SB||typeof SB_PROFILE==='undefined'||!SB_PROFILE||SB_PROFILE.tipo!=='admin'){if(typeof nfToast==='function')nfToast('Relatório disponível apenas para administradores.','aviso');return;}
 if(document.getElementById(MODAL_ID))return;
 styles();const now=new Date(),defaultMonth=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0');
 const root=document.createElement('div');root.id=MODAL_ID;root.className='nf-gm-backdrop';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Relatório gerencial mensal');
 root.innerHTML='<div class="nf-gm-wrap"><div class="nf-gm-top"><div><div class="nf-gm-kicker">MÉTODO Telecom · Gestão</div><h1 class="nf-gm-title">Relatório gerencial</h1><p class="nf-gm-sub" id="nf-gm-period-label">Resumo mensal de operações, qualidade e pagamentos a parceiros</p></div><div class="nf-gm-actions"><button type="button" class="nf-gm-quiet" id="nf-gm-excel">Exportar Excel</button><button type="button" class="nf-gm-primary" id="nf-gm-print">Imprimir / salvar PDF</button><button type="button" class="nf-gm-quiet" id="nf-gm-close">Fechar</button></div></div><div class="nf-gm-filters no-print"><label for="nf-gm-month">Mês de competência</label><input type="month" id="nf-gm-month" value="'+defaultMonth+'"><button type="button" class="nf-gm-primary" id="nf-gm-refresh">Atualizar</button></div><div class="nf-gm-note no-print">A operação considera chamados concluídos no mês; os pagamentos são agrupados pelo fim do período registrado no pedido.</div><div id="nf-gm-body"><div class="nf-gm-loading">Carregando dados do mês...</div></div></div>';
 document.body.appendChild(root);
 root.querySelector('#nf-gm-close').onclick=()=>root.remove();
 root.querySelector('#nf-gm-print').onclick=()=>window.print();
 root.querySelector('#nf-gm-refresh').onclick=()=>renderReport(root);
 root.querySelector('#nf-gm-month').onchange=()=>renderReport(root);
 root.querySelector('#nf-gm-excel').onclick=()=>exportExcel(root);
 root.addEventListener('click',e=>{const row=e.target.closest('[data-nf-gm-operator]');if(row){openProtocolModal(root,row.dataset.nfGmOperator);return;}if(e.target===root)root.remove();});
 renderReport(root);
}
async function renderReport(root){
 const body=root.querySelector('#nf-gm-body'),month=root.querySelector('#nf-gm-month').value;
 if(!/^\d{4}-\d{2}$/.test(month)){body.innerHTML='<div class="nf-gm-error">Escolha um mês válido.</div>';return;}
 body.innerHTML='<div class="nf-gm-loading">Carregando chamados, causas e pedidos de pagamento...</div>';
 try{
  const [calls,execs,payments,profiles]=await Promise.all([
   rows('chamados','id,protocolo,status,site_nome,circuito,numero_ramal,operadora,abertura_origem,skill,descricao,motivo_chamado,concluido_em,data_execucao,criado_em,vencimento_em,prazo_pausado_segundos','criado_em'),
   rows('execucoes','chamado_id,relatorio_encerramento','criado_em'),
   rows('pagamentos_periodos_tecnicos','id,tecnico_id,periodo_inicio,periodo_fim,numero_pedido,valor,enviado_em','periodo_fim'),
   rows('perfis','id,nome','nome')
  ]);
  const [year,mon]=month.split('-').map(Number),start=new Date(year,mon-1,1),end=new Date(year,mon,1),startMs=start.getTime(),endMs=end.getTime(),ms30=30*86400000;
  const done=calls.filter(c=>c.status==='concluida'&&completedDate(c)).map(c=>({...c,_done:new Date(completedDate(c)).getTime(),_open:new Date(c.criado_em||c.data_execucao||completedDate(c)).getTime()})).filter(c=>Number.isFinite(c._done)).sort((a,b)=>a._open-b._open);
  const current=done.filter(c=>c._done>=startMs&&c._done<endMs);
  const prev=[];
  for(const c of done){if(c._done>=startMs&&c._done<endMs){const key=keyForRepeat(c);if(key&&prev.some(p=>p.key===key&&p.done<=c._open&&c._open-p.done<ms30))c._repeat=true;}const key=keyForRepeat(c);if(key)prev.push({key,done:c._done});}
  const known=current.filter(c=>c.vencimento_em&&Number.isFinite(new Date(c.vencimento_em).getTime()));
  const onTime=known.filter(c=>c._done<=new Date(c.vencimento_em).getTime()).length,late=known.length-onTime;
  const provider=new Map(),org=new Map(),cause=new Map(),causeByCall=new Map(execs.map(x=>[String(x.chamado_id),causeFromText(x.relatorio_encerramento)]));
  for(const c of current){const op=providerFor(c);provider.set(op,(provider.get(op)||0)+1);}
  for(const c of current){
   const loc=String(c.site_nome||'').trim()||'Não informado';org.set(loc,(org.get(loc)||0)+1);
   const why=causeByCall.get(String(c.id))||'Não informada';cause.set(why,(cause.get(why)||0)+1);
  }
  const people=new Map(profiles.map(x=>[String(x.id),x.nome||'Parceiro sem nome']));
  const payMonth=payments.filter(p=>p.periodo_fim&&monthKey(p.periodo_fim)===month);
  const totalPay=payMonth.reduce((n,p)=>n+Number(p.valor||0),0),payByPartner=new Map();
  for(const p of payMonth){const name=people.get(String(p.tecnico_id))||'Parceiro sem nome';payByPartner.set(name,(payByPartner.get(name)||0)+Number(p.valor||0));}
  const repeats=current.filter(c=>c._repeat).length;
  const slaPct=known.length?Math.round(onTime/known.length*100):null;
  root.querySelector('#nf-gm-period-label').textContent='Resumo de '+monthLabel(month)+' · atualizado em '+new Date().toLocaleString('pt-BR');
  const providerItems=top(provider,5),orgItems=top(org,5),causeItems=top(cause,6),partnerItems=top(payByPartner,10);
  const payRows=payMonth.sort((a,b)=>Number(b.valor||0)-Number(a.valor||0)).map(p=>'<tr><td>'+esc(people.get(String(p.tecnico_id))||'Parceiro sem nome')+'</td><td>'+esc(p.periodo_inicio?new Date(p.periodo_inicio+'T00:00:00').toLocaleDateString('pt-BR'):'—')+' a '+esc(p.periodo_fim?new Date(p.periodo_fim+'T00:00:00').toLocaleDateString('pt-BR'):'—')+'</td><td>'+esc(p.numero_pedido||'—')+'</td><td>'+brl.format(Number(p.valor||0))+'</td></tr>').join('');
  body.innerHTML='<div class="nf-gm-grid"><article class="nf-gm-card"><div class="label">Chamados concluídos</div><div class="value">'+current.length+'</div><div class="hint">Data de conclusão no mês</div></article><article class="nf-gm-card"><div class="label">Dentro do prazo</div><div class="value">'+(slaPct===null?'—':slaPct+'%')+'</div><div class="hint">'+onTime+' de '+known.length+' com prazo registrado'+(late?' · '+late+' fora do prazo':'')+'</div></article><article class="nf-gm-card"><div class="label">Reincidências</div><div class="value">'+repeats+'</div><div class="hint">Mesmo circuito ou ramal em até 30 dias</div></article><article class="nf-gm-card"><div class="label">Pedidos encaminhados</div><div class="value">'+brl.format(totalPay)+'</div><div class="hint">'+payMonth.length+' registros no histórico do portal</div></article></div><div class="nf-gm-cols"><section class="nf-gm-section"><h2>Chamados por operadora</h2><p class="nf-gm-foot">Chamados concluídos no mês, agrupados pela operadora informada na abertura.</p>'+bars(providerItems,'blue',true)+'<p class="nf-gm-foot">Origens de lançamento manual, OS de Serviços e chamados sem seleção aparecem em “Outros / não informado”.</p>+'</section><section class="nf-gm-section"><h2>Órgãos / locais mais ofensores</h2>'+bars(orgItems,'')+'</section></div><div class="nf-gm-cols"><section class="nf-gm-section"><h2>Causas raiz mais frequentes</h2>'+bars(causeItems,'amber')+(cause.has('Não informada')?'<p class="nf-gm-foot">Inclui encerramentos sem causa registrada no relatório.</p>':'')+'</section><section class="nf-gm-section"><h2>Valores encaminhados por parceiro</h2>'+bars(partnerItems,'blue')+'</section></div><section class="nf-gm-section"><h2>Pedidos de pagamento registrados no mês</h2>'+(payRows?'<div style="overflow:auto"><table class="nf-gm-table"><thead><tr><th>Parceiro</th><th>Período de referência</th><th>Pedido</th><th>Valor</th></tr></thead><tbody>'+payRows+'</tbody></table></div>':'<div class="nf-gm-empty">Nenhum pedido com término de período neste mês.</div>')+'</section><p class="nf-gm-foot">Escopo: chamados concluídos no mês selecionado. O gráfico por operadora usa a operadora informada na abertura. Reincidência segue janela de 30 dias por circuito ou ramal. Valores representam pedidos registrados e encaminhados no portal, agrupados pela data final do período; o sistema não confirma liquidação bancária.</p>';
  root._reportData={month,current,provider:Array.from(provider.entries()),org:Array.from(org.entries()),cause:Array.from(cause.entries()),payMonth,people,onTime,late,known:known.length,repeats};
 }catch(e){console.error('Falha no relatório gerencial:',e);body.innerHTML='<div class="nf-gm-error">Não foi possível carregar os dados: '+esc(e?.message||'erro desconhecido')+'. Confira o acesso e tente novamente.</div>';}
}
function exportExcel(root){
 const d=root._reportData;if(!d){if(typeof nfToast==='function')nfToast('Atualize o relatório antes de exportar.','aviso');return;}
 if(!window.XLSX){window.print();return;}
 const people=d.people;
 const wb=XLSX.utils.book_new();
 const summary=[['Relatório gerencial',monthLabel(d.month)],['Chamados concluídos',d.current.length],['Dentro do prazo',d.onTime],['Fora do prazo',d.late],['Com prazo conhecido',d.known],['Reincidências',d.repeats],['Pedidos encaminhados',d.payMonth.reduce((n,p)=>n+Number(p.valor||0),0)]];
 XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(summary),'Resumo');
 for(const [name,items] of [['Operadora',d.provider],['Órgãos e locais',d.org],['Causas raiz',d.cause]])XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['Categoria','Chamados'],...items]),name.slice(0,31));
 XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['Parceiro','Período inicial','Período final','Pedido','Valor'],...d.payMonth.map(p=>[people.get(String(p.tecnico_id))||'Parceiro sem nome',p.periodo_inicio,p.periodo_fim,p.numero_pedido,Number(p.valor||0)])]),'Pedidos de pagamento');
 XLSX.writeFile(wb,'relatorio-gerencial-'+d.month+'.xlsx');
}
window.nfAbrirRelatorioGerencial=openModal;
function init(){
 const existing=document.getElementById(MENU_ID);
 if(existing){
  if(existing.dataset.nfGerencialBound==='1')return;
  existing.dataset.nfGerencialBound='1';
  existing.addEventListener('click',openModal);
  return;
 }
 const nav=document.getElementById('nv');
 const rel=nav?.querySelector('[data-tab="rl"]');
 const material=nav?.querySelector('[data-tab="ml"]');
 if(!nav||!rel||!material)return;
 const b=document.createElement('button');
 b.id=MENU_ID;b.type='button';b.dataset.tab='rl';b.className='nf-gerencial-btn';
 b.textContent='📈 Relatório gerencial mensal';
 b.setAttribute('aria-label','Abrir relatório gerencial mensal');
 b.dataset.nfGerencialBound='1';
 b.addEventListener('click',openModal);
 rel.insertAdjacentElement('afterend',b);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();