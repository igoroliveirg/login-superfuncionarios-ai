(() => {
  'use strict';
  const $=id=>document.getElementById(id),base='/integracoes/meta/api';
  const views={overview:['Visão geral','Resultados da conta e próximos pontos para revisar.'],campaigns:['Campanhas','Compare os resultados. Clique em um nome para abrir os detalhes.'],creatives:['Criativos','Veja quais anúncios estão trazendo resultados.'],diagnosis:['Diagnóstico','Revise sinais de custo alto e desgaste, com os dados que os explicam.'],rules:['Simular regras','Confira quais campanhas atendem a uma condição antes de agir.'],connection:['Conexão','Conta, autorização e recursos disponíveis.']};
  const statusNames={ACTIVE:'Ativo',PAUSED:'Pausado',CAMPAIGN_PAUSED:'Campanha pausada',ADSET_PAUSED:'Conjunto pausado',ARCHIVED:'Arquivado',DELETED:'Excluído',DISAPPROVED:'Reprovado',PENDING_REVIEW:'Em análise',WITH_ISSUES:'Com problemas',UNKNOWN:'Indisponível'};
  let accounts=[],active=null,state={},ready=false,view='overview',level='campaign',rows=[],run=0,cache=new Map();
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num=v=>v==null?'—':new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2}).format(v);
  const account=()=>accounts.find(a=>a.id===active);
  const money=v=>v==null?'—':new Intl.NumberFormat('pt-BR',{style:'currency',currency:account()?.currency||'BRL'}).format(v);
  const cpl=r=>r.leads>0?r.spend/r.leads:null;
  const date=v=>v?new Date(v+'T12:00:00Z').toLocaleDateString('pt-BR',{timeZone:'UTC'}):'';
  const period=()=>$('period').value;
  const manager=id=>'https://adsmanager.facebook.com/adsmanager/manage/campaigns?act='+encodeURIComponent(id.replace('act_',''));
  function message(text,error=false){$('message').textContent=text;$('message').hidden=!text;$('message').classList.toggle('error',error);}
  async function api(path,body){
    const session=await window.memberDb?.restore();
    if(!session?.access_token)throw new Error('Entre na plataforma para continuar.');
    const response=await fetch(base+'/'+path,{method:body===undefined?'GET':'POST',headers:{Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
    const result=await response.json();if(!response.ok)throw new Error(result.error||'Não foi possível consultar a conta.');return result;
  }
  async function get(path){
    const key=active+'|'+period()+'|'+path,old=cache.get(key);
    if(old&&Date.now()-old.at<60000)return old.data;
    const data=api(path+(path.includes('?')?'&':'?')+'period='+period());
    const item={at:Date.now(),data};cache.set(key,item);
    try{return await data;}catch(error){if(cache.get(key)===item)cache.delete(key);throw error;}
  }
  function badge(r){return '<span class="pill '+(r.status==='ACTIVE'?'active':r.status?.includes('PAUSED')?'paused':'')+'">'+esc(statusNames[r.status]||r.status||'Indisponível')+'</span>';}
  function shown(){
    const query=$('search').value.trim().toLocaleLowerCase('pt-BR'),filter=$('filter-status').value,sort=$('sort').value;
    const paused=r=>['PAUSED','CAMPAIGN_PAUSED','ADSET_PAUSED'].includes(r.status);
    return rows.filter(r=>(r.name+' '+r.id).toLocaleLowerCase('pt-BR').includes(query)&&(filter==='all'||(filter==='other'?r.status!=='ACTIVE'&&!paused(r):filter==='PAUSED'?paused(r):r.status===filter))).sort((a,b)=>sort==='name'?a.name.localeCompare(b.name,'pt-BR'):sort==='cpl'?(cpl(a)??Infinity)-(cpl(b)??Infinity):(b[sort]??-Infinity)-(a[sort]??-Infinity));
  }
  function table(){
    const filtered=shown();
    $('rows').innerHTML=filtered.map(r=>'<tr><td><button class="row-name" data-detail="'+esc(r.id)+'">'+esc(r.name||r.id)+'</button><div class="row-meta">'+badge(r)+'<span>'+esc(r.id)+'</span></div></td><td>'+money(r.spend)+'</td><td>'+num(r.leads)+'</td><td>'+money(cpl(r))+'</td><td>'+num(r.clicks)+'</td><td>'+num(r.ctr)+(r.ctr==null?'':'%')+'</td><td>'+num(r.frequency)+'</td></tr>').join('');
    $('row-count').textContent=filtered.length+' de '+rows.length+' registros'+(level==='ad'?' com atividade no período':'')+' · Investimento nos registros exibidos: '+money(filtered.reduce((s,r)=>s+r.spend,0));
    $('empty-rows').hidden=filtered.length>0;$('export').disabled=!filtered.length;
    document.querySelectorAll('[data-level]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.level===level)));
  }
  function metrics(data,fetchedAt){
    const entries=data.empty?[['Investimento','Sem atividade']]:[['Investimento',money(data.spend)],['Leads Meta',num(data.leads)],['Custo / lead',money(cpl(data))],['Cliques',num(data.clicks)],['Impressões',num(data.impressions)],['ROAS Meta',num(data.roas)+(data.roas==null?'':'x')]];
    $('metrics').innerHTML=entries.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('');
    $('context').textContent=(data.start?date(data.start)+' a '+date(data.end)+' · ':'')+(account()?.timezone||'Fuso da conta')+' · '+(account()?.currency||'')+' · Consulta às '+new Date(fetchedAt||Date.now()).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+' (hora local)';
  }
  function trend(data){
    const max=Math.max(1,...data.rows.map(r=>r.spend));
    $('trend').innerHTML=data.rows.length?data.rows.map((r,i)=>{const h=Math.round(r.spend/max*70);return '<div class="bar-item"><svg viewBox="0 0 40 76" role="img" aria-label="'+esc(date(r.start)+': '+money(r.spend))+'"><title>'+esc(date(r.start)+': '+money(r.spend))+'</title><rect x="4" y="'+(76-h)+'" width="32" height="'+h+'" rx="2"/></svg><span>'+(data.rows.length<10||i%5===0?date(r.start).slice(0,5):'')+'</span></div>';}).join(''):'Sem atividade no período.';
    $('daily-table').innerHTML='<table><thead><tr><th>Dia</th><th>Investimento</th><th>Leads Meta</th><th>Cliques</th></tr></thead><tbody>'+data.rows.map(r=>'<tr><td>'+date(r.start)+'</td><td>'+money(r.spend)+'</td><td>'+num(r.leads)+'</td><td>'+num(r.clicks)+'</td></tr>').join('')+'</tbody></table>';
  }
  function imageFallback(){
    document.querySelectorAll('.creative-image img,.detail-image').forEach(img=>img.addEventListener('error',()=>{const text=document.createElement('p');text.className='notice';text.textContent='Miniatura indisponível. Abra o anúncio na Meta para ver a mídia.';img.replaceWith(text);},{once:true}));
  }
  function creatives(){
    const query=$('creative-search').value.trim().toLocaleLowerCase('pt-BR');
    const list=rows.filter(r=>(r.name+' '+r.id).toLocaleLowerCase('pt-BR').includes(query));
    $('creative-grid').innerHTML=list.length?list.map(r=>'<article class="creative"><div class="creative-image">'+(r.creative?.image?'<img loading="lazy" referrerpolicy="no-referrer" src="'+esc(r.creative.image)+'" alt="Criativo de '+esc(r.name)+'">':'Miniatura não disponibilizada pela Meta')+'</div><div class="creative-body">'+badge(r)+'<h3>'+esc(r.name)+'</h3><p>'+esc(r.creative?.title||'Texto do criativo não disponibilizado')+'</p><div class="mini-metrics"><span>Investimento<strong>'+money(r.spend)+'</strong></span><span>Leads<strong>'+num(r.leads)+'</strong></span><span>Custo / lead<strong>'+money(cpl(r))+'</strong></span></div><button class="secondary" data-detail="'+esc(r.id)+'">Ver anúncio</button></div></article>').join(''):'<p class="empty">Nenhum anúncio encontrado para esta busca.</p>';
    imageFallback();
  }
  function diagnosis(){
    const target=Number($('target').value);
    if(!Number.isFinite(target)||target<=0){$('recommendations').textContent='Informe um custo por lead de referência maior que zero.';return;}
    const suggestions=[];
    for(const r of rows){
      if(r.spend>=target*2&&!(r.leads>0))suggestions.push({r,title:'Investimento sem lead reportado',evidence:money(r.spend)+' gastos; '+(r.leads===null?'a Meta não informou leads.':'nenhum lead no período.'),proposal:'Confira o evento de conversão, a página de destino e o objetivo antes de mudar o orçamento.'});
      else if(r.leads>=3&&cpl(r)>target)suggestions.push({r,title:'Custo por lead acima da referência',evidence:money(cpl(r))+' por lead, com '+num(r.leads)+' leads. Referência: '+money(target)+'.',proposal:'Compare os anúncios desta campanha e a qualidade dos leads antes de redistribuir verba.'});
      if(r.frequency>=3&&r.ctr!=null&&r.ctr<1&&r.impressions>=1000)suggestions.push({r,title:'Repetição alta e poucos cliques',evidence:'Frequência '+num(r.frequency)+', CTR '+num(r.ctr)+'% e '+num(r.impressions)+' impressões.',proposal:'Revise público e criativo. É um sinal para investigar, não uma confirmação de fadiga.'});
    }
    $('recommendations').innerHTML=suggestions.length?suggestions.map(s=>'<article class="recommendation"><div><h3>'+esc(s.title)+'</h3><p>'+esc(s.r.name)+'</p></div><div><p class="evidence">'+esc(s.evidence)+'</p><p>'+esc(s.proposal)+'</p></div><button class="secondary" data-detail="'+esc(s.r.id)+'">Revisar campanha</button></article>').join(''):'<p class="empty">Nenhuma campanha atende às regras atuais. Isso não significa que todas estejam com bom desempenho.</p>';
  }
  function detail(id){
    const r=rows.find(r=>r.id===id);if(!r)return;
    $('detail-title').textContent=r.name||r.id;
    const data=[['Status atual',statusNames[r.status]||r.status],['ID',r.id],['Investimento',money(r.spend)],['Leads Meta',num(r.leads)],['Custo / lead',money(cpl(r))],['Frequência',num(r.frequency)],['CTR',num(r.ctr)+(r.ctr==null?'':'%')],['Orçamento diário atual',money(r.dailyBudget)]];
    $('detail-content').innerHTML=(r.creative?.image?'<img class="detail-image" src="'+esc(r.creative.image)+'" referrerpolicy="no-referrer" alt="Criativo do anúncio">':'')+'<dl class="detail-data">'+data.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v||'—')+'</dd></div>').join('')+'</dl>'+(r.creative?'<h3>Texto fornecido pela Meta</h3><p class="detail-copy">'+esc([r.creative.title,r.creative.body].filter(Boolean).join('\n\n')||'Texto indisponível.')+'</p>':'')+'<p class="notice">O orçamento é atual. Resultados: '+esc($('period').selectedOptions[0].textContent)+'. Não houve alterações neste anúncio.</p><a class="button" target="_blank" rel="noopener noreferrer" href="'+esc(manager(active))+'">Abrir conta no Gerenciador</a>';
    imageFallback();$('detail').showModal();
  }
  async function render(){
    const generation=++run;
    document.querySelectorAll('[data-view]').forEach(b=>{if(b.dataset.view===view)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
    $('title').textContent=views[view][0];$('subtitle').textContent=views[view][1];
    for(const [id,visible] of Object.entries({'summary':['overview','campaigns'].includes(view),'trend-panel':view==='overview','table-panel':['overview','campaigns'].includes(view),'creatives-panel':view==='creatives','diagnosis-panel':view==='diagnosis','rules-panel':view==='rules','connection-panel':view==='connection'}))$(id).hidden=!visible;
    if(!active||view==='connection'){$('main').removeAttribute('aria-busy');$('refresh').disabled=false;message(active?'':'Selecione uma conta de anúncios no topo.');return;}
    $('main').setAttribute('aria-busy','true');$('refresh').disabled=true;$('export').disabled=true;rows=[];
    $('rows').replaceChildren();$('creative-grid').replaceChildren();$('recommendations').replaceChildren();$('rule-results').replaceChildren();$('metrics').replaceChildren();$('trend').replaceChildren();$('daily-table').replaceChildren();
    message('Buscando dados na Meta…');
    try{
      const wanted=view==='creatives'?'ad':['diagnosis','rules','overview'].includes(view)?'campaign':level;
      const promises=[get('assets?level='+wanted)];
      if(['overview','campaigns'].includes(view))promises.push(get('overview'));
      if(view==='overview')promises.push(get('daily'));
      const result=await Promise.all(promises);
      if(generation!==run)return;
      rows=result[0].rows;level=wanted;
      if(result[1])metrics(result[1],result[0].fetchedAt);else $('context').textContent=$('period').selectedOptions[0].textContent+' · '+(account()?.timezone||'Fuso da conta')+' · '+(account()?.currency||'');
      if(result[2])trend(result[2]);
      if(['overview','campaigns'].includes(view))table();
      if(view==='creatives')creatives();
      if(view==='diagnosis')diagnosis();
      message('');
    }catch(error){if(generation===run){message(error.message+' Use Atualizar dados para tentar novamente.',true);$('row-count').textContent='Dados não carregados.';}}
    finally{if(generation===run){$('main').removeAttribute('aria-busy');$('refresh').disabled=false;}}
  }
  async function begin(){
    $('connect').disabled=true;$('reconnect').disabled=true;
    try{location.assign((await api('start',{})).url);}catch(error){message(error.message,true);$('connect').disabled=!ready;$('reconnect').disabled=!ready;}
  }
  async function load(){
    state=await api('status');active=null;accounts=[];cache.clear();run++;
    $('operating').hidden=!state.connected||state.expired;$('connect-panel').hidden=state.connected&&!state.expired;
    $('status').textContent=state.expired?'Conexão expirada':state.connected?'Meta conectada':'Meta não conectada';
    if(!state.connected||state.expired){$('account').innerHTML='<option>Conecte uma conta</option>';$('account').disabled=true;return;}
    accounts=(await api('accounts')).accounts;active=accounts.some(a=>a.id===state.account)?state.account:null;
    $('account').innerHTML='<option value="">Selecione uma conta</option>'+accounts.map(a=>'<option value="'+esc(a.id)+'">'+esc(a.name)+' · '+esc(a.currency)+'</option>').join('');
    $('account').value=active||'';$('account').disabled=false;
    $('expiration').textContent='Autorização válida até '+new Date(state.expires).toLocaleDateString('pt-BR')+'.';
    if(active)$('meta-manager').href=manager(active);
    await render();
  }
  document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{view=b.dataset.view;render();}));
  document.querySelectorAll('[data-level]').forEach(b=>b.addEventListener('click',()=>{view='campaigns';level=b.dataset.level;render();}));
  document.addEventListener('click',e=>{const button=e.target.closest('[data-detail]');if(button)detail(button.dataset.detail);});
  $('close-detail').addEventListener('click',()=>$('detail').close());
  $('summary-toggle').addEventListener('click',()=>{const expanded=$('summary').classList.toggle('expanded');$('summary-toggle').setAttribute('aria-expanded',String(expanded));$('summary-toggle').textContent=expanded?'Ver menos métricas':'Ver todas as métricas';});
  $('refresh').addEventListener('click',()=>{cache.clear();render();});$('period').addEventListener('change',()=>{cache.clear();render();});
  for(const id of ['search','filter-status','sort'])$(id).addEventListener(id==='search'?'input':'change',table);
  $('creative-search').addEventListener('input',creatives);$('target').addEventListener('input',diagnosis);
  $('account').addEventListener('change',async()=>{
    const selected=$('account').value;if(!selected){$('account').value=active||'';return;}
    $('account').disabled=true;run++;
    try{await api('select',{account:selected});active=selected;cache.clear();$('search').value='';$('creative-search').value='';$('meta-manager').href=manager(active);await render();}
    catch(error){$('account').value=active||'';message(error.message,true);}finally{$('account').disabled=false;}
  });
  $('connect').addEventListener('click',begin);$('reconnect').addEventListener('click',begin);
  $('disconnect').addEventListener('click',async()=>{
    if(!confirm('Desconectar a Meta? Seus anúncios continuam funcionando.'))return;
    try{await api('disconnect',{});await load();message('Conexão removida.');}catch(error){message(error.message,true);}
  });
  $('rule-form').addEventListener('submit',e=>{
    e.preventDefault();if($('main').getAttribute('aria-busy')==='true'||!rows.length){$('rule-results').textContent='Aguarde o carregamento das campanhas ou atualize os dados.';return;}
    const metric=$('rule-metric').value,value=Number($('rule-value').value),op=$('rule-op').value;
    const eligible=rows.filter(r=>{const x=metric==='cpl'?cpl(r):r[metric];return x!=null&&(op==='gt'?x>value:x<value);});
    $('rule-results').innerHTML='<h3>'+eligible.length+' campanhas elegíveis</h3><p class="muted">Simulação com '+esc($('period').selectedOptions[0].textContent.toLowerCase())+'. Métricas não informadas são excluídas. Nenhuma ação executada.</p>'+eligible.map(r=>'<p><button class="row-name" data-detail="'+esc(r.id)+'">'+esc(r.name)+'</button><span class="muted">'+esc($('rule-metric').selectedOptions[0].textContent)+': '+num(metric==='cpl'?cpl(r):r[metric])+'</span></p>').join('');
  });
  $('export').addEventListener('click',()=>{
    const safe=v=>'"'+String(v??'').replace(/^[\s=+@-]/,"'$&").replace(/"/g,'""')+'"';
    const lines=[['Conta','Periodo','Nivel','ID','Nome','Status atual','Investimento','Moeda','Leads Meta','Custo por lead','Cliques','CTR','Frequencia'],...shown().map(r=>[account()?.name,period(),level,r.id,r.name,r.status,r.spend,account()?.currency,r.leads,cpl(r),r.clicks,r.ctr,r.frequency])];
    const url=URL.createObjectURL(new Blob(['\uFEFF'+lines.map(row=>row.map(safe).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download='meta-ads-'+period()+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  async function init(){
    const result=new URLSearchParams(location.search).get('result');history.replaceState(null,'',location.pathname);
    try{
      const session=await window.memberDb?.restore();
      if(!session?.access_token){$('login').hidden=false;$('status').textContent='Login necessário';return;}
      ready=(await(await fetch(base+'/config')).json()).ready;$('setup-notice').hidden=ready;$('connect').disabled=!ready;$('reconnect').disabled=!ready;
      await load();
      if(result&&result!=='connected')message('A autorização não foi concluída. Abra Conexão e tente novamente.',true);
    }catch(error){message(error.message,true);$('status').textContent='Falha ao carregar';}
  }
  init();
})();
