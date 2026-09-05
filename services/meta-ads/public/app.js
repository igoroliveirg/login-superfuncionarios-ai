(() => {
  const base='/integracoes/meta/api', el=id=>document.getElementById(id);
  let session, accounts=[], active=null, ready=false, generation=0;
  function message(text,error=false){el('message').textContent=text;el('message').hidden=!text;el('message').classList.toggle('error',error);}
  async function api(path,body){
    session=await window.memberDb.restore();
    if(!session?.access_token)throw new Error('Entre na plataforma para continuar.');
    const response=await fetch(`${base}/${path}`,{method:body===undefined?'GET':'POST',headers:{Authorization:`Bearer ${session.access_token}`,'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
    const result=await response.json();
    if(!response.ok)throw new Error(result.error||'Não foi possível concluir esta ação.');
    return result;
  }
  async function begin(){
    el('connect').disabled=true;el('reconnect').disabled=true;message('Abrindo a autorização da Meta…');
    try{const data=await api('start',{});location.assign(data.url);}catch(error){message(error.message,true);el('connect').disabled=!ready;el('reconnect').disabled=!ready;}
  }
  const number=value=>new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2}).format(value);
  function money(value,currency){try{return new Intl.NumberFormat('pt-BR',{style:'currency',currency}).format(value);}catch{return `${number(value)} ${currency||''}`;}}
  async function report(){
    const run=++generation;
    el('report').hidden=true;el('metrics').replaceChildren();
    if(!active)return;
    message('Buscando resultados na Meta…');
    try{
      const account=accounts.find(a=>a.id===active);
      const data=await api(`overview?period=${encodeURIComponent(el('period').value)}`);
      if(run!==generation)return;
      el('report').hidden=false;el('account-name').textContent=account?.name||'Resultados';
      el('report-period').textContent=data.empty?'':`${data.start} a ${data.end} · ${account?.timezone||'Fuso da conta'}`;
      el('empty-report').hidden=!data.empty;
      if(!data.empty){
        const items=[['Investimento',money(data.spend,account?.currency)],['Impressões',number(data.impressions)],['Cliques',number(data.clicks)],['Leads na Meta',data.leads===null?'Sem informação':number(data.leads)],['Custo por lead',data.leads>0?money(data.spend/data.leads,account?.currency):'Sem informação'],['ROAS na Meta',data.roas===null?'Sem informação':`${number(data.roas)}x`]];
        for(const [label,value] of items){const item=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;item.append(dt,dd);el('metrics').append(item);}
      }
      message('');
    }catch(error){if(run===generation)message(error.message,true);}
  }
  function drawAccounts(){
    el('accounts').replaceChildren();
    for(const account of accounts){
      const row=document.createElement('div'),info=document.createElement('div'),name=document.createElement('strong'),details=document.createElement('p'),button=document.createElement('button');
      row.className='account';name.textContent=account.name||account.id;details.className='muted';details.textContent=`${account.id} · ${account.currency||''}`;
      button.textContent=account.id===active?'Selecionada':'Usar esta conta';button.disabled=account.id===active;button.className=account.id===active?'secondary':'';
      button.addEventListener('click',async()=>{button.disabled=true;try{await api('select',{account:account.id});active=account.id;drawAccounts();await report();}catch(error){message(error.message,true);button.disabled=false;}});
      info.append(name,details);row.append(info,button);el('accounts').append(row);
    }
    if(!accounts.length){el('accounts').textContent='Nenhuma conta foi disponibilizada. Atualize a conexão e selecione uma conta de anúncios.';el('report').hidden=true;}
  }
  async function load(){
    const state=await api('status');
    el('connect-panel').hidden=state.connected&&!state.expired;el('connected').hidden=!state.connected||state.expired;el('manage').hidden=!state.connected;el('report').hidden=true;
    el('status').textContent=state.expired?'Conexão expirada':state.connected?'Meta conectada':'Meta não conectada';
    if(state.expired){message('Sua autorização expirou. Conecte sua conta novamente.',true);return;}
    if(state.connected){
      el('expiration').textContent=`Autorização válida até ${new Date(state.expires).toLocaleDateString('pt-BR')}.`;
      accounts=(await api('accounts')).accounts;active=accounts.some(a=>a.id===state.account)?state.account:null;
      drawAccounts();await report();
    }
  }
  el('connect').addEventListener('click',begin);el('reconnect').addEventListener('click',begin);el('period').addEventListener('change',report);
  el('disconnect').addEventListener('click',async()=>{
    if(!confirm('Desconectar a Meta desta plataforma? Seus anúncios continuarão funcionando.'))return;
    el('disconnect').disabled=true;
    try{await api('disconnect',{});generation++;active=null;accounts=[];await load();message('Conexão removida desta plataforma.');}catch(error){message(error.message,true);}finally{el('disconnect').disabled=false;}
  });
  async function init(){
    const result=new URLSearchParams(location.search).get('result');history.replaceState(null,'',location.pathname);
    const messages={expired:'Este link de conexão expirou. Clique em conectar novamente.',cancelled:'A autorização foi cancelada. Você pode tentar novamente.',unavailable:'A conexão ainda está em configuração.',no_accounts:'Autorize ao menos uma conta de anúncios para continuar.',failed:'A Meta não concluiu a conexão. Confira as permissões e tente novamente.',connected:'Conta Meta conectada.'};
    if(result)message(messages[result]||'',result!=='connected');
    try{
      if(!window.memberDb)throw new Error('Não foi possível carregar o login. Recarregue a página.');
      session=await window.memberDb.restore();
      if(!session?.access_token){el('login').hidden=false;el('status').textContent='Login necessário';return;}
      const response=await fetch(`${base}/config`);const config=await response.json();ready=config.ready;
      el('setup-notice').hidden=ready;el('connect').disabled=!ready;el('reconnect').disabled=!ready;
      await load();
    }catch(error){el('status').textContent='Não foi possível carregar';message(error.message,true);}
  }
  init();
})();
