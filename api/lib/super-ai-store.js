// Persistência da jornada da Super IA (ticket 117-08).
// Módulo Node puro e runtime-agnóstico: sem req/res, sem variáveis de ambiente, sem SDK.
// Fala PostgREST com o token do PRÓPRIO aluno; a RLS das tabelas member_agent_*
// é a autorização real. Nunca usar service role aqui.

const DEFAULT_JOURNEY='super-ia';

function createStore({supabaseUrl,anonKey,fetchImpl}){
  if(!supabaseUrl||!anonKey)throw new Error('Supabase não configurado para persistência da jornada.');
  const doFetch=fetchImpl||globalThis.fetch;
  const base=String(supabaseUrl).replace(/\/+$/,'');

  async function rest(token,pathname,{method='GET',body,prefer}={}){
    const headers={apikey:anonKey,Authorization:`Bearer ${token}`,'Content-Type':'application/json'};
    if(prefer)headers.Prefer=prefer;
    const response=await doFetch(`${base}/rest/v1/${pathname}`,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});
    const text=await response.text();
    let data=null;
    try{data=text?JSON.parse(text):null;}catch{data=null;}
    if(!response.ok)throw Object.assign(new Error(data?.message||`Persistência da jornada falhou (${response.status}).`),{status:response.status});
    return data;
  }

  async function findActiveThread({token,userId,journey=DEFAULT_JOURNEY}){
    const rows=await rest(token,`member_agent_threads?select=id,journey,stage,status,created_at,updated_at&user_id=eq.${encodeURIComponent(userId)}&journey=eq.${encodeURIComponent(journey)}&status=eq.active&order=created_at.desc&limit=1`);
    return Array.isArray(rows)&&rows[0]?rows[0]:null;
  }

  async function ensureThread({token,userId,email,journey=DEFAULT_JOURNEY,stage}){
    const existing=await findActiveThread({token,userId,journey});
    if(existing)return existing;
    const created=await rest(token,'member_agent_threads',{method:'POST',prefer:'return=representation',body:{user_id:userId,email:String(email||'').toLowerCase(),journey,stage:stage||'diagnosis',status:'active'}});
    return Array.isArray(created)?created[0]:created;
  }

  async function recordTurn({token,userId,email,journey=DEFAULT_JOURNEY,stage,userText,assistantTexts,summary}){
    const thread=await ensureThread({token,userId,email,journey,stage});
    const rows=[];
    if(userText)rows.push({thread_id:thread.id,role:'user',content:String(userText),stage});
    for(const text of assistantTexts||[])if(text)rows.push({thread_id:thread.id,role:'assistant',content:String(text),stage});
    if(rows.length)await rest(token,'member_agent_messages',{method:'POST',body:rows});
    if(summary)await rest(token,'member_agent_stage_summaries',{method:'POST',body:{thread_id:thread.id,stage,summary}});
    await rest(token,`member_agent_threads?id=eq.${encodeURIComponent(thread.id)}&user_id=eq.${encodeURIComponent(userId)}`,{method:'PATCH',body:{stage,updated_at:new Date().toISOString()}});
    return {threadId:thread.id};
  }

  // Reset é um EVENTO: a thread ativa vira status='reset' e fica preservada
  // inteira (mensagens e resumos continuam legíveis). Nada é apagado.
  async function recordReset({token,userId,journey=DEFAULT_JOURNEY}){
    const rows=await rest(token,`member_agent_threads?user_id=eq.${encodeURIComponent(userId)}&journey=eq.${encodeURIComponent(journey)}&status=eq.active`,{method:'PATCH',prefer:'return=representation',body:{status:'reset',updated_at:new Date().toISOString()}});
    return {resetThreadIds:(Array.isArray(rows)?rows:[]).map(row=>row.id)};
  }

  // Dossiê compilado (ticket 117-12): leitura com o token do aluno, a RLS
  // select-own autoriza. Só a coluna data (JSON estruturado); o markdown é
  // para humanos e não entra no turno.
  async function loadDossier({token,userId}){
    const rows=await rest(token,`member_dossiers?select=data&user_id=eq.${encodeURIComponent(userId)}&limit=1`);
    return Array.isArray(rows)&&rows[0]?rows[0].data:null;
  }

  async function loadActiveJourney({token,userId,journey=DEFAULT_JOURNEY}){
    const thread=await findActiveThread({token,userId,journey});
    if(!thread)return null;
    const messages=await rest(token,`member_agent_messages?select=role,content,stage,created_at&thread_id=eq.${encodeURIComponent(thread.id)}&order=created_at.asc`);
    const summaries=await rest(token,`member_agent_stage_summaries?select=stage,summary,created_at&thread_id=eq.${encodeURIComponent(thread.id)}&order=created_at.desc&limit=1`);
    return {thread,messages:Array.isArray(messages)?messages:[],summary:Array.isArray(summaries)&&summaries[0]?summaries[0].summary:null};
  }

  // Ticket 117-17: historico de jornadas do aluno. Todas as threads (ativa,
  // resetadas, concluidas) mais a ultima versao do resumo de cada etapa.
  // Duas requisicoes no total: threads e depois summaries via in.(), nunca N+1.
  async function listJourneys({token,userId,journey=DEFAULT_JOURNEY}){
    const threads=await rest(token,`member_agent_threads?select=id,journey,stage,status,created_at,updated_at&user_id=eq.${encodeURIComponent(userId)}&journey=eq.${encodeURIComponent(journey)}&order=created_at.desc`);
    const rows=Array.isArray(threads)?threads:[];
    if(!rows.length)return [];
    const ids=rows.map(row=>encodeURIComponent(row.id)).join(',');
    const summaries=await rest(token,`member_agent_stage_summaries?select=thread_id,stage,summary,created_at&thread_id=in.(${ids})&order=created_at.desc`);
    const byThread=new Map(rows.map(row=>[row.id,{}]));
    for(const item of Array.isArray(summaries)?summaries:[]){
      const stages=byThread.get(item.thread_id);
      if(stages&&!(item.stage in stages))stages[item.stage]=item.summary;
    }
    rows.sort((a,b)=>(a.status==='active'?0:1)-(b.status==='active'?0:1)||String(b.created_at||'').localeCompare(String(a.created_at||'')));
    return rows.map(row=>({...row,summaries:byThread.get(row.id)||{}}));
  }

  return {ensureThread,recordTurn,recordReset,loadActiveJourney,listJourneys,findActiveThread,loadDossier};
}

module.exports={createStore,DEFAULT_JOURNEY};
