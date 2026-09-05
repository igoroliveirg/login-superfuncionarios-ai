(() => {
  'use strict';
  const $=id=>document.getElementById(id),base='/integracoes/meta/api';
  const views={overview:['Hoje','Seus resultados e o que merece atenção.'],campaigns:['Campanhas','Encontre uma campanha e revise seus resultados.'],creatives:['Criativos','Compare anúncios com o mesmo objetivo e encontre o que revisar.'],rules:['Simular automação','Confira a condição com os dados atuais. Nenhuma ação será agendada.'],connection:['Configurações','Objetivo, referências, contexto do negócio e conexão.']};
  const goalNames={leads:'Leads Meta',purchases:'Compras Meta',clicks:'Cliques',impressions:'Impressões'};
  let workspace=null,today=null,commercial=null,drafts=[],executionAvailable=false;
  let proposals=[],generationSettings=null,generationRequest=null;
  const mediaUrls=new Set();
  const imageRequests=new Map();
  function clearMediaUrls(){for(const url of mediaUrls)URL.revokeObjectURL(url);mediaUrls.clear();}
  const generationInFlight=new Set();
  const draftStatus={draft:'Rascunho — não executado',cancelled:'Cancelado',checking:'Validando antes do envio',sending:'Enviando à Meta',uncertain:'Resultado sem confirmação',succeeded:'Valor verificado na Meta',failed:'Validação interrompida — não enviado'};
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
    const max=Math.max(1,...data.rows.map(r=>r.spend));
    $('trend').innerHTML=data.rows.length?data.rows.map((r,i)=>{const h=Math.round(r.spend/max*70);return '<div class="bar-item"><svg viewBox="0 0 40 76" role="img" aria-label="'+esc(date(r.start)+': '+money(r.spend))+'"><title>'+esc(date(r.start)+': '+money(r.spend))+'</title><rect x="4" y="'+(76-h)+'" width="32" height="'+h+'" rx="2"/></svg><span>'+(data.rows.length<10||i%5===0?date(r.start).slice(0,5):'')+'</span></div>';}).join(''):'Sem atividade no período.';
    $('daily-table').innerHTML='<table><thead><tr><th>Dia</th><th>Investimento</th><th>Leads Meta</th><th>Cliques</th></tr></thead><tbody>'+data.rows.map(r=>'<tr><td>'+date(r.start)+'</td><td>'+money(r.spend)+'</td><td>'+num(r.leads)+'</td><td>'+num(r.clicks)+'</td></tr>').join('')+'</tbody></table>';
  }
  function imageFallback(){
    document.querySelectorAll('.creative-image img,.detail-image').forEach(img=>img.addEventListener('error',()=>{const text=document.createElement('p');text.className='notice';text.textContent='Miniatura indisponível. Abra o anúncio na Meta para ver a mídia.';img.replaceWith(text);},{once:true}));
  }
  function creatives(){
    const query=$('creative-search').value.trim().toLocaleLowerCase('pt-BR');
    const names={review:'Precisa de revisão',within_reference:'Dentro da referência',insufficient:'Amostra insuficiente',no_reference:'Sem referência de custo',unconfigured:'Sem objetivo definido'};
    const list=rows.filter(r=>(r.name+' '+r.id).toLocaleLowerCase('pt-BR').includes(query)&&($('creative-goal').value==='all'||r.measurement?.goal===$('creative-goal').value)&&($('creative-assessment').value==='all'||r.assessment===$('creative-assessment').value));
    $('creative-grid').innerHTML=list.length?list.map(r=>'<article class="creative"><div class="creative-image">'+(r.creative?.image?'<img loading="lazy" referrerpolicy="no-referrer" src="'+esc(r.creative.image)+'" alt="Criativo de '+esc(r.name)+'">':'Miniatura não disponibilizada pela Meta')+'</div><div class="creative-body">'+badge(r)+'<h3>'+esc(r.name)+'</h3><p>'+esc(names[r.assessment]||'Análise indisponível')+'</p><p>'+esc(r.creative?.title||'Texto do criativo não disponibilizado')+'</p><div class="mini-metrics"><span>Investimento<strong>'+money(r.spend)+'</strong></span><span>'+esc(r.measurement?.label||'Resultado')+'<strong>'+num(r.measurement?.result)+'</strong></span><span>Custo / '+(r.measurement?.costUnit===1000?'mil':'resultado')+'<strong>'+money(r.measurement?.cost)+'</strong></span></div><button class="secondary" data-detail="'+esc(r.id)+'">Ver anúncio</button></div></article>').join(''):'<p class="empty">Nenhum anúncio encontrado para estes filtros.</p>';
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
  async function loadProposals(generation){
    generationSettings=null;generationControls();$('generation-availability').textContent='Consultando disponibilidade…';
    try{
      const result=await api('creative-proposals');if(generation!==run)return;
      proposals=result.proposals;generationSettings=result.capabilities;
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
    $('edit-creative-form').addEventListener('input',()=>{editor.dataset.dirty='true';$('publication-review').querySelectorAll('button,input,select').forEach(e=>e.disabled=true);$('proposal-feedback').textContent='Texto alterado. Salve a nova versão para atualizar a prévia e revisar a publicação.';});
    delete editor.dataset.dirty;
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
    const recommended=[...commercialItems,...today.recommendations.filter(r=>!commercialItems.some(c=>c.assetId===r.assetId))].slice(0,3);
    $('today-recommendations').innerHTML=recommended.map(r=>{
      const crm=r.action==='inspect_commercial';
      const evidence=crm?r.evidence:num(r.result)+' '+r.resultLabel.toLowerCase()+' · '+money(r.spend)+' investidos';
      const value=crm?(r.unit==='percent'?num(r.observed)+'% · referência '+num(r.reference)+'%':money(r.observed)+' por qualificado · referência '+money(r.reference)):money(r.cost)+' por '+(r.costUnit===1000?'mil impressões':'resultado')+' · referência '+money(r.targetCost);
      return '<article class="recommendation"><div><h3>'+esc(r.title)+'</h3><p>'+esc(r.name)+'</p></div><div><p>'+esc(value)+'</p><p class="evidence">'+esc(evidence)+'</p><p class="muted">'+esc(r.source)+' · '+date(r.start)+' a '+date(r.end)+'. '+esc(r.limitation)+'</p></div><button '+(crm?'data-commercial':'data-detail')+'="'+esc(r.assetId)+'">'+(crm?'Conferir funil':'Revisar ajuste')+'</button></article>';
    }).join('');
    if(commercialItems.length)$('today-explanation').textContent='Resultados do CRM primeiro, seguidos dos custos da Meta. Até três campanhas para revisar; nenhuma alteração automática.';
    if(today.unconfigured.length)$('today-explanation').textContent+=' '+today.unconfigured.length+' campanhas sem objetivo compatível: defina a referência nos detalhes.';
    if(!workspace?.value.goal||workspace.value.targetCost===null)$('today-explanation').textContent+=' Use Configuração guiada no topo para definir objetivo e referência.';
    renderDrafts();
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
    if(!$('detail').open)$('detail').showModal();
    if(status==='draft')$('cancel-proposal').insertAdjacentHTML('beforebegin','<button class="secondary" id="edit-proposal">Editar proposta</button> ');
    const accept=result=>{if(active!==captured)return;const updated={...result.draft,execution:result.execution};drafts=drafts.map(item=>item.id===d.id?updated:item);cache.clear();showDraft(updated);renderDrafts();};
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
  function detail(id){
    const r=rows.find(r=>r.id===id);if(!r)return;
    $('detail-title').textContent=r.name||r.id;
    const data=[['Status atual',statusNames[r.status]||r.status],['ID',r.id],['Investimento',money(r.spend)],[r.measurement?.label||'Objetivo não definido',num(r.measurement?.result)],['Custo / '+(r.measurement?.costUnit===1000?'mil impressões':'resultado'),money(r.measurement?.cost)],['Frequência',num(r.frequency)],['CTR',num(r.ctr)+(r.ctr==null?'':'%')],['Orçamento diário atual',money(r.dailyBudget)]];
    $('detail-content').innerHTML=(r.creative?.image?'<img class="detail-image" src="'+esc(r.creative.image)+'" referrerpolicy="no-referrer" alt="Criativo do anúncio">':'')+'<dl class="detail-data">'+data.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v||'—')+'</dd></div>').join('')+'</dl>'+(r.creative?'<h3>Texto fornecido pela Meta</h3><p class="detail-copy">'+esc([r.creative.title,r.creative.body].filter(Boolean).join('\n\n')||'Texto indisponível.')+'</p>':'')+'<p class="notice">O orçamento é atual. Resultados: '+esc($('period').selectedOptions[0].textContent)+'. Não houve alterações neste anúncio.</p><a class="button" target="_blank" rel="noopener noreferrer" href="'+esc(manager(active))+'">Abrir conta no Gerenciador</a>';
    imageFallback();$('detail').showModal();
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
        try{const result=await api('drafts?period='+capturedPeriod,{account:captured,requestId,level:capturedLevel,assetId:r.id,amount:Number($('budget-amount').value),reason:$('budget-reason').value});if(active!==captured||period()!==capturedPeriod)return;drafts=[result.draft,...drafts.filter(d=>d.id!==result.draft.id)];cache.clear();showDraft(result.draft);renderDrafts();}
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
      function currencyOrMissing(value){return value===null?'—':currency(value*100);}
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
    commercial=null;today=null;
    generationSettings=null;proposals=[];generationControls();$('proposals-list').replaceChildren();$('proposal-editor').hidden=true;
    document.querySelectorAll('[data-view]').forEach(b=>{if(b.dataset.view===view)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
    $('title').textContent=views[view][0];$('subtitle').textContent=views[view][1];
    for(const [id,visible] of Object.entries({'summary':['overview','campaigns'].includes(view),'today-panel':view==='overview','commercial-panel':view==='overview','trend-panel':view==='overview','table-panel':view==='campaigns','creatives-panel':view==='creatives','rules-panel':view==='rules','settings-panel':view==='connection','connection-panel':view==='connection'}))$(id).hidden=!visible;
    $('commercial-content').replaceChildren();
    if(!active){$('main').removeAttribute('aria-busy');$('refresh').disabled=false;message('Selecione uma conta de anúncios no topo.');return;}
    $('main').setAttribute('aria-busy','true');$('refresh').disabled=true;$('export').disabled=true;rows=[];
    $('context').textContent=(account()?.name||'')+' · '+(account()?.currency||'')+' · '+(account()?.timezone||'Fuso não informado');
    document.querySelectorAll('#workspace-form input,#workspace-form select,#workspace-form textarea,#workspace-form button').forEach(el=>el.disabled=true);
    $('rows').replaceChildren();$('creative-grid').replaceChildren();$('rule-results').replaceChildren();$('metrics').replaceChildren();$('trend').replaceChildren();$('daily-table').replaceChildren();
    $('today-recommendations').replaceChildren();$('drafts-list').replaceChildren();$('today-explanation').textContent='';
    message('Buscando dados na Meta…');
    if(view==='creatives')void loadProposals(generation);
    try{
      if(view==='connection'){
        const result=await get('workspace');if(generation!==run)return;workspace=result;fillWorkspace();message('');return;
      }
      if(view==='overview'){
        void loadCommercial(generation);
        const [result,history,daily]=await Promise.all([get('today'),get('drafts'),get('daily').catch(()=>null)]);
        if(generation!==run)return;
        today=result;workspace=result.workspace;rows=result.rows;level='campaign';drafts=history.drafts;executionAvailable=history.executionAvailable;
        metrics(result.summary,result.fetchedAt);renderToday();
        if(daily)trend(daily);else $('trend').textContent='Não foi possível carregar a série diária. As recomendações acima continuam disponíveis.';
        message('');return;
      }
      const wanted=view==='creatives'?'ad':view==='rules'?'campaign':level;
      const [result,settings,summary]=await Promise.all([get(view==='creatives'?'creative-analysis':'assets?level='+wanted),get('workspace'),view==='campaigns'?get('overview'):null]);
      if(generation!==run)return;
      rows=result.rows;level=wanted;workspace=settings;
      if(summary)metrics(summary,result.fetchedAt);else $('context').textContent=$('period').selectedOptions[0].textContent+' · '+(account()?.timezone||'Fuso da conta')+' · '+(account()?.currency||'');
      if(view==='campaigns')table();
      if(view==='creatives')creatives();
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
  document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{view=b.dataset.view;render();}));
  document.querySelectorAll('[data-level]').forEach(b=>b.addEventListener('click',()=>{view='campaigns';level=b.dataset.level;render();}));
  document.addEventListener('click',e=>{const button=e.target.closest('[data-detail]');if(button)detail(button.dataset.detail);const draft=e.target.closest('[data-draft]');if(draft){const found=drafts.find(d=>d.id===draft.dataset.draft);if(found)showDraft(found);}});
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
      if(!generationSettings?.enabled||!$('generation-consent').checked)throw new Error('Confira o provedor e autorize a geração novamente.');
      const input={account:captured,prompt:$('generation-prompt').value,goal:$('generation-goal').value,workspaceRevision:settings.revision,policyId:generationSettings.policyId,confirmation:'GERAR PROPOSTA'};
      const key=JSON.stringify(input);
      if(generationRequest?.key!==key)generationRequest={key,input:{...input,requestId:crypto.randomUUID()}};
      const result=await api('creative-proposals',generationRequest.input);cache.clear();
      if(captured!==active||generation!==run)return;
      proposals=[result.proposal,...proposals.filter(p=>p.id!==result.proposal.id)];proposalList();$('proposals-history').open=true;
      $('generation-feedback').textContent=result.proposal.status==='ready'?'Proposta salva. Confira e edite o texto abaixo. Nenhum anúncio publicado.':result.proposal.proposal.error||'Resultado ainda não confirmado. Use Consultar propostas; não iniciaremos outra geração automaticamente.';
      if(result.proposal.status==='ready')editProposal(result.proposal);
    }catch(error){if(captured===active&&generation===run)$('generation-feedback').textContent=error.message+' Consulte as propostas para verificar o resultado antes de iniciar outra geração.';}
    finally{generationInFlight.delete(captured);if(captured===active)generationControls();}
  });
  $('guided-setup').addEventListener('click',guidedSetup);
  $('close-guided').addEventListener('click',()=>$('guided-dialog').close());
  $('close-detail').addEventListener('click',()=>$('detail').close());
  $('summary-toggle').addEventListener('click',()=>{const expanded=$('summary').classList.toggle('expanded');$('summary-toggle').setAttribute('aria-expanded',String(expanded));$('summary-toggle').textContent=expanded?'Ver menos métricas':'Ver todas as métricas';});
  $('refresh').addEventListener('click',()=>{cache.clear();render();});$('period').addEventListener('change',()=>{$('detail').close();cache.clear();render();});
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
    $('account').disabled=true;$('detail').close();workspace=null;drafts=[];today=null;run++;
    generationRequest=null;$('generation-prompt').value='';$('generation-goal').value='';$('generation-consent').checked=false;$('generation-feedback').textContent='';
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
    const lines=[['Conta','Periodo','Nivel','ID','Nome','Status atual','Investimento','Moeda','Objetivo','Resultados Meta','Custo por resultado','Unidade do custo','Cliques','CTR','Frequencia'],...shown().map(r=>[account()?.name,period(),level,r.id,r.name,r.status,r.spend,account()?.currency,r.measurement?.label,r.measurement?.result,r.measurement?.cost,r.measurement?.costUnit===1000?'Mil impressões':'Um resultado',r.clicks,r.ctr,r.frequency])];
    const url=URL.createObjectURL(new Blob(['\uFEFF'+lines.map(row=>row.map(safe).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download='meta-ads-'+period()+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  async function init(){
    const result=new URLSearchParams(location.search).get('result');history.replaceState(null,'',location.pathname);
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
