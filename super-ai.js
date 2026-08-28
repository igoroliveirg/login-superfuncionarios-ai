(() => {
  const stages = [
    { id:'diagnosis', number:'01', label:'Diagnóstico', shortLabel:'Diagnóstico', title:'Encontre o gargalo que realmente limita o resultado.', limit:6, substeps:['Resultado','Restrição','Evidências'], prompt:'Qual resultado a sua empresa mais precisa aumentar nos próximos 90 dias?', initialOptions:['Vendas','Margem ou lucro','Eficiência operacional'] },
    { id:'solution', number:'02', label:'Definição da solução', shortLabel:'Solução', title:'Defina a menor solução capaz de mudar o resultado.', limit:5, substeps:['Escopo','Fluxo','Critérios'], prompt:'Se apenas uma parte deste sistema pudesse provar valor em 7 dias, o que precisaria funcionar do início ao fim?', initialOptions:[] },
    { id:'wireframe', number:'03', label:'Wireframe', shortLabel:'Wireframe', title:'Organize a jornada antes de escolher o acabamento.', limit:4, substeps:['Jornada','Estrutura','Validação'], prompt:'Qual é a primeira decisão que o usuário precisa tomar ao abrir o sistema?', initialOptions:[] },
    { id:'screens', number:'04', label:'Telas', shortLabel:'Telas', title:'Transforme o fluxo aprovado em uma direção visual.', limit:3, substeps:['Paleta','Direção','Geração','Aprovação'], prompt:'Além das cores escolhidas, que sensação o sistema precisa transmitir acima de todas as outras?', initialOptions:['Controle','Velocidade','Clareza'] },
    { id:'frontend', number:'05', label:'Front-end', shortLabel:'Front-end', title:'Especifique a experiência que o usuário vai tocar.', limit:4, substeps:['Fundação','Componentes','Estados','QA'], prompt:'Qual comportamento da interface precisa funcionar perfeitamente para o usuário confiar nesta primeira versão?', initialOptions:['Fluxo principal','Estados e feedbacks','Responsividade'] },
    { id:'backend', number:'06', label:'Back-end', shortLabel:'Back-end', title:'Modele dados, regras e integrações sem atalhos perigosos.', limit:5, substeps:['Dados','Regras','Integrações','Segurança'], prompt:'Quais informações o sistema precisa guardar para que o fluxo principal funcione de verdade?', initialOptions:['Cadastros e usuários','Movimentações do processo','Histórico e auditoria'] },
    { id:'deploy', number:'07', label:'Deploy', shortLabel:'Deploy', title:'Conecte seu agente ao Cloudflare e publique com segurança.', limit:4, substeps:['Conexão','Cloudflare','Dados','Validação'], prompt:'Você está construindo com Codex ou Claude no computador, ou em um ambiente na nuvem?', initialOptions:['Codex ou Claude no computador','Codex ou Claude na nuvem','Ainda não sei'] }
  ];
  const palettePresets = [
    {id:'stardust',name:'Stardust',description:'Tecnologia premium e energia',colors:['#061321','#F2B544','#F7F1E7','#62D6CE']},
    {id:'executive',name:'Executiva',description:'Confiança, foco e precisão',colors:['#0B1220','#2563EB','#F8FAFC','#94A3B8']},
    {id:'organic',name:'Orgânica',description:'Humana, estável e acolhedora',colors:['#10231C','#47A36B','#F3E9D2','#C8874A']},
    {id:'electric',name:'Elétrica',description:'Ousadia, velocidade e criação',colors:['#170A24','#7C3AED','#F43F5E','#F8FAFC']},
    {id:'atelier',name:'Ateliê',description:'Editorial, elegante e autoral',colors:['#191816','#C9A96E','#F4EFE6','#667085']}
  ];
  const stageIcons = {
    diagnosis:'<path d="M4 5h16l-6.2 7.1v4.7L10 19v-6.9L4 5Z"/><path d="M8 8h8"/>',
    solution:'<circle cx="6" cy="12" r="2.3"/><circle cx="18" cy="7" r="2.3"/><circle cx="18" cy="17" r="2.3"/><path d="M8.2 11.2 15.7 7.8M8.2 12.8l7.5 3.4"/>',
    wireframe:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M8 4v16M11 8h6M11 12h7M11 16h4"/>',
    screens:'<rect x="5" y="3" width="14" height="13" rx="2.5"/><path d="M9 20h6M12 16v4M8 7h8M8 10h5"/>',
    frontend:'<path d="m8 9-4 3 4 3M16 9l4 3-4 3M14 5l-4 14"/>',
    backend:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v7c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12v7c0 1.7 3.6 3 8 3s8-1.3 8-3v-7"/>',
    deploy:'<path d="M14.5 4.2c2.3-1.4 4.6-1.5 5.5-1.2.3.9.2 3.2-1.2 5.5l-4.7 4.7-3.3-3.3 3.7-5.7Z"/><path d="m10.8 9.9-3.7.5-3 3 5.3 1.2 1.2 5.3 3-3 .5-3.7M7.5 16.5 4 20"/><circle cx="16.5" cy="6.5" r="1.2"/>'
  };
  const blankSummary = { business_context:'', constraint:'', evidence:[], metric:'', users:[], essential:[], out_of_scope:[], solution:'', workflow:[], acceptance_criteria:[], screens:[], palette:[], palette_name:'', visual_direction:'', frontend_requirements:[], data_entities:[], business_rules:[], integrations:[], security_requirements:[], deploy_requirements:[] };
  let host = null;
  let currentUser = null;
  let data = null;
  let volatileImage = null;
  let volatileImageStage = '';
  let runtimeReadiness = {status:'checking',text:false,image:false,message:''};
  let palettePreview = false;
  const artifactDbName='immersao-super-ia-artifacts';
  // Ticket 117-18: motion via classes de entrada one-shot. renderPage recria o
  // DOM inteiro por innerHTML, então estas variáveis guardam o que JÁ estava na
  // tela no render anterior; as funções puras logo antes de transcript() decidem
  // quem é novo NESTE render e só o elemento novo ganha classe de animação.
  let renderedMessages=Number.MAX_SAFE_INTEGER;
  let renderedApprovals=null;
  let renderedPanels={ready:false,history:null};
  let renderedOptionsSignature='';

  const escapeHtml = value => String(value ?? '').replace(/[&<>'"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
  const messageId = () => globalThis.crypto?.randomUUID?.() || `message-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  // Ticket 117-20: estado local POR THREAD. O cache da jornada selecionada vive
  // em uma chave com sufixo da thread; um ponteiro guarda a thread selecionada e
  // um indice leve lista os caches locais (troca instantanea entre jornadas).
  // Aluno antigo sem ponteiro segue na chave legada, com a experiencia de hoje.
  let selectedThreadId=null;
  const baseStorageKey = () => `immersao-super-ia:${currentUser?.id || 'local'}`;
  const threadStorageKey = (base,threadId) => threadId?`${base}:t:${threadId}`:base;
  const storageKey = () => threadStorageKey(baseStorageKey(),selectedThreadId);
  const selectedThreadKey = () => `${baseStorageKey()}:selected`;
  const threadIndexKey = () => `${baseStorageKey()}:threads`;
  // Turno e reset sempre carregam a thread selecionada; payload sem thread
  // selecionada segue byte-identico ao de hoje (compat total no servidor).
  const threadScopedPayload = (payload,threadId) => payload&&(payload.action==='turn'||payload.action==='reset_event')&&payload.thread_id===undefined&&threadId?{...payload,thread_id:threadId}:payload;
  function readThreadIndex(){ try{const parsed=JSON.parse(localStorage.getItem(threadIndexKey()));return parsed&&typeof parsed==='object'&&!Array.isArray(parsed)?parsed:{};}catch{return {};} }
  function writeThreadIndex(index){ try{localStorage.setItem(threadIndexKey(),JSON.stringify(index));}catch{} }
  function selectThread(threadId){
    selectedThreadId=threadId||null;
    try{ threadId?localStorage.setItem(selectedThreadKey(),threadId):localStorage.removeItem(selectedThreadKey()); }catch{}
    if(threadId)writeThreadIndex({...readThreadIndex(),[threadId]:Date.now()});
  }
  function forgetSelectedJourneyCache(){
    if(selectedThreadId){
      try{localStorage.removeItem(threadStorageKey(baseStorageKey(),selectedThreadId));}catch{}
      const index=readThreadIndex();delete index[selectedThreadId];writeThreadIndex(index);
    }
    try{localStorage.removeItem(baseStorageKey());}catch{}
    selectThread(null);
  }
  const currentStage = () => stages[data.stage] || stages[0];
  const freshState = () => ({
    version:3, threadId:null, stage:0, status:'idle', ready:false, error:'', summary:{...blankSummary}, approvals:[], paletteConfirmed:false,
    turns:{diagnosis:0,solution:0,wireframe:0,screens:0,frontend:0,backend:0,deploy:0}, suggestions:[...stages[0].initialOptions],
    messages:[{role:'assistant',stage:'diagnosis',text:stages[0].prompt}], image:null, imageStage:'', artifacts:{screensImage:null}, finalPrompts:null, activePrompt:'frontend_prompt'
  });
  function load() {
    try{selectedThreadId=localStorage.getItem(selectedThreadKey())||null;}catch{selectedThreadId=null;}
    try {
      const parsed=JSON.parse(localStorage.getItem(storageKey()));
      if(parsed?.version===3){
        const inferredTurns={...freshState().turns,...parsed.turns};
        const inferredSuggestions=Array.isArray(parsed.suggestions)?parsed.suggestions:(inferredTurns.diagnosis===0?[...stages[0].initialOptions]:[]);
        const messages=(parsed.messages||[]).map(message=>({...message,id:message.id||messageId()}));
        for(let index=messages.length-1;index>=0;index--){
          const message=messages[index];
          if(message.role==='assistant'||message.role==='transition') break;
          if(message.role==='user'&&!message.delivery){message.delivery='failed';message.error='Esta mensagem não recebeu confirmação de envio.';}
        }
        data={...freshState(),...parsed,messages,summary:{...blankSummary,...parsed.summary},turns:inferredTurns,suggestions:inferredSuggestions,status:'idle',error:'',image:volatileImage,imageStage:volatileImageStage,artifacts:{screensImage:volatileImage}};
        repairLatestTransition();
        ensureStagePrompt();
      } else data=freshState();
    } catch { data=freshState(); }
    if(palettePreview){
      data={...data,stage:3,status:'idle',ready:false,error:'',paletteConfirmed:false,approvals:['diagnosis','solution','wireframe'],image:null,imageStage:'',finalPrompts:null};
    }
  }
  function ensureStagePrompt() {
    const stage=currentStage();
    if(stage.id==='screens'&&!data.paletteConfirmed) return;
    if(stage.prompt&&!data.messages.some(message=>message.role==='assistant'&&message.stage===stage.id)) data.messages.push({role:'assistant',stage:stage.id,text:stage.prompt});
  }
  function repairLatestTransition() {
    if(data.stage<1||data.messages.some(message=>message.role==='transition')) return;
    const next=stages[data.stage],completed=stages[data.stage-1];
    const nextPromptIndex=data.messages.findLastIndex(message=>message.role==='assistant'&&message.text===next.prompt);
    if(nextPromptIndex<1) return;
    data.messages.splice(nextPromptIndex,0,{role:'user',stage:completed.id,text:'Sim, etapa aprovada.'},{role:'transition',from:completed.label,to:next.label,text:`Etapa ${completed.label} concluída. Agora: ${next.label}.`});
  }
  function save() {
    if(palettePreview) return;
    if(data.threadId&&selectedThreadId!==data.threadId)selectThread(data.threadId);
    const persisted={...data,status:'idle',error:'',image:null,imageStage:'',artifacts:{screensImage:null}};
    try { localStorage.setItem(storageKey(),JSON.stringify(persisted)); } catch {}
  }
  // Ticket 117-17: histórico de jornadas em modo leitura. O viewmodel é uma
  // função pura e testável: recebe as jornadas do servidor e devolve null
  // quando não existe jornada anterior (estado vazio honesto: sem seção).
  // Nenhum caminho daqui escreve em thread não-ativa; é leitura, sempre.
  let journeyHistory=[];
  let openHistoryId=null;
  const historyStatusLabels={active:'Ativa',reset:'Resetada',completed:'Concluída'};
  const historySummaryLabels={business_context:'Contexto do negócio',constraint:'Gargalo',metric:'Métrica',solution:'Solução',palette_name:'Paleta',visual_direction:'Direção visual',evidence:'Evidências',users:'Usuários',essential:'Escopo essencial',out_of_scope:'Fora do escopo',workflow:'Fluxo',acceptance_criteria:'Critérios de aceite',screens:'Telas definidas',palette:'Cores',frontend_requirements:'Requisitos de front-end',data_entities:'Entidades de dados',business_rules:'Regras de negócio',integrations:'Integrações',security_requirements:'Requisitos de segurança',deploy_requirements:'Requisitos de deploy'};
  function historyDate(value){const date=new Date(value||'');return Number.isNaN(date.getTime())?'':date.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric'});}
  function historySummaryFields(summary){
    const fields=[];
    for(const [key,label] of Object.entries(historySummaryLabels)){
      const value=summary?.[key];
      if(Array.isArray(value)){const items=value.map(item=>String(item)).filter(Boolean);if(items.length)fields.push({key,label,value:items});}
      else if(value)fields.push({key,label,value:String(value)});
    }
    return fields;
  }
  // Ticket 117-20: o viewmodel vira o hub de troca. Com uma unica jornada ativa
  // ele continua devolvendo null (experiencia de hoje); com 2+ jornadas ou
  // qualquer jornada anterior, lista tudo e marca a selecionada (isCurrent).
  function historyViewModel(journeys,selectedId){
    const rows=(Array.isArray(journeys)?journeys:[]).filter(item=>item&&item.id&&item.status);
    if(rows.length<2&&!rows.some(item=>item.status!=='active'))return null;
    const items=[...rows]
      .sort((a,b)=>(a.status==='active'?0:1)-(b.status==='active'?0:1)||String(b.created_at||'').localeCompare(String(a.created_at||'')))
      .map(item=>({
        id:item.id,
        isActive:item.status==='active',
        statusLabel:historyStatusLabels[item.status]||item.status,
        dateLabel:historyDate(item.created_at),
        stageLabel:(stages.find(stage=>stage.id===item.stage)||{}).label||String(item.stage||''),
        details:stages.filter(stage=>item.summaries?.[stage.id]).map(stage=>({stageLabel:stage.label,fields:historySummaryFields(item.summaries[stage.id])}))
      }));
    const currentId=selectedId&&items.some(item=>item.id===selectedId&&item.isActive)?selectedId:((items.find(item=>item.isActive)||{}).id||null);
    for(const item of items)item.isCurrent=item.isActive&&item.id===currentId;
    return {items,previousCount:items.filter(item=>!item.isActive).length,activeCount:items.filter(item=>item.isActive).length};
  }
  async function loadJourneyHistory(){
    if(palettePreview) return;
    try{
      const result=await request({action:'journeys'});
      if(result?.degraded||!Array.isArray(result?.journeys)) return;
      journeyHistory=result.journeys;
      renderPage();
    }catch{}
  }
  // Ticket 117-20: hub de jornadas. Ativas ganham "Continuar" (troca o chat
  // inteiro de thread) e "Nova jornada" cria outra thread SEM encerrar a atual.
  // Jornadas nao-ativas ganham a conversa completa read-only via transcript.
  let historyTranscripts={};
  let openTranscriptId=null;
  async function loadThreadTranscript(threadId){
    if(!threadId||historyTranscripts[threadId])return;
    try{
      const result=await request({action:'transcript',thread_id:threadId});
      if(result?.degraded||!Array.isArray(result?.messages))return;
      historyTranscripts={...historyTranscripts,[threadId]:result.messages};
      renderPage();
    }catch{}
  }
  function switchToThread(threadId){
    if(!threadId||threadId===data.threadId||data.status==='working')return;
    save();
    volatileImage=null;volatileImageStage='';
    selectThread(threadId);
    load();
    data.threadId=threadId;
    openHistoryId=null;openTranscriptId=null;
    renderedMessages=Number.MAX_SAFE_INTEGER;renderedApprovals=null;renderedPanels={ready:false,history:null};renderedOptionsSignature='';
    save();renderPage();
    restoreArtifactImage();
    loadServerJourney();
  }
  async function createNewJourney(){
    if(data.status==='working')return;
    if(!confirm('Começar uma nova jornada agora? A jornada atual continua ativa e salva no hub.'))return;
    try{
      const result=await request({action:'new_journey'});
      if(!result?.thread_id)throw new Error('nova jornada indisponível');
      save();
      volatileImage=null;volatileImageStage='';
      selectThread(result.thread_id);
      data=freshState();data.threadId=result.thread_id;
      openHistoryId=null;openTranscriptId=null;
      renderedMessages=Number.MAX_SAFE_INTEGER;renderedApprovals=null;renderedPanels={ready:false,history:null};renderedOptionsSignature='';
      save();renderPage();
      loadJourneyHistory();
    }catch{
      data.error='Não foi possível criar uma nova jornada agora. Tente novamente.';
      renderPage();
    }
  }
  function historyTranscriptSection(item){
    const opened=openTranscriptId===item.id;
    const toggle=`<button type="button" data-super-transcript="${escapeHtml(item.id)}" aria-expanded="${opened}">${opened?'Fechar conversa':'Ver conversa completa'}</button>`;
    if(!opened)return `<footer class="super-ai-history-transcript">${toggle}</footer>`;
    const messages=historyTranscripts[item.id];
    const body=messages===undefined
      ?'<p class="super-ai-empty">Carregando a conversa...</p>'
      :messages.length
        ?messages.map(message=>`<article class="super-ai-history-message ${message.role==='user'?'user':'assistant'}"><small>${message.role==='user'?'VOCÊ':'SUPER IA'}</small><p>${escapeHtml(message.content)}</p></article>`).join('')
        :'<p class="super-ai-empty">Sem mensagens registradas nesta jornada.</p>';
    return `<footer class="super-ai-history-transcript open">${toggle}<div class="super-ai-history-conversation" aria-label="Conversa completa em modo leitura">${body}</div></footer>`;
  }
  function journeyHistorySection(){
    const model=historyViewModel(journeyHistory,data.threadId);
    if(!model) return '';
    const open=openHistoryId?model.items.find(item=>item.id===openHistoryId&&!item.isActive):null;
    const list=model.items.map(item=>{
      const opened=Boolean(open&&open.id===item.id);
      const action=item.isActive
        ?(item.isCurrent?'<small>Em andamento no fluxo acima</small>':`<button type="button" data-super-continue="${escapeHtml(item.id)}">Continuar</button>`)
        :`<button type="button" data-super-history="${escapeHtml(item.id)}" aria-expanded="${opened}">${opened?'Fechar decisões':'Ver decisões'}</button>`;
      return `<li class="${item.isActive?'is-active':''} ${opened?'open':''}"><div><strong>${escapeHtml(item.dateLabel||'Sem data')}</strong><span class="super-ai-history-status ${item.isActive?'is-active':''}">${escapeHtml(item.statusLabel)}</span></div><p>Etapa alcançada: ${escapeHtml(item.stageLabel)}</p>${action}</li>`;
    }).join('');
    const detail=open?`<div class="super-ai-history-detail ${panelOpenClass(true,renderedPanels.history===open.id)}" aria-label="Decisões da jornada em modo leitura"><header><small>MODO LEITURA</small><strong>Jornada de ${escapeHtml(open.dateLabel||'data desconhecida')} · ${escapeHtml(open.statusLabel)}</strong><p>Registro histórico das decisões por etapa. A jornada ativa continua no fluxo acima.</p></header>${open.details.length?open.details.map(group=>`<section><h4>${escapeHtml(group.stageLabel)}</h4><dl>${group.fields.map(field=>`<div><dt>${escapeHtml(field.label)}</dt><dd>${Array.isArray(field.value)?`<ul>${field.value.slice(0,8).map(entry=>`<li>${escapeHtml(entry)}</li>`).join('')}</ul>`:escapeHtml(field.value)}</dd></div>`).join('')}</dl></section>`).join(''):'<p class="super-ai-empty">Esta jornada terminou antes de consolidar um resumo.</p>'}${historyTranscriptSection(open)}</div>`:'';
    return `<section class="super-ai-history" aria-labelledby="super-ai-history-title"><header><div><p id="super-ai-history-title">SUAS JORNADAS</p><span>Continue uma jornada ativa ou revisite as decisões e conversas das anteriores</span></div><div class="super-ai-history-head-actions"><b>${model.previousCount?`${model.previousCount} ${model.previousCount===1?'jornada anterior':'jornadas anteriores'}`:`${model.activeCount} jornadas ativas`}</b><button type="button" data-super-new-journey>Nova jornada</button></div></header><ul class="super-ai-history-list">${list}</ul>${detail}</section>`;
  }
  // Jornada server-side (ticket 117-08): localStorage é cache; o servidor guarda
  // threads, mensagens e resumos por etapa. Sem rede ou sem tabelas, tudo abaixo
  // falha em silêncio e a página se comporta exatamente como antes.
  const journeyScore = state => (state.approvals?.length||0)*1000+(state.stage||0)*100+Object.values(state.turns||{}).reduce((sum,value)=>sum+(Number(value)||0),0);
  function stateFromJourney(journey) {
    const thread=journey?.thread;
    const stageIndex=stages.findIndex(item=>item.id===thread?.stage);
    if(stageIndex<0) return null;
    const base=freshState();
    const turns={...base.turns};
    const messages=[];
    for(let index=0;index<=stageIndex;index++){
      const stage=stages[index];
      const stageMessages=(journey.messages||[]).filter(item=>item&&item.stage===stage.id&&(item.role==='user'||item.role==='assistant')&&item.content);
      turns[stage.id]=stageMessages.filter(item=>item.role==='user').length;
      if(index>0) messages.push({role:'transition',from:stages[index-1].label,to:stage.label,text:`Etapa ${stages[index-1].label} concluída. Agora: ${stage.label}.`});
      if(stage.prompt&&(stage.id!=='screens'||stageMessages.length)) messages.push({role:'assistant',stage:stage.id,text:stage.prompt});
      for(const item of stageMessages) messages.push({id:messageId(),role:item.role,stage:stage.id,text:item.content});
    }
    return {...base,threadId:thread.id,stage:stageIndex,approvals:stages.slice(0,stageIndex).map(item=>item.id),
      summary:{...blankSummary,...(journey.summary||{})},turns,messages,
      suggestions:turns[stages[stageIndex].id]===0?[...(stages[stageIndex].initialOptions||[])]:[],
      paletteConfirmed:stageIndex>3||(thread.stage==='screens'&&turns.screens>0)};
  }
  async function loadServerJourney() {
    if(palettePreview) return;
    try {
      const selected=data.threadId;
      const result=await request(selected?{action:'journey',thread_id:selected}:{action:'journey'});
      if(result?.degraded||data.status==='working') return;
      if(!result?.journey?.thread){
        if(data.threadId){volatileImage=null;volatileImageStage='';clearArtifactImage();forgetSelectedJourneyCache();data=freshState();save();renderPage();}
        return;
      }
      // Ticket 117-20: a thread selecionada foi encerrada em outra aba ou
      // dispositivo; limpa o cache dela e recomeca do zero.
      if(selected&&result.journey.thread.status&&result.journey.thread.status!=='active'){
        volatileImage=null;volatileImageStage='';clearArtifactImage();forgetSelectedJourneyCache();data=freshState();save();renderPage();
        return;
      }
      const rebuilt=stateFromJourney(result.journey);
      if(!rebuilt) return;
      const resetElsewhere=Boolean(data.threadId)&&result.journey.thread.id!==data.threadId;
      if(resetElsewhere||journeyScore(rebuilt)>journeyScore(data)){data=rebuilt;save();renderPage();}
      else if(!data.threadId){data.threadId=result.journey.thread.id;save();}
    } catch {}
  }
  function artifactStore(){
    return new Promise((resolve,reject)=>{
      if(!globalThis.indexedDB){reject(new Error('IndexedDB indisponível'));return;}
      const request=indexedDB.open(artifactDbName,1);
      request.onupgradeneeded=()=>request.result.createObjectStore('images');
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error);
    });
  }
  async function persistArtifactImage(image){
    try{const db=await artifactStore();await new Promise((resolve,reject)=>{const tx=db.transaction('images','readwrite');tx.objectStore('images').put(image,storageKey());tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});db.close();}catch{}
  }
  async function restoreArtifactImage(){
    if(volatileImage||!data?.approvals?.includes('screens')) return;
    try{const db=await artifactStore();const image=await new Promise((resolve,reject)=>{const request=db.transaction('images').objectStore('images').get(storageKey());request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});db.close();if(image){volatileImage=image;volatileImageStage='screens';data.image=image;data.imageStage='screens';data.artifacts={screensImage:image};renderPage();}}catch{}
  }
  // Ticket 117-20: a chave e capturada na invocacao (parametro default) para o
  // delete atingir a thread certa mesmo quando a selecao muda logo em seguida.
  async function clearArtifactImage(key=storageKey()){
    try{const db=await artifactStore();await new Promise((resolve,reject)=>{const tx=db.transaction('images','readwrite');tx.objectStore('images').delete(key);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});db.close();}catch{}
  }
  function compactSummary() {
    return Object.fromEntries(Object.keys(blankSummary).map(key=>[key,data.summary[key]]));
  }
  function summaryList(items,empty='Ainda não definido') {
    return items?.length?`<ul>${items.slice(0,5).map(item=>`<li>${escapeHtml(item)}</li>`).join('')}</ul>`:`<p class="super-ai-empty">${empty}</p>`;
  }
  function stageGlyph(id) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${stageIcons[id]||stageIcons.solution}</svg>`;
  }
  function stageCompletion(stage,index) {
    if(data.approvals.includes(stage.id)) return 100;
    if(index<data.stage) return 100;
    if(index>data.stage) return 0;
    if(stage.id==='screens'){
      if(data.image&&data.imageStage==='screens') return 100;
      if(data.ready&&data.paletteConfirmed) return 75;
      if(data.paletteConfirmed) return 50;
      if(data.summary.palette?.length===4) return 25;
      return 8;
    }
    if(data.ready) return 100;
    return Math.max(8,Math.min(92,Math.round(((data.turns?.[stage.id]||0)/Math.max(1,stage.limit))*100)));
  }
  function substepRail(stage,index) {
    const progress=stageCompletion(stage,index);
    const firstPending=stage.substeps.findIndex((_,subIndex)=>progress<((subIndex+1)/stage.substeps.length)*100);
    return `<span class="super-ai-substeps" aria-label="${progress}% desta etapa">${stage.substeps.map((substep,subIndex)=>`<i class="${progress>=((subIndex+1)/stage.substeps.length)*100?'complete':index===data.stage&&subIndex===firstPending?'current':''}"><b>${escapeHtml(substep)}</b></i>`).join('')}</span>`;
  }
  function stageRail() {
    return stages.map((stage,index)=>{const done=data.approvals.includes(stage.id);return `<li class="${index===data.stage?'active':''} ${done?'done':''}"${index===data.stage?' aria-current="step"':''} aria-label="Etapa ${stage.number}: ${escapeHtml(stage.label)}${done?', concluída':''}"><div class="super-ai-stage-medallion ${approvalPopClass(stage.id,data.approvals,renderedApprovals)}">${stageGlyph(stage.id)}${done?'<i aria-hidden="true">✓</i>':''}</div><div class="super-ai-stage-copy"><small>${stage.number}</small><b title="${escapeHtml(stage.label)}">${escapeHtml(stage.shortLabel)}</b>${index===data.stage?substepRail(stage,index):''}</div></li>`;}).join('');
  }
  // Ticket 117-18: funções puras de classe de motion (testadas em _test).
  // Cada uma devolve o nome da classe de entrada quando o elemento é novo
  // neste render, ou '' quando ele já estava na tela (sem replay de animação).
  const messageEntranceClass=(index,renderedCount)=>index>=renderedCount?'super-ai-enter':'';
  const optionsSignature=options=>(Array.isArray(options)?options:[]).map(String).join('\u0001');
  const optionsSwapClass=(signature,renderedSignature)=>signature&&signature!==renderedSignature?'super-ai-options-swap':'';
  const panelOpenClass=(open,alreadyOpen)=>open&&!alreadyOpen?'super-ai-panel-open':'';
  const approvalPopClass=(stageId,approvals,rendered)=>Array.isArray(rendered)&&(approvals||[]).includes(stageId)&&!rendered.includes(stageId)?'super-ai-pop':'';
  function transcript() {
    const items=data.messages.slice(-30);
    const offset=data.messages.length-items.length;
    const messages=items.map((message,itemIndex)=>{
      const enter=messageEntranceClass(offset+itemIndex,renderedMessages);
      if(message.role==='transition') return `<div class="super-ai-stage-transition ${enter}" role="separator" aria-label="${escapeHtml(message.text)}"><i></i><span><small>Etapa ${escapeHtml(message.from)} concluída</small><strong>Agora: ${escapeHtml(message.to)}</strong></span><i></i></div>`;
      const failed=message.role==='user'&&message.delivery==='failed';
      const sending=message.role==='user'&&message.delivery==='sending';
      const delivery=failed?`<footer class="super-ai-message-delivery" role="alert"><span><i aria-hidden="true">!</i><b>Mensagem não enviada</b><small>${escapeHtml(message.error||'Não foi possível conectar à Super IA.')}</small></span><div><button type="button" data-super-retry="${escapeHtml(message.id)}">Tentar novamente</button><button type="button" data-super-delete="${escapeHtml(message.id)}">Excluir mensagem</button></div></footer>`:sending?'<footer class="super-ai-message-delivery sending" role="status"><span><i aria-hidden="true"></i><b>Enviando…</b></span></footer>':'';
      return `<article class="super-ai-message ${message.role} ${failed?'failed':sending?'sending':''} ${enter}"><small>${message.role==='assistant'?'SUPER IA':'VOCÊ'}</small><p>${escapeHtml(message.text)}</p>${delivery}</article>`;
    }).join('');
    const typing=data.status==='working'?'<article class="super-ai-message assistant super-ai-typing super-ai-enter" aria-label="A Super IA está analisando"><small>SUPER IA</small><span class="super-ai-thinking" aria-hidden="true" data-text="Analisando sua resposta…">Analisando sua resposta…</span></article>':'';
    return messages+typing+(typing?'':answerSuggestions());
  }
  function questionProgress(stage) {
    const answered=data.turns?.[stage.id]||0;
    const current=Math.min(answered+1,stage.limit);
    const remaining=Math.max(stage.limit-current,0);
    if(data.ready) return '<div class="super-ai-question-progress ready"><strong>Etapa pronta</strong><span>Revise e aprove para continuar</span></div>';
    return `<div class="super-ai-question-progress"><strong>Pergunta ${current} de até ${stage.limit}</strong><span>${remaining?`Depois desta, faltam no máximo ${remaining}`:'Esta é a última pergunta prevista'}</span><i aria-hidden="true"><b style="width:${Math.round((current/stage.limit)*100)}%"></b></i></div>`;
  }
  function answerSuggestions() {
    const hasFailedAnswer=data.messages.some(message=>message.role==='user'&&message.stage===currentStage().id&&message.delivery==='failed');
    if(data.status==='working'||data.ready||hasFailedAnswer||!data.suggestions?.length) return '';
    const swap=optionsSwapClass(optionsSignature(data.suggestions),renderedOptionsSignature);
    return `<div class="super-ai-message-options ${swap}" aria-label="Respostas possíveis">${data.suggestions.slice(0,3).map(option=>`<button type="button" data-super-choice="${escapeHtml(option)}">${escapeHtml(option)}${option===data.recommended?'<span class="super-ai-reco">Recomendada</span>':''}</button>`).join('')}<button class="custom" type="button" data-super-custom>Outra resposta</button></div>`;
  }
  function screenNames() {
    const defined=(data.summary.screens||[]).map(item=>String(item).split(/[:—-]/)[0].trim()).filter(Boolean);
    const fallbacks=['Visão geral','Fluxo principal','Confirmação da tarefa'];
    return [...defined,...fallbacks].slice(0,3);
  }
  function wireframeScreen(name,index) {
    const title=escapeHtml(name);
    const variants=[
      `<div class="super-ai-wf-kpis"><i></i><i></i><i></i></div><div class="super-ai-wf-list"><b></b><b></b><b></b><b></b></div>`,
      `<div class="super-ai-wf-columns"><div><b></b><b></b><b></b></div><aside><i></i><i></i><button>Continuar</button></aside></div>`,
      `<div class="super-ai-wf-form"><label><i></i></label><label><i></i></label><label><i></i></label><button>Concluir tarefa</button></div>`
    ];
    return `<article class="super-ai-wireframe-screen"><header><span><i></i><i></i><i></i></span><small>TELA ${String(index+1).padStart(2,'0')}</small></header><div class="super-ai-wf-shell"><nav><i></i><b></b><b></b><b></b><b></b></nav><div class="super-ai-wf-main"><div class="super-ai-wf-top"><span>${title}</span><i></i></div><h3>${title}</h3><p>${escapeHtml(index===0?(data.summary.solution||'Resumo do fluxo aprovado'):(data.summary.essential?.[index-1]||'Próxima decisão do usuário'))}</p>${variants[index]}</div></div></article>`;
  }
  function wireframePreview() {
    return `<figure class="super-ai-wireframe"><figcaption><span><small>WIREFRAME INTERATIVO</small><strong>As primeiras telas do fluxo</strong></span><p>Avalie a sequência, a hierarquia e as decisões. Cores e acabamento entram somente depois.</p></figcaption><div class="super-ai-wireframe-board">${screenNames().map(wireframeScreen).join('')}</div></figure>`;
  }
  function artifactGallery(){
    const screensImage=volatileImage||data.artifacts?.screensImage||data.image;
    const working=data.status==='working';
    const readinessError=runtimeReadiness.status==='error';
    const imageUnavailable=runtimeReadiness.status==='ready'&&!runtimeReadiness.image;
    const readinessBlocked=runtimeReadiness.status==='checking'||readinessError||imageUnavailable;
    return `<section class="super-ai-artifacts" aria-labelledby="super-ai-artifacts-title"><header><div><h3 id="super-ai-artifacts-title">Do wireframe à interface completa</h3><p>Consulte os visuais aprovados enquanto implementa o projeto.</p></div></header><div class="super-ai-artifact-grid"><article><header><strong>Wireframe das telas</strong></header><div class="super-ai-artifact-frame wireframe" role="button" tabindex="0" aria-label="Ampliar o wireframe das telas" data-super-expand="wireframe" data-super-artifact-source="wireframe"><div class="super-ai-wireframe-board">${screenNames().map(wireframeScreen).join('')}</div></div><p>Fluxo, hierarquia e decisões antes do acabamento visual.</p></article><article><header><strong>Telas completas</strong></header>${screensImage?`<div class="super-ai-artifact-frame" role="button" tabindex="0" aria-label="Ampliar as telas completas" data-super-expand="screens" data-super-artifact-source="screens"><img src="${escapeHtml(screensImage)}" alt="Telas completas aprovadas na jornada"></div><p>Direção visual aprovada para a interface.</p>`:`<div class="super-ai-artifact-missing"><strong>A prévia visual não está neste dispositivo.</strong><p>Gere novamente sem alterar as decisões já aprovadas.</p></div>`}</article></div><footer><button class="button button-secondary" type="button" data-super-image data-image-kind="screens" ${working||readinessBlocked?'disabled':''}>${working?'Gerando tela completa...':runtimeReadiness.status==='checking'?'Verificando geração...':readinessBlocked?'Geração visual indisponível':screensImage?'Gerar nova versão':'Gerar tela completa'}</button>${readinessError||imageUnavailable?'<button class="button button-secondary" type="button" data-super-readiness>Verificar novamente</button>':''}</footer></section>`;
  }
  function generatedPreview(stage) {
    if(stage.id!=='screens'||!data.image||data.imageStage!=='screens') return '';
    return `<figure class="super-ai-generated"><div role="button" tabindex="0" aria-label="Ampliar as telas geradas" data-super-expand="screens" data-super-artifact-source="screens"><img src="${escapeHtml(data.image)}" alt="Prévia visual das primeiras telas gerada pela Super IA"></div><figcaption>Avalie clareza, linguagem, cores e aderência ao wireframe aprovado.</figcaption></figure>`;
  }
  function outputGate(stage) {
    const wireframe=stage.id==='wireframe',hasImage=Boolean(data.image&&data.imageStage==='screens'),working=data.status==='working';
    if(wireframe) return `<footer class="super-ai-output-gate ${panelOpenClass(data.ready,renderedPanels.ready)}"><div><small>ENTREGA DE WIREFRAME</small><strong>O fluxo está pronto para validação</strong><p>Revise a sequência e as decisões antes de criar as telas finais.</p></div><div class="super-ai-output-actions"><button class="button button-secondary" type="button" data-super-adjust>Quero ajustar</button><button class="button button-primary" type="button" data-super-approve data-approval-text="Aprovo este wireframe.">Aprovar wireframe e criar telas</button></div></footer>`;
    const checking=runtimeReadiness.status==='checking';
    const readinessError=runtimeReadiness.status==='error';
    const imageUnavailable=runtimeReadiness.status==='ready'&&!runtimeReadiness.image;
    const readinessBlocked=checking||readinessError||imageUnavailable;
    const title=hasImage?'Primeiras telas prontas para revisão':imageUnavailable?'Conecte a geração visual antes de continuar':'Transforme o wireframe em telas reais';
    const generateLabel=working?'Gerando...':checking?'Verificando geração...':readinessBlocked?'Geração visual indisponível':hasImage?'Gerar nova direção':'Gerar primeiras telas';
    const readinessMessage=imageUnavailable?'<p class="super-ai-readiness-note" role="status">A conversa está disponível, mas este ambiente ainda não tem geração de imagens. Conecte a chave no servidor e verifique novamente.</p>':readinessError?`<p class="super-ai-readiness-note" role="status">Não foi possível verificar a geração visual: ${escapeHtml(runtimeReadiness.message||'tente novamente.')}</p>`:'';
    return `<footer class="super-ai-output-gate ${panelOpenClass(data.ready,renderedPanels.ready)}"><div><small>ENTREGA VISUAL</small><strong>${title}</strong><p>A direção visual seguirá a paleta ${escapeHtml(data.summary.palette_name||'aprovada')} e o wireframe já validado.</p>${readinessMessage}</div><div class="super-ai-output-actions"><button class="button button-secondary" type="button" data-super-adjust>Quero ajustar</button><button class="button ${hasImage?'button-secondary':'button-primary'}" type="button" data-super-image data-image-kind="screens" ${working||readinessBlocked?'disabled':''}>${generateLabel}</button>${readinessError||imageUnavailable?'<button class="button button-secondary" type="button" data-super-readiness>Verificar novamente</button>':''}${hasImage?`<button class="button button-primary" type="button" data-super-approve data-approval-text="Aprovo estas telas.">Aprovar telas e especificar front-end</button>`:''}</div></footer>`;
  }

  function artifactDialog(){
    return `<dialog class="super-ai-lightbox" data-super-lightbox aria-labelledby="super-ai-lightbox-title"><section><header><h2 id="super-ai-lightbox-title">Visual ampliado</h2><button type="button" data-super-lightbox-close aria-label="Fechar visual ampliado">Fechar</button></header><div class="super-ai-lightbox-content" data-super-lightbox-content></div></section></dialog>`;
  }
  function openArtifact(kind){
    const dialog=host?.querySelector('[data-super-lightbox]');
    const source=host?.querySelector(`[data-super-artifact-source="${kind}"]`);
    const content=dialog?.querySelector('[data-super-lightbox-content]');
    if(!dialog||!source||!content) return;
    const clone=source.cloneNode(true);
    clone.removeAttribute('role');clone.removeAttribute('tabindex');clone.removeAttribute('aria-label');clone.removeAttribute('data-super-expand');clone.removeAttribute('data-super-artifact-source');
    content.replaceChildren(clone);
    dialog.querySelector('#super-ai-lightbox-title').textContent=kind==='wireframe'?'Wireframe das telas':'Telas completas';
    dialog.showModal();
  }
  function paletteSwatches(colors) {
    return `<span class="super-ai-palette-swatches" aria-hidden="true">${colors.map(color=>`<i style="--swatch:${escapeHtml(color)}"></i>`).join('')}</span>`;
  }
  function palettePicker() {
    const selected=data.summary.palette_name;
    const customColors=data.summary.palette?.length===4?data.summary.palette:['#071827','#E9B64D','#F4EFE6','#62D6CE'];
    return `<section class="super-ai-palette-picker" aria-labelledby="super-ai-palette-title"><header><small>SUBETAPA 1 DE 4</small><h3 id="super-ai-palette-title">Escolha as quatro cores da interface</h3><p>Base, cor principal, superfície e destaque. Depois a Super IA define a linguagem visual e gera as primeiras telas.</p></header><div class="super-ai-palette-presets">${palettePresets.map(palette=>`<button class="${selected===palette.name?'selected':''}" type="button" data-super-palette="${palette.id}" aria-pressed="${selected===palette.name}">${paletteSwatches(palette.colors)}<span><strong>${palette.name}</strong><small>${palette.description}</small></span></button>`).join('')}</div><form class="super-ai-custom-palette" data-super-palette-form><div><small>OU CRIE A SUA</small><strong>Paleta personalizada</strong></div><fieldset>${['Base','Principal','Superfície','Destaque'].map((label,index)=>`<label><span>${label}</span><input type="color" name="color${index+1}" value="${escapeHtml(customColors[index])}" aria-label="Cor ${label.toLowerCase()}"><output>${escapeHtml(customColors[index].toUpperCase())}</output></label>`).join('')}</fieldset><button class="button button-secondary" type="submit">Aplicar paleta personalizada</button></form>${selected?`<footer><div><small>PALETA SELECIONADA</small><strong>${escapeHtml(selected)}</strong>${paletteSwatches(data.summary.palette)}</div><button class="button button-primary" type="button" data-super-palette-confirm>Confirmar paleta</button></footer>`:''}</section>`;
  }
  function workbench() {
    const stage=currentStage();
    if(stage.id==='deploy'&&data.approvals.includes('deploy')) return executionPanel();
    const outputStage=stage.id==='wireframe'||stage.id==='screens';
    const choosingPalette=stage.id==='screens'&&!data.paletteConfirmed;
    return `<section class="super-ai-workbench" aria-labelledby="super-ai-stage-title">
      <header class="super-ai-workbench-head"><div><p>${stage.number} / 07 · ${escapeHtml(stage.label)}</p><h2 id="super-ai-stage-title">${escapeHtml(stage.title)}</h2></div>${choosingPalette?'<div class="super-ai-question-progress"><strong>Paleta visual</strong><span>Subetapa 1 de 4</span><i aria-hidden="true"><b style="width:25%"></b></i></div>':questionProgress(stage)}</header>
      <div class="super-ai-transcript ${choosingPalette?'super-ai-transcript--tool':''}" role="log" aria-live="polite" aria-relevant="additions text">${choosingPalette?palettePicker():`${transcript()}${stage.id==='wireframe'&&data.ready?wireframePreview():''}${generatedPreview(stage)}`}</div>
      ${data.error?`<p class="super-ai-error" role="alert">${escapeHtml(data.error)}</p>`:''}
      ${choosingPalette?'':data.ready&&outputStage?outputGate(stage):data.ready?'':`<form class="super-ai-composer" data-super-form><label for="super-ai-answer">Sua resposta</label><div class="super-ai-compose-row"><textarea id="super-ai-answer" name="answer" rows="2" maxlength="3000" placeholder="Escreva sua resposta..." required ${data.status==='working'?'disabled':''}></textarea><button class="button button-primary" type="submit" ${data.status==='working'?'disabled':''}><span>${data.status==='working'?'Analisando':'Enviar'}</span> <b aria-hidden="true">→</b></button></div><p>Uma pergunta por vez. Responda com fatos e números quando souber.</p></form>`}
      ${data.ready&&!outputStage?`<footer class="super-ai-approval ${panelOpenClass(data.ready,renderedPanels.ready)}"><div><small>${escapeHtml(stage.label)} CONSOLIDADO</small><strong>Está correto para avançarmos à próxima etapa?</strong></div><div class="super-ai-approval-actions"><button class="button button-secondary" type="button" data-super-adjust>Quero ajustar</button><button class="button button-primary" type="button" data-super-approve>Confirmar e avançar</button></div></footer>`:''}
    </section>`;
  }
  // Ticket 117-13: pacotes novos trazem kit_entry {answers,entry_prompt}; a aba
  // "Entrada do kit" vira a saída principal. Pacotes antigos (sem kit_entry)
  // seguem exatamente como antes.
  function promptText(key) {
    if(key==='kit_entry') return data.finalPrompts?.kit_entry?.entry_prompt||'';
    return data.finalPrompts?.[key]||'';
  }
  function promptTabs() {
    const tabs=[...(data.finalPrompts?.kit_entry?[['kit_entry','Entrada do kit']]:[]),['project_brief','Briefing mestre'],['frontend_prompt','Front-end'],['backend_prompt','Back-end'],['deploy_prompt','Deploy']];
    return tabs.map(([key,label])=>`<button class="${data.activePrompt===key?'active':''}" type="button" role="tab" aria-selected="${data.activePrompt===key}" data-super-prompt-tab="${key}">${label}</button>`).join('');
  }
  function executionPanel() {
    if(data.activePrompt==='kit_entry'&&!data.finalPrompts?.kit_entry) data.activePrompt='frontend_prompt';
    const prompt=promptText(data.activePrompt);
    return `<section class="super-ai-workbench super-ai-execution" aria-labelledby="super-ai-stage-title">
      <header class="super-ai-workbench-head"><div><p>JORNADA CONCLUÍDA</p><h2 id="super-ai-stage-title">Seu pacote de execução está pronto.</h2></div></header>
      <div class="super-ai-execution-body"><div class="super-ai-handoff"><span class="super-ai-orb super-ai-orb--handoff" aria-hidden="true"><i></i></span><div><small>PROMPTS DE EXECUÇÃO</small><h3>Um projeto, três entregas controladas</h3><p>Comece pelo front-end. Depois de aprovado, execute o back-end. Publique somente quando os critérios técnicos e visuais estiverem validados.</p></div></div>
      ${artifactGallery()}
      ${data.error?`<p class="super-ai-error" role="alert">${escapeHtml(data.error)}</p>`:''}
      ${data.finalPrompts?`<section class="super-ai-prompt" aria-labelledby="super-ai-prompt-title"><nav class="super-ai-prompt-tabs" role="tablist" aria-label="Prompts do projeto">${promptTabs()}</nav><header><div><small>PROMPT SELECIONADO</small><strong id="super-ai-prompt-title">Copie e cole no Codex ou Claude</strong><span>${prompt.length.toLocaleString('pt-BR')} caracteres</span></div><div><button class="button button-primary" type="button" data-super-copy="${data.activePrompt}">Copiar prompt</button><button class="button button-secondary" type="button" data-super-final ${data.status==='working'?'disabled':''}>${data.status==='working'?'Consolidando...':'Regenerar pacote'}</button></div></header><pre tabindex="0" aria-label="Prompt completo da etapa selecionada">${escapeHtml(prompt)}</pre><footer><span>Execute uma fase por vez e valide antes de avançar.</span><button type="button" data-super-copy="${data.activePrompt}">Copiar texto completo</button></footer></section>`:`<div class="super-ai-final-empty"><p>A Super IA vai organizar o briefing mestre e os prompts de front-end, back-end e deploy.</p><button class="button button-primary" type="button" data-super-final ${data.status==='working'?'disabled':''}>${data.status==='working'?'Consolidando...':'Gerar pacote de execução'}</button></div>`}</div>
    </section>`;
  }
  function decisionLedger() {
    const stage=currentStage();
    return `<section class="super-ai-ledger" aria-labelledby="super-ai-ledger-title"><header><div><p id="super-ai-ledger-title">REGISTRO DE DECISÕES</p><span>O que a Super IA já entendeu</span></div><b>${data.approvals.length} de 7 aprovações</b></header><div class="super-ai-ledger-grid"><section><small>RESTRIÇÃO CENTRAL</small><h3>${escapeHtml(data.summary.constraint||'Ainda estamos separando sintomas da causa.')}</h3><p>${escapeHtml(data.summary.metric||'A métrica de resultado aparecerá aqui.')}</p></section><section><small>SOLUÇÃO E USUÁRIOS</small><p>${escapeHtml(data.summary.solution||'A solução será definida depois do diagnóstico.')}</p>${summaryList(data.summary.users)}</section><section><small>ARQUITETURA</small>${summaryList(data.summary.data_entities,'Dados e regras serão definidos antes do deploy.')}</section><section><small>PUBLICAÇÃO</small>${summaryList(data.summary.deploy_requirements,'O plano de deploy aparecerá na última etapa.')}</section></div><footer><span>Etapa atual: ${escapeHtml(stage.label)}</span><div class="super-ai-ledger-actions"><button type="button" data-super-new-journey>Nova jornada</button><button type="button" data-super-reset>Recomeçar diagnóstico</button></div></footer></section>`;
  }
  function scrollConversation() {
    const move=()=>{
      const conversation=host?.querySelector('.super-ai-transcript');
      if(!conversation) return;
      conversation.scrollTop=conversation.scrollHeight;
    };
    move();
    requestAnimationFrame(move);
    document.fonts?.ready.then(move).catch(()=>{});
    window.setTimeout(move,300);
    window.setTimeout(move,700);
  }
  function renderPage() {
    if(!host || !data) return;
    const stage=currentStage();
    const progress=Math.round((data.approvals.length/stages.length)*100);
    host.innerHTML=`<div class="view super-ai-page">
      <header class="super-ai-hero"><div class="super-ai-hero-mark"><span class="super-ai-orb super-ai-orb--hero" aria-hidden="true"><i></i></span><div><p class="eyebrow">SUPER IA</p><h1>Decida. Desenhe. Entregue.</h1></div></div><p class="super-ai-hero-lead">Do gargalo ao deploy, com uma decisão validada de cada vez.</p><div class="super-ai-hero-core" aria-label="${progress}% das decisões consolidadas"><b>${String(progress).padStart(2,'0')}%</b><small>JORNADA CONCLUÍDA</small></div></header>
      <ol class="super-ai-stages super-ai-stages--seven" aria-label="Etapas da Super IA">${stageRail()}</ol>
      <div class="super-ai-layout">${workbench()}</div>
      ${decisionLedger()}
      ${journeyHistorySection()}
      ${artifactDialog()}
    </div>`;
    renderedMessages=data.messages.length;
    renderedApprovals=[...data.approvals];
    renderedPanels={ready:data.ready,history:openHistoryId};
    renderedOptionsSignature=optionsSignature(data.suggestions);
    host.querySelector('#super-ai-answer')?.setAttribute('autocomplete','off');
    scrollConversation();
  }
  async function request(payload) {
    // Ticket 117-20: turno e reset viajam com o thread_id da jornada
    // selecionada; sem thread selecionada, o payload segue identico ao de hoje.
    payload=threadScopedPayload(payload,data?.threadId);
    const token=window.memberDb?.session?.access_token;
    if(!token) throw new Error('Sua sessão expirou. Entre novamente para continuar.');
    const response=await fetch('/api/super-ai',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},body:JSON.stringify(payload)});
    const result=await response.json().catch(()=>({}));
    if(!response.ok||result.error) throw new Error(result.error||'A Super IA não conseguiu concluir esta etapa. Tente novamente.');
    return result;
  }
  async function checkReadiness(){
    runtimeReadiness={status:'checking',text:false,image:false,message:''};
    renderPage();
    try{
      const result=await request({action:'readiness',stage:currentStage().id});
      runtimeReadiness={status:'ready',text:Boolean(result.text),image:Boolean(result.image),message:''};
    }catch(error){runtimeReadiness={status:'error',text:false,image:false,message:error.message};}
    renderPage();
  }
  async function submitAnswer(form) {
    const answer=new FormData(form).get('answer')?.trim();
    if(!answer || data.status==='working') return;
    if(data.ready&&/^(sim|confirmo|correto|pode avançar|pode avancar)[.!]?$/i.test(answer)){approve(answer);return;}
    const stage=currentStage(),previousSuggestions=[...(data.suggestions||[])];
    const message={id:messageId(),role:'user',stage:stage.id,text:answer,delivery:'sending'};
    data.messages.push(message); data.suggestions=[]; data.status='working'; data.error=''; renderPage();
    await deliverMessage(message,previousSuggestions);
  }
  async function deliverMessage(message,previousSuggestions=[...(data.suggestions||[])]) {
    if(!message||data.status==='working'&&message.delivery!=='sending') return;
    const stage=stages.find(item=>item.id===message.stage)||currentStage();
    const nextTurn=(data.turns?.[stage.id]||0)+1;
    try {
      const result=await request({action:'turn',stage:stage.id,stage_label:stage.label,question_number:nextTurn,question_limit:stage.limit,summary:compactSummary(),approvals:data.approvals,messages:data.messages.filter(item=>item.delivery!=='failed').slice(-12)});
      const lockedPalette=stage.id==='screens'?{palette:[...(data.summary.palette||[])],palette_name:data.summary.palette_name}:{};
      data.summary={...data.summary,...result.summary,...lockedPalette};
      message.delivery='sent';delete message.error;
      data.messages.push({role:'assistant',stage:stage.id,text:result.message||result.question});
      if(result.question && result.question!==result.message) data.messages.push({role:'assistant',stage:stage.id,text:result.question});
      data.turns={...data.turns,[stage.id]:nextTurn};
      data.suggestions=result.question_type==='closed'&&Array.isArray(result.options)?result.options.slice(0,3):[];
      data.recommended=typeof result.recommended==='string'&&data.suggestions.includes(result.recommended)?result.recommended:'';
      data.ready=Boolean(result.ready_to_approve);
      if(result.thread_id)data.threadId=result.thread_id;
    } catch(error) { message.delivery='failed';message.error=error.message;data.suggestions=previousSuggestions; }
    data.status='idle'; save(); renderPage();
  }
  async function retryMessage(id) {
    if(data.status==='working') return;
    const message=data.messages.find(item=>item.id===id&&item.role==='user'&&item.delivery==='failed');
    if(!message) return;
    const previousSuggestions=[...(data.suggestions||[])];
    message.delivery='sending';delete message.error;data.suggestions=[];data.status='working';data.error='';renderPage();
    await deliverMessage(message,previousSuggestions);
  }
  function deleteMessage(id) {
    const index=data.messages.findIndex(item=>item.id===id&&item.role==='user'&&item.delivery==='failed');
    if(index<0||data.status==='working') return;
    data.messages.splice(index,1);data.error='';save();renderPage();
    requestAnimationFrame(()=>host?.querySelector('#super-ai-answer')?.focus());
  }
  function approve(confirmation='Sim, etapa aprovada.') {
    if(!data.ready) return;
    if(currentStage().id==='screens'&&(!data.image||data.imageStage!=='screens')) return;
    const completed=currentStage();
    data.messages.push({role:'user',stage:completed.id,text:confirmation});
    data.approvals=[...new Set([...data.approvals,completed.id])];
    if(completed.id==='deploy'){
      data.ready=false;data.error='';save();renderPage();generateFinal();return;
    }
    data.stage=Math.min(data.stage+1,stages.length-1); data.ready=false; data.error='';
    const next=currentStage();
    data.messages.push({role:'transition',from:completed.label,to:next.label,text:`Etapa ${completed.label} concluída. Agora: ${next.label}.`});
    data.image=null;data.imageStage='';
    if(completed.id!=='screens'){volatileImageStage=volatileImage?'screens':'';}
    data.suggestions=[...(next.initialOptions||[])];
    if(next.prompt&&next.id!=='screens') data.messages.push({role:'assistant',stage:next.id,text:next.prompt});
    save(); renderPage();
  }
  function selectPalette(id,customColors=null) {
    const preset=palettePresets.find(item=>item.id===id);
    const colors=(customColors||preset?.colors||[]).map(color=>String(color).toUpperCase());
    if(colors.length!==4||!colors.every(color=>/^#[0-9A-F]{6}$/.test(color))) return;
    data.summary.palette=colors;
    data.summary.palette_name=preset?.name||'Personalizada';
    data.error='';
    save();renderPage();
  }
  function confirmPalette() {
    if(currentStage().id!=='screens'||data.summary.palette?.length!==4) return;
    data.paletteConfirmed=true;data.ready=false;data.error='';data.turns={...data.turns,screens:0};
    if(!data.messages.some(message=>message.role==='assistant'&&message.stage==='screens')) data.messages.push({role:'assistant',stage:'screens',text:currentStage().prompt});
    data.suggestions=[...currentStage().initialOptions];save();renderPage();
  }
  function adjustDecision() {
    if(!data.ready) return;
    data.ready=false;data.suggestions=[];data.error='';
    data.messages.push({role:'assistant',stage:currentStage().id,text:'Certo. O que você quer ajustar antes de avançarmos?'});
    save();renderPage();
    requestAnimationFrame(()=>host?.querySelector('#super-ai-answer')?.focus());
  }
  async function generateImage(kind='screens') {
    const screensStage=currentStage().id==='screens';
    const completedJourney=data.approvals.includes('screens');
    if((!screensStage&&!completedJourney)||kind!=='screens'||data.summary.palette?.length!==4) return;
    if(data.status==='working') return;
    data.status='working'; data.error=''; renderPage();
    try {
      const result=await request({action:'image',stage:kind,image_kind:kind,summary:compactSummary(),approvals:data.approvals});
      data.image=result.image;data.imageStage=kind;data.artifacts={screensImage:result.image};volatileImage=result.image;volatileImageStage=kind;if(screensStage)data.ready=true;await persistArtifactImage(result.image);
    } catch(error) { data.error=error.message; }
    data.status='idle'; renderPage();
  }
  // Ticket 117-14: o pacote com kit_entry ganha um token de capacidade por
  // projeto. O token viaja em claro dentro do entry (o agente do aluno usa no
  // terminal, sem JWT); o servidor guarda apenas o hash sha256 em
  // member_kit_tokens. Qualquer falha = fail-open: o placeholder vira
  // TOKEN-INDISPONIVEL e o próprio entry explica que os marcos ficam pendentes
  // sem travar nada.
  const hexFromBytes=bytes=>[...bytes].map(byte=>byte.toString(16).padStart(2,'0')).join('');
  async function sha256Hex(text){return hexFromBytes(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))));}
  function callbackUrl(){return String(window.MEMBER_CONFIG?.siteUrl||location.origin).replace(/\/+$/,'');}
  async function armKitCallbacks(kitEntry){
    let token='TOKEN-INDISPONIVEL';
    try{
      const userId=window.memberDb?.session?.user?.id;
      if(!userId) throw new Error('sem sessão para registrar o token do kit');
      const minted=hexFromBytes(crypto.getRandomValues(new Uint8Array(32)));
      await window.memberDb.insert('member_kit_tokens',[{user_id:userId,token_hash:await sha256Hex(minted),label:`super-ia ${kitEntry.answers?.slug||''}`.trim().slice(0,120)}]);
      token=minted;
    }catch{}
    kitEntry.entry_prompt=kitEntry.entry_prompt.replaceAll('{{CALLBACK_TOKEN}}',token).replaceAll('{{CALLBACK_URL}}',callbackUrl());
    return kitEntry;
  }
  async function generateFinal() {
    if(data.status==='working') return;
    data.status='working'; data.error=''; renderPage();
    try {
      const result=await request({action:'final_prompt',stage:'deploy',summary:compactSummary(),approvals:data.approvals,messages:data.messages.slice(-20)});
      if(result.kit_entry) await armKitCallbacks(result.kit_entry);
      data.finalPrompts=result;data.activePrompt=result.kit_entry?'kit_entry':'frontend_prompt';save();
    } catch(error) { data.error=error.message; }
    data.status='idle'; renderPage();
  }
  async function copyFinal(button) {
    const key=button.dataset.superCopy||data.activePrompt;
    const prompt=promptText(key);
    try { const original=button.dataset.copyLabel||button.textContent;button.dataset.copyLabel=original;await navigator.clipboard.writeText(prompt); button.textContent='Prompt copiado ✓'; setTimeout(()=>{if(button.isConnected)button.textContent=original;},1600); }
    catch { data.error='Não foi possível copiar automaticamente. Selecione o texto do prompt.'; renderPage(); }
  }
  document.addEventListener('submit',event=>{
    if(event.target.matches('[data-super-palette-form]')){
      event.preventDefault();
      const values=[1,2,3,4].map(index=>new FormData(event.target).get(`color${index}`));
      selectPalette('custom',values);
      return;
    }
    if(!event.target.matches('[data-super-form]')) return;
    event.preventDefault(); submitAnswer(event.target);
  });
  document.addEventListener('input',event=>{
    if(!event.target.matches('[data-super-palette-form] input[type="color"]')) return;
    const output=event.target.parentElement?.querySelector('output');
    if(output) output.textContent=event.target.value.toUpperCase();
  });
  document.addEventListener('keydown',event=>{
    const expandable=event.target.closest?.('[data-super-expand]');
    if(expandable&&(event.key==='Enter'||event.key===' ')){
      event.preventDefault();openArtifact(expandable.dataset.superExpand);return;
    }
    if(!event.target.matches('#super-ai-answer')||event.key!=='Enter'||event.shiftKey||event.isComposing) return;
    event.preventDefault();
    if(!event.target.disabled) event.target.form?.requestSubmit();
  });
  document.addEventListener('click',event=>{
    if(event.target.matches?.('[data-super-lightbox]')){event.target.close();return;}
    const target=event.target.closest('[data-super-approve],[data-super-adjust],[data-super-image],[data-super-final],[data-super-copy],[data-super-reset],[data-super-choice],[data-super-custom],[data-super-palette],[data-super-palette-confirm],[data-super-prompt-tab],[data-super-retry],[data-super-delete],[data-super-expand],[data-super-lightbox-close],[data-super-readiness],[data-super-history],[data-super-continue],[data-super-new-journey],[data-super-transcript]');
    if(!target) return;
    if(target.hasAttribute('data-super-history')){openHistoryId=openHistoryId===target.dataset.superHistory?null:target.dataset.superHistory;openTranscriptId=null;renderPage();return;}
    if(target.hasAttribute('data-super-transcript')){const id=target.dataset.superTranscript;openTranscriptId=openTranscriptId===id?null:id;if(openTranscriptId)loadThreadTranscript(openTranscriptId);renderPage();return;}
    if(target.hasAttribute('data-super-continue')){switchToThread(target.dataset.superContinue);return;}
    if(target.hasAttribute('data-super-new-journey')){createNewJourney();return;}
    if(target.hasAttribute('data-super-lightbox-close')){target.closest('dialog')?.close();return;}
    if(target.hasAttribute('data-super-readiness')){checkReadiness();return;}
    if(target.hasAttribute('data-super-expand')){openArtifact(target.dataset.superExpand);return;}
    if(target.hasAttribute('data-super-retry')){retryMessage(target.dataset.superRetry);return;}
    if(target.hasAttribute('data-super-delete')){deleteMessage(target.dataset.superDelete);return;}
    if(target.hasAttribute('data-super-choice')){const textarea=host?.querySelector('#super-ai-answer');if(textarea){textarea.value=target.dataset.superChoice;textarea.form?.requestSubmit();}return;}
    if(target.hasAttribute('data-super-custom')){const textarea=host?.querySelector('#super-ai-answer');textarea?.focus();return;}
    if(target.hasAttribute('data-super-palette')){selectPalette(target.dataset.superPalette);return;}
    if(target.hasAttribute('data-super-palette-confirm')){confirmPalette();return;}
    if(target.hasAttribute('data-super-prompt-tab')){data.activePrompt=target.dataset.superPromptTab;renderPage();return;}
    if(target.hasAttribute('data-super-approve')) approve(target.dataset.approvalText||undefined);
    if(target.hasAttribute('data-super-adjust')) adjustDecision();
    if(target.hasAttribute('data-super-image')) generateImage(target.dataset.imageKind||currentStage().id);
    if(target.hasAttribute('data-super-final')) generateFinal();
    if(target.hasAttribute('data-super-copy')) copyFinal(target);
    if(target.hasAttribute('data-super-reset')&&confirm('Recomeçar o diagnóstico e apagar as decisões desta jornada?')){const resetThreadId=data.threadId;request({action:'reset_event',stage:currentStage().id}).catch(()=>{});volatileImage=null;volatileImageStage='';clearArtifactImage();forgetSelectedJourneyCache();data=freshState();journeyHistory=journeyHistory.map(item=>(resetThreadId?item.id===resetThreadId:item.status==='active')?{...item,status:'reset'}:item);openHistoryId=null;openTranscriptId=null;save();renderPage();}
  });
  window.SuperIA={render(context){host=context.view;currentUser=context.user;palettePreview=location.hash==='#super-ia/paleta';load();runtimeReadiness={status:'checking',text:false,image:false,message:''};renderPage();if(!palettePreview)restoreArtifactImage();checkReadiness();loadServerJourney();loadJourneyHistory();},_test:{sha256Hex,armKitCallbacks,historyViewModel,historyDate,messageEntranceClass,optionsSignature,optionsSwapClass,panelOpenClass,approvalPopClass,threadStorageKey,threadScopedPayload}};
})();
