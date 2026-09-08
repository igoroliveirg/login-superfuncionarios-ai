(()=>{'use strict';
 const $=id=>document.getElementById(id);let revision=null,busy=false,connected=false;
 const message=text=>$('credential-status').textContent=text;
 function controls(){ $('save-credential').disabled=busy;$('remove-credential').disabled=busy||!connected||!$('remove-consent').checked;$('refresh-credential').disabled=busy; }
 async function request(action,payload){
   const session=await window.memberDb?.restore();if(!session?.access_token)throw Error('Entre na plataforma para conectar sua própria OpenAI.');
   const response=await fetch('/integracoes/meta/api/'+action,{method:payload?'POST':'GET',headers:{Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'},body:payload?JSON.stringify(payload):undefined,cache:'no-store'});
   let result;try{result=await response.json();}catch{throw Error('Não foi possível consultar a conexão. Tente mais tarde.');}
   if(!response.ok)throw Error(result.error||'Não foi possível concluir.');return result;
 }
 function render(value){
   revision=value.revision;connected=value.connected;$('credential-form').hidden=false;$('connected-controls').hidden=!connected;
   $('text-limit').value=value.textLimit;$('image-limit').value=value.imageLimit;
   $('save-credential').textContent=connected?'Validar e substituir minha chave':'Validar e salvar minha chave';
   $('models').textContent='Texto: '+value.textModel+' · imagem: '+value.imageModel+'.';
   message(connected?'Sua OpenAI está conectada. O consumo será cobrado na sua conta.':'Nenhuma chave conectada. A geração permanece bloqueada.');
   $('usage-summary').textContent=value.usage.day+' (UTC): '+(value.usage.counts.text||0)+' solicitações de texto e '+(value.usage.counts.image||0)+' de imagem.';
   $('usage-history').replaceChildren();
   const names={pending:'em processamento ou sem confirmação',completed:'resposta recebida',failed:'recusada pelo provedor',uncertain:'sem confirmação; pode haver cobrança'};
   for(const item of value.usage.recent){const li=document.createElement('li');li.textContent=new Date(item.created).toLocaleString('pt-BR')+' · '+(item.kind==='image'?'Imagem':'Texto')+' · '+names[item.status]+(item.input_tokens!=null?' · entrada '+item.input_tokens+' tokens':'')+(item.output_tokens!=null?' · saída '+item.output_tokens+' tokens':'');$('usage-history').append(li);}
   controls();
 }
 async function perform(fn){if(busy)return;busy=true;controls();try{render(await fn());}catch(e){message(e.message);}finally{busy=false;controls();}}
 $('credential-form').addEventListener('submit',e=>{e.preventDefault();if(busy||!$('own-consent').checked)return;const payload={key:$('own-key').value.trim(),textLimit:Number($('text-limit').value),imageLimit:Number($('image-limit').value),revision,confirmation:'CONECTAR MINHA OPENAI'};$('own-key').value='';$('own-consent').checked=false;message('Validando sua chave sem gerar conteúdo…');perform(()=>request('ai-credentials',payload));});
 $('remove-consent').addEventListener('change',controls);
 $('remove-credential').addEventListener('click',()=>{if(!$('remove-consent').checked)return;$('remove-consent').checked=false;perform(()=>request('ai-remove',{revision}));});
 $('refresh-credential').addEventListener('click',()=>perform(()=>request('ai-credentials')));
 perform(()=>request('ai-credentials'));
})();
