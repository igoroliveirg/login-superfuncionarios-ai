(() => {
  'use strict';
  const $=id=>document.getElementById(id),base='/integracoes/meta/api';
  const views={overview:['Central de decisões','Entenda o que mudou. Confira a evidência. Decida o próximo passo.'],campaigns:['Gerenciar campanhas','Suas visões de trabalho, resultados e ajustes em um só lugar.'],creatives:['Análise de criativos','Veja a peça e o desempenho juntos. Compare antes de criar a próxima variação.'],studio:['Estúdio de anúncios','Da ideia à revisão: contexto, texto, imagem e publicação.'],results:['Resultados comerciais','Da aquisição ao pagamento, com fontes e denominadores explícitos.'],rules:['Automações','Escolha um modelo e confira quais campanhas atendem à condição.'],connection:['Configurações','Objetivo, referências, contexto do negócio e conexão.']};
  const goalNames={leads:'Leads Meta',purchases:'Compras Meta',clicks:'Cliques',impressions:'Impressões'};
  let workspace=null,today=null,commercial=null,drafts=[],executionAvailable=false;
  let resultView={account:null,query:'',metrics:[1,2,3,4,5,6,7]};
  let proposals=[],generationSettings=null,generationRequest=null;
  const mediaUrls=new Set();
  const imageRequests=new Map();
  function clearMediaUrls(){for(const url of mediaUrls)URL.revokeObjectURL(url);mediaUrls.clear();}
  const generationInFlight=new Set();
  const draftStatus={draft:'Rascunho — não executado',cancelled:'Cancelado',checking:'Validando antes do envio',sending:'Enviando à Meta',uncertain:'Resultado sem confirmação',succeeded:'Valor verificado na Meta',failed:'Validação interrompida — não enviado'};
  const statusNames={ACTIVE:'Ativo',PAUSED:'Pausado',CAMPAIGN_PAUSED:'Campanha pausada',ADSET_PAUSED:'Conjunto pausado',ARCHIVED:'Arquivado',DELETED:'Excluído',DISAPPROVED:'Reprovado',PENDING_REVIEW:'Em análise',WITH_ISSUES:'Com problemas',UNKNOWN:'Indisponível'};
  let accounts=[],active=null,state={},ready=false,view='overview',level='campaign',rows=[],run=0,cache=new Map();
  let board=null,queueMode='pending',queueQuery='',creativeMode='gallery';
  const compared=new Set();
  let creativeGroups=[];
  let dailySnapshot=null;
  let experiments=[];
  let lineageOrigin=null;
  let scheduledRules=[];
  let editingRule=null;
  let scheduledAi=null;
  let auditBusy=false;
  let auditCredentialRevision=null;
  async function loadCampaignAudits(){
    const generation=run;
    try{
      const data=await api('campaign-audits');if(generation!==run)return;
      auditCredentialRevision=data.ai.revision;$('audit-consent').checked=false;
      $('audit-scope').innerHTML=rows.map(r=>'<label><input type="checkbox" value="'+esc(r.id)+'"><span>'+esc(r.name)+'</span></label>').join('');
      $('audit-usage').textContent=data.enabled&&data.ai.connected?'Sua OpenAI · '+data.ai.textModel+' · '+(data.ai.usage.counts.text||0)+' de '+data.ai.textLimit+' solicitações de texto usadas hoje (UTC). O limite é de solicitações, não de reais.':'Conecte sua própria chave em Minha OpenAI para analisar. Os relatórios sem IA continuam disponíveis.';
      $('audit-submit').disabled=auditBusy||!data.enabled||!data.ai.connected;
      $('audit-history').innerHTML=data.audits.length?data.audits.map(a=>'<article class="creative-group"><span class="eyebrow">'+(a.status==='ready'?'ANÁLISE DE IA · REVISÃO HUMANA':'SEM RESULTADO CONFIRMADO')+'</span><h3>'+esc(new Date(a.created).toLocaleString('pt-BR'))+'</h3><p>Fonte: '+esc(a.snapshot.source)+' · '+esc(rulePeriodNames[a.snapshot.period])+' · contexto versão '+a.snapshot.contextRevision+' · '+esc(a.model)+'</p>'+(a.result?'<p>'+esc(a.result.summary)+'</p>'+a.result.findings.map(f=>'<section class="notice"><h4>'+esc(f.name)+'</h4><p>Evidência: '+esc(({spend:'Investimento',result:'Resultado',cost:'Custo por resultado',ctr:'CTR',frequency:'Frequência'})[f.metric])+' = '+num(f.observed)+' · '+esc(f.goal||'objetivo não definido')+' · '+date(f.start)+' a '+date(f.end)+'</p><p>'+esc(f.observation)+'</p><p>Sugestão: '+esc(f.nextStep)+'</p><p>Limitação: '+esc(f.limitation)+'</p></section>').join(''):'<p>'+esc(a.message||'Em processamento ou sem confirmação. Não repita para evitar consumo duplicado.')+'</p>')+'</article>').join(''):'<p class="empty">Nenhuma análise salva nesta conta.</p>';
      $('audit-history').querySelectorAll('article').forEach((card,i)=>{
        const a=data.audits[i];card.querySelectorAll('.notice').forEach((note,j)=>{
          const f=a.result.findings[j],unit=f.metric==='cost'?(f.costUnit===1000?'por mil impressões':'por resultado'):f.metric==='ctr'?'%':'';
          note.insertAdjacentHTML('afterbegin','<p class="muted">'+esc(['spend','cost'].includes(f.metric)?'Moeda: '+(f.currency||'não informada'):'')+' '+esc(unit)+'</p>');
        });
      });
    }catch(error){if(generation===run)$('audit-history').textContent=error.message;}
  }
  const ruleMetricNames={spend:'Investimento',cpl:'Custo por lead',frequency:'Frequência'};
  const rulePeriodNames={yesterday:'Ontem',last_7d:'Últimos 7 dias',last_30d:'Últimos 30 dias'};
  function automationBudgetText(v){if(v.action==='audit')return 'Auditoria recorrente com sua OpenAI · '+(v.aiCalls||0)+' de '+v.maxAiCalls+' chamadas reservadas. Cobrança direta no seu provedor; limite de chamadas não é teto monetário. Resultados compatíveis são reutilizados sem nova chamada.';const b=v.budget;return b?'Ajustar orçamento em '+b.percent+'% · teto diário por campanha '+money(b.maxDailyMinor/100)+' · máximo por ajuste '+money(b.maxChangeMinor/100)+' · limite acumulado '+money(b.maxTotalChangeMinor/100)+'. Reservado até agora: '+money((v.totalChangeMinor||0)/100)+'.':'Registrar alertas nesta tela, sem alterações de orçamento.';}
  function automationBudgetControls(){const enabled=$('automation-action').value==='budget';$('automation-budget').hidden=!enabled;for(const input of $('automation-budget').querySelectorAll('input'))input.required=enabled;const audit=$('automation-action').value==='audit';$('automation-ai').hidden=!audit;$('automation-ai-limit').required=audit;}
  function automationCampaignPicker(){
    const chosen=new Set($('automation-scope').value.split(',').map(v=>v.trim())),query=$('automation-search').value.trim().toLocaleLowerCase('pt-BR');
    const matches=rows.filter(r=>(r.name+' '+r.id).toLocaleLowerCase('pt-BR').includes(query));
    $('automation-campaigns').innerHTML=matches.length?matches.map(r=>'<label><input type="checkbox" data-automation-campaign="'+esc(r.id)+'" '+(chosen.has(r.id)?'checked':'')+'><span>'+esc(r.name)+' <small>ID '+esc(r.id)+'</small></span></label>').join(''):'<p>Nenhuma campanha encontrada neste catálogo.</p>';
  }
  async function loadAutomations(){
    const generation=run;const result=await api('automations');if(generation!==run)return;
    scheduledRules=result.automations;
    scheduledAi=result.ai||null;
    if(editingRule&&!scheduledRules.some(r=>r.id===editingRule.id)){$('cancel-rule-edit').click();}
    automationCampaignPicker();
    $('automation-service').textContent=result.workerEnabled?'Serviço recorrente disponível. Ative cada rotina após conferir o escopo.':'Serviço recorrente desabilitado neste ambiente. Você pode preparar e simular rotinas.';
    const labels={active:'Ativa',suspended:'Suspensa',blocked:'Bloqueada',completed:'Limite atingido',running:'Em execução',succeeded:'Concluída',interrupted:'Interrompida',cancelled:'Cancelada'};
    $('automation-list').innerHTML=scheduledRules.length?scheduledRules.map(r=>{
      const allowed=result.workerEnabled&&(r.value.action!=='budget'||result.budgetEnabled)&&(r.value.action!=='audit'||result.auditEnabled&&scheduledAi?.connected);
      return '<article class="creative-group"><span class="eyebrow">'+esc(labels[r.status]||r.status)+' · versão '+r.revision+'</span><h3>'+esc(r.value.name)+'</h3><p>'+r.value.campaignIds.length+' campanha(s) · '+(r.value.intervalMinutes/60)+'h entre verificações · '+r.value.runCount+' de '+r.value.maxRuns+' verificações usadas.</p><p>Condição: '+esc(ruleMetricNames[r.value.metric])+' '+(r.value.op==='gt'?'maior que':'menor que')+' '+num(r.value.threshold)+' · '+esc(rulePeriodNames[r.value.period])+'</p><p>IDs: '+esc(r.value.campaignIds.join(', '))+'. '+esc(automationBudgetText(r.value))+(r.value.action==='audit'?'':' Sem cobrança de IA.')+'</p>'+
        (r.status==='active'?'<p>Próxima verificação: '+esc(new Date(r.nextAt).toLocaleString('pt-BR'))+'</p><button class="secondary" data-suspend-rule="'+r.id+'">Suspender agora</button>':r.status!=='completed'?'<button data-activate-rule="'+r.id+'" '+(!allowed?'disabled':'')+'>Revisar e ativar</button>':'')+'<button class="secondary" data-edit-rule="'+r.id+'">Editar e suspender</button>'+
        '<details><summary>Histórico das últimas '+r.runs.length+' verificações</summary>'+r.runs.map(x=>'<section><h4>'+esc(new Date(x.startedAt).toLocaleString('pt-BR'))+' · '+esc(labels[x.status]||x.status)+'</h4><p>'+esc(x.message||'Aguardando conclusão')+'</p>'+(x.items||[]).map(i=>'<p>'+esc(i.name)+' · '+num(i.observed)+' · '+(i.matched?'Condição atingida':esc(i.reason))+'</p>').join('')+(x.actions||[]).filter(a=>a.message).map(a=>'<p>Campanha '+esc(a.assetId)+': '+esc(a.message)+'</p>').join('')+(x.missing?.length?'<p>Campanhas indisponíveis: '+esc(x.missing.join(', '))+'</p>':'')+'</section>').join('')+'</details>'+
        (r.actions||[]).map(a=>'<section class="notice"><p>Campanha '+esc(a.assetId)+' · '+money(a.beforeMinor/100)+' → '+money(a.afterMinor/100)+' · '+(a.status==='verified'?'Verificado na Meta':'Envio sem confirmação')+'</p><p>'+esc(a.message||'Aguardando verificação. Não repita o envio.')+'</p>'+(a.status!=='verified'?'<button class="secondary" data-verify-rule="'+r.id+'" data-rule-action="'+a.id+'">Verificar orçamento na Meta</button>':'')+'</section>').join('')+
        '<details><summary>Versões anteriores: '+(r.versions||[]).length+'</summary>'+(r.versions||[]).map(v=>'<p>Versão '+v.revision+' · '+esc(v.value.name)+' · '+esc(ruleMetricNames[v.value.metric])+' '+esc(v.value.op==='gt'?'maior que':'menor que')+' '+num(v.value.threshold)+' · '+esc(automationBudgetText(v.value))+'</p>').join('')+'</details></article>';
    }).join(''):'<p class="empty">Nenhuma rotina salva. Comece com uma simulação.</p>';
  }
  function lineageControls(){
    $('lineage-context').hidden=!lineageOrigin;
    $('lineage-label').textContent=lineageOrigin?'Variação do anúncio '+lineageOrigin.adId+(lineageOrigin.experimentId?' · vinculada ao teste salvo':''):'';
  }
  async function renderExperiments(){
    const generation=run;
    try{const [result,published]=await Promise.all([api('experiments'),api('publications').catch(()=>({publications:[]}))]);if(generation!==run)return;experiments=result.experiments;
      $('experiments-list').innerHTML=experiments.length?experiments.map(e=>{const latest=e.observations.at(-1),s=latest?.snapshot||e.baseline;
        return '<article class="creative-group"><span class="eyebrow">'+(e.status==='closed'?'ENCERRADO':'EM OBSERVAÇÃO')+' · VERSÃO '+e.revision+'</span><h3>'+esc(e.hypothesis)+'</h3><p>Critério: '+esc(e.criterion)+' · Amostra mínima: '+num(e.minResults)+' resultados por anúncio.</p><p>Original: '+esc(s.original.name)+' · Variação: '+esc(s.variant.name)+'</p><p>Última leitura: '+date(s.original.start)+' a '+date(s.original.end)+' · Original '+money(s.original.measurement.cost)+' / resultado · Variação '+money(s.variant.measurement.cost)+' / resultado.</p><p class="muted">'+esc(latest?.assessment.message||'Baseline registrada. Consulte novamente após a janela de observação.')+(latest?.assessment.overlapping?' Os intervalos se sobrepõem; não são uma comparação independente.':'')+(e.adId===e.variantId?' Mesmo anúncio: acompanhamento antes/depois, não teste A/B.':' Comparação observacional, sem aleatorização de audiência.')+'</p><details><summary>Histórico de '+e.observations.length+' observações</summary>'+e.observations.map(o=>'<p>'+esc(new Date(o.snapshot.at).toLocaleString('pt-BR'))+' · '+date(o.snapshot.original.start)+' a '+date(o.snapshot.original.end)+' · '+esc(o.assessment.message)+'</p>').join('')+'</details>'+(e.status==='closed'?'<p>Conclusão registrada por você: '+esc(e.conclusion)+'</p>':'<div class="actions"><button class="secondary" data-observe-test="'+e.id+'">Registrar observação atual</button><button class="secondary" data-close-test="'+e.id+'">Encerrar com conclusão</button></div>')+'</article>';}).join(''):'<p class="empty">Nenhum teste registrado. Na galeria, escolha Acompanhar teste em uma peça.</p>';
      $('experiments-list').querySelectorAll('article').forEach((card,i)=>{const e=experiments[i];if(e.status==='observing')card.insertAdjacentHTML('beforeend','<button class="secondary" data-variation="'+esc(e.adId)+'" data-experiment="'+esc(e.id)+'">Preparar variação deste teste</button>');});
      $('experiments-list').querySelectorAll('article').forEach((card,i)=>{
        const e=experiments[i];
        if(e.binding?.baselinePending){
          for(const p of card.querySelectorAll(':scope>p'))if(p.textContent.startsWith('Original:')||p.textContent.startsWith('Última leitura:')||p.classList.contains('muted'))p.remove();
          card.insertAdjacentHTML('afterbegin','<p class="notice">Variação vinculada: ID '+esc(e.variantId)+'. Aguardando entrega no período consultado para registrar a nova leitura inicial. Vincular não ativa a veiculação.</p>');
        }
        if(e.segments?.length)card.insertAdjacentHTML('beforeend','<details><summary>Etapas anteriores: '+e.segments.length+'</summary>'+e.segments.map(s=>'<p>Variação '+esc(s.variantId)+' · '+date(s.baseline.original.start)+' a '+date(s.baseline.original.end)+' · '+s.observations.length+' observações preservadas.</p>').join('')+'</details>');
        if(e.status==='observing')for(const p of published.publications.filter(p=>p.status==='paused'&&p.proposal.mode==='paused'&&p.proposal.lineage?.experimentId===e.id&&p.id!==e.binding?.publicationId))card.insertAdjacentHTML('beforeend','<button class="secondary" data-bind-test="'+esc(e.id)+'" data-bind-publication="'+esc(p.id)+'">Vincular anúncio publicado '+esc(p.proposal.remote.adId)+'</button>');
      });
    }catch(error){if(generation===run)$('experiments-list').textContent=error.message;}
  }
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num=v=>v==null?'—':new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2}).format(v);
  const account=()=>accounts.find(a=>a.id===active);
  const money=v=>v==null?'—':new Intl.NumberFormat('pt-BR',{style:'currency',currency:account()?.currency||'BRL'}).format(v);
  const cpl=r=>r.leads>0?r.spend/r.leads:null;
  const date=v=>v?new Date(v+'T12:00:00Z').toLocaleDateString('pt-BR',{timeZone:'UTC'}):'';
  const period=()=>$('period').value;
  const manager=id=>'https://adsmanager.facebook.com/adsmanager/manage/campaigns?act='+encodeURIComponent(id.replace('act_',''));
  function decorateWorkbench(){
    $('today-panel').insertAdjacentHTML('beforeend','<section class="creative-group"><span class="eyebrow">ANÁLISE COM SUA OPENAI</span><h2>Transforme os números em perguntas e próximos passos.</h2><p>A IA analisa as campanhas escolhidas. Ela pode errar; as sugestões não alteram anúncios. A mesma combinação de dados e contexto reutiliza o resultado salvo.</p><p id="audit-usage"></p><form id="campaign-audit-form"><fieldset><legend>Escolha até 20 campanhas</legend><div id="audit-scope"></div></fieldset><label class="audit-consent"><input id="audit-consent" type="checkbox" required>Autorizo enviar os dados selecionados e o contexto da marca à minha OpenAI. A cobrança é feita pelo meu provedor.</label><button id="audit-submit" disabled>Analisar com minha OpenAI</button></form><p id="audit-feedback" aria-live="polite"></p><button id="refresh-audits" class="secondary">Atualizar análises</button><div id="audit-history"></div></section>');
    $('rules-panel').insertAdjacentHTML('beforeend','<section class="creative-group"><span class="eyebrow">MONITORAMENTO RECORRENTE</span><h2>Confira as condições sem abrir cada campanha.</h2><p id="automation-service"></p><form id="automation-form"><label>Nome da rotina<input id="automation-name" maxlength="120" required></label><label>IDs das campanhas, separados por vírgula<input id="automation-scope" required placeholder="Ex.: 100, 101"></label><p>A condição e a referência vêm do simulador acima. Somente os IDs informados serão consultados.</p><label>Frequência<select id="automation-interval"><option value="60">A cada hora</option><option value="360">A cada 6 horas</option><option value="1440">A cada 24 horas</option></select></label><label>Limite total de verificações<input id="automation-limit" type="number" min="1" max="1000" required></label><button name="operation" value="simulate">Simular escopo</button><button name="operation" value="create" class="secondary">Salvar suspensa</button></form><div id="automation-simulation" aria-live="polite"></div><button id="refresh-automations" class="secondary">Atualizar histórico</button><div id="automation-list"></div></section>');
    $('automation-scope').closest('label').insertAdjacentHTML('beforebegin','<fieldset class="automation-picker"><legend>Escolha as campanhas</legend><label>Buscar por nome ou ID<input id="automation-search" type="search" placeholder="Digite o nome da campanha"></label><div id="automation-campaigns"></div></fieldset>');
    $('automation-form').insertAdjacentHTML('afterbegin','<p id="automation-edit-status" aria-live="polite"></p><label>Ação da rotina<select id="automation-action"><option value="monitor">Somente monitorar</option><option value="budget">Ajustar orçamento diário</option></select></label><fieldset id="automation-budget" hidden><legend>Limites de orçamento — moeda da conta selecionada</legend><p>Até 5 campanhas por rotina. Valores monetários na moeda da conta. O teto acumulado soma alterações absolutas, inclusive envios incertos; não é um limite de gasto total dos anúncios.</p><label>Alteração percentual (negativo reduz)<input id="automation-percent" type="number" min="-20" max="20" step="1"></label><label>Teto diário por campanha<input id="automation-daily-cap" type="number" min="0.01" step="0.01"></label><label>Valor máximo por ajuste<input id="automation-change-cap" type="number" min="0.01" step="0.01"></label><label>Limite acumulado de alterações<input id="automation-total-cap" type="number" min="0.01" step="0.01"></label></fieldset>');
    $('automation-form').insertAdjacentHTML('beforeend','<button type="button" class="secondary" id="cancel-rule-edit" hidden>Cancelar edição</button>');
    $('automation-action').insertAdjacentHTML('beforeend','<option value="audit">Auditoria com minha OpenAI</option>');
    $('automation-budget').insertAdjacentHTML('afterend','<fieldset id="automation-ai" hidden><legend>Autorização de IA recorrente</legend><p>Analisa somente as campanhas que atingirem a condição, até 20 por rotina. A cobrança usa sua chave OpenAI atual e a quota de textos do seu usuário. Trocar a chave exige reativação. Uma análise pode errar e não executa suas sugestões.</p><label>Máximo de chamadas de IA nesta rotina<input id="automation-ai-limit" type="number" min="1" max="100" step="1"></label><p>Esse limite não é um teto em dinheiro. Reutilizar análise compatível não consome nova chamada. Solicitações já em andamento podem consumir mesmo após suspensão.</p><button type="button" class="secondary" data-view="overview">Ver análises na Central de decisões</button></fieldset>');
    const nav=document.querySelector('nav[aria-label="Gestão de anúncios"]');
    for(const [key,label] of [['results','Resultados'],['studio','Estúdio'],['rules','Automações']]){const button=document.createElement('button');button.dataset.view=key;button.innerHTML='<span class="nav-glyph" aria-hidden="true">'+({results:'↗',studio:'◇',rules:'⤴'}[key])+'</span>'+label;nav.append(button);}
    const studio=document.createElement('section');studio.id='studio-panel';studio.hidden=true;
    $('creatives-panel').after(studio);studio.append(document.querySelector('.creative-studio'));
    studio.insertAdjacentHTML('afterbegin','<div class="workflow-steps" aria-label="Etapas do anúncio"><span>01 · Contexto</span><span>02 · Texto</span><span>03 · Imagem</span><span>04 · Revisão</span></div><div class="studio-context"><div><span class="eyebrow">SUA MARCA, EM CADA PEÇA</span><h2>Comece pelo que você quer testar.</h2><p>Use o contexto salvo da conta, prepare uma proposta e revise antes de publicar.</p></div><button class="secondary" data-view="connection">Revisar contexto da marca</button></div>');
    $('today-panel').insertAdjacentHTML('afterbegin','<div class="decision-hero"><div><span class="eyebrow">SUA FILA DE TRABALHO</span><h2>Os dados estão aqui.<br>O próximo passo também.</h2><p id="decision-summary">Consultando campanhas e referências…</p></div><div class="decision-stats" id="decision-stats"></div></div><div id="priority-cards" class="priority-grid"></div>');
    $('today-recommendations').before(Object.assign(document.createElement('div'),{id:'queue-toolbar',className:'workbench-toolbar'}));
    $('today-recommendations').after(Object.assign(document.createElement('section'),{id:'decision-dependencies'}));
    $('today-recommendations').insertAdjacentHTML('afterend','<details id="decision-history"><summary>Histórico de evidências e decisões</summary><p class="muted">Até 100 evidências recentes guardadas. Uma evidência antiga não comprova a situação atual. Nenhuma ação é executada ao consultar.</p><button type="button" class="secondary" id="load-decision-history">Consultar histórico</button><div id="decision-history-content"></div></details>');
    $('queue-toolbar').innerHTML='<div class="segmented" aria-label="Estado das recomendações"><button data-queue="pending" aria-pressed="true">Pendentes</button><button data-queue="tracking" aria-pressed="false">Revisão e acompanhamento</button><button data-queue="dismissed" aria-pressed="false">Descartadas</button><button data-queue="reviews" aria-pressed="false">Todos os ajustes</button></div><label class="search">Buscar recomendação<input id="queue-search" type="search" placeholder="Nome da campanha ou tipo de ajuste"></label>';
    $('table-panel').insertAdjacentHTML('afterbegin','<div class="saved-views"><div><span class="eyebrow">VISÕES DE TRABALHO</span><div id="saved-view-list" class="chip-list"></div></div><form id="save-view-form"><label>Nome desta visão<input id="saved-view-name" maxlength="80" placeholder="Ex.: Remarketing ativo" required></label><button class="secondary">Salvar filtros</button></form></div>');
    $('creatives-panel').insertAdjacentHTML('afterbegin','<div class="analysis-heading"><div><span class="eyebrow">DO RESULTADO À PRÓXIMA IDEIA</span><h2>Qual peça merece o próximo teste?</h2><p>Selecione de duas a quatro peças para comparar lado a lado.</p></div><button data-view="studio">Criar anúncio</button></div><div class="workbench-toolbar"><div class="segmented" aria-label="Visualização dos criativos"><button data-creative-mode="gallery" aria-pressed="true">Galeria</button><button data-creative-mode="compare" aria-pressed="false">Comparação <span id="compare-count">0</span></button></div><label>Ordenar peças<select id="creative-sort"><option value="spend">Maior investimento</option><option value="cost">Menor custo por resultado</option><option value="result">Mais resultados</option></select></label></div><div id="creative-comparison" hidden></div>');
    $('rules-panel').insertAdjacentHTML('afterbegin','<div class="analysis-heading"><div><span class="eyebrow">BIBLIOTECA DE MODELOS</span><h2>Uma condição clara antes de qualquer ação.</h2><p>A simulação usa os dados atuais. Nenhum modelo ativa uma rotina ou altera anúncios.</p></div></div><div class="rule-templates"><button type="button" data-template="spend"><span>01 · INVESTIMENTO</span><strong>Revisar concentração de verba</strong><small>Encontre campanhas acima do valor que você informar.</small></button><button type="button" data-template="cpl"><span>02 · CUSTO POR LEAD</span><strong>Conferir o custo de aquisição</strong><small>Compare o custo observado com a sua referência.</small></button><button type="button" data-template="frequency"><span>03 · FREQUÊNCIA</span><strong>Investigar repetição da entrega</strong><small>Localize frequência alta; isso sozinho não comprova fadiga.</small></button></div>');
  }
  const recommendationKey=r=>r.key||JSON.stringify([r.id,r.start,r.end,r.cost??r.observed,r.targetCost??r.reference]);
  const recommendationList=()=>{const crm=commercial?.analysis.recommendations||[];return [...crm,...(today?.recommendations||[]).filter(r=>!crm.some(c=>c.assetId===r.assetId))];};
  async function decisionHistory(){
    const captured=active,generation=run,target=$('decision-history-content');target.textContent='Consultando histórico…';
    try{const result=await api('recommendation-history');if(active!==captured||generation!==run)return;
      target.innerHTML=result.items.length?result.items.map(item=>{const r=item.snapshot;return '<article class="recommendation"><h3>'+esc(r.name)+' · '+esc(r.title)+'</h3><p>'+esc(r.source)+' · '+date(r.start)+' a '+date(r.end)+' · contexto versão '+item.contextRevision+'</p><p>'+esc(r.evidence)+'</p><dl class="detail-data">'+[['result','Resultados'],['spend','Investimento'],['cost','Custo observado'],['targetCost','Referência de custo'],['observed','Valor observado'],['reference','Referência']].filter(([k])=>Object.hasOwn(r,k)).map(([k,label])=>'<div><dt>'+label+'</dt><dd>'+num(r[k])+'</dd></div>').join('')+'</dl><p class="muted">Unidade: '+esc(r.unit||r.resultLabel||r.goal||'conforme evidência')+'. '+esc(r.limitation)+'</p><p>Registrado em '+esc(new Date(item.created).toLocaleString('pt-BR'))+'</p>'+(item.events.length?item.events.map(e=>'<p>'+esc(new Date(e.at).toLocaleString('pt-BR'))+' · '+(e.status==='dismissed'?'Descartada':'Reaberta')+(e.reason?' · '+esc(e.reason):'')+'</p>').join(''):'<p>Nenhum descarte ou reabertura registrado.</p>')+'</article>';}).join(''):'<p>Nenhuma evidência registrada nesta conta.</p>';
      target.querySelectorAll('article').forEach((article,i)=>{const r=result.items[i].snapshot,p=document.createElement('p');p.className='muted';p.textContent='Moeda dos valores monetários: '+(r.currency||'não registrada')+' · Fuso da conta: '+(r.timezone||'não registrado')+'.';article.append(p);});
      target.querySelectorAll('article').forEach((article,i)=>{const items=result.items[i].adjustments||[];article.insertAdjacentHTML('beforeend','<h4>Ajustes originados desta evidência</h4>'+(items.length?items.map(d=>'<p>'+esc(draftStatus[d.execution?.status||d.status]||d.status)+' · versão '+d.revision+' · '+esc(d.currency)+' '+num(d.beforeMinor/100)+' → '+num(d.afterMinor/100)+'</p><button class="secondary" data-linked-review="'+esc(d.id)+'">Abrir revisão vinculada</button>').join(''):'<p>Nenhum ajuste vinculado. Uma alteração na mesma campanha, por si só, não é prova de vínculo.</p>')+'<p class="muted">Valor confirmado na Meta não significa resultado comercial melhor nem alerta resolvido.</p>');});
    }catch(error){if(active===captured&&generation===run)target.textContent=error.message;}
  }
  async function saveBoard(value){
    if(!board)throw new Error('As visões ainda não foram carregadas. Atualize os dados.');
    const captured=active,result=await api('workbench',{account:captured,revision:board.revision,value});
    if(active!==captured)return false;board=result;cache.clear();return true;
  }
  function savedViews(){
    $('saved-view-list').innerHTML=board?.value.views.length?board.value.views.map((v,i)=>'<button class="secondary" data-saved-view="'+i+'">'+esc(v.name)+'</button>').join(''):'<p class="muted">Salve uma combinação de busca, status, nível e ordenação para usar novamente.</p>';
  }
  async function loadBoard(generation){
    try{const value=await api('workbench');if(generation!==run)return;board=value;savedViews();renderToday();}
    catch{if(generation===run){board=null;$('saved-view-list').textContent='Não foi possível carregar suas visões. Atualize os dados.';}}
  }
  function message(text,error=false){$('message').textContent=text;$('message').hidden=!text;$('message').classList.toggle('error',error);}
  async function guidedSetup(){
    if(!active){message('Selecione uma conta no topo para configurar.',true);return;}
    const captured=active,generation=run,dialog=$('guided-dialog'),content=$('guided-content');
    content.textContent='Consultando a configuração desta conta…';dialog.showModal();
    try{
      const data=await api('onboarding');
      if(active!==captured||generation!==run||!dialog.open)return;
      const value=structuredClone(data.workspace.value);let step=0;
      content.innerHTML='<p>'+esc(account()?.name||captured)+' · '+esc(account()?.currency)+' · '+esc(account()?.timezone||'Fuso não informado')+'</p><p id="guided-progress" role="status"></p><form id="guided-form"><fieldset data-step="0"><legend>Escolha o resultado que quer acompanhar</legend><p>'+esc(data.explanation)+'</p><p>'+esc(data.campaignsAvailable?data.objectives.map(o=>o.campaigns+' campanhas de '+goalNames[o.goal]).join('; ')||'Nenhum objetivo reconhecido nas campanhas.':'As campanhas não puderam ser consultadas. Você pode escolher o objetivo manualmente.')+'</p><label>Objetivo do resumo<select id="guided-goal" required><option value="">Escolha um objetivo</option>'+Object.entries(goalNames).map(([key,label])=>'<option value="'+key+'">'+label+'</option>').join('')+'</select></label></fieldset><fieldset data-step="1" hidden><legend>Defina sua referência</legend><p>Use um custo aceitável para o seu negócio. Sem referência, mostramos os dados, mas não alertamos sobre custo alto. Para impressões, a referência é por mil.</p><label>Custo de referência<input id="guided-cost" type="number" min="0.01" max="10000000" step="0.01" placeholder="Opcional"></label><label>Amostra mínima de resultados<input id="guided-sample" type="number" min="1" max="10000" step="1" required></label></fieldset><fieldset data-step="2" hidden><legend>Confira antes de salvar</legend><p id="guided-review"></p><p>'+esc(data.businessReady?'Contexto do negócio preenchido. Revise-o em Configurações antes de gerar.':'Falta completar o contexto do negócio em Configurações para preparar anúncios.')+'</p><p>'+esc(data.ai.connected?'Sua chave de IA está conectada. Gerar exige autorização de consumo.':'IA ainda não conectada. Os relatórios funcionam sem chave. Para gerar, conecte sua própria chave em Minha OpenAI.')+'</p><p>Esta configuração não publica anúncios, não altera campanhas e não ativa automações.</p></fieldset><p id="guided-error" role="alert"></p><div class="actions"><button type="button" class="secondary" id="guided-back" hidden>Voltar</button><button type="button" id="guided-next">Continuar</button><button type="submit" id="guided-save" hidden>Salvar configuração</button></div></form>';
      $('guided-goal').value=value.goal||data.suggestedGoal||'';$('guided-cost').value=value.targetCost??'';$('guided-sample').value=value.minResults;
      function showStep(){
        content.querySelectorAll('[data-step]').forEach(el=>{el.hidden=Number(el.dataset.step)!==step;});
        $('guided-progress').textContent='Etapa '+(step+1)+' de 3';$('guided-back').hidden=step===0;$('guided-next').hidden=step===2;$('guided-save').hidden=step!==2;
        $('guided-review').textContent='Objetivo: '+(goalNames[$('guided-goal').value]||'Não definido')+'. Referência: '+($('guided-cost').value?money(Number($('guided-cost').value)):'Não definida')+'. Amostra mínima: '+$('guided-sample').value+'.';
        const field=content.querySelector('[data-step="'+step+'"] input, [data-step="'+step+'"] select');(field||$('guided-save')).focus();
      }
      $('guided-next').onclick=()=>{const fields=content.querySelectorAll('[data-step="'+step+'"] input,[data-step="'+step+'"] select');for(const field of fields)if(!field.reportValidity())return;step++;showStep();};
      $('guided-back').onclick=()=>{step--;showStep();};
      $('guided-form').onsubmit=async event=>{
        event.preventDefault();if(step!==2){$('guided-next').click();return;}
        const current=()=>active===captured&&generation===run&&dialog.open;
        if(!current())return;
        value.goal=$('guided-goal').value;value.targetCost=$('guided-cost').value===''?null:Number($('guided-cost').value);value.minResults=Number($('guided-sample').value);
        $('guided-save').disabled=true;$('guided-back').disabled=true;
        try{await api('workspace',{account:captured,revision:data.workspace.revision,value});if(!current())return;dialog.close();cache.clear();await render();}
        catch(error){if(current()){$('guided-error').textContent=error.message;$('guided-save').disabled=false;$('guided-back').disabled=false;}}
      };
      showStep();
    }catch(error){if(active===captured&&generation===run&&dialog.open)content.textContent=error.message+' Feche e abra a configuração para tentar novamente.';}
  }
  async function api(path,body){
    const session=await window.memberDb?.restore();
    if(!session?.access_token)throw new Error('Entre na plataforma para continuar.');
    if(body===undefined&&active&&!['status','accounts'].includes(path))path+=(path.includes('?')?'&':'?')+'account='+encodeURIComponent(active);
    const source=path.split('?')[0]==='commercial'?'CRM':'serviço de anúncios';
    let response;
    try{response=await fetch(base+'/'+path,{method:body===undefined?'GET':'POST',headers:{Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});}
    catch{throw new Error('Não foi possível acessar o '+source+'. Confira sua conexão e tente novamente.');}
    if(response.status===401)throw new Error('Sua sessão terminou. Entre novamente na plataforma.');
    let result;
    try{result=await response.json();if(!result||typeof result!=='object'||Array.isArray(result))throw Error();}
    catch{throw new Error('O '+source+' retornou uma resposta inválida. Tente consultar novamente. Se continuar, peça ao administrador para conferir a integração.');}
    if(!response.ok)throw new Error(typeof result.error==='string'?result.error:'Não foi possível consultar o '+source+'.');return result;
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
    return rows.filter(r=>(r.name+' '+r.id).toLocaleLowerCase('pt-BR').includes(query)&&(filter==='all'||(filter==='other'?r.status!=='ACTIVE'&&!paused(r):filter==='PAUSED'?paused(r):r.status===filter))).sort((a,b)=>sort==='name'?a.name.localeCompare(b.name,'pt-BR'):['cpl','leads'].includes(sort)?(a.measurement?.goal||'').localeCompare(b.measurement?.goal||'')||(sort==='cpl'?(a.measurement?.cost??Infinity)-(b.measurement?.cost??Infinity):(b.measurement?.result??-Infinity)-(a.measurement?.result??-Infinity)):(b[sort]??-Infinity)-(a[sort]??-Infinity));
  }
  function table(){
    const filtered=shown();
    $('rows').innerHTML=filtered.map(r=>'<tr><td><button class="row-name" data-detail="'+esc(r.id)+'">'+esc(r.name||r.id)+'</button><div class="row-meta">'+badge(r)+'<span>'+esc(r.id)+'</span></div></td><td>'+money(r.spend)+'</td><td>'+num(r.measurement?.result)+'<div class="row-meta">'+esc(r.measurement?.label||'Objetivo não definido')+'</div></td><td>'+money(r.measurement?.cost)+'<div class="row-meta">'+(r.measurement?.costUnit===1000?'Por mil impressões':'Por resultado')+'</div></td><td>'+num(r.clicks)+'</td><td>'+num(r.ctr)+(r.ctr==null?'':'%')+'</td><td>'+num(r.frequency)+'</td></tr>').join('');
    $('row-count').textContent=filtered.length+' de '+rows.length+' registros'+(level==='ad'?' com atividade no período':'')+' · Investimento nos registros exibidos: '+money(filtered.reduce((s,r)=>s+r.spend,0));
    $('empty-rows').hidden=filtered.length>0;$('export').disabled=!filtered.length;
    document.querySelectorAll('[data-level]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.level===level)));
  }
  function metrics(data,fetchedAt){
    const m=today?.measurement;
    const entries=data.empty?[['Investimento','Sem atividade']]:view==='overview'?[['Investimento',money(data.spend)],[m?.label||'Escolha um objetivo',num(m?.result)],['Custo / '+(m?.costUnit===1000?'mil impressões':'resultado'),money(m?.cost)]]:[['Investimento',money(data.spend)],['Cliques',num(data.clicks)],['Impressões',num(data.impressions)]];
    $('summary').classList.toggle('today-summary',view==='overview');
    $('metrics').innerHTML=entries.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('');
    $('context').textContent=(data.start?date(data.start)+' a '+date(data.end)+' · ':'')+(account()?.timezone||'Fuso da conta')+' · '+(account()?.currency||'')+' · Consulta às '+new Date(fetchedAt||Date.now()).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+' (hora local)';
  }
  function trend(data){
    dailySnapshot=data;
    const goal=workspace?.value.goal,kind=$('trend-metric').value,field={leads:'leads',purchases:'purchases',clicks:'clicks',impressions:'impressions'}[goal];
    const value=r=>kind==='spend'?r.spend:kind==='result'?r[field]:r[field]>0&&Number.isFinite(r.spend)?r.spend/r[field]*(goal==='impressions'?1000:1):null;
    const format=n=>kind==='result'?num(n):money(n),max=Math.max(1,...data.rows.map(r=>value(r)||0));
    $('trend-panel').querySelector('h2').textContent=kind==='spend'?'Investimento por dia':kind==='result'?(goalNames[goal]||'Resultado sem objetivo')+' por dia':goal==='impressions'?'Custo por mil impressões por dia':'Custo por resultado por dia';
    $('trend').innerHTML=data.rows.length?data.rows.map((r,i)=>{const n=value(r),known=Number.isFinite(n),h=known?Math.round(n/max*70):0;return '<div class="bar-item"><svg viewBox="0 0 40 76" role="img" aria-label="'+esc(date(r.start)+': '+(known?format(n):'Dado indisponível'))+'"><title>'+esc(date(r.start)+': '+(known?format(n):'Dado indisponível'))+'</title>'+(known?'<rect x="4" y="'+(76-h)+'" width="32" height="'+h+'" rx="2"/>':'<text x="20" y="60" text-anchor="middle" fill="currentColor">—</text>')+'</svg><span>'+(data.rows.length<10||i%5===0?date(r.start).slice(0,5):'')+'</span></div>';}).join(''):'Sem atividade no período.';
    $('daily-table').innerHTML='<table><thead><tr><th>Dia</th><th>Investimento</th><th>'+esc(goalNames[goal]||'Resultado sem objetivo')+'</th><th>'+(goal==='impressions'?'Custo / mil impressões':'Custo / resultado')+'</th><th>Cliques</th></tr></thead><tbody>'+data.rows.map(r=>'<tr><td>'+date(r.start)+'</td><td>'+money(r.spend)+'</td><td>'+num(r[field])+'</td><td>'+money(r[field]>0&&Number.isFinite(r.spend)?r.spend/r[field]*(goal==='impressions'?1000:1):null)+'</td><td>'+num(r.clicks)+'</td></tr>').join('')+'</tbody></table>';
  }
  function imageFallback(){
    document.querySelectorAll('.creative-image img,.detail-image').forEach(img=>img.addEventListener('error',()=>{const text=document.createElement('p');text.className='notice';text.textContent='Miniatura indisponível. Abra o anúncio na Meta para ver a mídia.';img.replaceWith(text);},{once:true}));
  }
  async function editCreativeTags(adId){
    const generation=run,captured=active;let annotation,aiEnabled,ai;
    $('detail-title').textContent='Classificação do criativo';$('detail-content').textContent='Consultando a peça…';$('detail').showModal();
    const live=()=>generation===run&&captured===active&&$('detail').open;
    const sync=value=>{annotation=value;for(const r of rows)if(r.annotation?.source.subject===value.source.subject&&r.annotation.source.signature===value.source.signature)r.annotation=value;cache.clear();creatives();};
    const draw=()=>{
      const tags=annotation.tags||annotation.value?.manual||annotation.value?.suggestion?.tags||{format:'',offer:'',approach:'',hook:''};
      $('detail-content').innerHTML='<p>Texto disponível: '+esc(annotation.source.title)+' '+esc(annotation.source.body)+'</p><p class="muted">Tipo informado pela Meta: '+esc(annotation.source.type)+'. A IA classifica somente o texto; não assiste ao vídeo nem identifica o formato visual.</p>'+(annotation.stale?'<p class="notice">A peça mudou. Os campos abaixo são uma classificação anterior e precisam ser revisados.</p>':'')+'<p>Origem: '+(annotation.provenance==='user'?'revisão do usuário':annotation.provenance==='ai_text'?'sugestão de IA textual':'não classificado')+' · versão '+annotation.revision+'</p><form id="creative-tags-form">'+[['format','Formato'],['offer','Oferta'],['approach','Abordagem'],['hook','Abertura']].map(([k,label])=>'<label>'+label+'<textarea id="tag-'+k+'" maxlength="300" rows="2">'+esc(tags[k])+'</textarea></label>').join('')+'<button>Salvar minha classificação</button></form><button type="button" id="suggest-creative-tags" class="secondary" '+(!aiEnabled?'disabled':'')+'>Sugerir tags com minha OpenAI</button><p class="muted">'+(aiEnabled?'Sua OpenAI · '+(ai.usage.counts.text||0)+' de '+ai.textLimit+' solicitações usadas hoje (UTC). A sugestão pode ter cobrança; formato continua sob sua revisão.':'Conecte sua própria OpenAI para receber sugestões. A edição manual não usa IA.')+'</p><p id="creative-tags-status" aria-live="polite"></p><details><summary>Histórico de '+(annotation.value?.history||[]).length+' versões anteriores</summary>'+(annotation.value?.history||[]).map(h=>'<p>Versão '+h.revision+' · '+esc(Object.values(h.manual||h.suggestion?.tags||{}).filter(Boolean).join(' · '))+'</p>').join('')+'</details>';
      $('creative-tags-form').onsubmit=async e=>{
        e.preventDefault();if(!live())return;const button=e.submitter;button.disabled=true;
        try{const result=await api('creative-tags?period='+period(),{account:captured,adId,operation:'save',revision:annotation.revision,signature:annotation.source.signature,tags:Object.fromEntries(['format','offer','approach','hook'].map(k=>[k,$('tag-'+k).value]))});if(!live())return;sync(result.annotation);draw();$('creative-tags-status').textContent='Classificação salva. Suas correções têm prioridade sobre sugestões da IA.';}
        catch(error){if(live())$('creative-tags-status').textContent=error.message;}finally{button.disabled=false;}
      };
      $('suggest-creative-tags').onclick=async()=>{
        if(!live())return;
        if(!confirm('Classificar o texto desta peça com sua OpenAI? A cobrança pertence à sua conta. A IA não analisa imagem ou vídeo nesta operação.'))return;
        const button=$('suggest-creative-tags');button.disabled=true;
        try{const result=await api('creative-tags?period='+period(),{account:captured,adId,operation:'suggest',revision:annotation.revision,signature:annotation.source.signature,credentialRevision:ai?.revision,confirmation:'CLASSIFICAR TEXTO COM MINHA OPENAI'});if(!live())return;ai=result.ai;sync(result.annotation);draw();$('creative-tags-status').textContent=(result.reused?'Sugestão reutilizada, sem nova chamada. ':'Sugestão salva. ')+(annotation.value.manual?'Sua classificação manual foi preservada.':'Revise os campos antes de adotar a classificação.');}
        catch(error){if(live())$('creative-tags-status').textContent=error.message;}finally{button.disabled=false;}
      };
      if(annotation.value?.suggestion)$('detail-content').insertAdjacentHTML('beforeend','<details><summary>Sugestão textual original da IA</summary>'+Object.entries(annotation.value.suggestion.tags).filter(([,v])=>v).map(([k,v])=>'<p>'+esc(({offer:'Oferta',approach:'Abordagem',hook:'Abertura',format:'Formato'})[k])+': '+esc(v)+'</p>').join('')+'</details>');
    };
    try{const result=await api('creative-tags?period='+period()+'&adId='+encodeURIComponent(adId));if(!live())return;annotation=result.annotation;aiEnabled=result.aiEnabled;ai=result.ai;draw();}catch(error){if(live())$('detail-content').textContent=error.message;}
  }
  document.addEventListener('click',e=>{const button=e.target.closest('[data-edit-tags]');if(button)void editCreativeTags(button.dataset.editTags);});
  function creatives(){
    const query=$('creative-search').value.trim().toLocaleLowerCase('pt-BR');
    const formatOf=r=>r.creative?.type||'UNKNOWN';
    const formatLabels={VIDEO:'Vídeo',PHOTO:'Imagem',SHARE:'Link / formato não informado',UNKNOWN:'Não informado'};
    const formatFilter=$('creative-format'),selectedFormat=formatFilter.value||'all';
    const formats=[...new Set(rows.map(formatOf))].sort();
    if(selectedFormat!=='all'&&!formats.includes(selectedFormat))formats.push(selectedFormat);
    formatFilter.replaceChildren(new Option('Todos os formatos','all'),...formats.map(value=>new Option(formatLabels[value]||value,value)));
    formatFilter.value=selectedFormat;
    const names={review:'Precisa de revisão',within_reference:'Dentro da referência',insufficient:'Amostra insuficiente',no_reference:'Sem referência de custo',unconfigured:'Sem objetivo definido'};
    const list=rows.filter(r=>(selectedFormat==='all'||formatOf(r)===selectedFormat)&&(r.name+' '+r.id).toLocaleLowerCase('pt-BR').includes(query)&&($('creative-goal').value==='all'||r.measurement?.goal===$('creative-goal').value)&&($('creative-assessment').value==='all'||r.assessment===$('creative-assessment').value)).sort((a,b)=>$('creative-sort').value==='spend'?b.spend-a.spend:(a.measurement?.goal||'').localeCompare(b.measurement?.goal||'')||($('creative-sort').value==='cost'?(a.measurement?.cost??Infinity)-(b.measurement?.cost??Infinity):(b.measurement?.result??-Infinity)-(a.measurement?.result??-Infinity)));
    $('creative-grid').innerHTML=list.length?list.map(r=>'<article class="creative"><div class="creative-image">'+(r.creative?.image?'<img loading="lazy" referrerpolicy="no-referrer" src="'+esc(r.creative.image)+'" alt="Criativo de '+esc(r.name)+'">':'Miniatura não disponibilizada pela Meta')+'</div><div class="creative-body">'+badge(r)+'<h3>'+esc(r.name)+'</h3><p>'+esc(names[r.assessment]||'Análise indisponível')+'</p><p>'+esc(r.creative?.title||'Texto do criativo não disponibilizado')+'</p><div class="mini-metrics"><span>Investimento<strong>'+money(r.spend)+'</strong></span><span>'+esc(r.measurement?.label||'Resultado')+'<strong>'+num(r.measurement?.result)+'</strong></span><span>Custo / '+(r.measurement?.costUnit===1000?'mil':'resultado')+'<strong>'+money(r.measurement?.cost)+'</strong></span></div><button class="secondary" data-detail="'+esc(r.id)+'">Ver anúncio</button></div></article>').join(''):'<p class="empty">Nenhum anúncio encontrado para estes filtros.</p>';
    document.querySelectorAll('#creative-grid .creative').forEach((card,i)=>{const r=list[i];card.insertAdjacentHTML('afterbegin','<label class="compare-check"><input type="checkbox" data-compare="'+esc(r.id)+'" '+(compared.has(r.id)?'checked':'')+'> Comparar</label>');});
    $('compare-count').textContent=compared.size;
    $('creative-filter-count').textContent=list.length+' de '+rows.length+' anúncios · formato informado pela Meta. A comparação mantém as peças selecionadas, mesmo fora do filtro.';
    if(!list.length){const clear=document.createElement('button');clear.className='secondary';clear.textContent='Limpar filtros';clear.onclick=()=>{$('creative-search').value='';$('creative-goal').value='all';$('creative-assessment').value='all';formatFilter.value='all';creatives();};$('creative-grid').append(clear);}
    document.querySelectorAll('#creative-grid .creative').forEach((card,i)=>card.querySelector('.creative-body').insertAdjacentHTML('beforeend','<button class="secondary" data-track-ad="'+esc(list[i].id)+'">Acompanhar teste</button>'));
    document.querySelectorAll('#creative-grid .creative').forEach((card,i)=>{
      const a=list[i].annotation;card.querySelector('.creative-body').insertAdjacentHTML('beforeend','<p class="muted">'+(a?.stale?'Classificação desatualizada: a peça mudou.':a?.tags?esc(Object.values(a.tags).filter(Boolean).join(' · ')):'Formato, oferta, abordagem e abertura ainda não classificados.')+'</p><button class="secondary" data-edit-tags="'+esc(list[i].id)+'">Classificar criativo</button>');
    });
    $('experiments-list').hidden=creativeMode!=='tests';
    $('creative-grid').hidden=creativeMode==='compare';$('creative-comparison').hidden=creativeMode!=='compare';
    const selected=rows.filter(r=>compared.has(r.id));
    $('creative-comparison').innerHTML=selected.length<2?'<div class="empty"><h3>Escolha pelo menos duas peças</h3><p>Na Galeria, marque Comparar em até quatro anúncios. Use o mesmo objetivo para comparar custos.</p></div>':'<div class="comparison-grid">'+selected.map(r=>'<article><div class="comparison-media">'+(r.creative?.image?'<img src="'+esc(r.creative.image)+'" alt="'+esc(r.name)+'" referrerpolicy="no-referrer">':'<span>Prévia não informada pela Meta</span>')+'</div><h3>'+esc(r.name)+'</h3><dl>'+[['Objetivo',r.measurement?.label||'Não informado'],['Investimento',money(r.spend)],['Resultados',num(r.measurement?.result)],[r.measurement?.costUnit===1000?'Custo por mil impressões':'Custo por resultado',money(r.measurement?.cost)],['CTR',num(r.ctr)],['Frequência',num(r.frequency)]].map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl><p>'+esc(names[r.assessment]||'Análise indisponível')+'</p><button class="secondary" data-detail="'+esc(r.id)+'">Detalhar anúncio</button><button data-variation="'+esc(r.id)+'">Preparar variação</button></article>').join('')+'</div><p class="muted">Comparação descritiva. Objetivos diferentes não são ranqueados entre si. CTR e frequência não comprovam o motivo de um resultado.</p>';
    $('creative-groups').hidden=creativeMode!=='groups';
    $('creative-comparison').querySelectorAll('.comparison-grid>article').forEach((card,i)=>{
      const a=selected[i].annotation;card.insertAdjacentHTML('beforeend','<dl>'+[['Formato',a?.tags?.format],['Oferta',a?.tags?.offer],['Abordagem',a?.tags?.approach],['Abertura',a?.tags?.hook]].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+esc(v||'Não classificado')+'</dd></div>').join('')+'</dl><p class="muted">'+(a?.stale?'A peça mudou; revise a classificação.':a?.provenance==='user'?'Classificação revisada pelo usuário.':a?.provenance==='ai_text'?'Sugestão de IA baseada somente no texto.':'Sem classificação.')+'</p><button class="secondary" data-edit-tags="'+esc(selected[i].id)+'">Classificar criativo</button>');
    });
    if(creativeMode==='groups'){
      $('creative-grid').hidden=true;$('creative-comparison').hidden=true;
      const groups=creativeGroups.filter(g=>(selectedFormat==='all'||g.ads.every(a=>rows.some(r=>r.id===a.id&&formatOf(r)===selectedFormat)))&&g.ads.some(a=>(a.name+' '+a.id+' '+(g.creativeId||'')).toLocaleLowerCase('pt-BR').includes(query))&&($('creative-goal').value==='all'||g.measurement.goal===$('creative-goal').value));
      groups.sort((a,b)=>$('creative-sort').value==='spend'?(b.spend??-1)-(a.spend??-1):(a.measurement.goal||'').localeCompare(b.measurement.goal||'')||($('creative-sort').value==='cost'?(a.measurement.cost??Infinity)-(b.measurement.cost??Infinity):(b.measurement.result??-Infinity)-(a.measurement.result??-Infinity)));
      $('creative-groups').innerHTML='<p class="muted">Agrupamento por ID do criativo e objetivo. Peças sem ID confiável permanecem separadas. O filtro de revisão se aplica aos anúncios individuais.</p>'+groups.map(g=>'<article class="creative-group"><div><span class="eyebrow">'+g.ads.length+' ANÚNCIO(S) · '+esc(g.creativeId?'CRIATIVO '+g.creativeId:'ID DA PEÇA INDISPONÍVEL')+'</span><h3>'+esc(g.name)+'</h3><p>'+esc(g.measurement.label)+' · '+money(g.spend)+' investidos · '+num(g.measurement.result)+' resultados · '+money(g.measurement.cost)+' '+(g.measurement.costUnit===1000?'por mil impressões':'por resultado')+' · CTR '+num(g.ctr)+'%</p><p class="muted">'+esc(g.limitation)+(!g.complete?' Há métricas ausentes em pelo menos um anúncio.':'')+'</p></div><details><summary>Ver '+g.ads.length+' anúncio(s) deste grupo</summary>'+g.ads.map(a=>'<div class="group-ad"><button class="secondary" data-detail="'+esc(a.id)+'">'+esc(a.name)+'</button><span>ID '+esc(a.id)+' · Campanha '+esc(a.campaignId||'não informada')+' · Conjunto '+esc(a.adsetId||'não informado')+'</span></div>').join('')+'</details></article>').join('');
      if(!groups.length)$('creative-groups').insertAdjacentHTML('beforeend','<p class="empty">Nenhum grupo encontrado.</p>');
    }
    if(creativeMode==='tests'){$('creative-grid').hidden=true;$('creative-comparison').hidden=true;void renderExperiments();}
    imageFallback();
  }
  function generationControls(){
    $('generate-text').disabled=!generationSettings?.enabled||generationInFlight.has(active)||proposals.some(item=>item.status==='generating')||!$('generation-consent').checked;
    $('new-generation').disabled=!generationSettings?.enabled||generationInFlight.has(active)||proposals.some(item=>item.status==='generating');
  }
  function proposalList(){
    const names={generating:'Gerando — consulte novamente para conferir',ready:'Texto salvo; confira a proposta',failed:'Geração interrompida',uncertain:'Resultado não confirmado; pode ter havido consumo'};
    $('proposals-list').innerHTML=proposals.length?proposals.map(item=>'<div class="draft-row"><div><strong>'+esc(item.proposal.content?.headline||item.proposal.prompt)+'</strong><p>'+esc(names[item.status]||item.status)+(item.status==='ready'?(item.proposal.media?' · imagem anexada':' · falta imagem'):'')+'</p><p class="muted">Versão '+item.revision+' · '+new Date(item.created).toLocaleString('pt-BR')+'</p>'+(item.proposal.error?'<p>'+esc(item.proposal.error)+'</p>':'')+'</div>'+(item.status==='ready'?'<button type="button" class="secondary" data-proposal="'+esc(item.id)+'">Conferir proposta</button>':'')+'</div>').join(''):'<p>Nenhuma proposta salva para esta conta.</p>';
    generationControls();
  }
  let reviewedContext=null;
  function conceptInput(){
    const selected=document.querySelector('input[name="creative-concept"]:checked');
    if(!selected)throw new Error('Escolha e revise um conceito antes de gerar.');
    return {template:selected.value,...Object.fromEntries(['name','approach','opening','visual'].map(k=>[k,$('concept-'+k).value]))};
  }
  function showConcepts(settings,context){
    reviewedContext={account:active,revision:context.revision};
    $('generation-context').innerHTML='<summary>Contexto que será enviado · versão '+context.revision+'</summary>'+Object.entries(context.value.business).filter(([,v])=>v).map(([k,v])=>'<p><strong>'+esc(({name:'Marca',offer:'Oferta',audience:'Público',tone:'Tom de voz',destination:'Destino',brandNotes:'Orientações da marca',objections:'Objeções'})[k]||k)+'</strong>: '+esc(v)+'</p>').join('');
    $('concept-options').innerHTML=(settings.conceptTemplates||[]).map(t=>'<label class="concept-choice"><input type="radio" name="creative-concept" value="'+esc(t.id)+'" required><strong>'+esc(t.name)+'</strong><span>'+esc(t.approach||'Defina a direção da peça com suas palavras.')+'</span></label>').join('');
    $('concept-fields').hidden=true;document.querySelectorAll('#concept-fields input,#concept-fields textarea').forEach(el=>{el.disabled=true;el.value='';});
    $('concept-options').onchange=e=>{const template=settings.conceptTemplates.find(t=>t.id===e.target.value);if(!template)return;for(const key of ['name','approach','opening','visual']){$('concept-'+key).disabled=false;$('concept-'+key).value=template[key];}$('concept-fields').hidden=false;$('generation-consent').checked=false;generationControls();};
  }
  async function loadProposals(generation){
    generationSettings=null;generationControls();$('generation-availability').textContent='Consultando disponibilidade…';
    try{
      const [result,context]=await Promise.all([api('creative-proposals'),api('workspace')]);if(generation!==run)return;
      proposals=result.proposals;generationSettings=result.capabilities;
      showConcepts(generationSettings,context);
      $('generation-availability').textContent=generationSettings.enabled?'Provedor: '+generationSettings.provider+' · modelo '+generationSettings.model+' · seu limite de textos: '+generationSettings.dailyLimit+' solicitações por dia UTC · até '+generationSettings.maxOutputTokens+' tokens de saída por solicitação. Nome, oferta e destino precisam estar salvos em Configurações.':'Conecte sua própria chave em Minha OpenAI para gerar. O consumo será cobrado diretamente na sua conta OpenAI, nunca na conta do administrador.';
      proposalList();
    }catch(error){if(generation!==run)return;$('generation-availability').textContent=error.message+' Use Consultar propostas para tentar novamente.';generationSettings=null;generationControls();}
  }
  function editProposal(item){
    clearMediaUrls();
    const p=item.proposal.content,captured=active;
    const editor=$('proposal-editor');editor.hidden=false;
    const fields=[['headline','Título',120,2],['body','Texto principal',4000,5],['description','Descrição',300,2],['rationale','Por que testar esta ideia',1500,3],['visualBrief','Mídia a produzir',2000,3]];
    editor.innerHTML='<h3>Conferir proposta — versão '+item.revision+'</h3><p class="muted">Proposta gerada para '+esc(item.proposal.business.name)+' com contexto versão '+item.proposal.contextRevision+'. Revise os fatos. O texto não está aprovado para publicação.</p><form id="edit-creative-form">'+fields.map(([key,label,max,rows])=>'<label>'+label+'<textarea id="proposal-'+key+'" maxlength="'+max+'" rows="'+rows+'" required>'+esc(p[key])+'</textarea></label>').join('')+'<label>Destino<input id="proposal-destination" type="url" maxlength="2000" value="'+esc(p.destination)+'" required></label><label>Informações a conferir (uma por linha)<textarea id="proposal-claims" rows="3" maxlength="3010">'+esc(p.claimsToVerify.join('\n'))+'</textarea></label><button type="submit">Salvar nova versão do texto</button> <button id="close-proposal" type="button" class="secondary">Fechar edição</button><p id="proposal-feedback" role="status"></p></form><div class="proposal-preview"><h3>'+esc(p.headline)+'</h3><p>'+esc(p.body)+'</p><p>'+esc(p.description)+'</p><p>Destino: '+esc(p.destination)+'</p><p class="muted">Prévia do texto salvo. Mídia ainda não gerada; este conteúdo não foi publicado.</p></div>';
    editor.querySelector('.proposal-preview .muted').textContent='Prévia da versão salva. A imagem e o destino devem ser conferidos antes de publicar.';
    if(item.proposal.concept){const c=item.proposal.concept;editor.insertAdjacentHTML('afterbegin','<details class="concept-snapshot" open><summary>Conceito escolhido: '+esc(c.name)+'</summary><p>Abordagem: '+esc(c.approach)+'</p><p>Abertura: '+esc(c.opening)+'</p><p>Direção visual: '+esc(c.visual)+'</p><p class="muted">Direção revisada pelo usuário. Não é previsão de desempenho.</p></details>');}
    if(item.proposal.lineage){const l=item.proposal.lineage;editor.insertAdjacentHTML('afterbegin','<div class="notice"><strong>Variação vinculada ao anúncio '+esc(l.adId)+'</strong><p>Hipótese: '+esc(l.hypothesis)+'</p><p>Critério: '+esc(l.criterion)+'</p>'+(l.experimentId?'<p>Teste '+esc(l.experimentId)+' · versão '+l.experimentRevision+'</p>':'')+'</div>');}
    const textDetails=document.createElement('details'),textSummary=document.createElement('summary');textSummary.textContent='Editar texto e conferir informações';textDetails.className='proposal-text-details';
    const textForm=$('edit-creative-form');textForm.before(textDetails);textDetails.append(textSummary,textForm);
    editor.querySelector('.proposal-preview').insertAdjacentHTML('afterbegin','<div id="proposal-image-preview"><p>Carregando imagem…</p></div>');
    editor.insertAdjacentHTML('beforeend','<section class="proposal-media" aria-labelledby="proposal-media-title"><h3 id="proposal-media-title">Imagem do anúncio</h3><p>Envie uma mídia oficial que você tem autorização para usar. PNG ou JPEG, até 5 MB. A imagem fica restrita a esta conta.</p><form id="media-upload"><label>Arquivo de imagem<input id="media-file" type="file" accept="image/png,image/jpeg" required></label><button type="submit" class="secondary">Enviar e usar imagem</button></form><div id="media-library"></div><p id="media-feedback" role="status"></p></section><section id="publication-review"><h3>Publicação</h3><p>Conferindo disponibilidade…</p></section><section id="publication-history"><h3>Resultado das publicações</h3><div id="publication-results" aria-live="polite"></div></section>');
    const mediaSection=editor.querySelector('.proposal-media'),mediaDetails=document.createElement('details'),mediaSummary=document.createElement('summary');mediaSummary.textContent=item.proposal.media?'Trocar imagem':'Anexar imagem';mediaDetails.open=!item.proposal.media;mediaSection.before(mediaDetails);mediaDetails.append(mediaSummary,mediaSection);mediaDetails.className='proposal-media-details';
    mediaDetails.insertAdjacentHTML('afterend','<details id="image-generation-panel"><summary>Criar imagem com IA usando este material</summary><div id="image-generation-content">Consultando provedor…</div></details>');
    editor.querySelector('h3').tabIndex=-1;editor.querySelector('h3').focus();
    $('close-proposal').onclick=()=>{editor.hidden=true;};
    $('edit-creative-form').onsubmit=async event=>{
      event.preventDefault();const form=event.currentTarget,button=form.querySelector('button[type="submit"]');button.disabled=true;
      const content=Object.fromEntries(fields.map(([key])=>[key,$('proposal-'+key).value]));
      content.destination=$('proposal-destination').value;content.claimsToVerify=$('proposal-claims').value.split('\n').map(v=>v.trim()).filter(Boolean);
      try{const result=await api('edit-creative',{account:captured,id:item.id,revision:item.revision,content});if(active!==captured||!form.isConnected)return;proposals=proposals.map(p=>p.id===item.id?result.proposal:p);proposalList();editProposal(result.proposal);$('proposal-feedback').textContent='Nova versão salva. Nenhum anúncio foi publicado.';}
      catch(error){if(active===captured&&form.isConnected){$('proposal-feedback').textContent=error.message;button.disabled=false;}}
    };
    $('edit-creative-form').addEventListener('input',()=>{editor.dataset.dirty='true';editor.dataset.textDirty='true';$('publication-review').querySelectorAll('button,input,select').forEach(e=>e.disabled=true);$('proposal-feedback').textContent='Texto alterado. Salve a nova versão para atualizar a prévia e revisar a publicação.';});
    delete editor.dataset.dirty;
    delete editor.dataset.textDirty;
    void proposalMedia(item,captured,editor);
    void publicationReview(item,captured,editor);
    void imageProposal(item,captured,editor);
  }
  async function imageProposal(item,captured,editor){
    const panel=$('image-generation-content'),current=()=>active===captured&&panel.isConnected;
    try{
      const settings=await api('generate-image');if(!current())return;
      if(!settings.enabled){panel.textContent='Geração de imagens ainda não habilitada neste ambiente.';return;}
      if(!item.proposal.media){panel.textContent='Anexe primeiro uma foto ou material oficial. O gerador usará essa imagem como referência.';return;}
      panel.innerHTML='<p>Provedor: '+esc(settings.provider)+' · '+esc(settings.model)+' · qualidade '+esc(settings.quality)+' · 1024 × 1024. Limite do serviço: '+settings.dailyLimit+' imagens por dia UTC.</p><p>A proposta original será preservada. A nova imagem precisa de revisão; o gerador pode alterar detalhes da marca.</p><form id="generate-image-form"><label>Como deve ficar a nova imagem?<textarea id="image-prompt" maxlength="2000" rows="3" required>'+esc(item.proposal.content.visualBrief)+'</textarea></label><label class="confirmation"><input id="image-consent" type="checkbox" required>Autorizo enviar esta imagem e o contexto da proposta ao provedor, com consumo de créditos.</label><button id="generate-image-button" type="submit" disabled>Gerar nova imagem</button><p id="image-feedback" role="status"></p></form>';
      const form=$('generate-image-form'),button=$('generate-image-button');
      const controls=()=>{if(current())button.disabled=!!editor.dataset.dirty||generationInFlight.has(captured)||!$('image-consent').checked;};
      $('image-consent').onchange=controls;
      form.addEventListener('input',event=>{if(event.target.id==='image-prompt'){$('image-consent').checked=false;controls();}});
      form.onsubmit=async event=>{
        event.preventDefault();controls();if(button.disabled)return;
        const input={account:captured,id:item.id,revision:item.revision,prompt:$('image-prompt').value,policyId:settings.policyId,confirmation:'GERAR IMAGEM'},key=JSON.stringify(input);
        if(!imageRequests.has(key))imageRequests.set(key,{...input,requestId:crypto.randomUUID()});
        generationInFlight.add(captured);controls();generationControls();$('image-feedback').textContent='Gerando imagem. O resultado ficará salvo nas propostas; não é necessário repetir o pedido.';
        try{
          const result=await api('generate-image',imageRequests.get(key));if(!current())return;
          proposals=[result.proposal,...proposals.filter(p=>p.id!==result.proposal.id)];proposalList();$('proposals-history').open=true;
          if(result.proposal.status==='ready'){editProposal(result.proposal);$('proposal-feedback').textContent='Nova imagem salva em uma proposta separada. Confira marca, imagem, texto e destino antes de publicar.';}
          else $('image-feedback').textContent=result.proposal.proposal.error||'Resultado ainda não confirmado. Use Consultar propostas; não repetiremos automaticamente.';
        }catch(error){if(current())$('image-feedback').textContent=error.message+' Consulte as propostas antes de gerar novamente.';}
        finally{generationInFlight.delete(captured);if(current())controls();generationControls();}
      };
    }catch(error){if(current())panel.textContent=error.message;}
  }
  async function mediaFile(id,captured){
    const session=await window.memberDb?.restore();if(!session?.access_token)throw new Error('Entre na plataforma para consultar a imagem.');
    const response=await fetch(base+'/media-file?id='+encodeURIComponent(id)+'&account='+encodeURIComponent(captured),{headers:{Authorization:'Bearer '+session.access_token}});
    if(!response.ok)throw new Error('Imagem indisponível. Consulte a proposta novamente.');
    return response.blob();
  }
  async function proposalMedia(item,captured,editor){
    const preview=$('proposal-image-preview'),form=$('media-upload'),feedback=$('media-feedback'),library=$('media-library');
    const current=()=>active===captured&&form.isConnected;
    const attach=async id=>{
      const response=await api('attach-media',{account:captured,id:item.id,revision:item.revision,mediaId:id});
      if(!current())return;proposals=proposals.map(p=>p.id===item.id?response.proposal:p);proposalList();editProposal(response.proposal);$('media-feedback').textContent='Imagem salva na nova versão. Confira novamente texto, imagem e destino.';
    };
    form.onsubmit=async event=>{
      event.preventDefault();const button=form.querySelector('button');button.disabled=true;feedback.textContent='Validando e enviando imagem…';
      try{
        if(editor.dataset.dirty)throw new Error('Salve primeiro as alterações do texto.');
        const file=form.querySelector('input').files[0];if(!file||file.size>5*1024*1024)throw new Error('Escolha uma imagem de até 5 MB.');
        const local=URL.createObjectURL(file),image=new Image();
        try{image.src=local;await image.decode();if(image.width<100||image.height<100||image.width>4096||image.height>4096)throw new Error('Dimensões fora do limite. Use de 100 a 4.096 pixels por lado.');}finally{URL.revokeObjectURL(local);}
        const session=await window.memberDb?.restore();if(!session?.access_token)throw new Error('Entre na plataforma para enviar a imagem.');
        const response=await fetch(base+'/media?account='+encodeURIComponent(captured),{method:'POST',headers:{Authorization:'Bearer '+session.access_token,'Content-Type':file.type||'application/octet-stream'},body:file});
        const result=await response.json();if(!response.ok)throw new Error(result.error||'Não foi possível enviar a imagem.');
        if(current())await attach(result.media.id);
      }catch(error){if(current()){feedback.textContent=error.message;button.disabled=false;}}
    };
    if(item.proposal.media){
      try{
        const blob=await mediaFile(item.proposal.media.id,captured);if(!current())return;
        const url=URL.createObjectURL(blob);mediaUrls.add(url);const image=new Image();image.alt='Imagem salva na versão '+item.revision+' da proposta';image.src=url;image.className='saved-proposal-image';
        await image.decode();if(!current())return;preview.replaceChildren(image);preview.dataset.loaded='true';
        const visual=document.createElement('details');visual.className='visual-editor-panel';visual.innerHTML='<summary>Editar composição e formatos</summary><div class="visual-editor-host"></div>';preview.after(visual);
        let mounted=false;visual.ontoggle=async()=>{
          if(!visual.open||mounted)return;
          const host=visual.querySelector('div');
          if(editor.dataset.dirty){host.textContent='Salve as alterações do texto antes de abrir a composição.';return;}
          mounted=true;host.textContent='Carregando editor…';
          try{const {mountVisualEditor}=await import('./visual-editor.js');if(!current())return;await mountVisualEditor(host,{proposal:item.proposal,isCurrent:()=>current()&&host.isConnected,loadImage:id=>mediaFile(id,captured),onDirty:()=>{editor.dataset.dirty='true';$('publication-review').querySelectorAll('button,input,select').forEach(el=>el.disabled=true);if(!editor.dataset.textDirty)$('edit-creative-form').querySelectorAll('input,textarea,button[type="submit"]').forEach(el=>el.disabled=true);},save:async(blob,composition)=>{
            if(editor.dataset.textDirty)throw new Error('Há texto não salvo. Salve o texto e reabra a composição antes de continuar.');
            const session=await window.memberDb.restore();if(!session?.access_token)throw new Error('Entre novamente para salvar.');
            const response=await fetch(base+'/media?account='+encodeURIComponent(captured),{method:'POST',headers:{Authorization:'Bearer '+session.access_token,'Content-Type':'image/png'},body:blob}),result=await response.json();if(!response.ok)throw new Error(result.error||'Não foi possível salvar a imagem.');if(!current())return;
            const saved=await api('attach-media',{account:captured,id:item.id,revision:item.revision,mediaId:result.media.id,composition});if(!current())return;proposals=proposals.map(p=>p.id===item.id?saved.proposal:p);proposalList();editProposal(saved.proposal);$('proposal-editor').insertAdjacentHTML('afterbegin','<p class="notice" role="status">Composição salva em nova versão. Confira a imagem exportada antes de publicar.</p>');
          }});}catch(error){if(current()){host.textContent=error.message;mounted=false;}}
        };
        if(item.proposal.visualHistory?.length){const history=document.createElement('details');history.innerHTML='<summary>Versões visuais anteriores: '+item.proposal.visualHistory.length+'</summary>'+item.proposal.visualHistory.map((h,i)=>'<p>Versão '+h.revision+' · '+esc(h.composition?.format||'imagem original')+' · '+esc(new Date(h.at).toLocaleString('pt-BR'))+'</p><button type="button" class="secondary" data-restore-visual="'+i+'">Restaurar visual da versão '+h.revision+'</button>').join('');visual.after(history);history.querySelectorAll('button').forEach(button=>button.onclick=async()=>{
          if(editor.dataset.dirty){message('Salve suas alterações antes de restaurar uma versão.',true);return;}button.disabled=true;
          try{const h=item.proposal.visualHistory[Number(button.dataset.restoreVisual)],response=await api('attach-media',{account:captured,id:item.id,revision:item.revision,mediaId:h.media.id,...(h.composition?{composition:h.composition}:{})});if(!current())return;proposals=proposals.map(p=>p.id===item.id?response.proposal:p);proposalList();editProposal(response.proposal);message('Visual restaurado em uma nova versão. Revise antes de publicar.');}catch(error){if(current()){message(error.message,true);button.disabled=false;}}
        });}
        const event=new Event('media-ready');editor.dispatchEvent(event);
      }catch(error){if(current())preview.textContent=error.message;}
    }else preview.textContent='Ainda falta anexar a imagem do anúncio.';
    try{
      const result=await api('media');if(!current())return;
      library.innerHTML=result.media.length?'<label>Ou use uma imagem já enviada<select id="saved-media"><option value="">Escolha uma imagem</option>'+result.media.map((m,index)=>'<option value="'+esc(m.id)+'">Imagem '+(index+1)+' · '+m.width+' × '+m.height+' · '+new Date(m.created).toLocaleString('pt-BR')+'</option>').join('')+'</select></label><button type="button" class="secondary" id="use-saved-media">Usar imagem selecionada</button>':'';
      if($('use-saved-media'))$('use-saved-media').onclick=async()=>{try{if(editor.dataset.dirty)throw new Error('Salve primeiro as alterações do texto.');if(!$('saved-media').value)throw new Error('Selecione uma imagem.');await attach($('saved-media').value);}catch(error){if(current())feedback.textContent=error.message;}};
    }catch(error){if(current())feedback.textContent=error.message;}
  }
  async function publicationHistory(captured,target){
    try{
      const result=await api('publications');if(active!==captured||!target.isConnected)return;
      const status={checking:'Validando',uploading:'Enviando imagem',creating_creative:'Criando criativo',creating_ad:'Criando anúncio pausado',verifying:'Conferindo na Meta',paused:'Pausado na Meta',deleted:'Teste excluído',failed:'Não publicado',uncertain:'Resultado sem confirmação',cleanup_pending:'Exclusão pendente'};
      target.innerHTML=result.publications.length?result.publications.map(p=>'<div class="draft-row"><div><strong>'+esc(status[p.status]||p.status)+'</strong><p>'+esc(p.proposal.message||'Operação em andamento. Consulte novamente para conferir.')+'</p><p class="muted">Versão '+p.revision+' · '+new Date(p.created).toLocaleString('pt-BR')+(p.proposal.remote.adId?' · ID Meta '+esc(p.proposal.remote.adId):'')+'</p></div>'+(!['paused','deleted','failed'].includes(p.status)?'<button class="secondary" data-verify-publication="'+esc(p.id)+'">'+(p.proposal.mode==='test_delete'?'Verificar e concluir exclusão':'Verificar na Meta')+'</button>':'')+'</div>').join(''):'<p>Nenhuma publicação nesta conta.</p>';
      target.querySelectorAll('[data-verify-publication]').forEach(button=>button.onclick=async()=>{
        button.disabled=true;try{await api('verify-publication',{account:captured,id:button.dataset.verifyPublication});if(active===captured)await publicationHistory(captured,target);}catch(error){if(active===captured&&target.isConnected){button.disabled=false;message(error.message,true);}}
      });
      return result.publications;
    }catch(error){if(active===captured&&target.isConnected)target.textContent=error.message;}
  }
  async function publicationReview(item,captured,editor){
    const section=$('publication-review'),results=$('publication-results');
    const current=()=>active===captured&&section.isConnected;
    try{
      const [targets,history]=await Promise.all([api('publication-targets'),publicationHistory(captured,results)]);if(!current())return;
      if(history?.some(p=>p.proposal.creativeId===item.id&&p.revision===item.revision)){
        section.innerHTML='<h3>Versão já enviada</h3><p>Esta versão está bloqueada para edição. Confira o resultado da operação abaixo.</p>';
        editor.querySelectorAll('#edit-creative-form input,#edit-creative-form textarea,#edit-creative-form button[type=submit],#media-upload input,#media-upload button,#media-library select,#media-library button').forEach(e=>e.disabled=true);return;
      }
      if(!targets.enabled){section.innerHTML='<h3>Publicação</h3><p>Publicação ainda não habilitada neste ambiente. Texto e imagem podem ser preparados e revisados.</p>';return;}
      if(!targets.pages.length||!targets.adsets.length){
        section.innerHTML='<h3>Falta liberar um ativo na Meta</h3><p>'+(!targets.pages.length?'A conexão não retornou nenhuma página autorizada para esta conta. Atualize a conexão e confira a atribuição da página no portfólio empresarial.':'Nenhum conjunto compatível com anúncio de site está disponível nesta conta.')+'</p><button id="publication-settings" class="secondary">Abrir configurações</button>';
        $('publication-settings').onclick=()=>{view='connection';render();};return;
      }
      if(!item.proposal.media||item.proposal.content.claimsToVerify.length){section.innerHTML='<h3>Publicação</h3><p>Antes de publicar, anexe uma imagem e confira as informações pendentes. Depois de verificá-las, remova as pendências e salve o texto.</p>';return;}
      const options=(rows,label)=>'<option value="">'+label+'</option>'+rows.map(r=>'<option value="'+esc(r.id)+'">'+esc(r.name)+(r.campaign?' · '+esc(r.campaign.name):'')+'</option>').join('');
      section.innerHTML='<h3>Revisar publicação</h3><p>Conta: '+esc(account()?.name)+' · versão '+item.revision+'. O anúncio será criado pausado, sem ativar a veiculação. Orçamento, público e posicionamentos do conjunto não serão alterados.</p><form id="publish-creative"><label>Conjunto de anúncios (destino: site)<select id="publish-adset" required>'+options(targets.adsets,'Escolha o conjunto')+'</select></label><label>Página do Facebook<select id="publish-page" required>'+options(targets.pages,'Escolha a página')+'</select></label><p id="publish-instagram" class="muted"></p><label>Após criar<select id="publish-mode"><option value="test_delete">Teste: criar pausado e excluir imediatamente</option><option value="paused">Manter pausado para conferir no Gerenciador</option></select></label><p id="publish-destination">Destino: '+esc(item.proposal.content.destination)+'</p><label class="confirmation"><input id="publish-consent" type="checkbox" required>Conferi a imagem, o texto, o destino e os ativos desta versão. Autorizo a operação selecionada acima.</label><button id="publish-button" type="submit" disabled>Criar teste pausado e excluir</button><p id="publish-feedback" role="status"></p></form>';
      const form=$('publish-creative'),button=$('publish-button'),consent=$('publish-consent');let sending=false;
      const controls=()=>{if(!current())return;button.disabled=sending||!!editor.dataset.dirty||!consent.checked||!$('publish-adset').value||!$('publish-page').value||$('proposal-image-preview')?.dataset.loaded!=='true';};
      editor.addEventListener('media-ready',controls,{once:true});
      form.addEventListener('change',event=>{
        if(event.target!==consent)consent.checked=false;
        const page=targets.pages.find(p=>p.id===$('publish-page').value);
        $('publish-instagram').textContent=page?.instagram?'Instagram vinculado: '+(page.instagram.username||page.instagram.id)+'. O acesso será conferido novamente na Meta.':'Nenhum Instagram vinculado informado para esta página.';
        button.textContent=$('publish-mode').value==='test_delete'?'Criar teste pausado e excluir':'Criar anúncio pausado';controls();
      });
      controls();
      form.onsubmit=async event=>{
        event.preventDefault();if(button.disabled)return;
        const mode=$('publish-mode').value,page=targets.pages.find(p=>p.id===$('publish-page').value);
        const payload={account:captured,id:item.id,revision:item.revision,mode,adsetId:$('publish-adset').value,pageId:page.id,instagramId:page.instagram?.id||null,confirmation:mode==='test_delete'?'PUBLICAR PAUSADO E EXCLUIR':'PUBLICAR PAUSADO'};
        sending=true;controls();form.querySelectorAll('input,select').forEach(e=>e.disabled=true);$('publish-feedback').textContent='Publicando pausado'+(mode==='test_delete'?' e preparando a exclusão imediata':'')+'…';
        try{
          const result=await api('publications',payload);if(!current())return;
          $('publish-feedback').textContent=result.publication.proposal.message||'Consulte o resultado abaixo.';
          // A confirmed revision is immutable, even if an upstream step fails.
          editor.querySelectorAll('#edit-creative-form input,#edit-creative-form textarea,#edit-creative-form button[type=submit],#media-upload input,#media-upload button,#media-library select,#media-library button').forEach(e=>e.disabled=true);
        }catch(error){if(current())$('publish-feedback').textContent=error.message+' Consulte o resultado abaixo antes de tentar outra operação.';}
        finally{if(current())await publicationHistory(captured,results);}
      };
    }catch(error){if(current())section.innerHTML='<h3>Publicação</h3><p>'+esc(error.message)+' Feche e abra esta proposta para consultar novamente.</p>';}
  }
  function renderToday(){
    if(!today)return;
    $('today-explanation').textContent=!workspace?.value.goal?'Escolha o objetivo do resumo em Configurações. As campanhas mantêm seus próprios objetivos.':today.explanation||'Compare os dados antes de preparar um ajuste. Referências definidas por você; análise por regras.';
    const commercialItems=commercial?.analysis.recommendations||[];
    const all=recommendationList(),dismissed=r=>board?.value.decisions.some(d=>d.key===recommendationKey(r));
    const adjustment=r=>drafts.find(d=>d.proposal.sourceRecommendation?.key===recommendationKey(r));
    const tracking=r=>{const d=adjustment(r);return d&&!['cancelled','failed'].includes(d.execution?.status||d.status);};
    const pending=all.filter(r=>!dismissed(r)&&!tracking(r));
    $('decision-summary').textContent=pending.length?pending.length+' recomendações com evidência para revisar nesta conta.':'Nenhuma recomendação sustentada pelas referências atuais. Confira os dados e as configurações.';
    $('decision-stats').innerHTML=[['Para revisar',pending.length],['Descartadas',all.filter(dismissed).length],['Ajustes preparados',drafts.length]].map(([label,count])=>'<div><strong>'+count+'</strong><span>'+label+'</span></div>').join('');
    $('priority-cards').innerHTML=pending.slice(0,3).map((r,i)=>'<article><span class="eyebrow">PRIORIDADE '+(i+1)+' · '+esc(r.source)+'</span><h3>'+esc(r.name)+'</h3><p>'+esc(r.title)+'</p><button class="secondary" '+(r.action==='inspect_commercial'?'data-commercial':'data-detail')+'="'+esc(r.assetId)+'">Conferir evidência</button></article>').join('');
    const recommended=all.filter(r=>(queueMode==='dismissed'?dismissed(r):queueMode==='tracking'?!dismissed(r)&&tracking(r):!dismissed(r)&&!tracking(r))&&(r.name+' '+r.title).toLocaleLowerCase('pt-BR').includes(queueQuery));
    $('today-recommendations').hidden=queueMode==='reviews';$('drafts-history').open=queueMode==='reviews';
    $('today-recommendations').innerHTML=recommended.map(r=>{
      const crm=r.action==='inspect_commercial';
      const evidence=crm?r.evidence:num(r.result)+' '+r.resultLabel.toLowerCase()+' · '+money(r.spend)+' investidos';
      const value=crm?(r.unit==='percent'?num(r.observed)+'% · referência '+num(r.reference)+'%':money(r.observed)+' por qualificado · referência '+money(r.reference)):money(r.cost)+' por '+(r.costUnit===1000?'mil impressões':'resultado')+' · referência '+money(r.targetCost);
      return '<article class="recommendation"><div><span class="eyebrow">'+esc(r.source)+'</span><h3>'+esc(r.title)+'</h3><p>'+esc(r.name)+'</p></div><div><p><strong>'+esc(value)+'</strong></p><p class="evidence">'+esc(evidence)+'</p><p class="muted">'+date(r.start)+' a '+date(r.end)+'. '+esc(r.limitation)+'</p></div><div class="queue-actions"><button '+(crm?'data-commercial':'data-detail')+'="'+esc(r.assetId)+'">'+(crm?'Conferir funil':'Revisar ajuste')+'</button><button class="secondary" data-decision="'+esc(recommendationKey(r))+'" '+(!board?'disabled':'')+'>'+(dismissed(r)?'Reabrir':'Descartar')+'</button></div></article>';
    }).join('')||'<p class="empty">Nenhuma recomendação neste filtro.</p>';
    $('today-explanation').textContent='Ordem: alertas comerciais primeiro; depois, diferença de custo em relação à sua referência. As três prioridades aparecem acima; a fila abaixo mantém todas as recomendações. Nenhuma ação automática.';
    if(today.unconfigured.length)$('today-explanation').textContent+=' '+today.unconfigured.length+' campanhas sem objetivo compatível: defina a referência nos detalhes.';
    if(!workspace?.value.goal||workspace.value.targetCost===null)$('today-explanation').textContent+=' Use Configuração guiada no topo para definir objetivo e referência.';
    renderDrafts();
    for(const target of [$('priority-cards'),$('today-recommendations')])target.querySelectorAll('[data-detail]').forEach(button=>{const r=all.find(r=>r.assetId===button.dataset.detail&&r.source==='Meta Ads');if(r?.key)button.dataset.recommendation=r.key;});
    $('today-recommendations').querySelectorAll('article').forEach((article,i)=>{const d=adjustment(recommended[i]);if(d)article.insertAdjacentHTML('beforeend','<p class="notice">Ajuste vinculado: '+esc(draftStatus[d.execution?.status||d.status]||d.status)+'. Confirmação do valor não comprova melhora de resultado.</p><button class="secondary" data-draft="'+esc(d.id)+'">Abrir revisão vinculada</button>');});
    $('decision-dependencies').innerHTML=(today.blocked||[]).length?'<details><summary>Avaliações aguardando dados ou configuração: '+today.blocked.length+'</summary><p>Não são recomendações de alteração. Resolva a dependência ou aguarde dados suficientes.</p>'+today.blocked.map(r=>'<article><h3>'+esc(r.name)+'</h3><p>'+esc(r.reason)+'</p><button class="secondary" data-detail="'+esc(r.assetId)+'">Conferir campanha</button></article>').join('')+'</details>':'';
  }
  function renderDrafts(){
    $('drafts-list').innerHTML=drafts.length?drafts.map(d=>'<div class="draft-row"><div><strong>'+esc(d.proposal.name)+'</strong><p class="muted">'+esc(draftStatus[d.execution?.status||d.status]||d.status)+' · '+new Date(d.created).toLocaleString('pt-BR')+'</p></div><button class="secondary" data-draft="'+esc(d.id)+'">Ver revisão</button></div>').join(''):'<p>Nenhum ajuste preparado para esta conta.</p>';
  }
  function fillWorkspace(){
    if(!workspace)return;
    const value=workspace.value;
    $('workspace-goal').value=value.goal||'';$('workspace-target').value=value.targetCost??'';$('workspace-sample').value=value.minResults;
    document.querySelectorAll('[name="business-day"]').forEach(input=>input.checked=value.calendar.weekdays.includes(Number(input.value)));
    $('maturation-days').value=value.calendar.maturationDays;
    $('commercial-enabled').checked=value.commercial?.enabled===true;
    for(const [id,key] of [['qualified-target','targetQualifiedCost'],['meeting-reference','minMeetingRate'],['sale-reference','minSaleRate']])$(id).value=value.commercial?.[key]??'';
    for(const key of Object.keys(value.business))if($('business-'+key))$('business-'+key).value=value.business[key];
    $('workspace-feedback').textContent='';
  }
  function showDraft(d){
    const p=d.proposal,format=v=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:p.currency}).format(v/100);
    $('detail-title').textContent='Revisão: '+p.name;
    const status=d.execution?.status||d.status,captured=active;
    $('detail-content').innerHTML='<p class="notice">'+esc(draftStatus[status]||status)+'</p><dl class="detail-data"><div><dt>Orçamento diário consultado</dt><dd>'+format(p.beforeMinor)+'</dd></div><div><dt>Orçamento diário proposto</dt><dd>'+format(p.afterMinor)+'</dd></div></dl><p>'+esc(p.reason)+'</p><p class="muted">Consulta em '+new Date(p.capturedAt).toLocaleString('pt-BR')+'. A conta e o valor atual serão conferidos antes da execução.</p>'+(d.execution?.result?.message?'<p role="status">'+esc(d.execution.result.message)+'</p>':'')+'<div id="draft-error" role="alert"></div>'+(status==='draft'&&executionAvailable?'<form id="execution-form"><label class="confirmation"><input id="execution-consent" type="checkbox" required>Confirmo alterar o orçamento diário de '+format(p.beforeMinor)+' para '+format(p.afterMinor)+' na conta '+esc(account()?.name||captured)+'.</label><button id="execute-proposal" disabled>Aplicar orçamento na Meta</button></form>':'')+(status==='draft'?'<p class="muted">'+(executionAvailable?'Esta ação altera o investimento configurado na Meta.':'Execução não habilitada neste ambiente. O rascunho não altera a Meta.')+'</p><button class="secondary" id="cancel-proposal">Cancelar rascunho</button>':'')+(['checking','sending','uncertain'].includes(status)?'<button class="secondary" id="verify-proposal">Verificar na Meta</button>':'');
    if(p.sourceRecommendation){const r=p.sourceRecommendation.snapshot;$('detail-content').insertAdjacentHTML('afterbegin','<details class="recommendation-origin" open><summary>Origem: '+esc(r.title)+'</summary><p>'+esc(r.evidence)+'</p><p>'+date(r.start)+' a '+date(r.end)+' · contexto versão '+p.sourceRecommendation.contextRevision+' · '+esc(r.currency||'moeda não informada')+'</p><p class="muted">Evidência preservada da recomendação. Editar a proposta não atualiza esse diagnóstico histórico.</p></details>');}
    if(status==='succeeded'){
      const node=document.createElement('section');node.id='budget-followup';$('detail-content').append(node);
      const current=()=>active===captured&&node.isConnected;
      const render=data=>{
        if(!current())return;
        const snapshot=s=>'<p>'+date(s.start)+' a '+date(s.end)+' · '+esc(s.measurement?.label||'Objetivo indisponível')+'</p><dl class="detail-data"><div><dt>Investimento</dt><dd>'+money(s.spend)+'</dd></div><div><dt>Resultados Meta</dt><dd>'+num(s.measurement?.result)+'</dd></div><div><dt>Custo '+(s.measurement?.costUnit===1000?'por mil impressões':'por resultado')+'</dt><dd>'+money(s.measurement?.cost)+'</dd></div></dl>';
        node.innerHTML='<h3>Acompanhamento do ajuste</h3>'+(data.baseline?'<details><summary>Dados consultados ao preparar a proposta</summary>'+snapshot(data.baseline)+'</details>':'<p>Este ajuste antigo não possui baseline de desempenho salvo.</p>')+(data.observations.length?data.observations.map(s=>'<article><h4>Observação de '+esc(new Date(s.at).toLocaleString('pt-BR'))+'</h4>'+snapshot(s)+'<p class="muted">'+esc(s.limitation)+'</p></article>').join(''):'<p>Nenhuma observação posterior salva.</p>')+'<p role="status">'+esc(data.message||'')+'</p><button class="secondary" id="observe-budget">Consultar desempenho após o ajuste</button><p class="muted">Consulta somente leitura na Meta; não altera orçamento nem consome IA.</p>';
        $('observe-budget').onclick=()=>load(true);
      };
      const load=async observe=>{
        if(!current())return;
        if($('observe-budget'))$('observe-budget').disabled=true;
        try{render(await api(observe?'budget-followup':'budget-followup?id='+encodeURIComponent(d.id),observe?{account:captured,id:d.id}:undefined));}
        catch(error){if(current()){node.innerHTML='<p role="alert">'+esc(error.message)+'</p><button class="secondary" id="retry-followup">Tentar consulta novamente</button>';$('retry-followup').onclick=()=>load(observe);}}
      };
      void load(false);
    }
    if(!$('detail').open)$('detail').showModal();
    if(status==='draft')$('cancel-proposal').insertAdjacentHTML('beforebegin','<button class="secondary" id="edit-proposal">Editar proposta</button> ');
    const accept=result=>{if(active!==captured)return;const updated={...result.draft,execution:result.execution};drafts=drafts.map(item=>item.id===d.id?updated:item);cache.clear();showDraft(updated);renderDrafts();if(today)renderToday();};
    const lockReview=()=>{for(const id of ['execute-proposal','execution-consent','edit-proposal','cancel-proposal'])if($(id))$(id).disabled=true;};
    if($('edit-proposal'))$('edit-proposal').onclick=()=>{
      // Remove the old confirmation as soon as editing starts, even before a save.
      $('detail-content').innerHTML='<form id="edit-budget-form" class="budget-review"><p>Editar versão '+d.revision+'. O orçamento atual será consultado novamente ao salvar.</p><label>Novo orçamento diário ('+esc(p.currency)+')<input id="edit-budget-amount" type="number" min="0.01" max="10000000" step="0.01" value="'+(p.afterMinor/100).toFixed(2)+'" required></label><label>Motivo do ajuste<textarea id="edit-budget-reason" rows="3" maxlength="2000" required>'+esc(p.reason)+'</textarea></label><p class="muted">Salvar cria uma nova versão para revisão. Nenhuma alteração será enviada à Meta.</p><button type="submit">Salvar e revisar nova versão</button> <button id="discard-draft-edit" class="secondary" type="button">Voltar sem salvar</button><p id="draft-error" role="alert"></p></form>';
      $('edit-budget-amount').focus();
      $('discard-draft-edit').onclick=()=>showDraft(d);
      $('edit-budget-form').onsubmit=async event=>{
        event.preventDefault();
        const form=event.currentTarget,button=form.querySelector('[type="submit"]');
        button.disabled=true;$('discard-draft-edit').disabled=true;$('draft-error').textContent='Consultando orçamento atual e salvando…';
        try{accept(await api('edit-draft',{account:captured,id:d.id,revision:d.revision,amount:Number($('edit-budget-amount').value),reason:$('edit-budget-reason').value}));}
        catch(error){
          if(active!==captured||!form.isConnected)return;
          $('draft-error').textContent=error.message+' Seus valores permanecem no formulário. Para conferir a versão salva, reabra o rascunho em Hoje.';
          button.disabled=false;$('discard-draft-edit').disabled=false;cache.clear();
        }
      };
    };
    if($('execution-consent'))$('execution-consent').onchange=()=>{$('execute-proposal').disabled=!$('execution-consent').checked;};
    if($('execution-form'))$('execution-form').onsubmit=async e=>{
      e.preventDefault();if(!$('execution-consent').checked)return;
      lockReview();
      try{accept(await api('execute-budget',{account:captured,id:d.id,revision:d.revision,confirmation:'APLICAR ORÇAMENTO'}));}
      catch(error){if(active!==captured)return;showDraft({...d,status:'uncertain',execution:{status:'uncertain',result:{message:error.message+' Verifique o resultado antes de tentar novamente.'}}});}
    };
    if($('verify-proposal'))$('verify-proposal').onclick=async()=>{
      const button=$('verify-proposal');button.disabled=true;
      try{accept(await api('verify-execution',{account:captured,id:d.id}));}catch(error){if($('draft-error'))$('draft-error').textContent=error.message;button.disabled=false;}
    };
    if($('cancel-proposal'))$('cancel-proposal').onclick=async()=>{
      const button=$('cancel-proposal'),captured=active;lockReview();
      try{const result=await api('cancel-draft',{account:captured,id:d.id,revision:d.revision});if(active!==captured)return;drafts=drafts.map(item=>item.id===d.id?result.draft:item);showDraft(result.draft);renderDrafts();}
      catch(error){if(active!==captured)return;showDraft(d);$('draft-error').textContent=error.message;}
    };
  }
  function deliveryDetail(id){
    const captured=active,generation=run,node=document.createElement('section');node.id='creative-delivery';$('detail-content').append(node);
    const live=()=>node.isConnected&&captured===active&&generation===run&&$('detail').open;
    async function load(){
      node.innerHTML='<h3>Público, vídeo e posicionamentos</h3><p>Consultando a Meta…</p>';
      try{
        const result=await api('creative-delivery?period='+period()+'&adId='+encodeURIComponent(id));if(!live())return;
        const v=result.video,p=result.placements;
        node.innerHTML='<h3>Público, vídeo e posicionamentos</h3><p class="muted">Fonte: Meta · atualizado '+esc(new Date(result.fetchedAt).toLocaleString('pt-BR'))+'. '+esc($('period').selectedOptions[0].textContent)+'.</p>';
        const a=result.audience;
        node.insertAdjacentHTML('beforeend','<section id="creative-audience"><h4>Público configurado no conjunto</h4>'+(a?.status==='error'?'<p>'+esc(a.message)+'</p>':a?.data?.available?'<p>'+esc(a.data.name||'Conjunto')+' · ID '+esc(a.data.adsetId)+'</p><dl class="detail-data">'+a.data.fields.map(f=>'<div><dt>'+esc(f.label)+'</dt><dd>'+esc(f.value)+'</dd></div>').join('')+'</dl><details><summary>Consultar todas as regras de segmentação</summary><p>Configuração original da Meta, incluindo grupos de interesses, exclusões e expansão quando informados. Os grupos não foram combinados em uma lista única.</p><pre class="targeting-config">'+esc(JSON.stringify(a.data.configuration,null,2))+'</pre></details>':'<p>A Meta não disponibilizou a configuração de público.</p>')+'<p class="muted">Configuração atual, não o perfil das pessoas alcançadas nem a configuração histórica do período. Campos ausentes não significam público amplo. Regras de expansão podem permitir entrega além das sugestões.</p></section><h4>Reprodução do vídeo</h4>');
        if(v.status==='error')node.insertAdjacentHTML('beforeend','<p>'+esc(v.message)+'</p>');
        else if(!v.data.available)node.insertAdjacentHTML('beforeend','<p>A Meta não disponibilizou métricas de vídeo neste período.</p>');
        else node.insertAdjacentHTML('beforeend','<p>Reproduções iniciadas: '+num(v.data.plays)+' · Tempo médio assistido: '+num(v.data.averageSeconds)+' segundos.</p><dl class="detail-data">'+v.data.milestones.map(m=>'<div><dt>Chegaram a '+m.percent+'% do vídeo</dt><dd>'+num(m.count)+' reproduções · '+(m.shareOfPlays==null?'proporção indisponível':num(m.shareOfPlays)+'% das iniciadas')+'</dd></div>').join('')+'</dl><p class="muted">Contagens de reprodução, não pessoas únicas. Proporção = reproduções no marco ÷ iniciadas. Dados ausentes não significam zero. Isto não comprova a causa de uma queda.</p>');
        node.insertAdjacentHTML('beforeend','<h4>Entrega por posicionamento</h4>');
        if(p.status==='error')node.insertAdjacentHTML('beforeend','<p>'+esc(p.message)+'</p>');
        else node.insertAdjacentHTML('beforeend',p.data.length?p.data.map(r=>'<article><h5>'+esc(r.platform)+' · '+esc(r.position)+'</h5><dl class="detail-data"><div><dt>Investimento</dt><dd>'+money(r.spend)+'</dd></div><div><dt>Impressões</dt><dd>'+num(r.impressions)+'</dd></div><div><dt>Cliques</dt><dd>'+num(r.clicks)+'</dd></div></dl></article>').join(''):'<p>Nenhuma entrega por posicionamento informada.</p>');
        node.insertAdjacentHTML('beforeend','<p class="muted">Posicionamentos mostram onde houve entrega. Não representam segmentação de público nem conversões atribuídas.</p><button type="button" class="secondary" data-reload-delivery>Atualizar público e entrega</button>');node.querySelector('button').onclick=load;
      }catch(error){if(live()){node.innerHTML='<p>'+esc(error.message)+'</p><button type="button" class="secondary">Tentar novamente</button>';node.querySelector('button').onclick=load;}}
    }
    void load();
  }
  function detail(id,originKey=null){
    const r=rows.find(r=>r.id===id);if(!r)return;
    $('detail-title').textContent=r.name||r.id;
    const data=[['Status atual',statusNames[r.status]||r.status],['ID',r.id],['Investimento',money(r.spend)],[r.measurement?.label||'Objetivo não definido',num(r.measurement?.result)],['Custo / '+(r.measurement?.costUnit===1000?'mil impressões':'resultado'),money(r.measurement?.cost)],['Frequência',num(r.frequency)],['CTR',num(r.ctr)+(r.ctr==null?'':'%')],['Orçamento diário atual',money(r.dailyBudget)]];
    $('detail-content').innerHTML=(r.creative?.image?'<img class="detail-image" src="'+esc(r.creative.image)+'" referrerpolicy="no-referrer" alt="Criativo do anúncio">':'')+'<dl class="detail-data">'+data.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v||'—')+'</dd></div>').join('')+'</dl>'+(r.creative?'<h3>Texto fornecido pela Meta</h3><p class="detail-copy">'+esc([r.creative.title,r.creative.body].filter(Boolean).join('\n\n')||'Texto indisponível.')+'</p>':'')+'<p class="notice">O orçamento é atual. Resultados: '+esc($('period').selectedOptions[0].textContent)+'. Não houve alterações neste anúncio.</p><a class="button" target="_blank" rel="noopener noreferrer" href="'+esc(manager(active))+'">Abrir conta no Gerenciador</a>';
    imageFallback();$('detail').showModal();
    if(level==='ad'||view==='creatives')deliveryDetail(id);
    if(['campaign','adset'].includes(level)){
      const captured=active,generation=run,node=document.createElement('section');
      node.innerHTML='<h3>Histórico de ajustes nesta plataforma</h3><p>Consultando revisões…</p>';$('detail-content').append(node);
      void api('drafts').then(result=>{if(!node.isConnected||active!==captured||generation!==run)return;
        const history=result.drafts.filter(d=>d.proposal.assetId===r.id);
        node.innerHTML='<h3>Histórico de ajustes nesta plataforma</h3><p class="muted">Até 100 revisões recentes da conta. Não inclui mudanças feitas diretamente no Gerenciador da Meta.</p>'+(history.length?history.map(d=>'<div class="draft-row"><div><strong>'+esc(draftStatus[d.execution?.status||d.status]||d.status)+'</strong><p>'+esc(new Date(d.created).toLocaleString('pt-BR'))+' · '+esc(d.proposal.reason||'Sem justificativa')+'</p></div><button class="secondary" data-draft="'+esc(d.id)+'">Conferir antes e depois</button></div>').join(''):'<p>Nenhuma revisão deste item no histórico consultado.</p>');
        for(const d of history)if(!drafts.some(old=>old.id===d.id))drafts.push(d);
      }).catch(error=>{if(node.isConnected)node.textContent=error.message;});
    }
    if(workspace&&level==='campaign'){
      const configured=workspace.value.campaigns[r.id],inferred=({OUTCOME_LEADS:'leads',OUTCOME_SALES:'purchases',OUTCOME_TRAFFIC:'clicks',OUTCOME_AWARENESS:'impressions'})[r.objective]||'';
      $('detail-content').insertAdjacentHTML('beforeend','<details><summary>Objetivo e referência desta campanha</summary><form id="campaign-settings" class="form-grid"><label>Resultado<select id="campaign-goal"><option value="">Usar objetivo da Meta</option>'+Object.entries(goalNames).map(([key,label])=>'<option value="'+key+'">'+label+'</option>').join('')+'</select></label><label>Custo de referência<input id="campaign-target" type="number" min="0.01" max="10000000" step="0.01" placeholder="Herdar quando o objetivo for igual"></label><p class="muted">Objetivo informado pela Meta: '+esc(goalNames[inferred]||r.objective||'indisponível')+'.</p><button>Salvar referência</button></form></details>');
      $('campaign-goal').value=configured?.goal||'';$('campaign-target').value=configured?.targetCost??'';
      const captured=active;
      $('campaign-settings').onsubmit=async e=>{
        e.preventDefault();const button=e.target.querySelector('button');button.disabled=true;
        try{const value=structuredClone(workspace.value);value.campaigns[r.id]={goal:$('campaign-goal').value||null,targetCost:$('campaign-target').value===''?null:Number($('campaign-target').value)};
          const result=await api('workspace',{account:captured,revision:workspace.revision,value});if(active!==captured)return;workspace=result;cache.clear();$('detail').close();await render();message('Referência da campanha salva.');
        }catch(error){message(error.message,true);$('detail').close();}finally{button.disabled=false;}
      };
    }
    if(['campaign','adset'].includes(level)&&r.dailyBudget>0){
      const captured=active,capturedPeriod=period(),capturedLevel=level,requestId=crypto.randomUUID();
      $('detail-content').insertAdjacentHTML('afterbegin','<form id="budget-form" class="budget-review"><h3>Preparar ajuste</h3><p>Orçamento diário consultado: <strong>'+money(r.dailyBudget)+'</strong></p><label>Novo orçamento diário ('+esc(account()?.currency)+')<input id="budget-amount" type="number" min="0.01" max="10000000" step="0.01" required></label><label>Motivo do ajuste<textarea id="budget-reason" rows="2" maxlength="2000" required></textarea></label><p class="muted">Salva uma proposta para revisão. Não altera o orçamento na Meta.</p><button type="submit">Salvar e revisar proposta</button><p id="draft-error" role="alert"></p></form>');
      $('budget-form').onsubmit=async e=>{
        e.preventDefault();const button=e.target.querySelector('button');button.disabled=true;
        try{const result=await api('drafts?period='+capturedPeriod,{account:captured,requestId,level:capturedLevel,assetId:r.id,amount:Number($('budget-amount').value),reason:$('budget-reason').value,...(originKey?{recommendationKey:originKey}:{})});if(active!==captured||period()!==capturedPeriod)return;drafts=[result.draft,...drafts.filter(d=>d.id!==result.draft.id)];cache.clear();showDraft(result.draft);renderDrafts();if(today)renderToday();}
        catch(error){if($('draft-error'))$('draft-error').textContent=error.message;button.disabled=false;}
      };
    }
  }
  function commercialDetail(id){
    const report=commercial,row=report?.analysis.rows.find(item=>item.campaignId===id);if(!row)return;
    const format=value=>value===null?'—':new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(value);
    const weekdays=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
    const pairs=[['Qualificados capturados',row.qualified],['Qualificados fora do prazo de atendimento',row.matureQualified],['Qualificados ainda no prazo',row.immatureQualified],['Fora do prazo e com reunião realizada',row.matureQualifiedMeetings],['Fora do prazo e com pagamento',row.matureQualifiedBuyers],['Investimento no mesmo período (BRL)',format(row.spend)],['Custo por qualificado',format(row.qualifiedCost)]];
    $('detail-title').textContent='Funil: '+row.name;
    $('detail-content').innerHTML='<p>'+esc(account()?.name||active)+' · campanha '+esc(id)+' · captura a partir de '+date(report.window.start)+' até o dia anterior a '+date(report.window.endExclusive)+'.</p><dl class="detail-data">'+pairs.map(([label,value])=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl><p>'+esc(report.analysis.definition)+'</p><p>Atendimento: '+esc(report.analysis.calendar.weekdays.map(day=>weekdays[day]).join(', '))+'. Prazo: '+report.analysis.calendar.maturationDays+' dias completos após a captura.</p><p class="muted">'+esc(report.definitions.maturation)+'</p><p>Esses dados não explicam sozinhos o motivo da queda. Confira o atendimento e a qualidade dos leads antes de mudar a campanha. Nenhuma alteração foi enviada à Meta.</p>';
    $('detail').showModal();
  }
  function resultControls(){
    if(resultView.account!==active)resultView={account:active,query:'',metrics:[1,2,3,4,5,6,7]};
    const table=$('commercial-content').querySelector('.commercial-table');
    const controls=document.createElement('section');controls.className='result-controls';
    controls.innerHTML='<h3>Minha visão de resultados</h3><p class="muted">Filtros abaixo afetam somente a tabela de campanhas, não os totais acima. Visões salvas são privadas para seu usuário e esta conta.</p><label>Buscar campanha<input type="search" id="result-search" maxlength="200"></label><details><summary>Escolher métricas da tabela</summary><fieldset id="result-metrics"><legend>Métricas visíveis</legend></fieldset></details><form id="result-save"><label>Nome da visão<input id="result-view-name" maxlength="80" required></label><button>Salvar visão de resultados</button></form><div id="result-views" class="chip-list"></div><p id="result-filter-status" aria-live="polite"></p>';
    table.before(controls);$('result-search').value=resultView.query;
    const disclosure=document.createElement('details');disclosure.innerHTML='<summary>Conferir registros dos indicadores</summary><p>Registros da conta selecionada. Identificadores do CRM, sem nomes ou dados de contato. A consulta é atualizada ao abrir; o horário aparece abaixo.</p><label>Indicador<select id="result-record-metric"><option value="qualified">Qualificados capturados</option><option value="leads">Leads capturados</option><option value="meetingsPerformed">Reuniões realizadas no período</option><option value="buyers">Compradores com pagamento no período</option><option value="revenueMinor">Pagamentos da receita atribuída</option></select></label><button id="result-record-load" type="button">Consultar registros</button><div id="result-record-list" aria-live="polite"></div>';controls.append(disclosure);
    const captured=active,capturedPeriod=period(),generation=run;
    for(const [key,label] of Object.entries({cohortMeetings:'Leads capturados que fizeram reunião',cohortBuyers:'Leads capturados que compraram',matureQualified:'Qualificados fora do prazo — base das taxas',immatureQualified:'Qualificados ainda no prazo',matureQualifiedMeetings:'Dessa base, fizeram reunião',matureQualifiedBuyers:'Dessa base, compraram',cohortRevenueMinor:'Pagamentos da coorte até a consulta',paidPayments:'Pagamentos pagos no período'}))$('result-record-metric').add(new Option(label,key));
    let recordsRun=0;
    const readRecords=async(offset=0,fingerprint='')=>{
      const request=++recordsRun,target=$('result-record-list'),metric=$('result-record-metric').value;target.textContent='Consultando registros…';
      try{const data=await api('commercial-records?period='+capturedPeriod+'&metric='+metric+'&offset='+offset+'&fingerprint='+encodeURIComponent(fingerprint));if(request!==recordsRun||active!==captured||generation!==run||!target.isConnected)return;
        target.replaceChildren();const status=document.createElement('p');status.textContent=data.total+' registros · consulta '+new Date(data.asOf).toLocaleString('pt-BR')+' · página '+(offset/50+1);target.append(status);
        const list=document.createElement('ul');for(const row of data.items){const item=document.createElement('li');item.textContent='Registro '+row.id+' · lead '+row.leadId+' · campanha '+row.campaignId+(row.date?' · '+new Date(row.date).toLocaleString('pt-BR'):'')+(row.amountMinor!=null?' · '+new Intl.NumberFormat('pt-BR',{style:'currency',currency:data.currency}).format(row.amountMinor/100):'');list.append(item);}target.append(list);
        if(data.nextOffset!==null){const next=document.createElement('button');next.textContent='Próximos registros';next.onclick=()=>readRecords(data.nextOffset,data.fingerprint);target.append(next);}
      }catch(error){if(request===recordsRun&&active===captured&&generation===run&&target.isConnected)target.textContent=error.message;}
    };
    $('result-record-load').onclick=()=>readRecords();$('result-record-metric').onchange=()=>{recordsRun++;$('result-record-list').replaceChildren();};
    [...table.querySelectorAll('th')].slice(1).forEach((header,i)=>{const label=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.value=i+1;check.checked=resultView.metrics.includes(i+1);label.append(check,document.createTextNode(header.textContent));$('result-metrics').append(label);});
    const apply=()=>{
      resultView.query=$('result-search').value;const query=resultView.query.trim().toLocaleLowerCase('pt-BR');
      resultView.metrics=[...$('result-metrics').querySelectorAll('input:checked')].map(el=>Number(el.value));
      let count=0;table.querySelectorAll('tbody tr').forEach(row=>{row.hidden=!row.cells[0].textContent.toLocaleLowerCase('pt-BR').includes(query);if(!row.hidden)count++;});
      table.querySelectorAll('tr').forEach(row=>[...row.cells].forEach((cell,i)=>{cell.hidden=i>0&&!resultView.metrics.includes(i);}));
      $('result-filter-status').textContent=count+' campanha(s) na tabela. Os totais gerais não são filtrados.';
    };
    $('result-search').oninput=apply;$('result-metrics').onchange=apply;apply();
    const draw=()=>{$('result-views').replaceChildren();for(const saved of board?.value.resultViews||[]){const button=document.createElement('button');button.className='secondary';button.textContent=saved.name;button.onclick=async()=>{resultView={account:active,query:saved.query,metrics:[...saved.metrics]};$('period').value=saved.period;await render();};$('result-views').append(button);}};draw();
    $('result-save').onsubmit=async event=>{event.preventDefault();try{if(!resultView.metrics.length)throw Error('Selecione pelo menos uma métrica.');if(!board)throw Error('Atualize os dados para carregar suas visões.');const name=$('result-view-name').value.trim(),value=structuredClone(board.value);value.resultViews=[...(value.resultViews||[]).filter(v=>v.name!==name),{name,query:resultView.query,metrics:[...resultView.metrics],period:period()}];if(await saveBoard(value)){draw();message('Visão de resultados salva para esta conta.');}}catch(error){message(error.message,true);}};
  }
  async function loadCommercial(generation){
    $('commercial-content').textContent='Consultando resultados comerciais…';
    try{
      const report=await get('commercial');if(generation!==run)return;
      commercial=report;renderToday();
      const t=report.totals,c=report.coverage;
      const currency=value=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:report.currency}).format(value/100);
      const end=new Date(Date.parse(report.window.endExclusive+'T00:00:00Z')-86400000).toISOString().slice(0,10);
      const date=value=>value.split('-').reverse().join('/');
      const pairs=[['Qualificados capturados no período',t.qualified],['Reuniões realizadas no período',t.meetingsPerformed],['Compradores com pagamento no período',t.buyers],['Receita bruta recebida no período',currency(t.revenueMinor)]];
      $('commercial-content').innerHTML='<p role="status">CRM atualizado · '+esc(new Date(report.asOf).toLocaleString('pt-BR'))+'</p><p class="muted">'+esc(account()?.name||active)+' · '+esc(report.currency)+' · '+date(report.window.start)+' a '+date(end)+' · '+esc(report.window.timeZone)+' · fonte: CRM</p>'+(report.sources?.meta.status==='unavailable'?'<p class="notice">Investimento Meta indisponível. Os resultados do CRM estão disponíveis; os custos e alertas que dependem da Meta não foram calculados.</p>':'')+'<dl class="commercial-metrics">'+pairs.map(([label,value])=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl><p>Leads capturados no período e vinculados a esta conta: '+c.attributedToAccount+'. Registros do CRM sem atribuição resolvida: '+c.unresolved+'.</p>'+
        '<details><summary>Conferir atribuição e etapas do funil</summary><p>'+esc(report.definitions.attribution)+'</p><p>'+esc(report.definitions.coverage)+'</p><p>'+esc(report.definitions.cohort)+'</p><dl class="commercial-metrics"><div><dt>Leads capturados e atribuídos</dt><dd>'+t.leads+'</dd></div><div><dt>Desses leads, fizeram reunião</dt><dd>'+t.cohortMeetings+'</dd></div><div><dt>Desses leads, compraram</dt><dd>'+t.cohortBuyers+'</dd></div><div><dt>Qualificados ainda no prazo de atendimento</dt><dd>'+t.immatureQualified+'</dd></div></dl>'+
        '<p>'+esc(report.definitions.maturation)+'</p><p>'+esc(report.definitions.activity)+'</p><p>Vínculos pelo primeiro toque: '+c.firstTouch+'; aquisição legada: '+c.legacyAcquisition+'; outras contas: '+c.attributedElsewhere+'; outras fontes: '+c.otherSource+'.</p><p>Sem vínculo com um lead atribuído: '+report.unassigned.meetingsPerformed+' reuniões e '+report.unassigned.paidPayments+' pagamentos ('+currency(report.unassigned.revenueMinor)+'). Esses valores não entram no resultado desta conta.</p><p class="muted">Filtro de contatos: '+esc(report.definitions.contactFilter)+'. Consulta em '+new Date(report.asOf).toLocaleString('pt-BR')+'.</p></details>'+
        '<h3>Campanhas e qualificação</h3><p>'+esc(report.analysis.explanation||'Confira o funil antes de decidir o próximo ajuste.')+'</p><p class="muted">Cobertura de atribuição: '+num(report.analysis.coveragePercent)+'%. Alertas exigem pelo menos '+report.analysis.minimumCoverage+'%; registros de outras fontes conhecidas ficam fora desse cálculo.</p>'+
        '<div class="commercial-table" tabindex="0" role="region" aria-label="Comparação comercial por campanha"><table><thead><tr><th>Campanha</th><th>Investimento BRL</th><th>Qualificados</th><th>Custo / qualificado</th><th>Qualificados → reunião</th><th>Qualificados → venda</th></tr></thead><tbody>'+report.analysis.rows.map(r=>'<tr><td><button class="row-name" data-commercial="'+esc(r.campaignId)+'">'+esc(r.name)+'</button></td><td>'+currencyOrMissing(r.spend)+'</td><td>'+num(r.qualified)+'</td><td>'+currencyOrMissing(r.qualifiedCost)+'</td><td>'+num(r.meetingRate)+(r.meetingRate===null?'':'%')+'</td><td>'+num(r.saleRate)+(r.saleRate===null?'':'%')+'</td></tr>').join('')+'</tbody></table></div><p class="muted">'+esc(report.analysis.definition)+' Valores sem investimento compatível em BRL, período idêntico ou denominador positivo aparecem como —.</p>';
      const costHeaders=$('commercial-content').querySelector('.commercial-table thead tr');
      const revenuePanel=document.createElement('section');revenuePanel.className='revenue-comparison';
      revenuePanel.innerHTML='<h3>Receita e atribuição</h3><dl class="commercial-metrics">'+[
        ['ROAS informado pela Meta',report.metaRoas==null?'—':num(report.metaRoas)+'×'],
        ['ROAS geral / investimento desta conta',report.generalRoas?.value==null?'—':num(report.generalRoas.value)+'×'],
        ['Receita CRM atribuída à conta selecionada',currency(t.revenueMinor)],
        ['Receita geral do CRM autorizado',report.general?currency(report.general.revenueMinor):'—']
      ].map(([label,value])=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl><p class="muted">Mesmo período selecionado. O ROAS usa a atribuição da Meta, não os pagamentos do CRM. A receita atribuída usa o vínculo de aquisição registrado no CRM. A receita geral inclui outras contas, outras fontes e pagamentos sem atribuição dentro do CRM autorizado. São recebimentos brutos de pagamentos pagos; não receita líquida nem vendas causadas pelos anúncios. Não somar as duas receitas.</p>';
      $('commercial-content').querySelector('h3').before(revenuePanel);
      const generalDefinition=document.createElement('p');generalDefinition.className='muted';generalDefinition.textContent=report.generalRoas?.definition||'ROAS geral indisponível nesta consulta.';revenuePanel.append(generalDefinition);
      for(const label of ['Custo / reunião realizada','Custo / comprador no período']){
        const header=document.createElement('th');header.textContent=label;costHeaders.append(header);
      }
      $('commercial-content').querySelectorAll('.commercial-table tbody tr').forEach((row,index)=>{
        const metrics=report.analysis.rows[index];
        for(const value of [metrics.meetingCost,metrics.customerCost]){
          const cell=document.createElement('td');cell.textContent=currencyOrMissing(value);row.append(cell);
        }
      });
      function currencyOrMissing(value){return value==null?'—':currency(value*100);}
      if(view==='results')resultControls();
      $('commercial-content').insertAdjacentHTML('afterbegin','<div class="funnel-grid">'+[['Leads capturados',t.leads],['Qualificados',t.qualified],['Fizeram reunião',t.cohortMeetings],['Compraram',t.cohortBuyers]].map(([label,value],i)=>'<article><span class="eyebrow">0'+(i+1)+' · COORTE</span><h3>'+label+'</h3><strong>'+num(value)+'</strong><p>'+(t.leads?num(value/t.leads*100)+'% de '+t.leads+' leads capturados':'Conversão indisponível: nenhum lead capturado')+'</p></article>').join('')+'</div><p class="muted">Todos os percentuais acima usam os leads capturados no período como denominador. As contagens de eventos abaixo seguem a data da reunião ou pagamento.</p>');
    }catch(error){
      if(generation!==run)return;
      commercial=null;renderToday();
      $('commercial-content').replaceChildren();
      const message=document.createElement('p');message.textContent=error.message;
      const retry=document.createElement('button');retry.className='secondary';retry.textContent='Consultar CRM novamente';retry.onclick=()=>{cache.clear();loadCommercial(generation);};
      $('commercial-content').append(message,retry);
    }
  }
  async function render(){
    clearMediaUrls();
    const generation=++run;
    dailySnapshot=null;
    $('period-comparison-panel').hidden=!['overview','campaigns'].includes(view);
    $('period-comparison-content').textContent='Clique em comparar para consultar os dois intervalos.';
    commercial=null;today=null;
    $('decision-history-content').textContent='Consulte para carregar o histórico desta conta.';$('decision-dependencies').replaceChildren();
    generationSettings=null;proposals=[];generationControls();$('proposals-list').replaceChildren();$('proposal-editor').hidden=true;
    document.querySelectorAll('[data-view]').forEach(b=>{if(b.dataset.view===view)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
    $('title').textContent=views[view][0];$('subtitle').textContent=views[view][1];
    for(const [id,visible] of Object.entries({'summary':['overview','campaigns'].includes(view),'today-panel':view==='overview','commercial-panel':view==='results','trend-panel':view==='campaigns','table-panel':view==='campaigns','creatives-panel':view==='creatives','studio-panel':view==='studio','rules-panel':view==='rules','settings-panel':view==='connection','connection-panel':view==='connection'}))$(id).hidden=!visible;
    $('commercial-content').replaceChildren();
    if(!active){$('main').removeAttribute('aria-busy');$('refresh').disabled=false;message('Selecione uma conta de anúncios no topo.');return;}
    $('main').setAttribute('aria-busy','true');$('refresh').disabled=true;$('export').disabled=true;rows=[];
    $('context').textContent=(account()?.name||'')+' · '+(account()?.currency||'')+' · '+(account()?.timezone||'Fuso não informado');
    document.querySelectorAll('#workspace-form input,#workspace-form select,#workspace-form textarea,#workspace-form button').forEach(el=>el.disabled=true);
    $('rows').replaceChildren();$('creative-grid').replaceChildren();$('rule-results').replaceChildren();$('metrics').replaceChildren();$('trend').replaceChildren();$('daily-table').replaceChildren();
    $('today-recommendations').replaceChildren();$('drafts-list').replaceChildren();$('today-explanation').textContent='';
    message('Buscando dados na Meta…');
    if(['overview','campaigns'].includes(view))void loadBoard(generation);
    try{
      if(view==='results'){await loadBoard(generation);if(generation!==run)return;await loadCommercial(generation);if(generation===run)message('');return;}
      if(view==='studio'){await loadProposals(generation);if(generation===run)message('');return;}
      if(view==='connection'){
        const result=await get('workspace');if(generation!==run)return;workspace=result;fillWorkspace();message('');return;
      }
      if(view==='overview'){
        void loadCommercial(generation);
        const [result,history,daily]=await Promise.all([get('today'),get('drafts'),get('daily').catch(()=>null)]);
        if(generation!==run)return;
        today=result;workspace=result.workspace;rows=result.rows;level='campaign';drafts=history.drafts;executionAvailable=history.executionAvailable;
        metrics(result.summary,result.fetchedAt);renderToday();
        void loadCampaignAudits();
        if(daily)trend(daily);else $('trend').textContent='Não foi possível carregar a série diária. As recomendações acima continuam disponíveis.';
        message('');return;
      }
      const wanted=view==='creatives'?'ad':view==='rules'?'campaign':level;
      const [result,settings,summary]=await Promise.all([get(view==='creatives'?'creative-analysis':'assets?level='+wanted),get('workspace'),view==='campaigns'?get('overview'):null]);
      if(generation!==run)return;
      rows=result.rows;creativeGroups=result.groups||[];level=wanted;workspace=settings;
      if(summary)metrics(summary,result.fetchedAt);else $('context').textContent=$('period').selectedOptions[0].textContent+' · '+(account()?.timezone||'Fuso da conta')+' · '+(account()?.currency||'');
      if(view==='campaigns')table();
      if(view==='campaigns'){const daily=await get('daily').catch(()=>null);if(generation!==run)return;if(daily)trend(daily);else $('trend').textContent='Série diária indisponível.';}
      if(view==='creatives')creatives();
      if(view==='rules')await loadAutomations();
      message('');
    }catch(error){if(generation===run){message(error.message+' Use Atualizar dados para tentar novamente.',true);$('row-count').textContent='Dados não carregados.';}}
    finally{if(generation===run){$('main').removeAttribute('aria-busy');$('refresh').disabled=false;document.querySelectorAll('#workspace-form input,#workspace-form select,#workspace-form textarea,#workspace-form button').forEach(el=>el.disabled=!workspace);}}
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
  decorateWorkbench();
  document.addEventListener('click',async event=>{
    const button=event.target.closest('[data-bind-test]');if(!button)return;
    const e=experiments.find(e=>e.id===button.dataset.bindTest),generation=run;if(!e)return;button.disabled=true;
    try{await api('experiments',{account:active,operation:'bind-publication',id:e.id,revision:e.revision,publicationId:button.dataset.bindPublication});if(generation===run){message('Variação conferida e vinculada. Nenhuma veiculação foi ativada.');await renderExperiments();}}
    catch(error){if(generation===run)message(error.message,true);}finally{button.disabled=false;}
  });
  $('generation-form').insertAdjacentHTML('afterbegin','<fieldset id="lineage-context" hidden><legend id="lineage-label"></legend><label>Hipótese<textarea id="lineage-hypothesis" maxlength="2000"></textarea></label><label>Critério de avaliação<textarea id="lineage-criterion" maxlength="2000"></textarea></label><p class="muted">O vínculo fica salvo com a proposta. Se veio de um teste, hipótese e critério usam a versão salva desse teste.</p><button type="button" class="secondary" id="lineage-clear">Criar sem vínculo</button></fieldset>');
  $('generation-form').insertAdjacentHTML('afterbegin','<details id="generation-context" open></details><fieldset id="creative-concepts"><legend>Escolha a direção da próxima peça</legend><p>Estes são pontos de partida editoriais, sem geração ou cobrança de IA. Escolha um e ajuste os campos antes de produzir o texto.</p><div id="concept-options" class="concept-options"></div><div id="concept-fields" hidden><label>Nome do conceito<input id="concept-name" maxlength="120" required></label><label>Abordagem<textarea id="concept-approach" maxlength="1000" required></textarea></label><label>Abertura<textarea id="concept-opening" maxlength="1000" required></textarea></label><label>Direção visual<textarea id="concept-visual" maxlength="1500" required></textarea></label></div></fieldset>');
  $('lineage-clear').onclick=()=>{lineageOrigin=null;generationRequest=null;$('generation-consent').checked=false;lineageControls();generationControls();};
  $('trend-panel').querySelector('.section-head').insertAdjacentHTML('beforeend','<label>Métrica do gráfico<select id="trend-metric"><option value="spend">Investimento</option><option value="result">Resultado do objetivo</option><option value="cost">Custo por resultado</option></select></label>');
  $('trend-metric').onchange=()=>{if(dailySnapshot)trend(dailySnapshot);};
  $('table-panel').before(Object.assign(document.createElement('section'),{id:'period-comparison-panel',className:'panel',hidden:true}));
  $('period-comparison-panel').innerHTML='<div class="section-head"><div><h2>O que mudou no período?</h2><p class="muted">Compare dias completos com o intervalo imediatamente anterior de igual duração.</p></div><button class="secondary" id="compare-periods">Comparar períodos</button></div><div id="period-comparison-content" aria-live="polite"></div>';
  $('compare-periods').onclick=async()=>{
    const generation=run,button=$('compare-periods');button.disabled=true;$('period-comparison-content').textContent='Consultando os dois períodos na Meta…';
    try{
      const report=await get('period-comparison');if(generation!==run)return;
      const label={spend:'Investimento',results:goalNames[report.goal]||'Resultado sem objetivo',cost:'Custo por resultado',clicks:'Cliques',impressions:'Impressões'},format=(key,value)=>['spend','cost'].includes(key)?money(value):num(value);
      if(report.goal==='impressions')label.cost='Custo por mil impressões';
      $('period-comparison-content').innerHTML='<p>'+date(report.windows.current.since)+' a '+date(report.windows.current.until)+' versus '+date(report.windows.previous.since)+' a '+date(report.windows.previous.until)+' · '+esc(report.windows.timeZone)+' · '+esc(report.currency)+'</p><p class="muted">Meta Ads · Consulta '+esc(new Date(report.fetchedAt).toLocaleString('pt-BR'))+'. A variação é descritiva; não prova a causa nem indica automaticamente melhora.</p><div class="table-wrap"><table><thead><tr><th>Métrica</th><th>Atual</th><th>Anterior</th><th>Variação</th></tr></thead><tbody>'+report.metrics.map(m=>'<tr><td>'+esc(label[m.metric])+'</td><td>'+format(m.metric,m.current)+'</td><td>'+format(m.metric,m.previous)+'</td><td>'+(m.percent==null?'Não calculável':(m.percent>0?'+':'')+num(m.percent)+'%')+'</td></tr>').join('')+'</tbody></table></div><p class="muted">'+(report.current.status!=='ready'?'Período atual: '+(report.current.status==='empty'?'sem linhas retornadas. ':'consulta indisponível. '):'')+(report.previous.status!=='ready'?'Período anterior: '+(report.previous.status==='empty'?'sem linhas retornadas. ':'consulta indisponível. '):'')+'Base anterior zero ou dados ausentes não geram percentual.</p>';
    }catch(error){if(generation===run)$('period-comparison-content').textContent=error.message+' Clique em comparar para tentar novamente.';}
    finally{button.disabled=false;}
  };
  document.querySelector('[data-creative-mode="compare"]').insertAdjacentHTML('afterend','<button data-creative-mode="groups" aria-pressed="false">Agrupar mesma peça</button>');
  $('creative-grid').before(Object.assign(document.createElement('div'),{id:'creative-groups',hidden:true}));
  document.querySelector('[data-creative-mode="groups"]').insertAdjacentHTML('afterend','<button data-creative-mode="tests" aria-pressed="false">Testes e hipóteses</button>');
  $('creative-grid').before(Object.assign(document.createElement('div'),{id:'experiments-list',hidden:true}));
  document.addEventListener('click',async event=>{
    const track=event.target.closest('[data-track-ad]'),observe=event.target.closest('[data-observe-test]'),close=event.target.closest('[data-close-test]');
    if(!track&&!observe&&!close)return;const captured=active,generation=run;
    if(observe){const e=experiments.find(e=>e.id===observe.dataset.observeTest);if(!e)return;observe.disabled=true;try{const result=await api('experiments?period='+period(),{account:captured,operation:'observe',id:e.id,revision:e.revision});if(generation===run){message(result.unchanged?'Os dados não mudaram. Nenhuma observação duplicada foi criada.':'Observação registrada.');await renderExperiments();}}catch(error){if(generation===run)message(error.message,true);}finally{observe.disabled=false;}return;}
    const current=close?experiments.find(e=>e.id===close.dataset.closeTest):rows.find(r=>r.id===track.dataset.trackAd);if(!current)return;
    $('detail-title').textContent=close?'Encerrar teste':'Registrar hipótese';
    $('detail-content').innerHTML=close?'<form id="experiment-form"><label>Conclusão e limitações<textarea id="experiment-conclusion" required maxlength="2000"></textarea></label><button>Salvar conclusão</button><p id="experiment-error" role="alert"></p></form>':'<p>Original: '+esc(current.name)+' · ID '+esc(current.id)+'</p><form id="experiment-form"><label>ID do anúncio de variação<input id="experiment-variant" value="'+esc(current.id)+'" pattern="[0-9]+" required></label><p class="muted">Use um anúncio desta conta. Manter o mesmo ID acompanha antes/depois; não cria um teste A/B.</p><label>Hipótese<textarea id="experiment-hypothesis" required maxlength="2000"></textarea></label><label>Critério de avaliação<textarea id="experiment-criterion" required maxlength="2000"></textarea></label><label>Amostra mínima por anúncio<input id="experiment-sample" type="number" min="1" max="1000000" required></label><p>Salva a leitura atual como baseline. Não cria anúncios, altera entrega ou consome IA.</p><button>Registrar teste</button><p id="experiment-error" role="alert"></p></form>';
    $('detail').showModal();const requestId=crypto.randomUUID();
    $('experiment-form').onsubmit=async ev=>{ev.preventDefault();if(generation!==run||active!==captured)return;ev.submitter.disabled=true;try{
      const payload=close?{operation:'close',id:current.id,revision:current.revision,conclusion:$('experiment-conclusion').value}:{operation:'create',requestId,adId:current.id,variantId:$('experiment-variant').value,hypothesis:$('experiment-hypothesis').value,criterion:$('experiment-criterion').value,minResults:Number($('experiment-sample').value)};
      await api('experiments?period='+period(),{...payload,account:captured});if(generation!==run)return;$('detail').close();creativeMode='tests';document.querySelectorAll('[data-creative-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.creativeMode==='tests')));creatives();
    }catch(error){if($('experiment-error'))$('experiment-error').textContent=error.message;ev.submitter.disabled=false;}};
  });
  document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{view=b.dataset.view;history.replaceState(null,'','#'+view);render();}));
  document.querySelectorAll('[data-queue]').forEach(b=>b.onclick=()=>{queueMode=b.dataset.queue;document.querySelectorAll('[data-queue]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderToday();});
  $('queue-search').oninput=()=>{queueQuery=$('queue-search').value.toLocaleLowerCase('pt-BR');renderToday();};
  document.querySelectorAll('[data-creative-mode]').forEach(b=>b.onclick=()=>{creativeMode=b.dataset.creativeMode;document.querySelectorAll('[data-creative-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));creatives();});
  $('creatives-panel').querySelector('.filters').insertAdjacentHTML('beforeend','<label>Formato informado pela Meta<select id="creative-format"><option value="all">Todos os formatos</option></select></label>');
  $('creative-grid').insertAdjacentHTML('beforebegin','<p id="creative-filter-count" class="muted" aria-live="polite"></p>');
  $('creative-format').onchange=creatives;
  $('creative-sort').onchange=creatives;
  document.addEventListener('change',event=>{if(!event.target.matches('[data-compare]'))return;const id=event.target.dataset.compare;if(event.target.checked){if(compared.size===4){event.target.checked=false;message('Compare até quatro peças por vez.',true);return;}compared.add(id);}else compared.delete(id);creatives();});
  $('save-view-form').onsubmit=async event=>{event.preventDefault();if(!board)return message('Atualize os dados para carregar suas visões.',true);const v={name:$('saved-view-name').value.trim(),query:$('search').value,level,status:$('filter-status').value,sort:$('sort').value};try{const value=structuredClone(board.value);value.views=[...value.views.filter(x=>x.name!==v.name),v];if(await saveBoard(value)){savedViews();message('Visão salva para esta conta.');}}catch(error){message(error.message,true);}};
  document.addEventListener('click',async event=>{
    const saved=event.target.closest('[data-saved-view]');if(saved){const v=board?.value.views[Number(saved.dataset.savedView)];if(v){$('search').value=v.query;$('filter-status').value=v.status;$('sort').value=v.sort;level=v.level;view='campaigns';await render();}return;}
    const variation=event.target.closest('[data-variation]');
    if(variation){
      const r=rows.find(x=>x.id===variation.dataset.variation),captured=active,test=experiments.find(e=>e.id===variation.dataset.experiment);
      if(!r){message('A peça original não está disponível neste período. Consulte o período em que ela teve entrega.',true);return;}
      const sourcePeriod=period();view='studio';history.replaceState(null,'','#studio');await render();
      if(active!==captured||view!=='studio')return;
      lineageOrigin={adId:r.id,period:sourcePeriod,...(test?{experimentId:test.id,experimentRevision:test.revision}:{})};
      $('lineage-hypothesis').value=test?.hypothesis||'Testar outra abertura mantendo a mesma oferta';$('lineage-criterion').value=test?.criterion||'';
      lineageControls();generationRequest=null;$('generation-prompt').value='Criar uma variação do anúncio '+r.name+' (ID '+r.id+'). Texto original: '+(r.creative?.body||r.creative?.title||'não informado')+'.';
      $('generation-goal').value=r.measurement?.goal||'';$('generation-consent').checked=false;generationControls();$('generation-prompt').focus();return;
    }
    const decision=event.target.closest('[data-decision]');if(!decision||!board)return;
    const key=decision.dataset.decision,captured=active;
    if(board.value.decisions.some(d=>d.key===key)){try{if(await saveBoard({...board.value,decisions:board.value.decisions.filter(d=>d.key!==key)}))renderToday();}catch(error){message(error.message,true);}return;}
    $('detail-title').textContent='Descartar recomendação';$('detail-content').innerHTML='<p>A decisão fica salva nesta conta. Se os dados mudarem, uma nova recomendação poderá aparecer.</p><form id="dismiss-form"><label>Motivo (opcional)<textarea id="dismiss-reason" maxlength="1000" rows="3"></textarea></label><button type="submit">Confirmar descarte</button><p id="dismiss-error" role="alert"></p></form>';$('detail').showModal();
    $('dismiss-form').onsubmit=async e=>{e.preventDefault();if(active!==captured||!board)return;const button=e.submitter;button.disabled=true;try{if(await saveBoard({...board.value,decisions:[...board.value.decisions.filter(d=>d.key!==key),{key,status:'dismissed',reason:$('dismiss-reason').value}]})){$('detail').close();renderToday();}}catch(error){if($('dismiss-error'))$('dismiss-error').textContent=error.message;button.disabled=false;}};
  });
  document.querySelectorAll('[data-template]').forEach(b=>b.onclick=()=>{$('rule-metric').value=b.dataset.template;$('rule-op').value='gt';$('rule-value').value=b.dataset.template==='cpl'?(workspace?.value.targetCost??''):'';$('rule-value').focus();$('rule-results').textContent='Informe sua referência e clique em Simular. Nenhuma frequência ou limite foi presumido.';});
  document.querySelectorAll('[data-level]').forEach(b=>b.addEventListener('click',()=>{view='campaigns';level=b.dataset.level;render();}));
  document.addEventListener('click',e=>{const button=e.target.closest('[data-detail]');if(button)detail(button.dataset.detail,button.dataset.recommendation||null);const draft=e.target.closest('[data-draft]');if(draft){const found=drafts.find(d=>d.id===draft.dataset.draft);if(found)showDraft(found);}});
  document.addEventListener('click',async e=>{const button=e.target.closest('[data-linked-review]');if(!button)return;const captured=active,generation=run;button.disabled=true;try{const result=await api('drafts');if(captured!==active||generation!==run)return;drafts=result.drafts;const found=drafts.find(d=>d.id===button.dataset.linkedReview);if(found)showDraft(found);else message('Revisão não encontrada no histórico disponível.',true);}catch(error){message(error.message,true);}finally{button.disabled=false;}});
  document.addEventListener('click',event=>{const button=event.target.closest('[data-commercial]');if(button)commercialDetail(button.dataset.commercial);});
  document.addEventListener('click',event=>{const button=event.target.closest('[data-proposal]');if(button){const item=proposals.find(p=>p.id===button.dataset.proposal);if(item)editProposal(item);}});
  $('generation-consent').addEventListener('change',generationControls);
  $('new-generation').addEventListener('click',()=>{generationRequest=null;$('generation-consent').checked=false;generationControls();$('generation-feedback').textContent='Nova solicitação preparada. Revise o pedido e autorize novamente: outra geração pode consumir créditos.';$('generation-prompt').focus();});
  $('refresh-proposals').addEventListener('click',()=>loadProposals(run));
  $('generation-form').addEventListener('submit',async event=>{
    event.preventDefault();if($('generate-text').disabled)return;
    const captured=active,generation=run;generationInFlight.add(captured);generationControls();
    $('generation-feedback').textContent='Gerando proposta. Não feche esta tela; a resposta será salva na conta.';
    try{
      const settings=await api('workspace');if(captured!==active)return;
      if(reviewedContext?.account!==captured||reviewedContext.revision!==settings.revision)throw new Error('O contexto do negócio mudou. Consulte as propostas novamente para revisar o contexto antes de gerar.');
      if(!generationSettings?.enabled||!$('generation-consent').checked)throw new Error('Confira o provedor e autorize a geração novamente.');
      const input={account:captured,prompt:$('generation-prompt').value,goal:$('generation-goal').value,workspaceRevision:settings.revision,policyId:generationSettings.policyId,confirmation:'GERAR PROPOSTA'};
      input.concept=conceptInput();
      if(lineageOrigin)input.lineage={adId:lineageOrigin.adId,...(lineageOrigin.experimentId?{experimentId:lineageOrigin.experimentId,experimentRevision:lineageOrigin.experimentRevision}:{}),hypothesis:$('lineage-hypothesis').value,criterion:$('lineage-criterion').value};
      const key=JSON.stringify(input);
      if(generationRequest?.key!==key)generationRequest={key,input:{...input,requestId:crypto.randomUUID()}};
      const result=await api('creative-proposals?period='+encodeURIComponent(lineageOrigin?.period||period()),generationRequest.input);cache.clear();
      if(captured!==active||generation!==run)return;
      proposals=[result.proposal,...proposals.filter(p=>p.id!==result.proposal.id)];proposalList();$('proposals-history').open=true;
      $('generation-feedback').textContent=result.proposal.status==='ready'?'Proposta salva. Confira e edite o texto abaixo. Nenhum anúncio publicado.':result.proposal.proposal.error||'Resultado ainda não confirmado. Use Consultar propostas; não iniciaremos outra geração automaticamente.';
      if(result.proposal.status==='ready')editProposal(result.proposal);
    }catch(error){if(captured===active&&generation===run)$('generation-feedback').textContent=error.message+' Consulte as propostas para verificar o resultado antes de iniciar outra geração.';}
    finally{generationInFlight.delete(captured);if(captured===active)generationControls();}
  });
  $('guided-setup').addEventListener('click',guidedSetup);
  $('load-decision-history').addEventListener('click',decisionHistory);
  $('close-guided').addEventListener('click',()=>$('guided-dialog').close());
  $('close-detail').addEventListener('click',()=>$('detail').close());
  $('summary-toggle').addEventListener('click',()=>{const expanded=$('summary').classList.toggle('expanded');$('summary-toggle').setAttribute('aria-expanded',String(expanded));$('summary-toggle').textContent=expanded?'Ver menos métricas':'Ver todas as métricas';});
  $('refresh').addEventListener('click',()=>{cache.clear();render();});$('period').addEventListener('change',()=>{$('detail').close();compared.clear();cache.clear();render();});
  for(const id of ['search','filter-status','sort'])$(id).addEventListener(id==='search'?'input':'change',table);
  $('creative-search').addEventListener('input',creatives);
  $('creative-goal').addEventListener('change',creatives);$('creative-assessment').addEventListener('change',creatives);
  $('workspace-form').addEventListener('submit',async e=>{
    e.preventDefault();if(!workspace)return;const captured=active;const button=$('save-workspace');button.disabled=true;
    try{const value=structuredClone(workspace.value);value.goal=$('workspace-goal').value||null;value.targetCost=$('workspace-target').value===''?null:Number($('workspace-target').value);value.minResults=Number($('workspace-sample').value);
      for(const key of Object.keys(value.business))value.business[key]=$('business-'+key).value;
      value.calendar={weekdays:[...document.querySelectorAll('[name="business-day"]:checked')].map(input=>Number(input.value)),maturationDays:Number($('maturation-days').value)};
      const optional=id=>$(id).value===''?null:Number($(id).value);
      value.commercial={enabled:$('commercial-enabled').checked,targetQualifiedCost:optional('qualified-target'),minMeetingRate:optional('meeting-reference'),minSaleRate:optional('sale-reference')};
      const result=await api('workspace',{account:captured,revision:workspace.revision,value});if(active!==captured)return;workspace=result;cache.clear();$('workspace-feedback').textContent='Configurações salvas para esta conta.';
    }catch(error){if(active===captured)$('workspace-feedback').textContent=error.message;}finally{button.disabled=false;}
  });
  $('account').addEventListener('change',async()=>{
    const selected=$('account').value;if(!selected){$('account').value=active||'';return;}
    $('account').disabled=true;$('detail').close();workspace=null;drafts=[];today=null;board=null;compared.clear();run++;
    generationRequest=null;lineageOrigin=null;lineageControls();$('generation-prompt').value='';$('generation-goal').value='';$('generation-consent').checked=false;$('generation-feedback').textContent='';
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
  $('automation-form').addEventListener('submit',async e=>{
    e.preventDefault();const generation=run,button=e.submitter;button.disabled=true;
    try{
      const value={name:$('automation-name').value,campaignIds:$('automation-scope').value.split(',').map(s=>s.trim()).filter(Boolean),metric:$('rule-metric').value,op:$('rule-op').value,threshold:Number($('rule-value').value),period:period(),intervalMinutes:Number($('automation-interval').value),maxRuns:Number($('automation-limit').value),action:$('automation-action').value};
      if(value.action==='budget')value.budget={currency:account()?.currency,percent:Number($('automation-percent').value),maxDailyMinor:Math.round(Number($('automation-daily-cap').value)*100),maxChangeMinor:Math.round(Number($('automation-change-cap').value)*100),maxTotalChangeMinor:Math.round(Number($('automation-total-cap').value)*100)};
      if(value.action==='audit')value.maxAiCalls=Number($('automation-ai-limit').value);
      if(!$('rule-value').value)throw Error('Informe a referência no simulador acima.');
      const result=await api('automations',{account:active,operation:button.value==='create'&&editingRule?'edit':button.value,value,...(editingRule?{id:editingRule.id,revision:editingRule.revision}:{})});if(generation!==run)return;
      if(button.value==='create'){editingRule=null;$('automation-edit-status').textContent='';$('cancel-rule-edit').hidden=true;}
      $('automation-simulation').textContent=result.result.matched+' campanhas atingiram a condição. '+(button.value==='create'?'Rotina salva suspensa. Revise e ative abaixo.':'Simulação concluída; nenhuma rotina ativada.');await loadAutomations();
      if(generation===run)for(const item of result.result.items.filter(i=>i.budget))$('automation-simulation').insertAdjacentHTML('beforeend','<p>'+esc(item.name)+': '+money(item.budget.beforeMinor/100)+' → '+money(item.budget.afterMinor/100)+' · '+esc(item.budget.reason)+'</p>');
    }catch(error){if(generation===run)message(error.message,true);}finally{button.disabled=false;}
  });
  $('refresh-audits').onclick=loadCampaignAudits;
  $('campaign-audit-form').addEventListener('submit',async e=>{
    e.preventDefault();if(auditBusy||!$('audit-consent').checked)return;auditBusy=true;
    const generation=run,campaignIds=[...$('audit-scope').querySelectorAll('input:checked')].map(x=>x.value);$('audit-submit').disabled=true;
    try{
      const result=await api('campaign-audits?period='+period(),{account:active,campaignIds,credentialRevision:auditCredentialRevision,confirmation:'ANALISAR COM MINHA OPENAI'});if(generation!==run)return;
      $('audit-feedback').textContent=result.reused?'Análise compatível reutilizada, sem nova chamada à OpenAI.':'Análise salva. Confira as evidências e limitações antes de decidir.';$('audit-consent').checked=false;
    }catch(error){if(generation===run)$('audit-feedback').textContent=error.message;}
    finally{auditBusy=false;if(generation===run)void loadCampaignAudits();}
  });
  $('automation-search').addEventListener('input',automationCampaignPicker);
  $('automation-action').addEventListener('change',automationBudgetControls);
  $('cancel-rule-edit').onclick=()=>{editingRule=null;$('automation-form').reset();$('automation-edit-status').textContent='';$('cancel-rule-edit').hidden=true;automationBudgetControls();automationCampaignPicker();};
  $('automation-scope').addEventListener('input',automationCampaignPicker);
  $('automation-campaigns').addEventListener('change',e=>{
    const id=e.target.dataset.automationCampaign;if(!id)return;const ids=new Set($('automation-scope').value.split(',').map(s=>s.trim()).filter(Boolean));
    if(e.target.checked)ids.add(id);else ids.delete(id);$('automation-scope').value=[...ids].join(', ');
  });
  $('refresh-automations').onclick=()=>loadAutomations().catch(e=>message(e.message,true));
  document.addEventListener('click',async e=>{
    const edit=e.target.closest('[data-edit-rule]'),verify=e.target.closest('[data-verify-rule]');
    if(edit){
      const r=scheduledRules.find(r=>r.id===edit.dataset.editRule);if(!r)return;editingRule={id:r.id,revision:r.revision};
      const v=r.value;for(const [id,val] of Object.entries({'automation-name':v.name,'automation-scope':v.campaignIds.join(', '),'automation-action':v.action,'automation-limit':v.maxRuns,'automation-interval':v.intervalMinutes,'rule-metric':v.metric,'rule-op':v.op,'rule-value':v.threshold,'period':v.period,'automation-percent':v.budget?.percent||'','automation-daily-cap':v.budget?v.budget.maxDailyMinor/100:'','automation-change-cap':v.budget?v.budget.maxChangeMinor/100:'','automation-total-cap':v.budget?v.budget.maxTotalChangeMinor/100:''}))$(id).value=val;
      $('automation-ai-limit').value=v.maxAiCalls||'';
      $('automation-edit-status').textContent='Editando versão '+r.revision+'. Salvar suspende a rotina e exige nova ativação. Os limites já usados permanecem contados.';$('cancel-rule-edit').hidden=false;automationBudgetControls();automationCampaignPicker();$('automation-name').focus();return;
    }
    if(verify){const generation=run;verify.disabled=true;try{const result=await api('automations',{account:active,operation:'verify-budget',id:verify.dataset.verifyRule,actionId:verify.dataset.ruleAction});if(generation===run){message(result.verified?'Orçamento confirmado.':'Valor ainda sem confirmação. Nenhum reenvio.');await loadAutomations();}}catch(error){if(generation===run)message(error.message,true);}finally{verify.disabled=false;}return;}
    const activate=e.target.closest('[data-activate-rule]'),suspend=e.target.closest('[data-suspend-rule]'),button=activate||suspend;if(!button)return;
    const rule=scheduledRules.find(r=>r.id===(activate?.dataset.activateRule||suspend.dataset.suspendRule));if(!rule)return;
    if(activate&&!confirm('Ativar '+rule.value.name+'?\nCampanhas: '+rule.value.campaignIds.join(', ')+'\nCondição: '+ruleMetricNames[rule.value.metric]+' '+(rule.value.op==='gt'?'maior que ':'menor que ')+rule.value.threshold+' · '+rulePeriodNames[rule.value.period]+'\nFrequência: '+rule.value.intervalMinutes+' minutos.\nLimite total: '+rule.value.maxRuns+' verificações.\n'+automationBudgetText(rule.value)+'\n'+(rule.value.action==='audit'?'Autorizo a cobrança recorrente na minha OpenAI.':'Sem IA paga.')+' Solicitações em andamento podem concluir mesmo após suspensão.'))return;
    const generation=run;button.disabled=true;
    try{await api('automations',{account:active,operation:activate?'activate':'suspend',id:rule.id,revision:rule.revision,credentialRevision:rule.value.action==='audit'?scheduledAi?.revision:undefined,confirmation:activate?(rule.value.action==='budget'?'AUTORIZAR AJUSTES RECORRENTES':rule.value.action==='audit'?'AUTORIZAR AUDITORIA RECORRENTE NA MINHA OPENAI':'ATIVAR MONITORAMENTO'):undefined});if(generation===run){message(activate?'Rotina ativada.':'Rotina suspensa. Novos envios estão impedidos; chamadas já enviadas podem concluir.');await loadAutomations();}}catch(error){if(generation===run)message(error.message,true);}finally{button.disabled=false;}
  });
  $('export').addEventListener('click',()=>{
    const safe=v=>'"'+String(v??'').replace(/^[\s=+@-]/,"'$&").replace(/"/g,'""')+'"';
    const lines=[['Conta','Periodo','Nivel','ID','Nome','Status atual','Investimento','Moeda','Objetivo','Resultados Meta','Custo por resultado','Unidade do custo','Cliques','CTR','Frequencia'],...shown().map(r=>[account()?.name,period(),level,r.id,r.name,r.status,r.spend,account()?.currency,r.measurement?.label,r.measurement?.result,r.measurement?.cost,r.measurement?.costUnit===1000?'Mil impressões':'Um resultado',r.clicks,r.ctr,r.frequency])];
    const url=URL.createObjectURL(new Blob(['\uFEFF'+lines.map(row=>row.map(safe).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download='meta-ads-'+period()+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  async function init(){
    if(Object.hasOwn(views,location.hash.slice(1)))view=location.hash.slice(1);
    const result=new URLSearchParams(location.search).get('result');history.replaceState(null,'',location.pathname+location.hash);
    try{
      const session=await window.memberDb?.restore();
      if(!session?.access_token){$('login').hidden=false;$('status').textContent='Login necessário';return;}
      const configuration=await(await fetch(base+'/config')).json();ready=configuration.ready;executionAvailable=configuration.budgetExecution===true;$('setup-notice').hidden=ready;$('connect').disabled=!ready;$('reconnect').disabled=!ready;
      await load();
      if(result&&result!=='connected')message('A autorização não foi concluída. Abra Conexão e tente novamente.',true);
    }catch(error){message(error.message,true);$('status').textContent='Falha ao carregar';}
  }
  init();
})();
