(() => {
  const API_BASE='/integracoes/meta/api';
  let active=null;

  const escapeHtml=value=>String(value??'').replace(/[&<>'"]/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
  const valueOf=(form,name)=>String(form.elements?.[name]?.value??'').trim();
  const factLines=value=>Array.isArray(value)?value.filter(item=>typeof item==='string').join('\n'):'';
  const recordData=record=>record?.payload&&typeof record.payload==='object'?{...record.payload,...record}:record;
  const requestId=()=>globalThis.crypto?.randomUUID?.()||`content-${Date.now()}-${Math.random().toString(16).slice(2)}`;

  function friendlyError(error){
    if(error?.name==='AbortError')return '';
    if(error?.status===401)return 'Sua sessão terminou. Entre novamente para continuar.';
    if(error?.status===409)return 'Este item mudou em outra sessão. Reabra e tente novamente.';
    if(error?.code==='asset_too_large')return 'Envie uma imagem PNG ou JPEG de até 5 MB.';
    if(error?.code==='asset_quota_exceeded')return 'A biblioteca desta marca atingiu o limite de 25 MB.';
    if(error?.code==='asset_count_exceeded')return 'A biblioteca desta marca atingiu o limite de arquivos.';
    if(error?.code==='invalid_image')return 'O arquivo não é uma imagem PNG ou JPEG válida.';
    if(error?.code==='invalid_source')return 'Revise a origem, a data e os direitos de uso da imagem.';
    if(error?.status===404)return 'Este item não está mais disponível. Atualize a lista.';
    return 'Não foi possível concluir agora. Tente novamente em instantes.';
  }

  async function request(path,{method='GET',body,signal}={}){
    const token=window.memberDb?.session?.access_token;
    if(!token){const error=new Error('missing session');error.status=401;throw error;}
    const response=await fetch(`${API_BASE}/${path}`,{
      method,signal,
      headers:{Authorization:`Bearer ${token}`,...(body?{'Content-Type':'application/json'}:{})},
      body:body?JSON.stringify(body):undefined
    });
    let data={};
    try{data=await response.json();}catch{}
    if(!response.ok){const error=new Error('content request failed');error.status=response.status;error.code=data?.code;throw error;}
    return data;
  }

  function render({view,user,profile}={}){
    destroy();
    if(!view||!user?.id)throw new Error('ContentWorkspace requer uma sessão autenticada.');
    const instance={view,userId:user.id,profile,controller:new AbortController(),brands:[],briefs:[],selectedBrandId:null,search:'',productionFilters:{format:'all',stage:'all'},loading:true,loadingBriefs:false,editor:null,history:null,library:null,production:null,publishing:null,assist:false,contextOpen:false,status:'',statusTone:'',briefsEpoch:0,assetEpoch:0,objectUrls:new Set(),pending:Promise.resolve()};
    active=instance;
    const owns=()=>active===instance&&!instance.controller.signal.aborted&&(!window.memberDb?.session?.user?.id||window.memberDb.session.user.id===instance.userId);

    function brandById(id=instance.selectedBrandId){return instance.brands.find(item=>item.id===id)||null;}
    function contextPillars(brand,briefs=instance.briefs){
      const configured=Array.isArray(brand?.context?.pillars)?brand.context.pillars:typeof brand?.context?.pillars==='string'?brand.context.pillars.split(/\r?\n/):[];
      return [...new Set([...configured,...briefs.map(item=>item.pillar)].map(item=>String(item||'').trim()).filter(Boolean))];
    }
    function contextSignals(brand){
      const context=brand?.context||{},facts=Array.isArray(context.facts)?context.facts.filter(Boolean):[],pillars=contextPillars(brand);
      return [
        ['Público',context.audience],['Oferta',context.offer],['Objetivo',context.objective],['Voz',context.tone],
        ['Fatos',facts.length?`${facts.length} registrado${facts.length===1?'':'s'}`:''],['Pilares',pillars.length?`${pillars.length} definido${pillars.length===1?'':'s'}`:'']
      ];
    }
    function activeArea(){return instance.publishing?.area|| (instance.production?'production':'briefs');}
    function primaryAction(){
      if(!instance.brands.length)return ['new-brand','Criar marca'];
      if(activeArea()==='briefs')return ['new-brief','Nova pauta'];
      if(activeArea()==='production')return ['new-content-item','Nova peça'];
      return null;
    }
    function contextMarkup(brand){
      if(!brand)return '';
      const signals=contextSignals(brand),complete=signals.filter(([,value])=>value).length,context=brand.context||{},facts=Array.isArray(context.facts)?context.facts:[];
      return `<section class="content-context ${instance.contextOpen?'open':''}" aria-labelledby="content-context-title"><button type="button" data-content-action="toggle-context" aria-expanded="${instance.contextOpen}" aria-controls="content-context-detail"><span><small>Contexto ativo</small><strong id="content-context-title">${escapeHtml(brand.name)}</strong></span><span class="content-context-score"><b>${complete}/${signals.length}</b> sinais · revisão ${Number(brand.revision)||1}<i aria-hidden="true">${instance.contextOpen?'−':'+'}</i></span></button><div id="content-context-detail" ${instance.contextOpen?'':'hidden'}><dl>${signals.map(([label,value])=>`<div class="${value?'ready':'missing'}"><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value||'Não definido')}</dd></div>`).join('')}</dl>${context.cadence?`<p><strong>Cadência:</strong> ${escapeHtml(context.cadence)}</p>`:''}${facts.length?`<p><strong>Base factual:</strong> ${escapeHtml(facts.slice(0,3).join(' · '))}${facts.length>3?` · +${facts.length-3}`:''}</p>`:''}<div><button class="button button-secondary" type="button" data-content-action="edit-brand" data-brand-id="${escapeHtml(brand.id)}">Editar contexto</button><button class="button button-secondary" type="button" data-content-action="brand-history" data-brand-id="${escapeHtml(brand.id)}">Ver histórico</button></div></div></section>`;
    }
    function cadenceMarkup(brand,briefs){
      const pillars=contextPillars(brand,briefs),covered=new Set(briefs.map(item=>String(item.pillar||'').trim()).filter(Boolean)),gaps=pillars.filter(item=>!covered.has(item)),cadence=String(brand?.context?.cadence||'').trim();
      return `<aside class="content-cadence" aria-label="Ritmo do plano editorial"><span><small>Cadência</small><strong>${escapeHtml(cadence||'Ainda não definida')}</strong></span><span><small>Cobertura</small><strong>${covered.size} ${covered.size===1?'pilar ativo':'pilares ativos'}</strong></span><span class="${gaps.length?'attention':'ready'}"><small>Lacunas</small><strong>${gaps.length?`${gaps.length} ${gaps.length===1?'pilar sem pauta':'pilares sem pauta'}`:'Plano coberto'}</strong></span></aside>`;
    }
    function planningOverview(brand,briefs){
      const pillars=contextPillars(brand,briefs),counts=new Map(pillars.map(pillar=>[pillar,0]));
      for(const brief of briefs)counts.set(brief.pillar,(counts.get(brief.pillar)||0)+1);
      const context=contextSignals(brand),complete=context.filter(([,value])=>value).length,missing=context.filter(([,value])=>!value).map(([label])=>label),uncovered=[...counts].filter(([,count])=>count===0).map(([pillar])=>pillar),max=Math.max(1,...counts.values());
      const next=!briefs.length?{label:'Criar a primeira pauta',detail:'Defina um assunto, o público e o resultado que esta peça precisa construir.',action:'new-brief'}:missing.length?{label:'Completar o contexto da marca',detail:`Ainda faltam ${missing.slice(0,3).join(', ').toLocaleLowerCase('pt-BR')}.`,action:'edit-brand'}:uncovered.length?{label:`Cobrir ${uncovered[0]}`,detail:'Este pilar está definido, mas ainda não tem pauta.',action:'new-brief'}:{label:'Levar uma pauta para produção',detail:'O plano tem contexto e pautas. Agora transforme a melhor ideia em uma peça.',action:'production'};
      return `<section class="content-command" aria-labelledby="content-command-title"><div class="content-next"><p class="eyebrow">Próximo movimento</p><h3 id="content-command-title">${escapeHtml(next.label)}</h3><p>${escapeHtml(next.detail)}</p><button class="button button-primary" type="button" data-content-action="${next.action}" ${next.action==='edit-brand'?`data-brand-id="${escapeHtml(brand.id)}"`:''}>${next.action==='production'?'Abrir produção':next.action==='edit-brand'?'Completar contexto':'Criar pauta'}</button></div><dl class="content-health" aria-label="Saúde do plano editorial"><div><dt>Pautas</dt><dd>${briefs.length}</dd><small>salvas nesta marca</small></div><div><dt>Pilares</dt><dd>${pillars.length}</dd><small>${uncovered.length?`${uncovered.length} sem pauta`:'com cobertura'}</small></div><div><dt>Contexto</dt><dd>${complete}/${context.length}</dd><small>${missing.length?'sinais completos':'pronto para orientar'}</small></div></dl></section>${pillars.length?`<section class="content-pillars" aria-labelledby="content-pillars-title"><header><div><p class="eyebrow">Equilíbrio editorial</p><h3 id="content-pillars-title">Pilares</h3></div><small>${uncovered.length?'Há pilares sem pauta.':'Cobertura atual das pautas.'}</small></header><div>${[...counts].map(([pillar,count])=>`<article><span><strong>${escapeHtml(pillar)}</strong><small>${count} ${count===1?'pauta':'pautas'}</small></span><i aria-hidden="true"><b style="width:${count?Math.max(12,Math.round(count/max*100)):0}%"></b></i></article>`).join('')}</div></section>`:''}`;
    }
    function paint(){
      if(!owns())return;
      const term=instance.search.toLocaleLowerCase('pt-BR');
      const workspaceTerm=instance.production?'':term;
      const brands=instance.brands.filter(item=>!workspaceTerm||String(item.name||'').toLocaleLowerCase('pt-BR').includes(workspaceTerm));
      const briefs=instance.briefs.filter(item=>!workspaceTerm||[item.topic,item.objective,item.audience,item.pillar].some(value=>String(value||'').toLocaleLowerCase('pt-BR').includes(workspaceTerm)));
      const selected=brandById();
      const primary=primaryAction();
      instance.view.innerHTML=`<section class="view content-workspace" data-content-workspace aria-labelledby="content-title" ${instance.loading?'aria-busy="true"':''}>
        <header class="content-heading"><div><p class="eyebrow">Ferramentas · operação editorial</p><h1 id="content-title">Conteúdo</h1><p>Planeje, produza, publique e aprenda no mesmo fluxo.</p></div>${primary?`<button class="button button-primary" type="button" data-content-action="${primary[0]}">${primary[1]}</button>`:''}</header>
        <div class="content-toolbar"><nav class="content-area-nav" aria-label="Áreas de Conteúdo"><button type="button" data-content-action="open-briefs" ${!instance.production&&!instance.publishing?'aria-current="page"':''}><span aria-hidden="true">01</span>Pautas</button><button type="button" data-content-action="production" ${instance.production?'aria-current="page"':''} ${selected?'':'disabled'}><span aria-hidden="true">02</span>Produção</button><button type="button" data-content-action="open-calendar" ${instance.publishing?.area==='calendar'?'aria-current="page"':''} ${selected?'':'disabled'}><span aria-hidden="true">03</span>Calendário</button><button type="button" data-content-action="open-results" ${instance.publishing?.area==='results'?'aria-current="page"':''} ${selected?'':'disabled'}><span aria-hidden="true">04</span>Resultados</button></nav>${instance.publishing?'':`<label class="content-search"><span class="icon" style="--icon:url('assets/icons/search.svg')" aria-hidden="true"></span><span class="sr-only">${instance.production?'Buscar peças em Produção':'Buscar marcas e pautas'}</span><input type="search" data-content-search value="${escapeHtml(instance.search)}" placeholder="${instance.production?'Buscar peça, formato ou estágio…':'Buscar pauta ou marca…'}" autocomplete="off"></label>`}</div>
        ${instance.status?`<div class="content-notice ${escapeHtml(instance.statusTone)}" role="${instance.statusTone==='error'?'alert':'status'}"><span>${escapeHtml(instance.status)}</span>${instance.statusTone==='error'?'<button type="button" data-content-action="retry-load">Tentar novamente</button>':''}</div>`:''}
        ${instance.loading?`<div class="content-loading" role="status"><span class="loader" aria-hidden="true"></span><p>Carregando seu espaço editorial…</p></div>`:`<div class="content-layout">
          <aside class="content-brands" aria-labelledby="content-brands-title"><header><div><p class="eyebrow">Espaços</p><h2 id="content-brands-title">Marcas</h2></div><button type="button" data-content-action="new-brand" aria-label="Criar marca">＋</button></header>
            ${brands.length?`<div class="content-brand-list">${brands.map(item=>`<button class="content-brand ${item.id===instance.selectedBrandId?'active':''}" type="button" data-content-action="select-brand" data-brand-id="${escapeHtml(item.id)}" ${item.id===instance.selectedBrandId?'aria-current="true"':''}><span>${escapeHtml(item.name)}</span><small>Revisão ${Number(item.revision)||1}</small></button>`).join('')}</div>`:`<div class="content-quiet"><strong>${instance.search?'Nenhuma marca encontrada':'Crie sua primeira marca'}</strong><p>${instance.search?'Tente outro termo.':'Registre o nome e o contexto que orientam suas pautas.'}</p>${instance.search?'':'<button class="button button-secondary" type="button" data-content-action="new-brand">Criar marca</button>'}</div>`}
          </aside>
          <section class="content-briefs" aria-labelledby="content-briefs-title">${contextMarkup(selected)}<header><div><p class="eyebrow">${instance.publishing?'Operação orgânica':instance.production?'Fluxo de criação':instance.library?'Materiais próprios':instance.history?'Memória editorial':instance.assist?'Assistência contextual':'Plano editorial'}</p><h2 id="content-briefs-title" tabindex="-1">${instance.publishing?.area==='calendar'?'Calendário':instance.publishing?.area==='results'?'Resultados':instance.production?'Produção':instance.library?'Biblioteca':instance.history?'Histórico':instance.assist?'Assistente':'Pautas'}</h2>${selected?`<p>${escapeHtml(selected.name)}</p>`:''}</div>${selected&&!instance.publishing?`<div class="content-header-actions">${instance.production?'<button class="button button-secondary" type="button" data-content-action="open-briefs">Ver pautas</button>':instance.library?'<button class="button button-secondary" type="button" data-content-action="close-library">Ver pautas</button>':instance.history?'<button class="button button-secondary" type="button" data-content-action="close-history">Ver pautas</button>':instance.assist?'<button class="button button-secondary" type="button" data-content-action="close-assist">Fechar assistente</button>':`<button class="button button-secondary" type="button" data-content-action="open-assist">Assistente</button><button class="button button-secondary" type="button" data-content-action="asset-library">Biblioteca</button>`}</div>`:''}</header>
            ${instance.publishing?'<div data-content-publishing-root><div class="content-inline-loading" role="status">Carregando dados reais…</div></div>':instance.production?productionMarkup(instance.production,term,instance.productionFilters):instance.library?libraryMarkup(instance.library):instance.history?historyMarkup(instance.history):instance.assist?'<div class="content-assistant-surface"><div data-content-assist-root><div class="content-inline-loading" role="status">Carregando contexto e fontes…</div></div></div>':instance.editor?editorMarkup(instance.editor):selected?(instance.loadingBriefs?'<div class="content-inline-loading" role="status">Carregando pautas…</div>':`${cadenceMarkup(selected,briefs)}${planningOverview(selected,briefs)}${briefs.length?`<section class="content-plan-list" aria-labelledby="content-plan-list-title"><header><div><p class="eyebrow">Fila editorial</p><h3 id="content-plan-list-title">Pautas salvas</h3></div><small>${briefs.length} ${briefs.length===1?'pauta':'pautas'}</small></header><div class="content-brief-list">${briefs.map(item=>briefMarkup(item)).join('')}</div></section>`:`<div class="content-empty"><span aria-hidden="true">✦</span><h3>${instance.search?'Nenhuma pauta encontrada':'Nenhuma pauta ainda'}</h3><p>${instance.search?'Tente outro termo ou limpe a busca.':'Comece pelo assunto e pelo objetivo. O restante pode evoluir depois.'}</p>${instance.search?'':'<button class="button button-primary" type="button" data-content-action="new-brief">Criar primeira pauta</button>'}</div>`}`):'<div class="content-empty"><span aria-hidden="true">◎</span><h3>Escolha uma marca</h3><p>As pautas permanecem separadas por marca.</p></div>'}
          </section>
        </div>`}
      </section>`;
      if(instance.library){const owned=instance.view.querySelector('input[name="rights"][value="owned"]'),unknown=instance.view.querySelector('input[name="rights"][value="unknown"]');if(owned&&unknown){owned.checked=false;unknown.checked=true;}}
      if(instance.editor?.kind==='brief')instance.view.querySelector('[data-content-form="brief"] .content-editor-actions')?.insertAdjacentHTML?.('beforebegin',`<div class="content-field"><label for="content-brief-approach">Abordagem <span>(opcional)</span></label><textarea id="content-brief-approach" name="approach" rows="4" maxlength="2000" placeholder="Como desenvolver esta pauta">${escapeHtml(instance.editor.record?.approach||'')}</textarea></div>`);
      if(instance.production&&!instance.production.loading)setTimeout(()=>hydrateProductionThumbnails(),0);
    }

    function briefMarkup(item){
      return `<article class="content-brief"><div><p class="content-pillar">${escapeHtml(item.pillar)}</p><h3>${escapeHtml(item.topic)}</h3><p>${escapeHtml(item.objective)}</p>${item.approach?`<p class="content-approach"><strong>Abordagem:</strong> ${escapeHtml(item.approach)}</p>`:''}</div><dl><div><dt>Público</dt><dd>${escapeHtml(item.audience)}</dd></div><div><dt>Revisão</dt><dd>${Number(item.revision)||1}</dd></div></dl><button class="button button-secondary" type="button" data-content-action="edit-brief" data-brief-id="${escapeHtml(item.id)}">Editar pauta</button></article>`;
    }

    function historyMarkup(history){
      if(history.loading)return '<div class="content-inline-loading" role="status">Carregando histórico…</div>';
      if(history.selected){
        const item=history.selected,context=item.context||{},known=[['Público',context.audience],['Oferta',context.offer],['Objetivo editorial',context.objective],['Tom',context.tone]].filter(([,value])=>value),facts=Array.isArray(context.facts)?context.facts:[];
        return `<article class="content-history-detail"><header><div><span>Somente leitura</span><h3>Revisão ${Number(item.revision)||1}</h3><p>${escapeHtml(item.name)}</p></div><button class="button button-secondary" type="button" data-content-action="back-history">Voltar ao histórico</button></header>${known.length?`<dl>${known.map(([label,value])=>`<div><dt>${label}</dt><dd>${escapeHtml(value)}</dd></div>`).join('')}</dl>`:''}${facts.length?`<section aria-labelledby="content-history-facts"><h4 id="content-history-facts">Fatos registrados</h4><ul>${facts.map(fact=>`<li>${escapeHtml(typeof fact==='string'?fact:JSON.stringify(fact))}</li>`).join('')}</ul></section>`:''}<p class="content-history-note">Esta versão é imutável. Alterações atuais não reescrevem o histórico.</p></article>`;
      }
      if(!history.records.length)return '<div class="content-empty"><span aria-hidden="true">◷</span><h3>Nenhuma versão anterior</h3><p>O histórico começa quando a marca é atualizada.</p></div>';
      return `<div class="content-history-list">${history.records.map(item=>`<article><div><span>Revisão ${Number(item.revision)||1}</span><h3>${escapeHtml(item.name)}</h3><time>${formatDate(item.createdAt)}</time></div><button class="button button-secondary" type="button" data-content-action="view-brand-revision" data-history-id="${escapeHtml(item.id)}">Ver revisão</button></article>`).join('')}</div>`;
    }

    function formatDate(value){const date=new Date(Number(value)||value);return Number.isNaN(date.getTime())?'Data não informada':new Intl.DateTimeFormat('pt-BR',{dateStyle:'medium',timeStyle:'short'}).format(date);}
    function inputDate(){const date=new Date(),pad=value=>String(value).padStart(2,'0');return `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}`;}
    function fileSize(bytes){return bytes<=0?'0 B':bytes>=1024*1024?`${(bytes/1024/1024).toFixed(1)} MB`:bytes>=1024?`${Math.round(bytes/1024)} KB`:`${bytes} B`;}
    function rightsLabel(value){return ({owned:'Material próprio',licensed:'Uso licenciado',unknown:'Direitos a confirmar'})[value]||'Direitos a confirmar';}
    function productionMarkup(production,term,filters){
      if(production.loading)return '<div class="content-inline-loading" role="status">Carregando produção…</div>';
      if(!production.items.length)return '<div class="content-empty"><span aria-hidden="true">◇</span><h3>Nenhuma peça em produção</h3><p>Crie uma imagem ou um carrossel manual a partir da sua biblioteca.</p><button class="button button-primary" type="button" data-content-action="new-content-item">Criar primeira peça</button></div>';
      const stageLabels={draft:'Ideia',producing:'Em produção',ready:'Em revisão',approved:'Aprovada',planned:'Planejada',published:'Publicada'},stageOrder=['draft','producing','ready','approved','planned','published'],formats=[...new Set(production.items.map(item=>item.format).filter(Boolean))],scheduleStage=item=>{const schedules=(production.schedules||[]).filter(schedule=>schedule.contentId===item.id&&schedule.state!=='cancelled'),published=schedules.some(schedule=>schedule.state==='published'),planned=schedules.some(schedule=>['planned','queued','preparing','processing','ready_to_publish','sending','verifying','uncertain','paused','failed','blocked'].includes(schedule.state));return published?'published':planned?'planned':item.stage;},presented=production.items.map(item=>({...item,displayedStage:scheduleStage(item)})),stages=[...new Set(presented.map(item=>item.displayedStage).filter(Boolean))];
      const stageSearch={draft:'rascunho ideia',producing:'fazendo em produção',ready:'pronta pronto revisão revisar',approved:'aprovada aprovado',planned:'planejada planejado agenda calendário',published:'publicada publicado'};
      const matches=presented.filter(item=>{const parts=item.orderedParts||item.parts||item.currentRevision?.orderedParts||[],stage=item.displayedStage,text=[item.caption,item.text,item.title,item.format,item.format==='carousel'?'carrossel':'imagem',stage,stageLabels[stage],stageSearch[stage],item.channel,item.workflow?.assignee,item.workflow?.blocker,...parts.map(part=>part.text)].join(' ').toLocaleLowerCase('pt-BR');return (!term||text.includes(term))&&(filters.format==='all'||item.format===filters.format)&&(filters.stage==='all'||stage===filters.stage);});
      const group=(name,label,values,current,labels={})=>`<fieldset><legend>${label}</legend><button type="button" data-content-filter="${name}" data-value="all" aria-pressed="${current==='all'}">Todos</button>${values.map(value=>`<button type="button" data-content-filter="${name}" data-value="${escapeHtml(value)}" aria-pressed="${current===value}">${escapeHtml(labels[value]||value)}</button>`).join('')}</fieldset>`;
      const pipeline=`<ol class="content-pipeline" aria-label="Fluxo de produção">${stageOrder.map((stage,index)=>{const count=presented.filter(item=>item.displayedStage===stage).length;return `<li class="${count?'active':''}"><span>${String(index+1).padStart(2,'0')}</span><strong>${stageLabels[stage]}</strong><b>${count}</b></li>`;}).join('')}</ol>`;
      return `${pipeline}<div class="content-production-bar"><div class="content-production-tools">${group('format','Formato',formats,filters.format,{image:'Imagem',carousel:'Carrossel'})}${group('stage','Estágio',stages,filters.stage,stageLabels)}</div><small>${matches.length} de ${production.items.length} ${production.items.length===1?'peça':'peças'}</small></div>${matches.length?`<div class="content-production-list">${matches.map(item=>{const workflow=item.workflow||{},due=workflow.dueAt?formatDate(workflow.dueAt):'Sem prazo',channel=({instagram:'Instagram',facebook:'Facebook',linkedin:'LinkedIn',tiktok:'TikTok',youtube:'YouTube',email:'E-mail'})[item.channel]||'Canal não definido',stage=item.displayedStage;return `<article class="${workflow.blocker?'blocked':''}"><div class="content-production-thumb" data-production-thumb="${escapeHtml(item.id)}">${item.previewUrl?`<img src="${escapeHtml(item.previewUrl)}" alt="Prévia privada de ${escapeHtml((item.caption||'peça em produção').slice(0,120))}">`:'<span aria-hidden="true">▧</span>'}</div><div class="content-production-summary"><span class="content-stage content-stage-${escapeHtml(stage||'draft')}">${escapeHtml(stageLabels[stage]||stage||'Estágio não informado')}</span><p>${item.format==='carousel'?'Carrossel':'Imagem'} · revisão ${Number(item.revision)||1} · ${escapeHtml(channel)}</p><h3>${escapeHtml(item.caption||item.text||'Peça sem legenda')}</h3><div class="content-workflow-meta"><span>${escapeHtml(workflow.assignee||'Sem responsável')}</span><span>${escapeHtml(due)}</span>${item.variantOf?'<span>Variante vinculada</span>':''}</div>${workflow.blocker?`<p class="content-blocker"><strong>Impedimento:</strong> ${escapeHtml(workflow.blocker)}</p>`:''}</div><div class="content-production-actions"><button class="button button-secondary" type="button" data-content-action="edit-content-item" data-content-id="${escapeHtml(item.id)}">Editar</button><button class="button button-primary" type="button" data-content-action="review-content-item" data-content-id="${escapeHtml(item.id)}">Revisar</button></div></article>`;}).join('')}</div>`:`<div class="content-empty compact"><span aria-hidden="true">⌕</span><h3>Nenhuma peça encontrada</h3><p>Limpe a busca ou escolha outros filtros.</p></div>`}`;
    }

    function libraryMarkup(library){
      const assets=library.assets||[];
      return `<div class="content-library"><form class="content-upload" data-content-form="asset"><header><div><p class="eyebrow">Upload manual</p><h3>Adicionar imagem privada</h3><p>PNG ou JPEG de até 5 MB. O arquivo original fica restrito à sua marca.</p></div></header><div class="content-field"><label for="content-asset-file">Imagem</label><input id="content-asset-file" name="file" type="file" accept="image/png,image/jpeg" required></div><div class="content-field-grid"><div class="content-field"><label for="content-asset-origin">Origem</label><input id="content-asset-origin" name="origin" maxlength="512" placeholder="Ex.: arquivo próprio" required></div><div class="content-field"><label for="content-asset-author">Autor</label><input id="content-asset-author" name="author" maxlength="512" placeholder="Nome da pessoa ou equipe" required></div></div><div class="content-field"><label for="content-asset-date">Data do material</label><input id="content-asset-date" name="date" type="date" value="${inputDate()}" required></div><fieldset class="content-rights"><legend>Direito de uso</legend><label><input type="radio" name="rights" value="owned" checked><span>Próprio</span></label><label><input type="radio" name="rights" value="licensed"><span>Licenciado</span></label><label><input type="radio" name="rights" value="unknown"><span>A confirmar</span></label></fieldset><div class="content-field"><label for="content-asset-evidence">Evidência do direito</label><textarea id="content-asset-evidence" name="evidence" rows="2" maxlength="4000" placeholder="Ex.: fotografia produzida pela equipe em 06/09"></textarea><small>Obrigatória para marcar o material como publicável.</small></div><div class="content-editor-actions"><button class="button button-primary" type="submit">Salvar na biblioteca</button></div></form><section class="content-assets" aria-labelledby="content-assets-title"><header><div><p class="eyebrow">Arquivos salvos</p><h3 id="content-assets-title">${assets.length} ${assets.length===1?'imagem':'imagens'}</h3></div><small>${fileSize(assets.reduce((total,item)=>total+(Number(item.size)||0),0))} usados</small></header>${library.loading?'<div class="content-inline-loading" role="status">Carregando biblioteca…</div>':assets.length?`<div class="content-asset-grid">${assets.map(item=>`<article class="content-asset">${item.previewUrl?`<img src="${escapeHtml(item.previewUrl)}" alt="Prévia privada de ${escapeHtml(item.filename)}">`:'<div class="content-asset-placeholder" aria-hidden="true">Imagem</div>'}<div><span class="${item.publicable?'publicable':'restricted'}">${item.publicable?'Uso registrado':rightsLabel(item.source?.rights)}</span><h4>${escapeHtml(item.filename)}</h4><p>${escapeHtml(item.source?.origin||'Origem não informada')} · ${escapeHtml(item.source?.author||'Autor não informado')}</p><small>${fileSize(Number(item.size)||0)} · ${Number(item.width)||0} × ${Number(item.height)||0}px</small></div></article>`).join('')}</div>`:'<div class="content-empty"><span aria-hidden="true">▧</span><h3>Nenhuma imagem ainda</h3><p>Adicione somente materiais cuja origem você conhece.</p></div>'}</section></div>`;
    }

    function editorMarkup(editor){
      if(editor.kind==='brand'){
        const item=editor.record||{},context=item.context||{};
        const facts=factLines(context.facts);
        const pillars=Array.isArray(context.pillars)?context.pillars.join('\n'):context.pillars||'';
        return `<form class="content-editor" data-content-form="brand"><header><div><p class="eyebrow">${item.id?'Atualizar':'Nova'} marca</p><h3>${item.id?'Edite o contexto ativo':'Crie seu espaço editorial'}</h3><p>Este contexto orienta pautas e sugestões futuras sem alterar peças antigas.</p></div><button type="button" data-content-action="cancel-editor" aria-label="Fechar formulário">×</button></header><input type="hidden" name="id" value="${escapeHtml(item.id||'')}"><input type="hidden" name="revision" value="${Number(item.revision)||0}"><div class="content-field"><label for="content-brand-name">Nome da marca</label><input id="content-brand-name" name="name" value="${escapeHtml(item.name||'')}" maxlength="120" autocomplete="organization" required autofocus></div><div class="content-field-grid"><div class="content-field"><label for="content-brand-audience">Público</label><input id="content-brand-audience" name="audience" value="${escapeHtml(context.audience||'')}" maxlength="240" placeholder="Quem você quer alcançar"></div><div class="content-field"><label for="content-brand-offer">Oferta</label><input id="content-brand-offer" name="offer" value="${escapeHtml(context.offer||'')}" maxlength="240" placeholder="O que a marca oferece"></div></div><div class="content-field-grid"><div class="content-field"><label for="content-brand-objective">Objetivo editorial</label><textarea id="content-brand-objective" name="objective" rows="2" maxlength="600" placeholder="O que o conteúdo precisa construir">${escapeHtml(context.objective||'')}</textarea></div><div class="content-field"><label for="content-brand-tone">Voz da marca</label><textarea id="content-brand-tone" name="tone" rows="2" maxlength="600" placeholder="Ex.: direto, humano e sem jargão">${escapeHtml(context.tone||'')}</textarea></div></div><div class="content-field-grid"><div class="content-field"><label for="content-brand-pillars">Pilares editoriais</label><textarea id="content-brand-pillars" name="pillars" rows="3" maxlength="1200" placeholder="Um pilar por linha">${escapeHtml(pillars)}</textarea><small>Use de três a cinco temas recorrentes.</small></div><div class="content-field"><label for="content-brand-cadence">Cadência desejada</label><input id="content-brand-cadence" name="cadence" value="${escapeHtml(context.cadence||'')}" maxlength="240" placeholder="Ex.: 3 posts por semana"></div></div><div class="content-field"><label for="content-brand-facts">Fatos comprovados</label><textarea id="content-brand-facts" name="facts" rows="3" maxlength="4000" placeholder="Um fato por linha">${escapeHtml(facts)}</textarea><small>Registre apenas fatos que você pode sustentar. Um por linha.</small></div><div class="content-editor-actions"><button class="button button-secondary" type="button" data-content-action="cancel-editor">Cancelar</button><button class="button button-primary" type="submit">Salvar contexto</button></div></form>`;
      }
      const item=editor.record||{};
      return `<form class="content-editor" data-content-form="brief"><header><div><p class="eyebrow">${item.id?'Atualizar':'Nova'} pauta</p><h3>${item.id?'Edite o direcionamento':'Defina o ponto de partida'}</h3></div><button type="button" data-content-action="cancel-editor" aria-label="Fechar formulário">×</button></header><input type="hidden" name="id" value="${escapeHtml(item.id||'')}"><input type="hidden" name="revision" value="${Number(item.revision)||0}"><div class="content-field"><label for="content-brief-topic">Assunto</label><input id="content-brief-topic" name="topic" value="${escapeHtml(item.topic||'')}" maxlength="1000" placeholder="Ex.: como começar com agentes de IA" required autofocus></div><div class="content-field-grid"><div class="content-field"><label for="content-brief-objective">Objetivo</label><input id="content-brief-objective" name="objective" value="${escapeHtml(item.objective||'')}" maxlength="1000" placeholder="Ex.: ensinar" required></div><div class="content-field"><label for="content-brief-audience">Público</label><input id="content-brief-audience" name="audience" value="${escapeHtml(item.audience||'')}" maxlength="1000" placeholder="Ex.: gestores" required></div></div><div class="content-field"><label for="content-brief-pillar">Pilar editorial</label><input id="content-brief-pillar" name="pillar" value="${escapeHtml(item.pillar||'')}" maxlength="120" placeholder="Ex.: educação" required></div><div class="content-editor-actions"><button class="button button-secondary" type="button" data-content-action="cancel-editor">Cancelar</button><button class="button button-primary" type="submit">Salvar pauta</button></div></form>`;
    }

    async function loadBriefs(brandId){
      const epoch=++instance.briefsEpoch;
      instance.loadingBriefs=true;instance.briefs=[];paint();
      try{
        const data=await request(`content-workspace?kind=briefs&brandId=${encodeURIComponent(brandId)}`,{signal:instance.controller.signal});
        if(!owns()||epoch!==instance.briefsEpoch||instance.selectedBrandId!==brandId)return;
        instance.briefs=(data.briefs||[]).map(recordData);
      }catch(error){if(owns()&&epoch===instance.briefsEpoch){instance.status=friendlyError(error);instance.statusTone='error';}}
      finally{if(owns()&&epoch===instance.briefsEpoch){instance.loadingBriefs=false;paint();}}
    }

    async function load(){
      try{
        const data=await request('content-workspace?kind=brands',{signal:instance.controller.signal});
        if(!owns())return;
        instance.brands=(data.brands||[]).map(recordData);instance.selectedBrandId=instance.brands[0]?.id||null;instance.loading=false;paint();
        if(instance.selectedBrandId)await loadBriefs(instance.selectedBrandId);
      }catch(error){if(owns()){instance.loading=false;instance.status=friendlyError(error);instance.statusTone='error';paint();}}
    }

    async function openEditor(kind,id,seed=null){
      window.ContentAssistUI?.destroy?.();window.ContentPublishingUI?.destroy?.();instance.assist=false;instance.publishing=null;instance.production=null;clearAssetUrls();instance.library=null;instance.status='';instance.statusTone='';instance.history=null;
      if(!id){instance.editor={kind,record:seed};paint();focusEditor();return;}
      instance.status='Abrindo versão atual…';instance.statusTone='';paint();
      try{
        const query=kind==='brand'?`kind=brand&id=${encodeURIComponent(id)}`:`kind=brief&id=${encodeURIComponent(id)}&brandId=${encodeURIComponent(instance.selectedBrandId)}`;
        const data=await request(`content-record?${query}`,{signal:instance.controller.signal});
        if(!owns())return;
        instance.editor={kind,record:recordData(data.record)};instance.status='';paint();focusEditor();
      }catch(error){if(owns()){instance.status=friendlyError(error);instance.statusTone='error';paint();}}
    }

    function focusEditor(){setTimeout(()=>{if(owns())instance.view.querySelector('[data-content-form] input:not([type="hidden"])')?.focus?.();},0);}
    function restoreFocus(kind,id){setTimeout(()=>{if(!owns())return;const attribute=kind==='brand'?'brandId':'briefId',selector=kind==='brand'?'[data-brand-id]':'[data-brief-id]',target=[...(instance.view.querySelectorAll?.(selector)||[])].find(node=>node.dataset?.[attribute]===id);(target||instance.view.querySelector('#content-briefs-title'))?.focus?.();},0);}
    function clearAssetUrls(){instance.productionObserver?.disconnect?.();instance.productionObserver=null;for(const url of instance.objectUrls)URL.revokeObjectURL?.(url);instance.objectUrls.clear();}
    function metadataHeader(value){const bytes=new TextEncoder().encode(JSON.stringify(value));let binary='';for(const byte of bytes)binary+=String.fromCharCode(byte);return btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}

    async function loadAssetPreview(asset,brandId,epoch){
      try{
        const token=window.memberDb?.session?.access_token,response=await fetch(`${API_BASE}/content-asset-file?brandId=${encodeURIComponent(brandId)}&id=${encodeURIComponent(asset.id)}`,{headers:{Authorization:`Bearer ${token}`},signal:instance.controller.signal});
        if(!response.ok)throw new Error('preview failed');const blob=await response.blob();if(!owns()||instance.assetEpoch!==epoch||instance.selectedBrandId!==brandId)return asset;
        const previewUrl=URL.createObjectURL(blob);instance.objectUrls.add(previewUrl);return {...asset,previewUrl};
      }catch{return asset;}
    }

    async function loadProductionThumbnail(item,node,brandId){
      if(item.previewUrl||item.thumbnailLoading||!node)return;item.thumbnailLoading=true;
      try{
        const detail=await request(`content-record?kind=item&brandId=${encodeURIComponent(brandId)}&id=${encodeURIComponent(item.id)}`,{signal:instance.controller.signal}),revision=detail.record?.currentRevision,assetId=revision?.orderedParts?.[0]?.assetId;
        if(!assetId||!owns()||instance.selectedBrandId!==brandId||!instance.production)return;
        const token=window.memberDb?.session?.access_token,response=await fetch(`${API_BASE}/content-asset-file?brandId=${encodeURIComponent(brandId)}&id=${encodeURIComponent(assetId)}`,{headers:{Authorization:`Bearer ${token}`},signal:instance.controller.signal});
        if(!response.ok)throw new Error('preview failed');const blob=await response.blob();if(!owns()||window.memberDb?.session?.access_token!==token||instance.selectedBrandId!==brandId||!instance.production)return;
        const previewUrl=URL.createObjectURL(blob);instance.objectUrls.add(previewUrl);item.previewUrl=previewUrl;if(node.isConnected!==false)node.innerHTML=`<img src="${escapeHtml(previewUrl)}" alt="Prévia privada de ${escapeHtml((item.caption||'peça em produção').slice(0,120))}">`;
      }catch{if(node.isConnected!==false)node.innerHTML='<span aria-hidden="true">▧</span><small>Prévia indisponível</small>';}finally{item.thumbnailLoading=false;}
    }

    function hydrateProductionThumbnails(){
      if(!owns()||!instance.production||instance.production.loading)return;instance.productionObserver?.disconnect?.();
      const nodes=[...(instance.view.querySelectorAll?.('[data-production-thumb]')||[])],brandId=instance.selectedBrandId,load=node=>{const item=instance.production?.items.find(value=>value.id===node.dataset.productionThumb);if(item&&!item.previewUrl)loadProductionThumbnail(item,node,brandId);};
      if(typeof window.IntersectionObserver!=='function'){nodes.forEach(load);return;}
      instance.productionObserver=new window.IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){instance.productionObserver?.unobserve?.(entry.target);load(entry.target);}},{rootMargin:'160px'});nodes.forEach(node=>instance.productionObserver.observe(node));
    }

    async function loadAssets(){
      const brandId=instance.selectedBrandId;if(!brandId)return;const epoch=++instance.assetEpoch;
      clearAssetUrls();instance.editor=null;instance.history=null;instance.library={loading:true,assets:[]};instance.status='';paint();
      try{const data=await request(`content-assets?brandId=${encodeURIComponent(brandId)}`,{signal:instance.controller.signal});if(!owns()||instance.assetEpoch!==epoch||instance.selectedBrandId!==brandId)return;const assets=await Promise.all((data.assets||[]).map(asset=>loadAssetPreview(recordData(asset),brandId,epoch)));if(!owns()||instance.assetEpoch!==epoch)return;instance.library={loading:false,assets};paint();}
      catch(error){if(owns()&&instance.assetEpoch===epoch){instance.library={loading:false,assets:[]};instance.status=friendlyError(error);instance.statusTone='error';paint();}}
    }

    async function loadItems(){
      const brandId=instance.selectedBrandId;if(!brandId)return;
      clearAssetUrls();instance.editor=null;instance.history=null;instance.library=null;instance.production={loading:true,items:[]};instance.status='';paint();
      try{const [data,agenda]=await Promise.all([request(`content-workspace?kind=items&brandId=${encodeURIComponent(brandId)}`,{signal:instance.controller.signal}),request(`content-schedules?brandId=${encodeURIComponent(brandId)}&limit=100`,{signal:instance.controller.signal})]);if(!owns()||instance.selectedBrandId!==brandId)return;instance.production={loading:false,items:(data.items||[]).map(recordData),schedules:agenda.schedules||[]};paint();}
      catch(error){if(owns()){instance.production={loading:false,items:[]};instance.status=friendlyError(error);instance.statusTone='error';paint();}}
    }

    async function openPublishingArea(area,contentId=null){
      if(!instance.selectedBrandId)return;
      window.ContentEditor?.destroy?.();window.ContentPublishingUI?.destroy?.();clearAssetUrls();instance.editor=null;instance.history=null;instance.library=null;instance.production=null;instance.publishing={area};instance.status='';paint();
      const host=instance.view.querySelector('[data-content-publishing-root]');
      if(!window.ContentPublishingUI||!host){instance.status='Esta área não carregou. Atualize a página e tente novamente.';instance.statusTone='error';paint();return;}
      const mounted=window.ContentPublishingUI.render({host,area,brandId:instance.selectedBrandId,brandName:brandById()?.name||'',contentId,onDecision:({decision,snapshot,feedback})=>{if(!owns())return;const brand=brandById(),title=String(snapshot?.caption||snapshot?.contentTitle||'conteúdo observado').trim(),pillars=contextPillars(brand),prefix=decision==='repeat'?'Repetir':'Adaptar',objective=decision==='repeat'?'Reproduzir o padrão observado em uma nova publicação.':'Levar o aprendizado para outro canal ou formato.';window.ContentPublishingUI.destroy();instance.publishing=null;openEditor('brief',null,{topic:`${prefix}: ${title}`.slice(0,1000),objective,audience:brand?.context?.audience||'Público da marca',pillar:snapshot?.pillar||pillars[0]||'Aprendizado',approach:`Decisão editorial ${prefix.toLocaleLowerCase('pt-BR')} registrada a partir do snapshot ${snapshot?.id||'identificado'}${feedback?.note?`. Motivo: ${feedback.note}`:''}. Revise esta pauta antes de salvar.`,sourceIds:[]});}});
      await mounted?.ready;
    }

    async function openAssist(){
      if(!instance.selectedBrandId)return;
      window.ContentEditor?.destroy?.();window.ContentAssistUI?.destroy?.();instance.editor=null;instance.history=null;instance.library=null;instance.production=null;instance.assist=true;instance.status='';paint();
      const host=instance.view.querySelector('[data-content-assist-root]');
      if(!window.ContentAssistUI||!host){instance.status='A área de fontes não carregou. Atualize a página e tente novamente.';instance.statusTone='error';paint();return;}
      const mounted=window.ContentAssistUI.render({host,mode:'planning',brandId:instance.selectedBrandId,brand:brandById(),onUseIdea:idea=>{if(!owns())return;window.ContentAssistUI.destroy();instance.assist=false;openEditor('brief',null,{topic:idea.topic,objective:idea.objective,audience:idea.audience,pillar:idea.pillar,approach:idea.approach||'',sourceIds:idea.sourceIds||[]});},onUseAsset:asset=>{if(!owns())return;window.ContentAssistUI.destroy();instance.assist=false;instance.production={loading:false,items:[]};paint();openContentEditor(null,asset.id);}});
      await mounted?.ready;
    }

    async function openContentEditor(contentId,initialAssetId=null){
      const host=instance.view.querySelector('.content-briefs');
      if(!window.ContentEditor||!host){instance.status='O editor visual não carregou. Atualize a página e tente novamente.';instance.statusTone='error';paint();return;}
      await window.ContentEditor.open({host,brandId:instance.selectedBrandId,brandName:brandById()?.name||'',brand:brandById(),contentId:contentId||null,initialAssetId,briefs:instance.briefs,onClose:()=>{if(owns())paint();},onSaved:async()=>{window.ContentEditor?.destroy?.();if(owns())await loadItems();}});
    }

    async function uploadAsset(form){
      const file=form.elements?.file?.files?.[0],brandId=instance.selectedBrandId,rights=valueOf(form,'rights'),evidence=valueOf(form,'evidence');
      const message=(text,error=true)=>{let node=form.querySelector?.('[data-content-upload-status]');if(!node&&form.append){node=document.createElement('p');node.className='content-upload-status';node.dataset.contentUploadStatus='';node.setAttribute('aria-live','polite');const actions=form.querySelector?.('.content-editor-actions');actions?.before?actions.before(node):form.append(node);}if(node){node.textContent=text;node.hidden=!text;node.setAttribute?.('role',error?'alert':'status');}return text;};
      if(!file||!['image/png','image/jpeg'].includes(file.type)||file.size>5*1024*1024){message('Envie uma imagem PNG ou JPEG de até 5 MB.');return;}
      if(!valueOf(form,'origin')||!valueOf(form,'author')||!/^\d{4}-\d{2}-\d{2}$/.test(valueOf(form,'date'))||!['owned','licensed','unknown'].includes(rights)){message('Preencha a origem, o autor, a data e o direito de uso.');return;}
      if(rights!=='unknown'&&!evidence){message('Informe a evidência para registrar este material como publicável.');return;}
      const metadata={brandId,requestId:requestId(),filename:file.name,source:{origin:valueOf(form,'origin'),author:valueOf(form,'author'),date:valueOf(form,'date'),evidence,rights}};
      const submit=form.querySelector?.('[type="submit"]'),label=submit?.textContent;if(submit){submit.disabled=true;submit.textContent='Salvando…';}message('Salvando imagem privada…',false);
      try{
        const token=window.memberDb?.session?.access_token,response=await fetch(`${API_BASE}/content-assets`,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/octet-stream','X-Content-Metadata':metadataHeader(metadata)},body:file,signal:instance.controller.signal});let data={};try{data=await response.json();}catch{}if(!response.ok){const error=new Error('asset upload failed');error.status=response.status;error.code=data?.code;throw error;}
        if(!owns()||instance.selectedBrandId!==brandId)return;const epoch=instance.assetEpoch,asset=await loadAssetPreview(recordData(data.asset),brandId,epoch);if(!owns()||instance.assetEpoch!==epoch)return;instance.library={loading:false,assets:[asset,...(instance.library?.assets||[])]};instance.status='Imagem salva na biblioteca.';instance.statusTone='success';paint();restoreFocus('brand',brandId);
      }catch(error){if(owns())message(friendlyError(error));}
      finally{if(submit?.isConnected){submit.disabled=false;submit.textContent=label;}}
    }

    async function loadHistory(){
      const brandId=instance.selectedBrandId;if(!brandId)return;
      clearAssetUrls();instance.library=null;instance.editor=null;instance.history={loading:true,records:[],selected:null};instance.status='';paint();
      try{const data=await request(`content-workspace?kind=brand-revisions&brandId=${encodeURIComponent(brandId)}`,{signal:instance.controller.signal});if(!owns()||instance.selectedBrandId!==brandId)return;instance.history={loading:false,records:(data.brandRevisions||[]).map(recordData),selected:null};paint();}
      catch(error){if(owns()){instance.history={loading:false,records:[],selected:null};instance.status=friendlyError(error);instance.statusTone='error';paint();}}
    }

    async function readHistory(id){
      const brandId=instance.selectedBrandId;if(!brandId)return;
      instance.history={...(instance.history||{records:[]}),loading:true};paint();
      try{const data=await request(`content-record?kind=brand-revision&brandId=${encodeURIComponent(brandId)}&id=${encodeURIComponent(id)}`,{signal:instance.controller.signal});if(!owns()||instance.selectedBrandId!==brandId)return;instance.history={...instance.history,loading:false,selected:recordData(data.record)};paint();}
      catch(error){if(owns()){instance.history={...instance.history,loading:false};instance.status=friendlyError(error);instance.statusTone='error';paint();}}
    }

    async function save(form){
      const kind=form.dataset.contentForm,id=valueOf(form,'id'),revision=Number(valueOf(form,'revision')||0),brand=brandById();
      const existing=instance.editor?.record||{};
      const context={...(existing.context||{})};
      for(const key of ['audience','offer','objective','tone','cadence']){const field=valueOf(form,key);if(field)context[key]=field;else delete context[key];}
      const pillarsText=valueOf(form,'pillars'),pillars=pillarsText.split(/\r?\n/).map(item=>item.trim()).filter(Boolean);if(pillarsText||Object.hasOwn(existing.context||{},'pillars')){if(pillars.length)context.pillars=[...new Set(pillars)];else delete context.pillars;}
      const factsText=valueOf(form,'facts'),facts=factsText.split(/\r?\n/).map(item=>item.trim()).filter(Boolean);if(factsText===factLines(existing.context?.facts)&&Object.hasOwn(existing.context||{},'facts'))context.facts=existing.context.facts;else if(facts.length)context.facts=facts;else delete context.facts;
      const payload=kind==='brand'?{name:valueOf(form,'name'),context}:{topic:valueOf(form,'topic'),objective:valueOf(form,'objective'),audience:valueOf(form,'audience'),pillar:valueOf(form,'pillar'),...(valueOf(form,'approach')?{approach:valueOf(form,'approach')}:{approach:''}),sourceIds:Array.isArray(existing.sourceIds)?existing.sourceIds:[]};
      if(!payload.name&&kind==='brand'||kind==='brief'&&(!payload.topic||!payload.objective||!payload.audience||!payload.pillar)){instance.status='Preencha os campos obrigatórios para salvar.';instance.statusTone='error';paint();focusEditor();return;}
      const body={kind,...(kind==='brief'?{brandId:brand?.id}:{}),...(id?{id}:{}),expectedRevision:revision,requestId:requestId(),payload};
      instance.editor={kind,record:{...existing,...payload,...(id?{id,revision}:{} )}};instance.status='Salvando…';instance.statusTone='';paint();
      try{
        const data=await request('content-save',{method:'POST',body,signal:instance.controller.signal});
        if(!owns())return;
        const record=recordData(data.record);
        if(kind==='brand'){
          instance.brands=id?instance.brands.map(item=>item.id===record.id?record:item):[record,...instance.brands];
          instance.selectedBrandId=record.id;instance.editor=null;instance.status='Marca salva.';instance.statusTone='success';
          await loadBriefs(record.id);
          if(owns()){paint();restoreFocus('brand',record.id);}
        }else{
          instance.briefs=id?instance.briefs.map(item=>item.id===record.id?record:item):[record,...instance.briefs];
          instance.editor=null;instance.status='Pauta salva.';instance.statusTone='success';paint();restoreFocus('brief',record.id);
        }
      }catch(error){if(owns()){instance.status=friendlyError(error);instance.statusTone='error';paint();focusEditor();}}
    }

    function onClick(event){
      const filter=event.target.closest?.('[data-content-filter]');if(filter&&instance.production){instance.productionFilters={...instance.productionFilters,[filter.dataset.contentFilter]:filter.dataset.value};paint();return;}
      const target=event.target.closest?.('[data-content-action]');if(!target)return;
      const action=target.dataset.contentAction;
      if(action==='new-brand')openEditor('brand');
      if(action==='new-brief'&&instance.selectedBrandId)openEditor('brief');
      if(action==='edit-brand')instance.pending=openEditor('brand',target.dataset.brandId);
      if(action==='edit-brief')instance.pending=openEditor('brief',target.dataset.briefId);
      if(action==='cancel-editor'){instance.editor=null;instance.status='';paint();}
      if(action==='toggle-context'){instance.contextOpen=!instance.contextOpen;paint();}
      if(action==='asset-library')instance.pending=loadAssets();
      if(action==='close-library'){clearAssetUrls();instance.library=null;instance.status='';paint();restoreFocus('brand',instance.selectedBrandId);}
      if(action==='production')instance.pending=loadItems();
      if(action==='open-briefs'){window.ContentPublishingUI?.destroy?.();window.ContentAssistUI?.destroy?.();instance.publishing=null;instance.production=null;instance.assist=false;instance.status='';paint();}
      if(action==='open-assist')instance.pending=openAssist();
      if(action==='close-assist'){window.ContentAssistUI?.destroy?.();instance.assist=false;instance.status='';paint();}
      if(action==='open-calendar')instance.pending=openPublishingArea('calendar');
      if(action==='open-results')instance.pending=openPublishingArea('results');
      if(action==='close-production'){instance.production=null;instance.status='';paint();restoreFocus('brand',instance.selectedBrandId);}
      if(action==='new-content-item')instance.pending=openContentEditor();
      if(action==='edit-content-item')instance.pending=openContentEditor(target.dataset.contentId);
      if(action==='review-content-item')instance.pending=openPublishingArea('calendar',target.dataset.contentId);
      if(action==='brand-history')instance.pending=loadHistory();
      if(action==='view-brand-revision')instance.pending=readHistory(target.dataset.historyId);
      if(action==='back-history'){instance.history={...instance.history,loading:false,selected:null};paint();}
      if(action==='close-history'){instance.history=null;instance.status='';paint();restoreFocus('brand',instance.selectedBrandId);}
      if(action==='retry-load'){instance.editor=null;instance.status='';instance.loading=true;paint();instance.pending=load();}
      if(action==='select-brand'&&target.dataset.brandId!==instance.selectedBrandId){window.ContentEditor?.destroy?.();window.ContentPublishingUI?.destroy?.();window.ContentAssistUI?.destroy?.();clearAssetUrls();instance.selectedBrandId=target.dataset.brandId;instance.editor=null;instance.history=null;instance.library=null;instance.production=null;instance.publishing=null;instance.assist=false;instance.contextOpen=false;instance.status='';instance.pending=loadBriefs(instance.selectedBrandId);}
    }
    function onInput(event){if(event.target.matches?.('[data-content-search]')){instance.search=event.target.value;paint();}}
    function onSubmit(event){const form=event.target;if(!form.matches?.('[data-content-form]'))return;event.preventDefault();instance.pending=form.dataset.contentForm==='asset'?uploadAsset(form):save(form);return instance.pending;}
    instance.view.addEventListener('click',onClick);instance.view.addEventListener('input',onInput);instance.view.addEventListener('submit',onSubmit);
    instance.cleanup=()=>{instance.view.removeEventListener('click',onClick);instance.view.removeEventListener('input',onInput);instance.view.removeEventListener('submit',onSubmit);};
    paint();instance.ready=load();instance.pending=instance.ready;
    return {ready:instance.ready,whenIdle:()=>instance.pending,destroy};
  }

  function destroy(){window.ContentEditor?.destroy?.();window.ContentPublishingUI?.destroy?.();window.ContentAssistUI?.destroy?.();if(!active)return;active.controller.abort();active.cleanup?.();for(const url of active.objectUrls||[])URL.revokeObjectURL?.(url);active.objectUrls?.clear();active=null;}
  window.ContentWorkspace={render,destroy};
})();
